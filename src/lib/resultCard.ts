import { Chess, type Square } from 'chess.js'
import type { LastMove, PieceColor, PieceType } from './types'
import { getSkin, type SkinId } from './skins'

const SETS: Record<SkinId, string> = {
  mac1988: 'fantasy',
  pixel: 'pixel',
  slime: 'horsey',
  default: 'california',
  classic: 'merida',
  anime: 'spatial',
  adult: 'merida',
}

export type ResultCardInput = {
  fen: string
  orientation: PieceColor
  skinId: SkinId
  lastMove?: LastMove | null
  brand: string
  headline: string
  sub?: string
}

function load(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image(240, 240)
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

/** 끝난 판을 그대로 담은 1080x1080 결과 그림 */
export async function renderResultCard(input: ResultCardInput): Promise<Blob> {
  const S = 1080
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = S
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas')
  const vars = getSkin(input.skinId).vars
  const v = (key: string, fallback: string) => vars[key] || fallback
  const chess = new Chess(input.fen)
  const cells = chess.board().flat().filter((c) => c !== null)
  const set = SETS[input.skinId] ?? 'fantasy'
  const art = new Map<string, HTMLImageElement | null>()
  const FONT = '"Black Han Sans", "Outfit", sans-serif'
  await Promise.all([
    ...[...new Set(cells.map((c) => `${c.color}${c.type.toUpperCase()}`))].map(async (k) => {
      art.set(k, await load(`/pieces/${set}/${k}.svg`))
    }),
    document.fonts.load(`120px ${FONT}`, input.brand + input.headline + (input.sub ?? '')).catch(() => []),
  ])

  ctx.fillStyle = v('--ink', '#0a0c08')
  ctx.fillRect(0, 0, S, S)
  const glow = ctx.createRadialGradient(S / 2, S * 0.45, 100, S / 2, S * 0.45, 760)
  glow.addColorStop(0, v('--ember', '#ff7a18'))
  glow.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.globalAlpha = 0.5
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, S, S)
  ctx.globalAlpha = 1

  const cell = 106
  const board = cell * 8
  const x0 = (S - board) / 2
  const y0 = 118
  ctx.fillStyle = '#23140c'
  ctx.fillRect(x0 - 18, y0 - 18, board + 36, board + 36)
  const flip = input.orientation === 'b'
  const at = (sq: string) => {
    const f = sq.charCodeAt(0) - 97
    const r = Number(sq[1]) - 1
    return { x: x0 + (flip ? 7 - f : f) * cell, y: y0 + (flip ? r : 7 - r) * cell }
  }
  for (let r = 0; r < 8; r++)
    for (let f = 0; f < 8; f++) {
      ctx.fillStyle = (r + f) % 2 ? v('--board-dark', '#4a3420') : v('--board-light', '#c4a574')
      ctx.fillRect(x0 + f * cell, y0 + r * cell, cell, cell)
    }
  if (input.lastMove) {
    ctx.fillStyle = 'rgba(255,196,48,0.5)'
    for (const sq of [input.lastMove.from, input.lastMove.to]) {
      const p = at(sq)
      ctx.fillRect(p.x, p.y, cell, cell)
    }
  }
  for (const c of cells) {
    const p = at(c.square as Square)
    if (c.type === 'k' && c.color === chess.turn() && chess.isCheck()) {
      ctx.fillStyle = 'rgba(224,32,32,0.75)'
      ctx.fillRect(p.x, p.y, cell, cell)
    }
    const img = art.get(`${c.color}${(c.type as PieceType).toUpperCase()}`)
    if (img) ctx.drawImage(img, p.x + 7, p.y + 7, cell - 14, cell - 14)
  }

  const shade = ctx.createLinearGradient(0, S * 0.52, 0, S)
  shade.addColorStop(0, 'rgba(8,6,4,0)')
  shade.addColorStop(1, 'rgba(8,6,4,0.94)')
  ctx.fillStyle = shade
  ctx.fillRect(0, S * 0.52, S, S * 0.48)

  const put = (text: string, y: number, size: number, fill: string) => {
    ctx.font = `${size}px ${FONT}`
    while (ctx.measureText(text).width > S - 100 && size > 24) ctx.font = `${(size -= 4)}px ${FONT}`
    ctx.textAlign = 'center'
    ctx.lineJoin = 'round'
    ctx.lineWidth = size * 0.2
    ctx.strokeStyle = '#1c0f07'
    ctx.strokeText(text, S / 2, y)
    ctx.fillStyle = fill
    ctx.fillText(text, S / 2, y)
  }
  put(input.brand, 76, 58, '#ffffff')
  put(input.headline, input.sub ? 900 : 950, 190, '#ffffff')
  if (input.sub) put(input.sub, 984, 70, v('--brass', '#c8f06a'))
  put('chess.funnyfunny.cloud', 1048, 36, '#ffffff')

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('export'))), 'image/png'),
  )
}
