import { tryCreateClient } from './supabase/client'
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

export async function sbFindMatch(input: {
  playerId: string
  name: string
  rating: number
}) {
  const sb = tryCreateClient()
  if (!sb) return null
  const { data, error } = await sb.rpc('battle_find_match', {
    p_player_id: input.playerId,
    p_name: input.name,
    p_rating: input.rating,
  })
  if (error || !data) return null
  const payload = data as { state?: string; match?: DbMatch }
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
  await sb.rpc('battle_leave_queue', { p_player_id: playerId })
}

export async function sbGetActiveMatch(playerId: string) {
  const sb = tryCreateClient()
  if (!sb) return null
  const { data, error } = await sb
    .from('battle_matches')
    .select('*')
    .eq('status', 'active')
    .or(`white_id.eq.${playerId},black_id.eq.${playerId}`)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error || !data) return null
  const match = toRemote(data as DbMatch)
  return {
    state: 'matched' as const,
    match,
    color: colorFor(match, playerId),
    opponent: opponentFor(match, playerId),
  }
}

export async function sbFetchMatch(matchId: string) {
  const sb = tryCreateClient()
  if (!sb) return null
  const { data, error } = await sb
    .from('battle_matches')
    .select('*')
    .eq('id', matchId)
    .maybeSingle()
  if (error || !data) return null
  return { match: toRemote(data as DbMatch) }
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
  const { data, error } = await sb.rpc('battle_push_move', {
    p_match_id: input.matchId,
    p_player_id: input.playerId,
    p_from: input.from,
    p_to: input.to,
    p_fen: input.fen,
    p_status: input.status ?? null,
  })
  if (error || !data) return null
  const payload = data as { match?: DbMatch; error?: string }
  if (!payload.match) return null
  return { match: toRemote(payload.match) }
}

export function subscribeMatch(
  matchId: string,
  onRow: (match: RemoteMatch) => void,
) {
  const sb = tryCreateClient()
  if (!sb) return () => {}
  const channel = sb
    .channel(`battle-match-${matchId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'battle_matches',
        filter: `id=eq.${matchId}`,
      },
      (payload) => {
        const row = (payload.new || payload.old) as DbMatch | undefined
        if (row && row.id) onRow(toRemote(row))
      },
    )
    .subscribe()
  return () => {
    void sb.removeChannel(channel)
  }
}
