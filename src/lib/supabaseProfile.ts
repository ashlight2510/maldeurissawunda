import { tryCreateClient } from './supabase/client'
import { getPlayerSecret } from './storage'

export type RemoteProfile = {
  playerId: string
  displayName: string
  rating: number
  games: number
}

type DbProfile = {
  player_id: string
  display_name: string
  rating: number
  games: number
}

function toRemote(p: DbProfile): RemoteProfile {
  return {
    playerId: p.player_id,
    displayName: p.display_name,
    rating: p.rating,
    games: p.games,
  }
}

export async function sbSyncProfile(input: {
  playerId: string
  name: string
  rating: number
  games: number
}): Promise<RemoteProfile | null> {
  const sb = tryCreateClient()
  if (!sb) return null
  const { data, error } = await sb.rpc('battle_sync_profile', {
    p_player_id: input.playerId,
    p_secret: getPlayerSecret(),
    p_name: input.name,
    p_rating: input.rating,
    p_games: input.games,
  })
  if (error || !data) return null
  const payload = data as { ok?: boolean; profile?: DbProfile; error?: string }
  if (!payload.ok || !payload.profile) return null
  return toRemote(payload.profile)
}

/** Authoritative Elo settle when an online ranked match is finished. */
export async function sbSettleRanked(input: {
  matchId: string
  playerId: string
}): Promise<{ rating: number; games: number; delta: number; result: string } | null> {
  const sb = tryCreateClient()
  if (!sb) return null
  const { data, error } = await sb.rpc('battle_settle_ranked', {
    p_match_id: input.matchId,
    p_player_id: input.playerId,
    p_secret: getPlayerSecret(),
  })
  if (error || !data) return null
  const payload = data as {
    ok?: boolean
    rating?: number
    games?: number
    delta?: number
    result?: string
  }
  if (!payload.ok || typeof payload.rating !== 'number') return null
  return {
    rating: Math.round(payload.rating),
    games: Math.max(0, Math.round(payload.games ?? 0)),
    delta: Math.round(payload.delta ?? 0),
    result: String(payload.result ?? ''),
  }
}

export async function sbGetProfile(playerId: string): Promise<RemoteProfile | null> {
  const sb = tryCreateClient()
  if (!sb) return null
  const { data, error } = await sb.rpc('battle_get_profile', {
    p_player_id: playerId,
    p_secret: getPlayerSecret(),
  })
  if (error || !data) return null
  const payload = data as { profile?: DbProfile; state?: string; error?: string }
  if (!payload.profile) return null
  return toRemote(payload.profile)
}

export type LeaderboardRow = {
  playerId: string
  displayName: string
  rating: number
  games: number
  rank: number
}

type DbLeaderRow = {
  player_id?: string
  display_name?: string
  rating?: number
  games?: number
}

/** Top Arena Score board. Returns [] when offline / RPC missing. */
export async function sbGetLeaderboard(limit = 20): Promise<LeaderboardRow[]> {
  const sb = tryCreateClient()
  if (!sb) return []
  const { data, error } = await sb.rpc('battle_leaderboard', {
    p_limit: limit,
  })
  if (error || !data) return []
  const payload = data as { ok?: boolean; rows?: DbLeaderRow[] | null }
  const rows = Array.isArray(payload?.rows) ? payload.rows : Array.isArray(data) ? (data as DbLeaderRow[]) : []
  return rows
    .filter((r) => typeof r.rating === 'number' && (r.display_name || r.player_id))
    .map((r, i) => ({
      playerId: String(r.player_id ?? `anon-${i}`),
      displayName: String(r.display_name || '도전자').slice(0, 24),
      rating: Math.round(Number(r.rating) || 0),
      games: Math.max(0, Math.round(Number(r.games) || 0)),
      rank: i + 1,
    }))
}
