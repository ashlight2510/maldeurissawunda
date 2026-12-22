// Store screenshots from the real app build. Run `npm run build:app` first.
import { mkdirSync, readFileSync } from 'node:fs'
import puppeteer from 'puppeteer'
import { preview } from 'vite'

const PORT = 4751
const server = await preview({ mode: 'app', logLevel: 'error', build: { outDir: 'dist-app' }, preview: { port: PORT } })
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args: ['--mute-audio'],
})
const font = readFileSync('node_modules/@fontsource/black-han-sans/400.css', 'utf8').replace(
  /url\(\.\/(files\/[^)]+woff2)\)/g,
  (_, f) => `url(data:font/woff2;base64,${readFileSync(`node_modules/@fontsource/black-han-sans/${f}`).toString('base64')})`,
)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const progress = {
  stars: { sprout: 3, uncle: 3, clunk: 2, slant: 3, wall: 1 },
  solved: [0, 1, 2, 3, 4, 5, 6, 8, 9, 60, 61, 62, 110],
  daily: { day: '', done: [], streak: 0, lastDay: '' },
}
// Opera-game opening: White's bishop is about to take on f7.
const moves = 'e2e4 e7e5 g1f3 d7d6 d2d4 c8g4 d4e5 g4f3 d1f3 d6e5 f1c4 g8f6 f3b3 d8e7 b1c3 c7c6'.split(' ')
const game = { kind: 'ai', opponentId: 'rider', ladder: true, you: 'w', moves, helps: 0 }

const SCENES = [
  { id: '1-home', ko: '오늘의 상대는?', en: 'Who’s next?' },
  { id: '2-fight', ko: '잡으면 한판 붙는다', en: 'Take one, start a fight' },
  { id: '3-game', ko: '상대가 말을 건다', en: 'Rivals talk back' },
  { id: '4-card', ko: '개성 있는 상대 10명', en: '10 odd rivals to beat' },
  { id: '5-puzzle', ko: '메이트 문제 139개', en: '139 mate puzzles' },
  { id: '6-themes', ko: '판과 말 디자인 6가지', en: '6 board styles' },
]

async function scene(lang, { id, [lang]: headline }) {
  const context = await browser.createBrowserContext()
  const page = await context.newPage()
  await page.setViewport({ width: 390, height: 600, deviceScaleFactor: 2.4 })
  await page.goto(`http://127.0.0.1:${PORT}/`)
  await page.evaluate(
    (l, p, g) => {
      localStorage.setItem('maldeurissawunda.uiLocale.v1', l)
      localStorage.setItem('piecesfight.progress.v2', JSON.stringify(p))
      if (g) localStorage.setItem('piecesfight.game.v2', JSON.stringify(g))
    },
    lang, progress, /fight|game/.test(id) ? game : null,
  )
  await page.reload()
  await sleep(500)
  const click = async (selector) => {
    await page.click(selector)
    await sleep(350)
  }
  const square = (s) => click(`[aria-label^="${s}"]`)
  if (/fight|game/.test(id)) {
    await click('.tile--resume')
    await square('c4')
    await square('f7')
    await sleep(id.includes('fight') ? 420 : 6500)
  }
  if (id.includes('card')) await click('.poster__card')
  if (id.includes('puzzle')) {
    await click('.tile--daily')
    await click('.today button:nth-child(2)')
  }
  if (id.includes('themes')) {
    await click('.home__top .icon')
    await click('.skins button:nth-child(3)')
  }
  const shot = await page.screenshot({ encoding: 'base64' })
  await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 })
  await page.setContent(`<style>${font}*{margin:0;box-sizing:border-box}
    body{width:1080px;height:1920px;overflow:hidden;text-align:center;
      background:repeating-conic-gradient(from 0deg at 50% 12%,#0000 0 9deg,#ffffff22 9deg 18deg),linear-gradient(102deg,#2857c5 50%,#e4412f 50.2%)}
    h1{height:330px;display:grid;place-items:center;font:400 ${lang === 'ko' ? 104 : 88}px 'Black Han Sans';color:#ffcb3d;
      transform:rotate(-2deg);paint-order:stroke;-webkit-text-stroke:18px #1b1721}
    img{width:936px;border:12px solid #1b1721;border-radius:48px}</style>
    <h1>${headline}</h1><img src="data:image/png;base64,${shot}">`)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: `store/screenshots/${lang}/${id}.png` })
  await context.close()
}

for (const lang of ['ko', 'en']) {
  mkdirSync(`store/screenshots/${lang}`, { recursive: true })
  await Promise.all(SCENES.map((s) => scene(lang, s)))
}
await browser.close()
await server.close()
process.exit(0)
