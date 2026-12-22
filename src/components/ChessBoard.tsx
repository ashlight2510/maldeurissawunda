import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import type { Chess, Square } from 'chess.js'
import { PieceGlyph } from './PieceGlyph'
import type { LastMove, PieceColor, PieceType } from '../lib/types'
import type { SkinId } from '../lib/skins'
import { PIECE_KO, PIECE_LABEL } from '../lib/pieces'
import { useI18n } from '../lib/i18n/I18nProvider'

type Props = {
  chess: Chess
  orientation: PieceColor
  selected: Square | null
  legalTargets: Square[]
  lastMove: LastMove | null
  hint?: LastMove | null
  skinId: SkinId
  /** Square the camera zooms into while a capture plays out. */
  killCamSquare?: Square | null
  disabled?: boolean
  maxSizePx?: number
  onSquareClick: (square: Square) => void
  onAttemptMove?: (from: Square, to: Square) => boolean
}

type Drag = {
  id: number
  from: Square
  type: PieceType
  color: PieceColor
  x0: number
  y0: number
  x: number
  y: number
  moved: boolean
  wasSelected: boolean
}

const DRAG_PX = 8

function place(square: string, orientation: PieceColor) {
  const file = square.charCodeAt(0) - 97
  const rank = Number(square[1]) - 1
  return orientation === 'w' ? { col: file, row: 7 - rank } : { col: 7 - file, row: rank }
}

function squareAt(col: number, row: number, orientation: PieceColor) {
  const file = orientation === 'w' ? col : 7 - col
  const rank = orientation === 'w' ? 8 - row : row + 1
  return `${String.fromCharCode(97 + file)}${rank}` as Square
}

export function ChessBoard({
  chess,
  orientation,
  selected,
  legalTargets,
  lastMove,
  hint = null,
  skinId,
  killCamSquare = null,
  disabled = false,
  maxSizePx,
  onSquareClick,
  onAttemptMove,
}: Props) {
  const { locale } = useI18n()
  const gridRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<Drag | null>(null)
  const [drag, setDragState] = useState<Drag | null>(null)
  const setDrag = (d: Drag | null) => {
    dragRef.current = d
    setDragState(d)
  }

  const turn = chess.turn()
  const inCheck = chess.inCheck()
  const targets = new Set(legalTargets)

  const fromPoint = (x: number, y: number): Square | null => {
    const r = gridRef.current?.getBoundingClientRect()
    if (!r) return null
    const col = Math.floor(((x - r.left) / r.width) * 8)
    const row = Math.floor(((y - r.top) / r.height) * 8)
    if (col < 0 || col > 7 || row < 0 || row > 7) return null
    return squareAt(col, row, orientation)
  }

  const onPointerDown = (e: PointerEvent) => {
    if (disabled || dragRef.current || e.button > 0) return
    const square = fromPoint(e.clientX, e.clientY)
    if (!square) return
    const piece = chess.get(square)
    if (!piece || piece.color !== turn) {
      onSquareClick(square)
      return
    }
    gridRef.current?.setPointerCapture(e.pointerId)
    const wasSelected = selected === square
    if (!wasSelected) onSquareClick(square)
    setDrag({
      id: e.pointerId,
      from: square,
      type: piece.type,
      color: piece.color,
      x0: e.clientX,
      y0: e.clientY,
      x: e.clientX,
      y: e.clientY,
      moved: false,
      wasSelected,
    })
  }

  const onPointerMove = (e: PointerEvent) => {
    const d = dragRef.current
    if (!d || d.id !== e.pointerId) return
    const moved = d.moved || Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > DRAG_PX
    if (moved) setDrag({ ...d, x: e.clientX, y: e.clientY, moved })
  }

  const onPointerUp = (e: PointerEvent) => {
    const d = dragRef.current
    if (!d || d.id !== e.pointerId) return
    setDrag(null)
    if (disabled) return
    if (!d.moved) {
      if (d.wasSelected) onSquareClick(d.from)
      return
    }
    const to = fromPoint(e.clientX, e.clientY)
    if (to && to !== d.from) onAttemptMove?.(d.from, to)
  }

  const onKeyDown = (e: KeyboardEvent, square: Square) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (!disabled) onSquareClick(square)
      return
    }
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
      e.key
    ]
    if (!step) return
    e.preventDefault()
    const at = place(square, orientation)
    const col = Math.min(7, Math.max(0, at.col + step[0]!))
    const row = Math.min(7, Math.max(0, at.row + step[1]!))
    ;(gridRef.current?.children[row * 8 + col] as HTMLElement | undefined)?.focus()
  }

  const cam = killCamSquare ? place(killCamSquare, orientation) : null
  const slide = lastMove
    ? (() => {
        const a = place(lastMove.from, orientation)
        const b = place(lastMove.to, orientation)
        return { '--dx': `${(a.col - b.col) * 100}%`, '--dy': `${(a.row - b.row) * 100}%` }
      })()
    : null
  const cellPx = drag?.moved ? (gridRef.current?.clientWidth ?? 320) / 8 : 0

  return (
    <div
      className="board"
      data-set={skinId}
      style={maxSizePx ? ({ '--board-max': `${maxSizePx}px` } as CSSProperties) : undefined}
    >
      <div
        className={`board__cam ${cam ? 'is-zoomed' : ''}`}
        style={
          cam ? { transformOrigin: `${(cam.col + 0.5) * 12.5}% ${(cam.row + 0.5) * 12.5}%` } : undefined
        }
      >
        <div
          ref={gridRef}
          className="board__grid"
          role="grid"
          aria-label={locale === 'ko' ? '체스판' : 'Chess board'}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => setDrag(null)}
        >
          {Array.from({ length: 64 }, (_, i) => {
            const col = i % 8
            const row = i >> 3
            const square = squareAt(col, row, orientation)
            const piece = chess.get(square)
            const light = (col + row) % 2 === 0
            const moved = lastMove?.to === square
            const hinted = hint && (hint.from === square || hint.to === square)
            const name = piece
              ? locale === 'ko'
                ? `${piece.color === 'w' ? '백' : '흑'} ${PIECE_KO[piece.type]}`
                : `${piece.color === 'w' ? 'White' : 'Black'} ${PIECE_LABEL[piece.type]}`
              : ''
            return (
              <div
                key={square}
                role="gridcell"
                tabIndex={disabled ? -1 : 0}
                aria-label={`${square} ${name}`.trim()}
                aria-selected={selected === square}
                onKeyDown={(e) => onKeyDown(e, square)}
                className={[
                  'sq',
                  light ? 'sq--light' : 'sq--dark',
                  lastMove && (lastMove.from === square || moved) ? 'is-last' : '',
                  selected === square ? 'is-selected' : '',
                  hinted ? 'is-hint' : '',
                  inCheck && piece?.type === 'k' && piece.color === turn ? 'is-check' : '',
                ].join(' ')}
              >
                {col === 0 && <span className="sq__rank">{square[1]}</span>}
                {row === 7 && <span className="sq__file">{square[0]}</span>}
                {targets.has(square) && <span className={piece ? 'sq__ring' : 'sq__dot'} />}
                {piece && !(drag?.moved && drag.from === square) && (
                  <span
                    // A new key restarts the slide-in animation for each move.
                    key={moved ? `${lastMove!.from}${square}` : 'still'}
                    className={moved && !killCamSquare ? 'sq__piece is-sliding' : 'sq__piece'}
                    style={moved && slide ? (slide as CSSProperties) : undefined}
                  >
                    <PieceGlyph type={piece.type} color={piece.color} skinId={skinId} />
                  </span>
                )}
              </div>
            )
          })}
        </div>
      </div>
      {drag?.moved && (
        <div
          className="board__drag"
          style={{ left: drag.x, top: drag.y, width: cellPx * 1.5, height: cellPx * 1.5 }}
        >
          <PieceGlyph type={drag.type} color={drag.color} skinId={skinId} />
        </div>
      )}
    </div>
  )
}
