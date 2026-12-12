import type { Plugin } from 'vite'
import {
  abortMatch,
  applyMove,
  getMatch,
  getStatus,
  joinQueue,
  leaveQueue,
} from './matchStore.ts'

function readJson(req: import('http').IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (c) => chunks.push(c))
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8')
        resolve(raw ? JSON.parse(raw) : {})
      } catch (e) {
        reject(e)
      }
    })
    req.on('error', reject)
  })
}

function send(res: import('http').ServerResponse, status: number, body: unknown) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(body))
}

function allowWrite(req: import('http').IncomingMessage) {
  const site = req.headers['sec-fetch-site']
  if (site === undefined) return true
  return site === 'same-origin' || site === 'none'
}

export function matchmakingPlugin(): Plugin {
  return {
    name: 'battleboard-matchmaking',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url ?? ''
        if (!url.startsWith('/api/match')) return next()

        try {
          if (req.method === 'POST' && url.startsWith('/api/match/join')) {
            if (!allowWrite(req)) return send(res, 403, { error: 'forbidden' })
            const body = (await readJson(req)) as {
              playerId?: string
              name?: string
              rating?: number
            }
            if (!body.playerId || !body.name) {
              return send(res, 400, { error: 'playerId and name required' })
            }
            const result = joinQueue({
              playerId: body.playerId,
              name: String(body.name).slice(0, 24),
              rating: Number(body.rating) || 1000,
            })
            return send(res, 200, result)
          }

          if (req.method === 'POST' && url.startsWith('/api/match/leave')) {
            if (!allowWrite(req)) return send(res, 403, { error: 'forbidden' })
            const body = (await readJson(req)) as { playerId?: string }
            if (body.playerId) leaveQueue(body.playerId)
            return send(res, 200, { ok: true })
          }

          if (req.method === 'POST' && url.startsWith('/api/match/abort')) {
            if (!allowWrite(req)) return send(res, 403, { error: 'forbidden' })
            const body = (await readJson(req)) as { playerId?: string }
            if (body.playerId) abortMatch(body.playerId)
            return send(res, 200, { ok: true })
          }

          if (req.method === 'POST' && url.startsWith('/api/match/move')) {
            if (!allowWrite(req)) return send(res, 403, { error: 'forbidden' })
            const body = (await readJson(req)) as {
              matchId?: string
              playerId?: string
              from?: string
              to?: string
              fen?: string
              status?: 'active' | 'white_win' | 'black_win' | 'draw' | 'aborted'
            }
            if (!body.matchId || !body.playerId || !body.from || !body.to || !body.fen) {
              return send(res, 400, { error: 'invalid move' })
            }
            const match = applyMove({
              matchId: body.matchId,
              playerId: body.playerId,
              from: body.from,
              to: body.to,
              fen: body.fen,
              status: body.status,
            })
            if (!match) return send(res, 409, { error: 'cannot apply move' })
            return send(res, 200, { match })
          }

          if (req.method === 'GET' && url.startsWith('/api/match/status')) {
            const q = new URL(url, 'http://local')
            const playerId = q.searchParams.get('playerId')
            if (!playerId) return send(res, 400, { error: 'playerId required' })
            return send(res, 200, getStatus(playerId))
          }

          if (req.method === 'GET' && url.startsWith('/api/match/state')) {
            const q = new URL(url, 'http://local')
            const matchId = q.searchParams.get('matchId')
            if (!matchId) return send(res, 400, { error: 'matchId required' })
            const match = getMatch(matchId)
            if (!match) return send(res, 404, { error: 'not found' })
            return send(res, 200, { match })
          }

          return send(res, 404, { error: 'not found' })
        } catch (e) {
          return send(res, 500, { error: e instanceof Error ? e.message : 'error' })
        }
      })
    },
  }
}
