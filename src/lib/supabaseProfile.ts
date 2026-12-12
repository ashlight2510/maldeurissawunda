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
