// Collects the licence texts of everything shipped to players into public/licenses.txt.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'

const PACKAGES = [
  'react', 'react-dom', 'scheduler', 'chess.js', 'framer-motion', 'motion-dom', 'motion-utils',
  'lucide-react', '@capacitor/core', '@capacitor/android', '@capacitor/app', '@capacitor/haptics',
  '@capacitor/share', '@supabase/supabase-js', 'qrcode', 'nanoid', 'tailwindcss',
  '@fontsource/black-han-sans',
]
const parts = [readFileSync('scripts/licenses-assets.txt', 'utf8').trim()]
for (const name of PACKAGES) {
  const dir = `node_modules/${name}`
  if (!existsSync(dir)) throw new Error(`${name} is not installed`)
  const pkg = JSON.parse(readFileSync(`${dir}/package.json`, 'utf8'))
  const file = readdirSync(dir).find((f) => /^licen[cs]e/i.test(f))
  const text = file ? readFileSync(`${dir}/${file}`, 'utf8').trim() : `Licence: ${pkg.license}`
  if (!file) console.warn(`${name}: no licence file, wrote "${pkg.license}"`)
  parts.push(`${name} ${pkg.version}\n\n${text}`)
}
writeFileSync('public/licenses.txt', parts.join(`\n\n${'—'.repeat(16)}\n\n`) + '\n')
