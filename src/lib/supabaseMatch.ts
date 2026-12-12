import { tryCreateClient } from './supabase/client'
import { getPlayerSecret } from './storage'
import type { MatchColor, RemoteMatch } from './matchClient'

type DbMatch = {
  id: string
  white_id: string
  black_id: string
  white_name: string
  black_name: string
  white_rating: number
  black_rating: number
  fen: string
  status: RemoteMatch['status']
  last_from: string | null
  last_to: string | null
  updated_at: string
}

function toRemote(m: DbMatch): RemoteMatch {
  return {
    id: m.id,
    whiteId: m.white_id,
    blackId: m.black_id,
    whiteName: m.white_name,
    blackName: m.black_name,
    whiteRating: m.white_rating,
    blackRating: m.black_rating,
    fen: m.fen,
    status: m.status,
    lastMove:
      m.last_from && m.last_to ? { from: m.last_from, to: m.last_to } : null,
    updatedAt: Date.parse(m.updated_at) || Date.now(),
  }
}

function colorFor(match: RemoteMatch, playerId: string): MatchColor {
  return match.whiteId === playerId ? 'w' : 'b'
}

function opponentFor(match: RemoteMatch, playerId: string) {
  return match.whiteId === playerId
    ? { name: match.blackName, rating: match.blackRating }
    : { name: match.whiteName, rating: match.whiteRating }
}

function authArgs(playerId: string) {
  return {
    p_player_id: playerId,
    p_secret: getPlayerSecret(),
  }
}

export async function sbFindMatch(input: {
  playerId: string
  name: string
  rating: number
}) {
  const sb = tryCreateClient()
  if (!sb) return null
  const { data, error } = await sb.rpc('battle_find_match', {
    ...authArgs(input.playerId),
    p_name: input.name,
    p_rating: input.rating,
  })
  if (error || !data) return null
  const payload = data as { state?: string; match?: DbMatch; error?: string }
  if (payload.error === 'unauthorized') return null
  if (payload.state === 'matched' && payload.match) {
    const match = toRemote(payload.match)
    return {
      state: 'matched' as const,
      match,
      color: colorFor(match, input.playerId),
      opponent: opponentFor(match, input.playerId),
    }
  }
  if (payload.state === 'queued') return { state: 'queued' as const }
  return null
}

export async function sbLeaveQueue(playerId: string) {
  const sb = tryCreateClient()
  if (!sb) return
  await sb.rpc('battle_leave_queue', authArgs(playerId))
}

export async function sbJoinRoom(input: {
  playerId: string
  name: string
  rating: number
  roomCode: string
}) {
  const sb = tryCreateClient()
  if (!sb) return null
  const { data, error } = await sb.rpc('battle_join_room', {
    ...authArgs(input.playerId),
    p_name: input.name,
    p_rating: input.rating,
    p_room_code: input.roomCode,
  })
  if (error || !data) return null
  const payload = data as {
    state?: string
    match?: DbMatch
    roomCode?: string
    error?: string
  }
  if (payload.error) return { state: 'error' as const, error: payload.error }
  if (payload.state === 'matched' && payload.match) {
    const match = toRemote(payload.match)
    return {
      state: 'matched' as const,
      match,
      color: colorFor(match, input.playerId),
      opponent: opponentFor(match, input.playerId),
    }
  }
  if (payload.state === 'queued') {
    return { state: 'queued' as const, roomCode: payload.roomCode ?? input.roomCode }
  }
  return null
}

export type LobbyRoom = {
  roomCode: string
  hostName: string
  hostRating: number
  joinedAt: string
}

export async function sbListRooms(limit = 24): Promise<LobbyRoom[]> {
  const sb = tryCreateClient()
  if (!sb) return []
  const { data, error } = await sb.rpc('battle_list_rooms', { p_limit: limit })
  if (error || !data) return []
  const payload = data as {
    ok?: boolean
    rooms?: Array<{
      room_code?: string
      host_name?: string
      host_rating?: number
      joined_at?: string
    }> | null
  }
  const rows = Array.isArray(payload?.rooms) ? payload.rooms : []
  return rows
    .filter((r) => r.room_code && String(r.room_code).length >= 4)
    .map((r) => ({
      roomCode: String(r.room_code).toUpperCase(),
      hostName: String(r.host_name || 'Host').slice(0, 24),
      hostRating: Math.round(Number(r.host_rating) || 1000),
      joinedAt: String(r.joined_at || new Date().toISOString()),
    }))
}

export async function sbAbortMatch(playerId: string) {
  const sb = tryCreateClient()
  if (!sb) return
  await sb.rpc('battle_abort_match', authArgs(playerId))
}

export async function sbGetActiveMatch(playerId: string) {
  const sb = tryCreateClient()
  if (!sb) return null
  const { data, error } = await sb.rpc('battle_get_active', authArgs(playerId))
  if (error || !data) return null
  const payload = data as { state?: string; match?: DbMatch; error?: string }
  if (payload.error || payload.state !== 'matched' || !payload.match) return null
  const match = toRemote(payload.match)
  return {
    state: 'matched' as const,
    match,
    color: colorFor(match, playerId),
    opponent: opponentFor(match, playerId),
  }
}

export async function sbFetchMatch(matchId: string, playerId: string) {
  const sb = tryCreateClient()
  if (!sb) return null
  const { data, error } = await sb.rpc('battle_get_match', {
    p_match_id: matchId,
    ...authArgs(playerId),
  })
  if (error || !data) return null
  const payload = data as { match?: DbMatch; error?: string }
  if (!payload.match) return null
  return { match: toRemote(payload.match) }
}

export async function sbPushMove(input: {
  matchId: string
  playerId: string
  from: string
  to: string
  fen: string
  status?: RemoteMatch['status']
}) {
  const sb = tryCreateClient()
  if (!sb) return null
  // Edge Function validates legality with chess.js; never send client FEN.
  const { data, error } = await sb.functions.invoke('battle-push-move', {
    body: {
      matchId: input.matchId,
      playerId: input.playerId,
      secret: getPlayerSecret(),
      from: input.from,
      to: input.to,
    },
  })
  if (error || !data) return null
  const payload = data as { match?: DbMatch; error?: string }
  if (!payload.match) return null
  return { match: toRemote(payload.match) }
}

/** Realtime needs table SELECT; we keep matches RPC-only, so poll instead. */
export function subscribeMatch(
  _matchId: string,
  _onRow: (match: RemoteMatch) => void,
) {
  return () => {}
}
