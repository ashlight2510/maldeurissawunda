import type { PieceColor, PieceType } from '../lib/types'

type Props = {
  type: PieceType
  color: PieceColor
  className?: string
  fighting?: boolean
}

const fillFor = (color: PieceColor) =>
  color === 'w'
    ? { body: '#f3e2c4', edge: '#8a6a3d', accent: '#c9a45c' }
    : { body: '#2a2018', edge: '#d4a35c', accent: '#8b1e1e' }

export function PieceGlyph({ type, color, className = '', fighting }: Props) {
  const fill = fillFor(color)
  const shake = fighting ? 'animate-pulse' : ''

  return (
    <svg
      viewBox="0 0 64 64"
      className={`drop-shadow-[0_4px_6px_rgba(0,0,0,0.45)] ${shake} ${className}`}
      aria-hidden
    >
      <defs>
        <linearGradient id={`g-${color}-${type}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={fill.body} />
          <stop offset="100%" stopColor={fill.accent} />
        </linearGradient>
      </defs>
      {type === 'p' && (
        <>
          <ellipse cx="32" cy="52" rx="16" ry="5" fill={fill.edge} opacity="0.55" />
          <path
            d="M20 48c2-10 6-16 12-20 6 4 10 10 12 20z"
            fill={`url(#g-${color}-${type})`}
            stroke={fill.edge}
            strokeWidth="1.5"
          />
          <circle cx="32" cy="22" r="8" fill={`url(#g-${color}-${type})`} stroke={fill.edge} />
        </>
      )}
      {type === 'n' && (
        <>
          <ellipse cx="32" cy="52" rx="17" ry="5" fill={fill.edge} opacity="0.55" />
          <path
            d="M18 48c1-8 4-14 10-18l-2-8 8-6 4 6c8 2 12 10 12 20z"
            fill={`url(#g-${color}-${type})`}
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
            fill={`url(#g-${color}-${type})`}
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
            fill={`url(#g-${color}-${type})`}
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
            fill={`url(#g-${color}-${type})`}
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
            fill={`url(#g-${color}-${type})`}
            stroke={fill.edge}
          />
          <path d="M32 8v14M25 15h14" stroke={fill.accent} strokeWidth="3" strokeLinecap="round" />
          <rect
            x="24"
            y="22"
            width="16"
            height="6"
            rx="1"
            fill={fill.accent}
            stroke={fill.edge}
          />
        </>
      )}
    </svg>
  )
}
