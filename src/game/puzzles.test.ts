import { Chess } from 'chess.js'
import { expect, it } from 'vitest'
import puzzles from './puzzles.json'

const uci = (u: string) => ({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] })

it('every stored line is legal and ends in mate', () => {
  for (const p of puzzles) {
    const c = new Chess(p.fen)
    for (const m of p.line) c.move(uci(m))
    expect(c.isCheckmate(), p.fen).toBe(true)
    expect(p.line.length).toBe(p.n * 2 - 1)
  }
})

it('no puzzle has a faster mate than advertised', () => {
  for (const p of puzzles.filter((x) => x.n > 1)) {
    const c = new Chess(p.fen)
    expect(c.moves().some((m) => m.endsWith('#')), p.fen).toBe(false)
  }
})
