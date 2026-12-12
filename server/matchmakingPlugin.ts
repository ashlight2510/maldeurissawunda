import type { Plugin } from 'vite'
import {
  abortMatch,
  applyMove,
  getMatchForPlayer,
  getStatus,
  joinQueue,
  joinRoom,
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

/** Same-origin writes only; missing Sec-Fetch-Site requires a non-null Origin. */
function allowWrite(req: import('http').IncomingMessage) {
  const site = req.headers['sec-fetch-site']
  if (site === 'same-origin' || site === 'none') return true
  if (site !== undefined) return false
  const origin = req.headers['origin']
  if (!origin || origin === 'null') return false
  return true
}

type AuthBody = { playerId?: string; secret?: string; matchId?: string }

function readSecret(
  req: import('http').IncomingMessage,
  body: AuthBody,
): string | null {
  const header = req.headers['x-player-secret']
  const fromHeader = Array.isArray(header) ? header[0] : header
  const secret = (fromHeader || body.secret || '').trim()
  return secret.length >= 16 ? secret : null
}

export function matchmakingPlugin(): Plugin {
  return {
    name: 'battleboard-matchmaking',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = (req.url ?? '').split('?')[0] ?? ''
        if (!url.startsWith('/api/match')) return next()

        try {
          if (req.method === 'POST' && url === '/api/match/join') {
            if (!allowWrite(req)) return send(res, 403, { error: 'forbidden' })
            const body = (await readJson(req)) as AuthBody & {
              name?: string
              rating?: number
            }
            const secret = readSecret(req, body)
            if (!body.playerId || !body.name || !secret) {
              return send(res, 400, { error: 'playerId, name, and secret required' })
            }
            const result = joinQueue(
              {
                playerId: body.playerId,
                name: String(body.name).slice(0, 24),
                rating: Number(body.rating) || 1000,
              },
              secret,
            )
            if ('error' in result) return send(res, 401, result)
            return send(res, 200, result)
          }

          if (req.method === 'POST' && url === '/api/match/leave') {
            if (!allowWrite(req)) return send(res, 403, { error: 'forbidden' })
            const body = (await readJson(req)) as AuthBody
            const secret = readSecret(req, body)
            if (!body.playerId || !secret) {
              return send(res, 400, { error: 'playerId and secret required' })
            }
            if (!leaveQueue(body.playerId, secret)) {
              return send(res, 401, { error: 'unauthorized' })
            }
            return send(res, 200, { ok: true })
          }

          if (req.method === 'POST' && url === '/api/match/abort') {
            if (!allowWrite(req)) return send(res, 403, { error: 'forbidden' })
            const body = (await readJson(req)) as AuthBody
            const secret = readSecret(req, body)
            if (!body.playerId || !secret) {
              return send(res, 400, { error: 'playerId and secret required' })
            }
            if (!abortMatch(body.playerId, secret)) {
              return send(res, 401, { error: 'unauthorized' })
            }
            return send(res, 200, { ok: true })
          }

          if (req.method === 'POST' && url === '/api/match/room') {
            if (!allowWrite(req)) return send(res, 403, { error: 'forbidden' })
            const body = (await readJson(req)) as AuthBody & {
              name?: string
              rating?: number
              roomCode?: string
            }
            const secret = readSecret(req, body)
            if (!body.playerId || !body.name || !body.roomCode || !secret) {
              return send(res, 400, {
                error: 'playerId, name, roomCode, and secret required',
              })
            }
            const result = joinRoom(
              body.roomCode,
              {
                playerId: body.playerId,
                name: String(body.name).slice(0, 24),
                rating: Number(body.rating) || 1000,
              },
              secret,
            )
            if ('error' in result) {
              return send(res, result.error === 'unauthorized' ? 401 : 400, result)
            }
            return send(res, 200, result)
          }

          if (req.method === 'POST' && url === '/api/match/move') {
            if (!allowWrite(req)) return send(res, 403, { error: 'forbidden' })
            const body = (await readJson(req)) as AuthBody & {
              from?: string
              to?: string
            }
            const secret = readSecret(req, body)
            if (!body.matchId || !body.playerId || !body.from || !body.to || !secret) {
              return send(res, 400, { error: 'invalid move' })
            }
            const match = applyMove({
              matchId: body.matchId,
              playerId: body.playerId,
              secret,
              from: body.from,
              to: body.to,
            })
            if (!match) return send(res, 409, { error: 'cannot apply move' })
            return send(res, 200, { match })
          }

          if (req.method === 'POST' && url === '/api/match/status') {
            if (!allowWrite(req)) return send(res, 403, { error: 'forbidden' })
            const body = (await readJson(req)) as AuthBody
            const secret = readSecret(req, body)
            if (!body.playerId || !secret) {
              return send(res, 400, { error: 'playerId and secret required' })
            }
            const status = getStatus(body.playerId, secret)
            if ('error' in status) return send(res, 401, status)
            return send(res, 200, status)
          }

          if (req.method === 'POST' && url === '/api/match/state') {
            if (!allowWrite(req)) return send(res, 403, { error: 'forbidden' })
            const body = (await readJson(req)) as AuthBody
            const secret = readSecret(req, body)
            if (!body.matchId || !body.playerId || !secret) {
              return send(res, 400, { error: 'matchId, playerId, and secret required' })
            }
            const match = getMatchForPlayer(body.matchId, body.playerId, secret)
            if (!match) return send(res, 404, { error: 'not found' })
            return send(res, 200, { match })
          }

          return send(res, 404, { error: 'not found' })
        } catch {
          return send(res, 500, { error: 'internal_error' })
        }
      })
    },
  }
}
