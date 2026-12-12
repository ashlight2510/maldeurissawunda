import { isSupabaseConfigured } from './supabase/client'
import {
  sbFetchMatch,
  sbFindMatch,
  sbGetActiveMatch,
  sbLeaveQueue,
  sbPushMove,
} from './supabaseMatch'

export type MatchColor = 'w' | 'b'

export type RemoteMatch = {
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

export type MatchStatus =
  | { state: 'idle' }
  | { state: 'queued'; position?: number }
  | {
      state: 'matched'
      match: RemoteMatch
      color: MatchColor
      opponent: { name: string; rating: number }
    }

async function api<T>(path: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(path, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    })
    if (!res.ok) return null
    return (await res.json()) as T
  } catch {
    return null
  }
}

export function matchBackend(): 'supabase' | 'local' | 'none' {
  if (isSupabaseConfigured()) return 'supabase'
  return 'local'
}

export async function joinMatchmaking(input: {
  playerId: string
  name: string
  rating: number
}) {
  if (isSupabaseConfigured()) {
    const sb = await sbFindMatch(input)
    if (sb) return sb
  }
  return api<MatchStatus | { state: 'matched'; match: RemoteMatch } | { state: 'queued' }>(
    '/api/match/join',
    { method: 'POST', body: JSON.stringify(input) },
  )
}

export async function pollMatchStatus(playerId: string) {
  if (isSupabaseConfigured()) {
    const active = await sbGetActiveMatch(playerId)
    if (active) return active
    return { state: 'queued' as const }
  }
  return api<MatchStatus>(`/api/match/status?playerId=${encodeURIComponent(playerId)}`)
}

export async function leaveMatchmaking(playerId: string) {
  if (isSupabaseConfigured()) {
    await sbLeaveQueue(playerId)
    return { ok: true }
  }
  return api('/api/match/leave', {
    method: 'POST',
    body: JSON.stringify({ playerId }),
  })
}

export async function abortRemoteMatch(playerId: string) {
  if (isSupabaseConfigured()) {
    await sbLeaveQueue(playerId)
    return { ok: true }
  }
  return api('/api/match/abort', {
    method: 'POST',
    body: JSON.stringify({ playerId }),
  })
}

export async function pushMove(input: {
  matchId: string
  playerId: string
  from: string
  to: string
  fen: string
  status?: RemoteMatch['status']
}) {
  if (isSupabaseConfigured() && !isGhostMatch(input.matchId)) {
    const sb = await sbPushMove(input)
    if (sb) return sb
  }
  return api<{ match: RemoteMatch }>('/api/match/move', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export async function fetchMatchState(matchId: string) {
  if (isSupabaseConfigured() && !isGhostMatch(matchId)) {
    const sb = await sbFetchMatch(matchId)
    if (sb) return sb
  }
  return api<{ match: RemoteMatch }>(
    `/api/match/state?matchId=${encodeURIComponent(matchId)}`,
  )
}

/** Offline / published-static fallback when no pair appears */
export function createGhostMatch(input: {
  playerId: string
  name: string
  rating: number
}): {
  match: RemoteMatch
  color: MatchColor
  opponent: { name: string; rating: number }
} {
  const ghostNames = ['칼잡이', '나이트워커', '퀸브레이커', '룩부수개', '체크광']
  const name = ghostNames[Math.floor(Math.random() * ghostNames.length)]!
  const rating = Math.max(100, input.rating + Math.round((Math.random() - 0.45) * 220))
  const color: MatchColor = Math.random() < 0.5 ? 'w' : 'b'
  const ghostId = `ghost-${Math.random().toString(36).slice(2, 8)}`
  const match: RemoteMatch = {
    id: `ghost-${Date.now().toString(36)}`,
    whiteId: color === 'w' ? input.playerId : ghostId,
    blackId: color === 'b' ? input.playerId : ghostId,
    whiteName: color === 'w' ? input.name : name,
    blackName: color === 'b' ? input.name : name,
    whiteRating: color === 'w' ? input.rating : rating,
    blackRating: color === 'b' ? input.rating : rating,
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    status: 'active',
    lastMove: null,
    updatedAt: Date.now(),
  }
  return { match, color, opponent: { name, rating } }
}

export function isGhostMatch(matchId: string) {
  return matchId.startsWith('ghost-')
}
