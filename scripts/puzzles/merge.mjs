// node scripts/puzzles/merge.mjs part1.json part2.json … → src/game/puzzles.json
import fs from 'node:fs'
const out = 'src/game/puzzles.json'
const old = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out)) : []
const all = [...old, ...process.argv.slice(2).flatMap((f) => JSON.parse(fs.readFileSync(f)))]
const uniq = [...new Map(all.map((p) => [p.fen.split(' ')[0], p])).values()]
// Existing order is kept so solved marks stay valid; new ones go at the end, easier first.
const known = new Set(old.map((p) => p.fen))
const fresh = uniq.filter((p) => !known.has(p.fen)).sort((a, b) => a.n - b.n)
const list = [...uniq.filter((p) => known.has(p.fen)), ...fresh]
fs.writeFileSync(out, '[\n' + list.map((p) => JSON.stringify(p)).join(',\n') + '\n]\n')
console.log(list.length, [1, 2, 3].map((n) => list.filter((p) => p.n === n).length))
