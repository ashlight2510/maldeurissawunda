// Draws the launcher icons, web icons and store graphics from the in-game artwork.
import { mkdirSync, readFileSync, rmSync } from 'node:fs'
import { build } from 'esbuild'
import puppeteer from 'puppeteer'

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const RES = 'android/app/src/main/res'
const tmp = 'node_modules/.tmp/portrait.mjs'
await build({
  stdin: {
    contents: `import { createElement as h } from 'react'
      import { renderToStaticMarkup } from 'react-dom/server'
      import { Face } from './src/components/Portrait'
      export const face = (p) => renderToStaticMarkup(h(Face, p))`,
    resolveDir: process.cwd(),
    loader: 'tsx',
  },
  bundle: true, format: 'esm', platform: 'node', jsx: 'automatic', outfile: tmp,
  banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
})
const { face } = await import(`${process.cwd()}/${tmp}`)
rmSync(tmp)

const data = (file, type) => `data:${type};base64,${readFileSync(file).toString('base64')}`
const draw = (props) =>
  face(props).replace(/href="\/(pieces[^"]+)"/, (_, f) => `href="${data(`public/${f}`, 'image/svg+xml')}"`)
const fonts = readFileSync('node_modules/@fontsource/black-han-sans/400.css', 'utf8').replace(
  /url\(\.\/(files\/[^)]+woff2)\)/g,
  (_, f) => `url(${data(`node_modules/@fontsource/black-han-sans/${f}`, 'font/woff2')})`,
)
const hero = draw({ piece: 'n', color: 'w', mood: 'angry', gear: 'band' })
const rival = draw({ piece: 'r', color: 'b', mood: 'angry', gear: 'mustache' })
const split = `background:repeating-conic-gradient(from 0deg at 50% 55%,transparent 0 9deg,#ffffff22 9deg 18deg),linear-gradient(102deg,#2857c5 50%,#e4412f 50.2%)`

const browser = await puppeteer.launch({ executablePath: CHROME })
async function shot(path, w, h, html, clear = false) {
  const page = await browser.newPage()
  await page.setViewport({ width: w, height: h })
  await page.setContent(
    `<style>${fonts}*{margin:0;box-sizing:border-box}html,body{width:${w}px;height:${h}px;overflow:hidden}
     .f{width:100%;height:100%;display:grid;place-items:center}svg{display:block;overflow:visible}</style>${html}`,
  )
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path, omitBackground: clear })
  await page.close()
}
const icon = (radius, size) =>
  `<div class="f" style="${split};border-radius:${radius}"><style>.f svg{width:${size}%;height:${size}%}</style>${hero}</div>`
const bare = (size) => `<div class="f"><style>.f svg{width:${size}%;height:${size}%}</style>${hero}</div>`

mkdirSync('public/brand', { recursive: true })
mkdirSync('store/graphics', { recursive: true })
const jobs = [
  shot('public/brand/icon-512.png', 512, 512, icon('22%', 84), true),
  shot('public/brand/maskable-512.png', 512, 512, icon(0, 62)),
  shot('store/graphics/icon-512.png', 512, 512, icon(0, 84)),
]
for (const [name, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
  const dir = `${RES}/mipmap-${name}`
  jobs.push(
    shot(`${dir}/ic_launcher.png`, 48 * k, 48 * k, icon('22%', 84), true),
    shot(`${dir}/ic_launcher_round.png`, 48 * k, 48 * k, icon('50%', 74), true),
    shot(`${dir}/ic_launcher_foreground.png`, 108 * k, 108 * k, bare(56), true),
    shot(`${dir}/ic_launcher_back.png`, 108 * k, 108 * k, `<div class="f" style="${split}"></div>`),
  )
}
const feature = (a, b, sub) => `<div style="${split};width:1024px;height:500px;position:relative;font-family:'Black Han Sans'">
  <div style="position:absolute;left:30px;bottom:14px;width:330px;height:330px">${hero}</div>
  <div style="position:absolute;right:30px;bottom:14px;width:330px;height:330px">${rival}</div>
  <div style="position:absolute;inset:36px 0 auto;text-align:center;font-size:138px;line-height:.98;color:#ffcb3d;transform:rotate(-3deg);paint-order:stroke;-webkit-text-stroke:20px #1b1721">${a}<br>${b}</div>
  <div style="position:absolute;left:0;right:0;bottom:44px;text-align:center"><span style="background:#1b1721;color:#fff;font-size:34px;padding:8px 24px;border-radius:40px">${sub}</span></div></div>`
jobs.push(
  shot('store/graphics/feature-ko.png', 1024, 500, feature('말들이', '싸운다', '잡으면 한판!')),
  shot('store/graphics/feature-en.png', 1024, 500, feature('Pieces', 'Fight', 'Chess with punches')),
  shot(
    'public/brand/share.jpg', 1200, 630,
    `<div style="${split};height:630px;padding-top:28px"><div style="zoom:1.147;margin-left:11px">${feature('말들이', '싸운다', 'chess.funnyfunny.cloud').replace(split, '')}</div></div>`,
  ),
)
await Promise.all(jobs)
await browser.close()
