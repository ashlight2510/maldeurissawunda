import type { PieceColor, PieceType } from '../lib/types'
import type { SkinId } from '../lib/skins'
import { getSkin } from '../lib/skins'

type Props = {
  type: PieceType
  color: PieceColor
  skinId: SkinId
  className?: string
  fighting?: boolean
}

function geoFill(color: PieceColor) {
  return color === 'w'
    ? { body: '#f0f3f6', edge: '#8b949e', accent: '#58a6ff' }
    : { body: '#21262d', edge: '#58a6ff', accent: '#3d8bfd' }
}

function slimeFill(color: PieceColor) {
  return color === 'w'
    ? { body: '#9effe8', edge: '#2a8f88', accent: '#ff7eb6', eye: '#1a2433' }
    : { body: '#ff9ecd', edge: '#b03d78', accent: '#7dfff0', eye: '#1a2433' }
}

function chibiFill(color: PieceColor) {
  return color === 'w'
    ? { hair: '#ffe08a', skin: '#ffe0d2', dress: '#fff0fb', edge: '#c48bb0', accent: '#ff6ad5' }
    : { hair: '#6b3fa0', skin: '#f5c6b8', dress: '#2a1838', edge: '#ffd6f3', accent: '#ff6ad5' }
}

const ROLE_MARK: Record<PieceType, string> = {
  p: 'P',
  n: 'N',
  b: 'B',
  r: 'R',
  q: 'Q',
  k: 'K',
}

export function PieceGlyph({ type, color, skinId, className = '', fighting }: Props) {
  const style = getSkin(skinId).pieceStyle
  const shake = fighting ? 'animate-pulse' : ''
  const common = `drop-shadow-[0_4px_6px_rgba(0,0,0,0.35)] ${shake} ${className}`

  if (style === 'pixel') {
    return (
      <OpenPieceImg
        set="pixel"
        type={type}
        color={color}
        className={common.replace('drop-shadow-[0_4px_6px_rgba(0,0,0,0.35)]', '')}
      />
    )
  }
  if (style === 'slime') return <SlimePiece type={type} color={color} className={common} />
  if (style === 'geo') return <GeoPiece type={type} color={color} className={common} />
  if (style === 'classic') return <ClassicPiece type={type} color={color} className={common} />
  if (style === 'chibi') return <ChibiPiece type={type} color={color} className={common} />
  if (style === 'velvet') return <VelvetPiece type={type} color={color} className={common} />
  // Default / Arena Theater: Lichess Fantasy (GPL) — dramatic carved look
  return <OpenPieceImg set="fantasy" type={type} color={color} className={common} />
}

function SlimePiece({
  type,
  color,
  className,
}: {
  type: PieceType
  color: PieceColor
  className: string
}) {
  const fill = slimeFill(color)
  const hat =
    type === 'k'
      ? 'M22 18h20l-2-8h-4l-2 4-2-4h-4z'
      : type === 'q'
        ? 'M24 16c0-6 16-6 16 0l-2 6H26z'
        : type === 'r'
          ? 'M24 12h16v8H24z'
          : type === 'b'
            ? 'M32 8l6 12H26z'
            : type === 'n'
              ? 'M28 10l12 6-4 6-10-2z'
              : ''
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <ellipse cx="32" cy="54" rx="18" ry="4" fill={fill.edge} opacity="0.25" />
      <path
        d="M12 40c0-14 9-26 20-26s20 12 20 26c0 8-8 14-20 14S12 48 12 40z"
        fill={fill.body}
        stroke={fill.edge}
        strokeWidth="2"
      />
      <ellipse cx="32" cy="34" rx="10" ry="6" fill="#fff" opacity="0.35" />
      <circle cx="24" cy="36" r="3.2" fill={fill.eye} />
      <circle cx="40" cy="36" r="3.2" fill={fill.eye} />
      <circle cx="23" cy="35" r="1" fill="#fff" />
      <circle cx="39" cy="35" r="1" fill="#fff" />
      <path d="M26 44c2 3 10 3 12 0" stroke={fill.edge} strokeWidth="2" fill="none" strokeLinecap="round" />
      {hat && <path d={hat} fill={fill.accent} stroke={fill.edge} strokeWidth="1.2" />}
      <text
        x="32"
        y="58"
        textAnchor="middle"
        fontSize="8"
        fontFamily="Cinzel, serif"
        fill={fill.edge}
        opacity="0.7"
      >
        {ROLE_MARK[type]}
      </text>
    </svg>
  )
}

function GeoPiece({
  type,
  color,
  className,
}: {
  type: PieceType
  color: PieceColor
  className: string
}) {
  const fill = geoFill(color)
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect x="18" y="48" width="28" height="6" rx="1" fill={fill.edge} opacity="0.45" />
      {type === 'p' && (
        <>
          <circle cx="32" cy="24" r="9" fill={fill.body} stroke={fill.edge} />
          <rect x="24" y="32" width="16" height="16" fill={fill.body} stroke={fill.edge} />
        </>
      )}
      {type === 'n' && (
        <path
          d="M18 48l6-22 8-10 4 8 10 4v20z"
          fill={fill.body}
          stroke={fill.accent}
          strokeWidth="1.5"
        />
      )}
      {type === 'b' && (
        <>
          <polygon points="32,10 42,48 22,48" fill={fill.body} stroke={fill.accent} />
          <circle cx="32" cy="14" r="4" fill={fill.accent} />
        </>
      )}
      {type === 'r' && (
        <path
          d="M16 48h32v-8H16zm4-8h24V18H20zm2-14h6v-6h-6zm8 0h6v-6h-6zm8 0h6v-6h-6z"
          fill={fill.body}
          stroke={fill.accent}
        />
      )}
      {type === 'q' && (
        <path
          d="M16 48h32l-4-20 6-12-10 8-6-14-6 14-10-8 6 12z"
          fill={fill.body}
          stroke={fill.accent}
        />
      )}
      {type === 'k' && (
        <>
          <path d="M20 48h24l-4-24H24z" fill={fill.body} stroke={fill.accent} />
          <path d="M32 8v16M24 16h16" stroke={fill.accent} strokeWidth="3" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}

const PIECE_FILE: Record<PieceType, string> = {
  p: 'P',
  n: 'N',
  b: 'B',
  r: 'R',
  q: 'Q',
  k: 'K',
}

function OpenPieceImg({
  set,
  type,
  color,
  className,
}: {
  set: 'fantasy' | 'cburnett' | 'pixel'
  type: PieceType
  color: PieceColor
  className: string
}) {
  const src = `/pieces/${set}/${color}${PIECE_FILE[type]}.svg`
  const pixel = set === 'pixel' ? 'piece-pixel' : ''
  return (
    <img
      src={src}
      alt=""
      draggable={false}
      className={`object-contain select-none ${pixel} ${className}`}
    />
  )
}

function ClassicPiece({
  type,
  color,
  className,
}: {
  type: PieceType
  color: PieceColor
  className: string
}) {
  return <OpenPieceImg set="cburnett" type={type} color={color} className={className} />
}

function ChibiPiece({
  type,
  color,
  className,
}: {
  type: PieceType
  color: PieceColor
  className: string
}) {
  const fill = chibiFill(color)
  const hairExtra =
    type === 'q' || type === 'k'
      ? 'M18 28c-4-8 4-18 14-18 4 0 6 2 8 2s4-2 8-2c10 0 18 10 14 18'
      : 'M20 28c-2-8 6-16 12-16s14 8 12 16'
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <ellipse cx="32" cy="56" rx="14" ry="3" fill={fill.edge} opacity="0.25" />
      <path d="M22 40c0 10 4 16 10 16s10-6 10-16z" fill={fill.dress} stroke={fill.edge} />
      <circle cx="32" cy="26" r="12" fill={fill.skin} stroke={fill.edge} />
      <path d={hairExtra} fill={fill.hair} stroke={fill.edge} strokeWidth="1.2" />
      <circle cx="27" cy="27" r="1.6" fill="#402030" />
      <circle cx="37" cy="27" r="1.6" fill="#402030" />
      <path d="M28 33c2 2 6 2 8 0" stroke="#c48bb0" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      {(type === 'k' || type === 'q') && (
        <path d="M26 12l6-6 6 6-6 3z" fill={fill.accent} stroke={fill.edge} />
      )}
      {type === 'n' && (
        <path d="M40 18c6 0 10 6 8 10" stroke={fill.accent} strokeWidth="2" fill="none" />
      )}
      {type === 'r' && (
        <>
          <rect x="22" y="34" width="20" height="14" rx="1" fill={fill.accent} opacity="0.85" />
          <path d="M22 30h5v6h-5zm7 0h5v6h-5zm7 0h5v6h-5z" fill={fill.accent} />
        </>
      )}
      {type === 'b' && (
        <path d="M32 8l3 7h-6z" fill={fill.accent} stroke={fill.edge} />
      )}
      {type === 'p' && (
        <circle cx="46" cy="40" r="4" fill={fill.accent} opacity="0.85" />
      )}
      <text x="32" y="54" textAnchor="middle" fontSize="7" fill={fill.edge} opacity="0.8">
        {ROLE_MARK[type]}
      </text>
    </svg>
  )
}

function velvetFill(color: PieceColor) {
  return color === 'w'
    ? { skin: '#ffd0c4', silk: '#ffe6ee', edge: '#c47890', accent: '#ff3d7f', hair: '#3a1020' }
    : { skin: '#e8b4a8', silk: '#2a0f1a', edge: '#ffb0c8', accent: '#ff3d7f', hair: '#1a0810' }
}

/** Soft-NSFW silhouettes: each role reads instantly (pawn≠rook≠knight…). */
function VelvetPiece({
  type,
  color,
  className,
}: {
  type: PieceType
  color: PieceColor
  className: string
}) {
  const fill = velvetFill(color)
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <ellipse cx="32" cy="58" rx="15" ry="3" fill={fill.edge} opacity="0.3" />

      {type === 'p' && (
        <>
          {/* compact pawn — round head, short body, heart pin */}
          <path d="M26 46c0 8 3 12 6 12s6-4 6-12c3-1 4-6 2-9-3 1-6 1-8 0-2 3-1 7 0 9z" fill={fill.skin} stroke={fill.edge} />
          <path d="M25 44c2-3 5-4 7-4s5 1 7 4c-2 2-5 3-7 3s-5-1-7-3z" fill={fill.silk} stroke={fill.edge} />
          <circle cx="32" cy="28" r="9" fill={fill.skin} stroke={fill.edge} />
          <path d="M22 28c2-10 18-10 20 0-3-3-7-5-10-5s-7 2-10 5z" fill={fill.hair} stroke={fill.edge} />
          <circle cx="29" cy="29" r="1.2" fill="#402030" />
          <circle cx="35" cy="29" r="1.2" fill="#402030" />
          <path d="M30 33c1 1.4 3 1.4 4 0" stroke={fill.accent} strokeWidth="1.2" fill="none" strokeLinecap="round" />
          <path d="M42 40c1.2-1.6 3.6-1.6 4.8 0 1.2 1.6 0 3.8-2.4 5.6-2.4-1.8-3.6-4-2.4-5.6z" fill={fill.accent} />
        </>
      )}

      {type === 'n' && (
        <>
          {/* knight — mane / ear, lean side pose */}
          <path d="M22 48c-1 7 4 12 10 12s11-5 10-12c5-2 7-8 4-13-5 2-9 1-14-1-1 4 1 10 0 14z" fill={fill.skin} stroke={fill.edge} />
          <path d="M20 44c3-4 8-6 13-5 5 1 8 4 10 7-3 2-7 3-12 2s-9-2-11-4z" fill={fill.silk} stroke={fill.edge} />
          <circle cx="34" cy="24" r="10" fill={fill.skin} stroke={fill.edge} />
          <path d="M24 20c-2-8 8-16 16-12 4 2 6 8 4 12-4-2-8-4-12-3-3 1-6 2-8 3z" fill={fill.hair} stroke={fill.edge} />
          <path d="M44 14c4-1 8 4 6 9" stroke={fill.accent} strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <circle cx="31" cy="25" r="1.3" fill="#402030" />
          <circle cx="38" cy="24" r="1.3" fill="#402030" />
          <path d="M32 30c2 2 5 2 7 0" stroke={fill.accent} strokeWidth="1.3" fill="none" strokeLinecap="round" />
        </>
      )}

      {type === 'b' && (
        <>
          {/* bishop — tall mitre, slit dress */}
          <path d="M24 48c0 7 4 12 8 12s8-5 8-12c3-2 5-8 3-12-4 2-7 2-11 0-2 4 0 9 0 12z" fill={fill.skin} stroke={fill.edge} />
          <path d="M23 44c2-5 6-7 9-7s7 2 9 7c-2 3-6 4-9 4s-7-1-9-4z" fill={fill.silk} stroke={fill.edge} />
          <path d="M32 42v10" stroke={fill.accent} strokeWidth="1.6" opacity="0.7" />
          <circle cx="32" cy="22" r="9" fill={fill.skin} stroke={fill.edge} />
          <path d="M22 24c1-11 19-11 20 0-4-3-8-5-10-5s-6 2-10 5z" fill={fill.hair} stroke={fill.edge} />
          <path d="M28 6l4-4 4 4-1.5 10h-5z" fill={fill.accent} stroke={fill.edge} />
          <circle cx="32" cy="8" r="1.4" fill={fill.silk} />
          <circle cx="28" cy="23" r="1.2" fill="#402030" />
          <circle cx="36" cy="23" r="1.2" fill="#402030" />
          <path d="M29 28c1.5 1.8 4.5 1.8 6 0" stroke={fill.accent} strokeWidth="1.2" fill="none" strokeLinecap="round" />
        </>
      )}

      {type === 'r' && (
        <>
          {/* rook — broad tower shoulders, battlement crown — NOT a pawn */}
          <path d="M18 50h28v6H18z" fill={fill.silk} stroke={fill.edge} />
          <path d="M20 28h24v22H20z" fill={fill.skin} stroke={fill.edge} strokeWidth="1.3" />
          <path d="M20 28h24v8H20z" fill={fill.silk} opacity="0.85" />
          <path
            d="M18 18h6v10h-6zm8 0h6v10h-6zm8 0h6v10h-6zm8 0h6v10h-6z"
            fill={fill.accent}
            stroke={fill.edge}
          />
          <circle cx="28" cy="38" r="1.5" fill={fill.accent} />
          <circle cx="36" cy="38" r="1.5" fill={fill.accent} />
          <path d="M26 44h12" stroke={fill.accent} strokeWidth="1.5" strokeLinecap="round" />
          <text x="32" y="16" textAnchor="middle" fontSize="7" fontWeight="700" fill={fill.silk}>
            ♜
          </text>
        </>
      )}

      {type === 'q' && (
        <>
          {/* queen — crown + flowing silhouette */}
          <path d="M20 46c-2 8 4 14 12 14s14-6 12-14c6-2 8-10 4-14-6 3-10 2-16 0-2 4 0 10 0 14z" fill={fill.skin} stroke={fill.edge} />
          <path d="M18 42c4-6 10-8 14-8s10 2 14 8c-4 3-9 5-14 5s-10-2-14-5z" fill={fill.silk} stroke={fill.edge} />
          <circle cx="32" cy="20" r="11" fill={fill.skin} stroke={fill.edge} />
          <path d="M18 22c3-14 25-14 28 0-5-4-10-7-14-7s-9 3-14 7z" fill={fill.hair} stroke={fill.edge} />
          <path d="M20 8l4 8 4-10 4 10 4-8 4 10H20z" fill={fill.accent} stroke={fill.edge} />
          <circle cx="28" cy="21" r="1.4" fill="#402030" />
          <circle cx="36" cy="21" r="1.4" fill="#402030" />
          <path d="M28 27c2 2.4 6 2.4 8 0" stroke={fill.accent} strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <path d="M24 36c4 3 12 3 16 0" stroke={fill.accent} strokeWidth="1.2" fill="none" opacity="0.7" />
        </>
      )}

      {type === 'k' && (
        <>
          {/* king — cross crown, cape */}
          <path d="M22 46c-1 8 4 14 10 14s11-6 10-14c5-1 7-8 4-12-5 2-9 2-14 0-1 4 1 9 0 12z" fill={fill.skin} stroke={fill.edge} />
          <path d="M16 40c6-4 12-5 16-5s10 1 16 5c-4 8-10 12-16 12s-12-4-16-12z" fill={fill.silk} stroke={fill.edge} opacity="0.92" />
          <circle cx="32" cy="22" r="10" fill={fill.skin} stroke={fill.edge} />
          <path d="M20 24c2-12 22-12 24 0-4-4-8-6-12-6s-8 2-12 6z" fill={fill.hair} stroke={fill.edge} />
          <path d="M32 4v14M25 11h14" stroke={fill.accent} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="28" cy="23" r="1.3" fill="#402030" />
          <circle cx="36" cy="23" r="1.3" fill="#402030" />
          <path d="M29 28c1.5 1.8 4.5 1.8 6 0" stroke={fill.accent} strokeWidth="1.3" fill="none" strokeLinecap="round" />
        </>
      )}

      <text x="32" y="63" textAnchor="middle" fontSize="6" fill={fill.edge} opacity="0.75">
        {ROLE_MARK[type]}
      </text>
    </svg>
  )
}
