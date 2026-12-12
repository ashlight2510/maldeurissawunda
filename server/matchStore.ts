import { Chess } from 'chess.js'
import { nanoid } from 'nanoid'

export type QueuePlayer = {
  playerId: string
  name: string
  rating: number
  joinedAt: number
}

export type MatchRecord = {
  id: string
  whiteId: string
  blackId: string
  whiteName: string
  blackName: string
  whiteRating: number
  blackRating: number
  fen: string
  status: 'active' | 'white_win' | 'black_win' | 'draw' | 'aborted'
  lastMove: { from: string; to: string } | null
  updatedAt: number
}

const queue: QueuePlayer[] = []
const matches = new Map<string, MatchRecord>()
const playerMatch = new Map<string, string>()
/** playerId -> device secret */
const secrets = new Map<string, string>()

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
const SQUARE = /^[a-h][1-8]$/

export function registerOrAuth(playerId: string, secret: string): boolean {
  if (!playerId || playerId.length < 8 || !secret || secret.length < 16) return false
  const existing = secrets.get(playerId)
  if (!existing) {
    secrets.set(playerId, secret)
    return true
  }
  return existing === secret
}

export function joinQueue(
  player: Omit<QueuePlayer, 'joinedAt'>,
  secret: string,
) {
  if (!registerOrAuth(player.playerId, secret)) {
    return { state: 'error' as const, error: 'unauthorized' }
  }

  const existingId = playerMatch.get(player.playerId)
  if (existingId) {
    const match = matches.get(existingId)
    if (match && match.status === 'active') {
      return { state: 'matched' as const, match }
    }
  }

  const idx = queue.findIndex((p) => p.playerId === player.playerId)
  if (idx === -1) {
    queue.push({ ...player, joinedAt: Date.now() })
  } else {
    queue[idx] = { ...player, joinedAt: queue[idx]!.joinedAt }
  }

  if (queue.length >= 2) {
    const a = queue.shift()!
    const b = queue.shift()!
    const match: MatchRecord = {
      id: nanoid(10),
      whiteId: a.playerId,
      blackId: b.playerId,
      whiteName: a.name,
      blackName: b.name,
      whiteRating: a.rating,
      blackRating: b.rating,
      fen: START_FEN,
      status: 'active',
      lastMove: null,
      updatedAt: Date.now(),
    }
    matches.set(match.id, match)
    playerMatch.set(a.playerId, match.id)
    playerMatch.set(b.playerId, match.id)
    return { state: 'matched' as const, match }
  }

  return { state: 'queued' as const, position: queue.length }
}

export function leaveQueue(playerId: string, secret: string) {
  if (!registerOrAuth(playerId, secret)) return false
  const i = queue.findIndex((p) => p.playerId === playerId)
  if (i >= 0) queue.splice(i, 1)
  return true
}

export function getStatus(playerId: string, secret: string) {
  if (!registerOrAuth(playerId, secret)) {
    return { state: 'error' as const, error: 'unauthorized' }
  }
  const matchId = playerMatch.get(playerId)
  if (matchId) {
    const match = matches.get(matchId)
    if (match) {
      const color = match.whiteId === playerId ? 'w' : 'b'
      const opponent =
        color === 'w'
          ? { name: match.blackName, rating: match.blackRating }
          : { name: match.whiteName, rating: match.whiteRating }
      return { state: 'matched' as const, match, color, opponent }
    }
  }
  const queued = queue.some((p) => p.playerId === playerId)
  if (queued)
    return {
      state: 'queued' as const,
      position: queue.findIndex((p) => p.playerId === playerId) + 1,
    }
  return { state: 'idle' as const }
}

export function getMatchForPlayer(
  matchId: string,
  playerId: string,
  secret: string,
) {
  if (!registerOrAuth(playerId, secret)) return null
  const match = matches.get(matchId)
  if (!match) return null
  if (match.whiteId !== playerId && match.blackId !== playerId) return null
  return match
}

export function applyMove(input: {
  matchId: string
  playerId: string
  secret: string
  from: string
  to: string
}) {
  if (!registerOrAuth(input.playerId, input.secret)) return null
  if (!SQUARE.test(input.from) || !SQUARE.test(input.to) || input.from === input.to) {
    return null
  }

  const match = matches.get(input.matchId)
  if (!match || match.status !== 'active') return null
  const isWhite = match.whiteId === input.playerId
  const isBlack = match.blackId === input.playerId
  if (!isWhite && !isBlack) return null

  let chess: Chess
  try {
    chess = new Chess(match.fen)
  } catch {
    return null
  }

  const turn = chess.turn()
  if (isWhite && turn !== 'w') return null
  if (isBlack && turn !== 'b') return null

  const moved = chess.move({
    from: input.from,
    to: input.to,
    promotion: 'q',
  })
  if (!moved) return null

  match.fen = chess.fen()
  match.lastMove = { from: input.from, to: input.to }
  match.updatedAt = Date.now()

  if (chess.isCheckmate()) {
    match.status = turn === 'w' ? 'white_win' : 'black_win'
  } else if (chess.isDraw() || chess.isStalemate() || chess.isThreefoldRepetition() || chess.isInsufficientMaterial()) {
    match.status = 'draw'
  }

  return match
}

export function abortMatch(playerId: string, secret: string) {
  if (!registerOrAuth(playerId, secret)) return false
  leaveQueue(playerId, secret)
  const matchId = playerMatch.get(playerId)
  if (!matchId) return true
  const match = matches.get(matchId)
  if (match && match.status === 'active') {
    match.status = 'aborted'
    match.updatedAt = Date.now()
  }
  playerMatch.delete(playerId)
  return true
}
