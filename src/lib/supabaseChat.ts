import { tryCreateClient } from './supabase/client'
import { getPlayerSecret } from './storage'

export type RemoteChatMessage = {
  id: string
  matchId: string
  playerId: string
  body: string
  createdAt: number
}

type DbChat = {
  id: string
  match_id: string
  player_id: string
  body: string
  created_at: string
}

function toRemote(row: DbChat): RemoteChatMessage {
  return {
    id: row.id,
    matchId: row.match_id,
    playerId: row.player_id,
    body: row.body,
    createdAt: Date.parse(row.created_at) || Date.now(),
  }
}

export async function sbSendChat(input: {
  matchId: string
  playerId: string
  body: string
}): Promise<RemoteChatMessage | null> {
  const sb = tryCreateClient()
  if (!sb) return null
  const { data, error } = await sb.rpc('battle_send_chat', {
    p_match_id: input.matchId,
    p_player_id: input.playerId,
    p_secret: getPlayerSecret(),
    p_body: input.body,
  })
  if (error || !data) return null
  const payload = data as { message?: DbChat; error?: string }
  if (!payload.message) return null
  return toRemote(payload.message)
}

export async function sbListChat(input: {
  matchId: string
  playerId: string
  afterIso?: string | null
}): Promise<RemoteChatMessage[]> {
  const sb = tryCreateClient()
  if (!sb) return []
  const { data, error } = await sb.rpc('battle_list_chat', {
    p_match_id: input.matchId,
    p_player_id: input.playerId,
    p_secret: getPlayerSecret(),
    p_after: input.afterIso ?? null,
  })
  if (error || !data) return []
  const payload = data as { messages?: DbChat[]; error?: string }
  if (!payload.messages?.length) return []
  return payload.messages.map(toRemote)
}
