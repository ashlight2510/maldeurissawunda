import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1'
import { Chess } from 'https://esm.sh/chess.js@1.4.0'

const SQUARE = /^[a-h][1-8]$/

async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('')
}

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers':
        'authorization, x-client-info, apikey, content-type',
    },
  })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return json(204, {})
  }
  if (req.method !== 'POST') {
    return json(405, { error: 'method_not_allowed' })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!supabaseUrl || !serviceKey) {
    return json(500, { error: 'misconfigured' })
  }

  let body: {
    matchId?: string
    playerId?: string
    secret?: string
    from?: string
    to?: string
  }
  try {
    body = await req.json()
  } catch {
    return json(400, { error: 'invalid_json' })
  }

  const matchId = body.matchId?.trim()
  const playerId = body.playerId?.trim()
  const secret = body.secret?.trim()
  const from = body.from?.trim()
  const to = body.to?.trim()

  if (!matchId || !playerId || !from || !to) {
    return json(400, { error: 'missing_fields' })
  }
  if (playerId.length < 8) {
    return json(401, { error: 'unauthorized' })
  }
  if (!SQUARE.test(from) || !SQUARE.test(to) || from === to) {
    return json(400, { error: 'bad_square' })
  }

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  let authorized = false

  // Google / Supabase Auth: bearer JWT subject must match playerId.
  const authHeader = req.headers.get('Authorization')
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
  if (authHeader && anonKey) {
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false, autoRefreshToken: false },
    })
    const { data: userData } = await userClient.auth.getUser()
    if (userData.user?.id === playerId) {
      authorized = true
    }
  }

  if (!authorized) {
    if (!secret || secret.length < 16) {
      return json(401, { error: 'unauthorized' })
    }
    const expected = await sha256Hex(`${secret}:${playerId}`)
    const { data: secretRow, error: secretErr } = await admin
      .from('battle_player_secrets')
      .select('secret_hash')
      .eq('player_id', playerId)
      .maybeSingle()

    if (secretErr || !secretRow || secretRow.secret_hash !== expected) {
      return json(401, { error: 'unauthorized' })
    }
  }

  const { data: match, error: matchErr } = await admin
    .from('battle_matches')
    .select('*')
    .eq('id', matchId)
    .maybeSingle()

  if (matchErr || !match) {
    return json(404, { error: 'not_found' })
  }
  if (match.status !== 'active') {
    return json(409, { error: 'not_active', match })
  }
  if (match.white_id !== playerId && match.black_id !== playerId) {
    return json(403, { error: 'forbidden' })
  }

  let chess: Chess
  try {
    chess = new Chess(match.fen)
  } catch {
    return json(409, { error: 'bad_position' })
  }

  const turn = chess.turn()
  const expectedSide = match.white_id === playerId ? 'w' : 'b'
  if (turn !== expectedSide) {
    return json(409, { error: 'not_your_turn', match })
  }

  const moved = chess.move({ from, to, promotion: 'q' })
  if (!moved) {
    return json(409, { error: 'illegal_move' })
  }

  let status: string = 'active'
  if (chess.isCheckmate()) {
    status = turn === 'w' ? 'white_win' : 'black_win'
  } else if (
    chess.isDraw() ||
    chess.isStalemate() ||
    chess.isThreefoldRepetition() ||
    chess.isInsufficientMaterial()
  ) {
    status = 'draw'
  }

  const { data: updated, error: updateErr } = await admin
    .from('battle_matches')
    .update({
      fen: chess.fen(),
      last_from: from,
      last_to: to,
      status,
      updated_at: new Date().toISOString(),
    })
    .eq('id', matchId)
    .eq('status', 'active')
    .select('*')
    .maybeSingle()

  if (updateErr || !updated) {
    return json(409, { error: 'update_failed' })
  }

  return json(200, { match: updated })
})
