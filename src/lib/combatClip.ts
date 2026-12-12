import type { PieceColor, PieceType } from './types'
import type { SkinId } from './skins'
import { getSkin } from './skins'

const PIECE_FILE: Record<PieceType, string> = {
  p: 'P',
  n: 'N',
  b: 'B',
  r: 'R',
  q: 'Q',
  k: 'K',
}

const OPEN_SET: Partial<Record<SkinId, string>> = {
  mac1988: 'fantasy',
  pixel: 'pixel',
  classic: 'merida',
  default: 'california',
  anime: 'spatial',
  slime: 'horsey',
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

function pieceSrc(skinId: SkinId, color: PieceColor, type: PieceType) {
  if (skinId === 'adult') return null
  const set = OPEN_SET[skinId] ?? 'fantasy'
  return `/pieces/${set}/${color}${PIECE_FILE[type]}.svg`
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function drawFallbackPiece(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: PieceColor,
  type: PieceType,
  accent: string,
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.fillStyle = color === 'w' ? '#f4f0e8' : '#1c1410'
  ctx.strokeStyle = accent
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.arc(size / 2, size * 0.38, size * 0.22, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  ctx.fillRect(size * 0.28, size * 0.5, size * 0.44, size * 0.32)
  ctx.font = `700 ${Math.floor(size * 0.22)}px sans-serif`
  ctx.fillStyle = accent
  ctx.textAlign = 'center'
  ctx.fillText(type.toUpperCase(), size / 2, size * 0.72)
  ctx.restore()
}

export type CombatClipInput = {
  skinId: SkinId
  attacker: { type: PieceType; color: PieceColor }
  defender: { type: PieceType; color: PieceColor }
  brand: string
  subtitle: string
}

/** Vertical 9:16 combat teaser as WebM (or downloadable fallback). */
export async function renderCombatClip(input: CombatClipInput): Promise<Blob> {
  const skin = getSkin(input.skinId)
  const W = 720
  const H = 1280
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas')

  const atkSrc = pieceSrc(input.skinId, input.attacker.color, input.attacker.type)
  const defSrc = pieceSrc(input.skinId, input.defender.color, input.defender.type)
  const [atkImg, defImg] = await Promise.all([
    atkSrc ? loadImage(atkSrc) : Promise.resolve(null),
    defSrc ? loadImage(defSrc) : Promise.resolve(null),
  ])

  const stream = canvas.captureStream(30)
  const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : MediaRecorder.isTypeSupported('video/webm')
      ? 'video/webm'
      : ''
  if (!mime) {
    // Still image fallback
    paintFrame(ctx, {
      t: 1,
      W,
      H,
      skin,
      input,
      atkImg,
      defImg,
    })
    const png = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png'),
    )
    if (!png) throw new Error('export')
    return png
  }

  const chunks: BlobPart[] = []
  const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 2_500_000 })
  recorder.ondataavailable = (e) => {
    if (e.data.size) chunks.push(e.data)
  }

  const durationMs = 2200
  const started = performance.now()
  recorder.start(100)

  await new Promise<void>((resolve) => {
    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / durationMs)
      paintFrame(ctx, { t, W, H, skin, input, atkImg, defImg })
      if (t < 1) requestAnimationFrame(tick)
      else resolve()
    }
    requestAnimationFrame(tick)
  })

  await new Promise<void>((resolve) => {
    recorder.onstop = () => resolve()
    recorder.stop()
  })

  return new Blob(chunks, { type: mime })
}

function paintFrame(
  ctx: CanvasRenderingContext2D,
  args: {
    t: number
    W: number
    H: number
    skin: ReturnType<typeof getSkin>
    input: CombatClipInput
    atkImg: HTMLImageElement | null
    defImg: HTMLImageElement | null
  },
) {
  const { t, W, H, skin, input, atkImg, defImg } = args
  const ink = skin.vars['--ink'] || '#0a0c08'
  const ember = skin.vars['--ember'] || '#ff7a18'
  const brass = skin.vars['--brass'] || '#c8f06a'
  const parchment = skin.vars['--parchment'] || '#e8f5c8'

  const g = ctx.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, ink)
  g.addColorStop(0.45, skin.vars['--ink-soft'] || ink)
  g.addColorStop(1, ink)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)

  // Atmosphere orbs
  ctx.fillStyle = ember
  ctx.globalAlpha = 0.18
  ctx.beginPath()
  ctx.arc(W * 0.2, H * 0.25, 160, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = brass
  ctx.beginPath()
  ctx.arc(W * 0.85, H * 0.7, 180, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 1

  // Stage card
  const cardX = 48
  const cardY = H * 0.28
  const cardW = W - 96
  const cardH = H * 0.34
  ctx.fillStyle = 'rgba(0,0,0,0.35)'
  roundRect(ctx, cardX, cardY, cardW, cardH, 28)
  ctx.fill()
  ctx.strokeStyle = brass
  ctx.globalAlpha = 0.55
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.globalAlpha = 1

  // Title
  ctx.fillStyle = brass
  ctx.font = '700 42px Cinzel, serif'
  ctx.textAlign = 'center'
  ctx.fillText(input.brand.slice(0, 18), W / 2, 150)
  ctx.fillStyle = parchment
  ctx.font = '500 28px Outfit, sans-serif'
  ctx.fillText(skin.combatTitle, W / 2, 200)
  ctx.fillStyle = 'rgba(255,255,255,0.7)'
  ctx.font = '400 22px Outfit, sans-serif'
  ctx.fillText(input.subtitle.slice(0, 36), W / 2, 245)

  const size = 180
  const midY = cardY + cardH / 2 - size / 2
  const ease = t < 0.45 ? t / 0.45 : 1
  const clash = t > 0.45 && t < 0.7 ? (t - 0.45) / 0.25 : t >= 0.7 ? 1 : 0
  const atkX = 90 + ease * 110 + clash * 40
  const defX = W - 90 - size - ease * 110 - clash * 40
  const atkRot = (-8 + clash * 18) * (Math.PI / 180)
  const defRot = (8 - clash * 24) * (Math.PI / 180)
  const defAlpha = t > 0.72 ? Math.max(0, 1 - (t - 0.72) / 0.28) : 1

  const drawPiece = (
    img: HTMLImageElement | null,
    x: number,
    y: number,
    rot: number,
    alpha: number,
    color: PieceColor,
    type: PieceType,
  ) => {
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.translate(x + size / 2, y + size / 2)
    ctx.rotate(rot)
    if (img) ctx.drawImage(img, -size / 2, -size / 2, size, size)
    else drawFallbackPiece(ctx, -size / 2, -size / 2, size, color, type, ember)
    ctx.restore()
  }

  drawPiece(atkImg, atkX, midY, atkRot, 1, input.attacker.color, input.attacker.type)
  drawPiece(defImg, defX, midY, defRot, defAlpha, input.defender.color, input.defender.type)

  if (clash > 0.2) {
    ctx.fillStyle = ember
    ctx.globalAlpha = 0.35 + clash * 0.4
    ctx.beginPath()
    ctx.arc(W / 2, midY + size / 2, 28 + clash * 40, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.fillStyle = parchment
    ctx.font = '800 48px Cinzel, serif'
    ctx.fillText(skin.combat.fxGlyph || '⚔', W / 2, midY + size / 2 + 16)
  }

  ctx.fillStyle = 'rgba(255,255,255,0.55)'
  ctx.font = '500 20px Outfit, sans-serif'
  ctx.fillText('chess.funnyfunny.cloud', W / 2, H - 80)
}

export async function shareOrDownloadClip(
  blob: Blob,
  filename: string,
  mode: 'share' | 'download' = 'share',
) {
  const file = new File([blob], filename, { type: blob.type || 'video/webm' })
  if (mode === 'share') {
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'Pieces Fight',
          text: '말들이싸운다 전투 클립',
        })
        return 'shared' as const
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return 'failed' as const
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
  return 'downloaded' as const
}
