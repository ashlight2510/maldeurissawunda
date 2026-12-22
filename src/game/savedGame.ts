import { Chess } from 'chess.js'
import type { PieceColor } from '../lib/types'

export type GameSetup = {
  kind: 'ai' | 'local'
  opponentId: string
  /** counts toward the fight card */
  ladder: boolean
  you: PieceColor
}

export type SavedGame = GameSetup & { moves: string[]; helps: number }

const KEY = 'piecesfight.game.v2'

export function playUci(chess: Chess, uci: string) {
  return chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
}

export function loadGame(): SavedGame | null {
  try {
    const g = JSON.parse(localStorage.getItem(KEY) ?? 'null') as SavedGame | null
    if (!g?.moves.length) return null
    // A corrupted save must not crash the app on every launch.
    const c = new Chess()
    for (const m of g.moves) playUci(c, m)
    return c.isGameOver() ? null : g
  } catch {
    return null
  }
}

export function saveGame(g: SavedGame | null) {
  try {
    if (g) localStorage.setItem(KEY, JSON.stringify(g))
    else localStorage.removeItem(KEY)
  } catch {
    /* storage full or blocked */
  }
}
