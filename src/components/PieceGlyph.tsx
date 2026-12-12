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

function sculptedFill(color: PieceColor) {
  return color === 'w'
    ? { body: '#f3e2c4', edge: '#8a6a3d', accent: '#c9a45c' }
    : { body: '#2a2018', edge: '#d4a35c', accent: '#8b1e1e' }
}

function geoFill(color: PieceColor) {
  return color === 'w'
    ? { body: '#f0f3f6', edge: '#8b949e', accent: '#58a6ff' }
    : { body: '#21262d', edge: '#58a6ff', accent: '#3d8bfd' }
}

function classicFill(color: PieceColor) {
  return color === 'w'
    ? { body: '#fff', edge: '#222', accent: '#222' }
    : { body: '#222', edge: '#111', accent: '#111' }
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

  if (style === 'slime') return <SlimePiece type={type} color={color} className={common} />
  if (style === 'geo') return <GeoPiece type={type} color={color} className={common} />
  if (style === 'classic') return <ClassicPiece type={type} color={color} className={common} />
  if (style === 'chibi') return <ChibiPiece type={type} color={color} className={common} />
  if (style === 'velvet') return <VelvetPiece type={type} color={color} className={common} />
  return <SculptedPiece type={type} color={color} className={common} />
}

function SculptedPiece({
  type,
  color,
  className,
}: {
  type: PieceType
  color: PieceColor
  className: string
}) {
  const fill = sculptedFill(color)
  const gid = `sc-${color}-${type}`
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={fill.body} />
          <stop offset="100%" stopColor={fill.accent} />
        </linearGradient>
      </defs>
      {type === 'p' && (
        <>
          <ellipse cx="32" cy="52" rx="16" ry="5" fill={fill.edge} opacity="0.55" />
          <path
            d="M20 48c2-10 6-16 12-20 6 4 10 10 12 20z"
            fill={`url(#${gid})`}
            stroke={fill.edge}
            strokeWidth="1.5"
          />
          <circle cx="32" cy="22" r="8" fill={`url(#${gid})`} stroke={fill.edge} />
        </>
      )}
      {type === 'n' && (
        <>
          <ellipse cx="32" cy="52" rx="17" ry="5" fill={fill.edge} opacity="0.55" />
          <path
            d="M18 48c1-8 4-14 10-18l-2-8 8-6 4 6c8 2 12 10 12 20z"
            fill={`url(#${gid})`}
            stroke={fill.edge}
            strokeWidth="1.5"
          />
          <circle cx="38" cy="24" r="2" fill={fill.edge} />
        </>
      )}
      {type === 'b' && (
        <>
          <ellipse cx="32" cy="52" rx="16" ry="5" fill={fill.edge} opacity="0.55" />
          <path
            d="M24 48c1-12 4-20 8-26 4 6 7 14 8 26z"
            fill={`url(#${gid})`}
            stroke={fill.edge}
          />
          <path d="M32 14l4 8h-8z" fill={fill.accent} stroke={fill.edge} />
          <circle cx="32" cy="12" r="3" fill={fill.accent} />
        </>
      )}
      {type === 'r' && (
        <>
          <ellipse cx="32" cy="52" rx="18" ry="5" fill={fill.edge} opacity="0.55" />
          <path
            d="M18 48h28v-8H18zm4-8h20l-2-18H24z"
            fill={`url(#${gid})`}
            stroke={fill.edge}
          />
          <path
            d="M22 22h6v-6h-6zm7 0h6v-6h-6zm7 0h6v-6h-6z"
            fill={fill.accent}
            stroke={fill.edge}
          />
        </>
      )}
      {type === 'q' && (
        <>
          <ellipse cx="32" cy="52" rx="18" ry="5" fill={fill.edge} opacity="0.55" />
          <path
            d="M20 46c2-14 6-22 12-28 6 6 10 14 12 28z"
            fill={`url(#${gid})`}
            stroke={fill.edge}
          />
          <path
            d="M18 22l7 8 7-12 7 12 7-8-4 18H22z"
            fill={fill.accent}
            stroke={fill.edge}
            strokeWidth="1.2"
          />
          <circle cx="32" cy="10" r="3.5" fill={fill.accent} />
        </>
      )}
      {type === 'k' && (
        <>
          <ellipse cx="32" cy="52" rx="18" ry="5" fill={fill.edge} opacity="0.55" />
          <path
            d="M22 48c1-14 5-22 10-28 5 6 9 14 10 28z"
            fill={`url(#${gid})`}
            stroke={fill.edge}
          />
          <path d="M32 8v14M25 15h14" stroke={fill.accent} strokeWidth="3" strokeLinecap="round" />
          <rect x="24" y="22" width="16" height="6" rx="1" fill={fill.accent} stroke={fill.edge} />
        </>
      )}
    </svg>
  )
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

function ClassicPiece({
  type,
  color,
  className,
}: {
  type: PieceType
  color: PieceColor
  className: string
}) {
  const fill = classicFill(color)
  const glyph =
    color === 'w'
      ? { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' }[type]
      : { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }[type]
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <text
        x="32"
        y="46"
        textAnchor="middle"
        fontSize="44"
        fill={fill.body}
        stroke={color === 'w' ? '#333' : 'none'}
        strokeWidth={color === 'w' ? 1.2 : 0}
        style={{ fontFamily: 'Georgia, serif' }}
      >
        {glyph}
      </text>
    </svg>
  )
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
      {type === 'r' && <rect x="24" y="38" width="16" height="6" fill={fill.accent} opacity="0.7" />}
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

/** Soft-NSFW silhouette: suggestive pose, no explicit anatomy */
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
      <ellipse cx="32" cy="57" rx="14" ry="3" fill={fill.edge} opacity="0.28" />
      <path
        d="M24 42c-2 8 2 14 8 14s10-6 8-14c4-2 6-8 4-12-4 2-8 2-12 0-2 4 0 10 4 12z"
        fill={fill.skin}
        stroke={fill.edge}
        strokeWidth="1.2"
      />
      <path
        d="M22 40c2-4 6-6 10-6s8 2 10 6c-2 3-6 4-10 4s-8-1-10-4z"
        fill={fill.silk}
        stroke={fill.edge}
        opacity="0.9"
      />
      <path
        d="M26 34c2 3 10 3 12 0"
        stroke={fill.accent}
        strokeWidth="1.4"
        fill="none"
        opacity="0.75"
      />
      <circle cx="32" cy="22" r="10" fill={fill.skin} stroke={fill.edge} />
      <path
        d="M20 24c2-12 22-12 24 0-4-4-8-6-12-6s-8 2-12 6z"
        fill={fill.hair}
        stroke={fill.edge}
      />
      <circle cx="28" cy="23" r="1.4" fill="#402030" />
      <circle cx="36" cy="23" r="1.4" fill="#402030" />
      <path
        d="M29 28c1.5 2 4.5 2 6 0"
        stroke={fill.accent}
        strokeWidth="1.3"
        fill="none"
        strokeLinecap="round"
      />
      {(type === 'q' || type === 'k') && (
        <path d="M26 10h12l-2 5H28z" fill={fill.accent} stroke={fill.edge} />
      )}
      {type === 'n' && (
        <path d="M42 18c5 2 7 8 4 12" stroke={fill.accent} strokeWidth="2" fill="none" />
      )}
      {type === 'r' && (
        <path d="M24 38h16v3H24z" fill={fill.accent} opacity="0.65" />
      )}
      {type === 'b' && <path d="M32 8l3 6h-6z" fill={fill.accent} />}
      {type === 'p' && (
        <circle cx="44" cy="36" r="3.5" fill={fill.accent} opacity="0.8" />
      )}
      <text x="32" y="62" textAnchor="middle" fontSize="6" fill={fill.edge} opacity="0.7">
        {ROLE_MARK[type]}
      </text>
    </svg>
  )
}
