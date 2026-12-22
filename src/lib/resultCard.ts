import { Chess, type Square } from 'chess.js'
import type { LastMove, PieceColor, PieceType } from './types'
import { getSkin, type SkinId } from './skins'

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
  const skin = getSkin(input.skinId)
  const chess = new Chess(input.fen)
  const cells = chess.board().flat().filter((c) => c !== null)
  const art = new Map<string, HTMLImageElement | null>()
  const FONT = '"Black Han Sans", sans-serif'
  await Promise.all([
    ...[...new Set(cells.map((c) => `${c.color}${c.type.toUpperCase()}`))].map(async (k) => {
      art.set(k, await load(`/pieces/${skin.set}/${k}.svg`))
    }),
    document.fonts.load(`120px ${FONT}`, input.brand + input.headline + (input.sub ?? '')).catch(() => []),
  ])

  // Blue corner against red corner, like the poster on the home screen.
  ctx.fillStyle = '#2857c5'
  ctx.fillRect(0, 0, S, S)
  ctx.fillStyle = '#e4412f'
  ctx.beginPath()
  ctx.moveTo(S * 0.6, 0)
  ctx.lineTo(S, 0)
  ctx.lineTo(S, S)
  ctx.lineTo(S * 0.4, S)
  ctx.fill()

  const cell = 106
  const board = cell * 8
  const x0 = (S - board) / 2
  const y0 = 118
  ctx.fillStyle = skin.frame
  ctx.fillRect(x0 - 18, y0 - 18, board + 36, board + 36)
  const flip = input.orientation === 'b'
  const at = (sq: string) => {
    const f = sq.charCodeAt(0) - 97
    const r = Number(sq[1]) - 1
    return { x: x0 + (flip ? 7 - f : f) * cell, y: y0 + (flip ? r : 7 - r) * cell }
  }
  for (let r = 0; r < 8; r++)
    for (let f = 0; f < 8; f++) {
      ctx.fillStyle = (r + f) % 2 ? skin.dark : skin.light
      ctx.fillRect(x0 + f * cell, y0 + r * cell, cell, cell)
    }
  if (input.lastMove) {
    ctx.fillStyle = 'rgba(255,203,61,0.6)'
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
  shade.addColorStop(0, 'rgba(27,23,33,0)')
  shade.addColorStop(1, 'rgba(27,23,33,0.94)')
  ctx.fillStyle = shade
  ctx.fillRect(0, S * 0.52, S, S * 0.48)

  const put = (text: string, y: number, size: number, fill: string) => {
    ctx.font = `${size}px ${FONT}`
    while (ctx.measureText(text).width > S - 100 && size > 24) ctx.font = `${(size -= 4)}px ${FONT}`
    ctx.textAlign = 'center'
    ctx.lineJoin = 'round'
    ctx.lineWidth = size * 0.2
    ctx.strokeStyle = '#1b1721'
    ctx.strokeText(text, S / 2, y)
    ctx.fillStyle = fill
    ctx.fillText(text, S / 2, y)
  }
  put(input.brand, 76, 58, '#ffcb3d')
  put(input.headline, input.sub ? 900 : 950, 190, '#ffffff')
  if (input.sub) put(input.sub, 984, 70, '#ffcb3d')
  put('chess.funnyfunny.cloud', 1048, 36, '#ffffff')

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('export'))), 'image/png'),
  )
}

/** Full moves played: the FEN counter only goes up after Black has moved. */
export function movesPlayed(fen: string) {
  const [, turn, , , , full] = fen.split(' ')
  return Number(full) - (turn === 'w' ? 1 : 0)
}
