import { Chess } from 'chess.js'
import { expect } from 'vitest'
import { Position, moveToUci } from './position'

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

/** Plays random games in lockstep with chess.js and compares every position. */
export function compareRandomGames(games: number) {
  for (let g = 0; g < games; g++) {
    const c = new Chess()
    const p = new Position(START)
    while (!c.isGameOver() && c.history().length < 160) {
      const theirs = c.moves({ verbose: true }).map((m) => m.from + m.to + (m.promotion ?? ''))
      const legal = p.legalMoves()
      expect(legal.map(moveToUci).sort()).toEqual(theirs.sort())
      const m = legal[Math.floor(Math.random() * legal.length)]!
      const before = [p.lo, p.hi, p.castling, p.ep].join()
      p.make(m)
      p.undo()
      expect([p.lo, p.hi, p.castling, p.ep].join()).toBe(before)
      p.make(m)
      const u = moveToUci(m)
      c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] })
      const fresh = new Position(c.fen())
      expect([p.lo, p.hi]).toEqual([fresh.lo, fresh.hi])
    }
  }
}
