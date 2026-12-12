import { Chess, type Move, type Square } from 'chess.js'
import type { Difficulty } from './types'

const PIECE_VALUE: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
}

const CENTER = new Set(['d4', 'd5', 'e4', 'e5', 'c4', 'c5', 'f4', 'f5'])

function evaluate(chess: Chess, perspective: 'w' | 'b'): number {
  const board = chess.board()
  let score = 0

  for (const row of board) {
    for (const cell of row) {
      if (!cell) continue
      const value = PIECE_VALUE[cell.type] ?? 0
      score += cell.color === perspective ? value : -value
    }
  }

  const moves = chess.moves({ verbose: true }) as Move[]
  score += moves.length * 2

  for (const move of moves) {
    if (CENTER.has(move.to)) score += 4
    if (move.captured) score += (PIECE_VALUE[move.captured] ?? 0) / 20
  }

  if (chess.isCheck()) {
    score += chess.turn() === perspective ? -45 : 45
  }

  return score
}

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]!
}

function minimax(
  chess: Chess,
  depth: number,
  maximizing: boolean,
  perspective: 'w' | 'b',
  alpha: number,
  beta: number,
): number {
  if (depth === 0 || chess.isGameOver()) {
    if (chess.isCheckmate()) {
      return chess.turn() === perspective ? -50000 : 50000
    }
    if (chess.isDraw()) return 0
    return evaluate(chess, perspective)
  }

  const moves = chess.moves({ verbose: true }) as Move[]
  moves.sort((a, b) => {
    const capA = a.captured ? PIECE_VALUE[a.captured] ?? 0 : 0
    const capB = b.captured ? PIECE_VALUE[b.captured] ?? 0 : 0
    return capB - capA
  })

  if (maximizing) {
    let best = -Infinity
    for (const move of moves) {
      chess.move(move)
      const score = minimax(chess, depth - 1, false, perspective, alpha, beta)
      chess.undo()
      best = Math.max(best, score)
      alpha = Math.max(alpha, score)
      if (beta <= alpha) break
    }
    return best
  }

  let best = Infinity
  for (const move of moves) {
    chess.move(move)
    const score = minimax(chess, depth - 1, true, perspective, alpha, beta)
    chess.undo()
    best = Math.min(best, score)
    beta = Math.min(beta, score)
    if (beta <= alpha) break
  }
  return best
}

export function chooseAiMove(fen: string, difficulty: Difficulty): Move | null {
  const chess = new Chess(fen)
  const moves = chess.moves({ verbose: true }) as Move[]
  if (moves.length === 0) return null

  if (difficulty === 'casual') {
    const captures = moves.filter((m) => m.captured)
    if (captures.length && Math.random() < 0.7) return pickRandom(captures)
    return pickRandom(moves)
  }

  const depth = difficulty === 'duelist' ? 2 : 3
  const perspective = chess.turn()
  let bestScore = -Infinity
  const bestMoves: Move[] = []

  for (const move of moves) {
    chess.move(move)
    const score = minimax(chess, depth - 1, false, perspective, -Infinity, Infinity)
    chess.undo()
    if (score > bestScore) {
      bestScore = score
      bestMoves.length = 0
      bestMoves.push(move)
    } else if (score === bestScore) {
      bestMoves.push(move)
    }
  }

  return pickRandom(bestMoves)
}

export function squareToCoord(square: Square): { file: number; rank: number } {
  return {
    file: square.charCodeAt(0) - 97,
    rank: Number(square[1]) - 1,
  }
}
