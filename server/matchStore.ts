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

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

export function joinQueue(player: Omit<QueuePlayer, 'joinedAt'>) {
  // Already in a match?
  const existingId = playerMatch.get(player.playerId)
  if (existingId) {
    const match = matches.get(existingId)
    if (match && match.status === 'active') {
      return { state: 'matched' as const, match }
    }
  }

  // Already queued?
  const idx = queue.findIndex((p) => p.playerId === player.playerId)
  if (idx === -1) {
    queue.push({ ...player, joinedAt: Date.now() })
  } else {
    queue[idx] = { ...player, joinedAt: queue[idx]!.joinedAt }
  }

  // Pair oldest two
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

export function leaveQueue(playerId: string) {
  const i = queue.findIndex((p) => p.playerId === playerId)
  if (i >= 0) queue.splice(i, 1)
}

export function getStatus(playerId: string) {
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
  if (queued) return { state: 'queued' as const, position: queue.findIndex((p) => p.playerId === playerId) + 1 }
  return { state: 'idle' as const }
}

export function getMatch(matchId: string) {
  return matches.get(matchId) ?? null
}

export function applyMove(input: {
  matchId: string
  playerId: string
  from: string
  to: string
  fen: string
  status?: MatchRecord['status']
}) {
  const match = matches.get(input.matchId)
  if (!match || match.status !== 'active') return null
  const isWhite = match.whiteId === input.playerId
  const isBlack = match.blackId === input.playerId
  if (!isWhite && !isBlack) return null

  match.fen = input.fen
  match.lastMove = { from: input.from, to: input.to }
  match.updatedAt = Date.now()
  if (input.status) match.status = input.status
  return match
}

export function abortMatch(playerId: string) {
  leaveQueue(playerId)
  const matchId = playerMatch.get(playerId)
  if (!matchId) return
  const match = matches.get(matchId)
  if (match && match.status === 'active') {
    match.status = 'aborted'
    match.updatedAt = Date.now()
  }
  playerMatch.delete(playerId)
}
