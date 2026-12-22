/**
 * Generates mate-in-1/2/3 puzzles from engine self-play.
 * Every kept puzzle has exactly one winning first move at each solver turn
 * (any mate is accepted on the final move at runtime).
 *
 *   npx esbuild scripts/puzzles/generate.ts --bundle --platform=node --format=esm --outfile=/tmp/gen.mjs
 *   node /tmp/gen.mjs <seconds> > part.json
 */
import { Chess } from 'chess.js'
import { Position, moveToUci } from '../../src/engine/position'
import { MATE, Searcher } from '../../src/engine/search'

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

/** Can the side to move force mate within n of its own moves? */
function forces(p: Position, n: number): boolean {
  for (const m of p.moves()) {
    if (!p.make(m)) continue
    const ok = mated(p, n - 1)
    p.undo()
    if (ok) return true
  }
  return false
}
function mated(p: Position, n: number): boolean {
  const check = p.inCheck()
  if (!check && n === 0) return false
  let any = false
  for (const r of p.moves()) {
    if (!p.make(r)) continue
    any = true
    const ok = n > 0 && forces(p, n)
    p.undo()
    if (!ok) return false
  }
  return any || check
}
function solutions(p: Position, n: number) {
  const out: number[] = []
  for (const m of p.moves()) {
    if (!p.make(m)) continue
    if (mated(p, n - 1)) out.push(m)
    p.undo()
    if (out.length > 1) break
  }
  return out
}

function line(p: Position, n: number): string[] | null {
  const sols = solutions(p, n)
  if (n === 1) return sols.length === 1 ? [moveToUci(sols[0]!)] : null
  if (sols.length !== 1) return null
  const first = sols[0]!
  p.make(first)
  // Pick the defence that lasts longest and still leaves a single answer.
  let tail: string[] | null = null
  for (const r of p.legalMoves()) {
    p.make(r)
    if (!forces(p, n - 2 || 0) || n === 2) {
      const rest = line(p, n - 1)
      if (rest) tail = [moveToUci(r), ...rest]
    }
    p.undo()
    if (tail) break
  }
  p.undo()
  return tail ? [moveToUci(first), ...tail] : null
}

const seconds = Number(process.argv[2] ?? 40)
const end = Date.now() + seconds * 1000
const found: { n: number; fen: string; line: string[] }[] = []
const seen = new Set<string>()
let games = 0
while (Date.now() < end) {
  games++
  const c = new Chess()
  const p = new Position(START)
  for (let i = 0; i < 8; i++) {
    const l = p.legalMoves()
    const m = l[Math.floor(Math.random() * l.length)]!
    p.make(m)
    const u = moveToUci(m)
    c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] })
    if (c.isGameOver()) break
  }
  while (!c.isGameOver() && c.history().length < 140 && Date.now() < end) {
    // A quick best-line search spots mates; a shallow exact one picks varied moves.
    const top = new Searcher(new Position(c.fen())).run(5, 25)[0]!.score
    const n = top > MATE - 10 ? (MATE - top + 1) / 2 : 0
    // Skip obvious mop-ups: the defender must still have something on the board.
    const foe = c.turn() === 'w' ? 'b' : 'w'
    const force = c.board().flat().filter((x) => x && x.color === foe && x.type !== 'p').length
    if (n >= 1 && n <= 3 && force >= 3) {
      const pos = new Position(c.fen())
      const l = line(pos, n)
      const key = c.fen().split(' ')[0]!
      if (l && l.length === n * 2 - 1 && !seen.has(key)) {
        seen.add(key)
        found.push({ n, fen: c.fen(), line: l })
      }
      if (n === 1) break
    }
    const pick = new Searcher(new Position(c.fen()))
      .run(2, 20, true)
      .map((r) => ({ u: r.uci, s: Math.max(-2000, Math.min(2000, r.score)) + Math.random() * 130 }))
      .reduce((a, b) => (b.s > a.s ? b : a)).u
    c.move({ from: pick.slice(0, 2), to: pick.slice(2, 4), promotion: pick[4] })
  }
}
console.error(`${games} games, ${found.length} puzzles`)
console.log(JSON.stringify(found))
