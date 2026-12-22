import { Chess } from 'chess.js'
import { describe, expect, it } from 'vitest'
import { Position } from './position'
import { MATE, Searcher, think } from './search'

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

function perft(p: Position, depth: number): number {
  if (!depth) return 1
  let n = 0
  for (const m of p.moves()) {
    if (!p.make(m)) continue
    n += perft(p, depth - 1)
    p.undo()
  }
  return n
}

describe('move generation', () => {
  // Published perft counts.
  it.each([
    [START, 4, 197281],
    ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', 3, 97862],
    ['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', 5, 674624],
    ['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', 4, 422333],
    ['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', 3, 62379],
  ])('perft %s', (fen, depth, count) => {
    expect(perft(new Position(fen), depth)).toBe(count)
  })
})

describe('search', () => {
  it('finds a back-rank mate', () => {
    const r = new Searcher(new Position('6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1')).run(4, 2000)
    expect(r[0]).toEqual({ uci: 'd1d8', score: MATE - 1 })
  })
  it('finds mate in two', () => {
    const r = new Searcher(
      new Position('kbK5/pp6/1P6/8/8/8/8/R7 w - - 0 1'),
    ).run(5, 5000)
    expect(r[0]!.uci).toBe('a1a6')
    expect(r[0]!.score).toBe(MATE - 3)
  })
  it('takes a hanging queen', () => {
    const r = think('rnb1kbnr/pppp1ppp/8/4p3/4P2q/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', [], {
      depth: 5,
      ms: 500,
      noise: 0,
    })
    expect(r!.uci).toBe('f3h4')
  })
  it('does not repeat into a draw when winning', () => {
    const p = '7k/8/8/8/8/8/6Q1/K7 w - - 0 1'
    const moves: string[] = []
    const c = new Chess(p)
    while (!c.isGameOver() && moves.length < 80) {
      const r = think(p, moves, { depth: 8, ms: 150, noise: 0 })!
      moves.push(r.uci)
      c.move({ from: r.uci.slice(0, 2), to: r.uci.slice(2, 4), promotion: r.uci[4] })
    }
    expect(c.isCheckmate()).toBe(true)
  }, 30000)
})
