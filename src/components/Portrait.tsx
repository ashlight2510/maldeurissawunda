import type { Gear, Opponent } from '../game/opponents'
import type { PieceColor, PieceType } from '../lib/types'

export type Mood = 'calm' | 'happy' | 'angry' | 'worried' | 'ko'

/** Where the face sits on each 72×72 piece. */
const FACE: Record<PieceType, { x: number; y: number; s: number }> = {
  p: { x: 36, y: 31, s: 0.74 },
  n: { x: 33, y: 28, s: 0.74 },
  b: { x: 36, y: 37, s: 0.82 },
  r: { x: 36, y: 38, s: 1 },
  q: { x: 36, y: 42, s: 1 },
  k: { x: 36, y: 42, s: 1 },
}

const INK = '#1b1721'

function Eyes({ mood, gear }: { mood: Mood; gear: Gear }) {
  if (mood === 'ko')
    return (
      <path
        d="M-9 -5l5 5m0-5l-5 5M4 -5l5 5m0-5l-5 5"
        stroke={INK}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    )
  const look = mood === 'worried' ? -1 : 0
  return (
    <g>
      {[-6.5, 6.5].map((x) => (
        <g key={x}>
          <ellipse
            cx={x}
            cy={-2.5}
            rx="3.9"
            ry={mood === 'happy' ? 3 : 4.4}
            fill="#fff"
            stroke={INK}
            strokeWidth="1.5"
          />
          <circle cx={x + 0.4} cy={-2 + look} r="1.9" fill={INK} />
          {gear === 'lashes' && (
            <path
              d={x < 0 ? `M${x - 3} -5l-3-2.4M${x - 1} -6.6l-1.6-3` : `M${x + 3} -5l3-2.4M${x + 1} -6.6l1.6-3`}
              stroke={INK}
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          )}
        </g>
      ))}
    </g>
  )
}

const BROWS: Record<Mood, string> = {
  calm: 'M-10.5 -9.5h7M3.5 -9.5h7',
  happy: 'M-10.5 -8.5q3.5 -3.5 7 0M3.5 -8.5q3.5 -3.5 7 0',
  angry: 'M-11 -10.5l8 3.6M11 -10.5l-8 3.6',
  worried: 'M-11 -7.8l7.5 -3.4M11 -7.8l-7.5 -3.4',
  ko: '',
}
const MOUTH: Record<Mood, string> = {
  calm: 'M-4 7h8',
  happy: 'M-5.5 5q5.5 7 11 0z',
  angry: 'M-5 8.5q5 -4.5 10 0',
  worried: 'M-5 7q2.5 -3 5 0t5 0',
  ko: 'M-4 8q4 -4 8 0',
}

function Extras({ gear }: { gear: Gear }) {
  const line = { stroke: INK, strokeWidth: 1.6, fill: 'none' }
  switch (gear) {
    case 'mustache':
      return <path d="M0 3.4q-3-2.6-6 0t-5 .6q2 4.6 6.6 3.4Q-1 6.600 0 5q1 1.600 4.400 2.400Q9 8.600 11 4q-2 2.400-5-.6t-6 0z" fill={INK} />
    case 'band':
      return <path d="M-15 -14.500q15 -5 30 0v5q-15 -5 -30 0z" fill="#e4412f" stroke={INK} strokeWidth="1.600" />
    case 'glasses':
      return <path d="M-12 -7h10v9h-10zM2 -7h10v9H2zM-2 -3h4" {...line} strokeWidth="2" />
    case 'patch':
      return (
        <>
          <path d="M-14 -11L14 -4" {...line} />
          <path d="M2 -7.500h9.500v6q-4.500 6-9.500 0z" fill={INK} />
        </>
      )
    case 'monocle':
      return (
        <>
          <circle cx="6.500" cy="-2.500" r="6" {...line} strokeWidth="2" stroke="#ffcb3d" />
          <path d="M11.500 1q3 6 0 11" {...line} stroke="#ffcb3d" />
        </>
      )
    case 'bun':
      return (
        <>
          <circle cx="0" cy="-27" r="7" fill="#d9dbe6" stroke={INK} strokeWidth="2" />
          <path d="M-12 -7h10v8h-10zM2 -7h10v8H2zM-2 -4h4" {...line} strokeWidth="1.800" />
        </>
      )
    case 'scar':
      return <path d="M9 -12l-4 20M4.500 -4l5 1.500M3.500 1.500l5 1.500" {...line} stroke="#7a1f14" />
    default:
      return null
  }
}

export function Face({
  piece,
  gear = 'none',
  mood = 'calm',
  color = 'b',
  className = '',
}: {
  piece: PieceType
  gear?: Gear
  mood?: Mood
  color?: PieceColor
  className?: string
}) {
  const f = FACE[piece]
  return (
    <svg viewBox="0 0 72 72" className={`face ${className}`} aria-hidden>
      <image href={`/pieces/rhosgfx/${color}${piece.toUpperCase()}.svg`} width="72" height="72" />
      <g transform={`translate(${f.x} ${f.y}) scale(${f.s})`}>
        <Eyes mood={mood} gear={gear} />
        <path d={BROWS[mood]} stroke={INK} strokeWidth="2.400" strokeLinecap="round" fill="none" />
        <path
          d={MOUTH[mood]}
          stroke={INK}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={mood === 'happy' ? '#7a1f14' : 'none'}
        />
        <Extras gear={gear} />
      </g>
    </svg>
  )
}

export function Portrait({ who, mood, className }: { who: Opponent; mood?: Mood; className?: string }) {
  return <Face piece={who.piece} gear={who.gear} mood={mood} className={className} />
}
