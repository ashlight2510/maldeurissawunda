import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import type { Chess, Color, PieceSymbol, Square } from 'chess.js'
import { PieceGlyph } from './PieceGlyph'
import type { LastMove, PieceColor, PieceType } from '../lib/types'
import { getSkin, type SkinId } from '../lib/skins'

type BoardPiece = { type: PieceSymbol; color: Color }

type Props = {
  chess: Chess
  orientation: 'w' | 'b'
  selected: Square | null
  legalTargets: Square[]
  lastMove: LastMove | null
  skinId: SkinId
  /** Capture square for kill-cam zoom (Arena Theater) */
  killCamSquare?: Square | null
  disabled?: boolean
  /** Max board edge in CSS pixels (clamped by viewport). */
  maxSizePx?: number
  onSquareClick: (square: Square) => void
  /** Drag-drop / programmatic attempt; return true if the move applied. */
  onAttemptMove?: (from: Square, to: Square) => boolean
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const
const DRAG_THRESHOLD_PX = 7
const SLIDE_MS = 360

function killCamOrigin(
  square: Square,
  orientation: 'w' | 'b',
): { x: string; y: string } {
  const file = square.charCodeAt(0) - 97
  const rank = Number(square[1]) - 1
  const fi = orientation === 'w' ? file : 7 - file
  const ri = orientation === 'w' ? 7 - rank : rank
  return {
    x: `${((fi + 0.5) / 8) * 100}%`,
    y: `${((ri + 0.5) / 8) * 100}%`,
  }
}

function squareCenterPct(
  square: Square,
  orientation: 'w' | 'b',
): { x: number; y: number } {
  const file = square.charCodeAt(0) - 97
  const rank = Number(square[1]) - 1
  const fi = orientation === 'w' ? file : 7 - file
  const ri = orientation === 'w' ? 7 - rank : rank
  return {
    x: ((fi + 0.5) / 8) * 100,
    y: ((ri + 0.5) / 8) * 100,
  }
}

function squareFromPoint(
  clientX: number,
  clientY: number,
  gridEl: HTMLElement,
  orientation: 'w' | 'b',
): Square | null {
  const rect = gridEl.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return null
  const x = (clientX - rect.left) / rect.width
  const y = (clientY - rect.top) / rect.height
  if (x < 0 || x > 1 || y < 0 || y > 1) return null
  const col = Math.min(7, Math.max(0, Math.floor(x * 8)))
  const row = Math.min(7, Math.max(0, Math.floor(y * 8)))
  const fileIndex = orientation === 'w' ? col : 7 - col
  const rank = orientation === 'w' ? 8 - row : row + 1
  const file = FILES[fileIndex]
  return `${file}${rank}` as Square
}

type DragState = {
  from: Square
  piece: BoardPiece
  startX: number
  startY: number
  x: number
  y: number
  moved: boolean
  pointerId: number
}

type SlideState = {
  key: number
  from: Square
  to: Square
  piece: BoardPiece
}

export function ChessBoard({
  chess,
  orientation,
  selected,
  legalTargets,
  lastMove,
  skinId,
  killCamSquare = null,
  disabled,
  maxSizePx = 920,
  onSquareClick,
  onAttemptMove,
}: Props) {
  const skin = getSkin(skinId)
  const ranks = orientation === 'w' ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8]
  const files = orientation === 'w' ? [...FILES] : [...FILES].reverse()
  const board = chess.board()
  const targetSet = new Set(legalTargets)
  const inCheck = chess.isCheck()
  const turn = chess.turn()
  const origin = killCamSquare ? killCamOrigin(killCamSquare, orientation) : { x: '50%', y: '50%' }
  const zooming = Boolean(killCamSquare)

  const gridRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<DragState | null>(null)
  const suppressClickRef = useRef(false)
  const [drag, setDrag] = useState<DragState | null>(null)
  const [slide, setSlide] = useState<SlideState | null>(null)
  const slideKey = useRef(0)
  const lastAnimated = useRef<string | null>(null)

  useEffect(() => {
    if (!lastMove) return
    const key = `${lastMove.from}-${lastMove.to}-${chess.fen()}`
    if (lastAnimated.current === key) return
    lastAnimated.current = key
    const to = lastMove.to as Square
    const from = lastMove.from as Square
    const piece = chess.get(to)
    if (!piece) return
    // Skip slide during kill-cam captures (combat overlay owns the beat).
    if (killCamSquare) {
      setSlide(null)
      return
    }
    if (skinId === 'pixel') {
      setSlide(null)
      return
    }
    slideKey.current += 1
    setSlide({
      key: slideKey.current,
      from,
      to,
      piece,
    })
    const t = window.setTimeout(() => setSlide(null), SLIDE_MS + 40)
    return () => window.clearTimeout(t)
  }, [lastMove, chess, killCamSquare, skinId])

  const endDrag = (clientX: number, clientY: number) => {
    const current = dragRef.current
    dragRef.current = null
    setDrag(null)
    suppressClickRef.current = true
    if (!current || disabled) return

    // Pure tap: selection already happened on pointerdown.
    if (!current.moved) return

    const grid = gridRef.current
    const target = grid ? squareFromPoint(clientX, clientY, grid, orientation) : null
    if (!target || target === current.from) return

    if (onAttemptMove) {
      const ok = onAttemptMove(current.from, target)
      if (!ok) onSquareClick(target)
      return
    }

    onSquareClick(target)
  }

  const onPiecePointerDown = (
    event: React.PointerEvent,
    square: Square,
    piece: BoardPiece,
  ) => {
    if (disabled) return
    if (piece.color !== turn) {
      // Still allow clicking enemy square when a move is selected (capture).
      return
    }
    event.preventDefault()
    event.stopPropagation()
    const state: DragState = {
      from: square,
      piece,
      startX: event.clientX,
      startY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      moved: false,
      pointerId: event.pointerId,
    }
    dragRef.current = state
    setDrag(state)
    // Highlight legal targets while dragging / preparing a click.
    onSquareClick(square)
    ;(event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId)
  }

  const onBoardPointerMove = (event: React.PointerEvent) => {
    const current = dragRef.current
    if (!current || current.pointerId !== event.pointerId) return
    const dx = event.clientX - current.startX
    const dy = event.clientY - current.startY
    const moved = current.moved || Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX
    const next = {
      ...current,
      x: event.clientX,
      y: event.clientY,
      moved,
    }
    dragRef.current = next
    setDrag(next)
  }

  const onBoardPointerUp = (event: React.PointerEvent) => {
    const current = dragRef.current
    if (!current || current.pointerId !== event.pointerId) return
    endDrag(event.clientX, event.clientY)
  }

  const onBoardPointerCancel = (event: React.PointerEvent) => {
    const current = dragRef.current
    if (!current || current.pointerId !== event.pointerId) return
    dragRef.current = null
    setDrag(null)
  }

  const slideFrom = slide ? squareCenterPct(slide.from, orientation) : null
  const slideTo = slide ? squareCenterPct(slide.to, orientation) : null
  const hideOnSquare = new Set<Square>()
  if (drag?.moved) hideOnSquare.add(drag.from)
  if (slide) hideOnSquare.add(slide.to)

  // Prefer the largest square that still fits beside chat / under the header.
  const edge = `min(100%, ${maxSizePx}px, calc(100dvh - var(--game-chrome, 5.75rem)))`

  return (
    <div
      className={`${skin.boardClass} relative aspect-square w-full overflow-hidden p-1.5 sm:p-2.5`}
      style={{
        width: edge,
        maxWidth: edge,
        maxHeight: edge,
      }}
    >
      <motion.div
        className="h-full w-full"
        style={{ transformOrigin: `${origin.x} ${origin.y}` }}
        animate={{
          scale: zooming ? 1.72 : 1,
        }}
        transition={{
          duration: zooming ? 0.55 : 0.35,
          ease: zooming ? [0.22, 1, 0.36, 1] : 'easeOut',
        }}
      >
        <div
          ref={gridRef}
          className={[
            'relative grid h-full w-full grid-cols-8 grid-rows-8 overflow-hidden border border-black/30',
            zooming ? 'kill-cam-active' : '',
            drag?.moved ? 'cursor-grabbing' : '',
          ].join(' ')}
          onPointerMove={onBoardPointerMove}
          onPointerUp={onBoardPointerUp}
          onPointerCancel={onBoardPointerCancel}
        >
          {ranks.map((rank, ri) =>
            files.map((file, fi) => {
              const square = `${file}${rank}` as Square
              const fileIndex = file.charCodeAt(0) - 97
              const rankIndex = rank - 1
              const piece = board[7 - rankIndex]?.[fileIndex] ?? null
              const isLight = (fileIndex + rankIndex) % 2 === 1
              const isSelected = selected === square || drag?.from === square
              const isTarget = targetSet.has(square)
              const isLast =
                lastMove && (lastMove.from === square || lastMove.to === square)
              const isKillFocus = killCamSquare === square
              const isKingCheck =
                inCheck && piece?.type === 'k' && piece.color === turn
              const showPiece = Boolean(piece) && !hideOnSquare.has(square)

              return (
                <div
                  key={square}
                  role="button"
                  tabIndex={disabled ? -1 : 0}
                  aria-disabled={disabled || undefined}
                  aria-label={square}
                  onClick={() => {
                    if (disabled || dragRef.current) return
                    if (suppressClickRef.current) {
                      suppressClickRef.current = false
                      return
                    }
                    onSquareClick(square)
                  }}
                  onKeyDown={(e) => {
                    if (disabled) return
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      onSquareClick(square)
                    }
                  }}
                  className={[
                    'relative flex items-center justify-center outline-none transition-[filter] select-none',
                    isLight ? 'square-light' : 'square-dark',
                    isSelected ? 'board-mark-selected' : '',
                    isKingCheck ? 'ring-2 ring-inset ring-[var(--blood)]' : '',
                    isKillFocus ? 'kill-cam-square' : '',
                    disabled ? 'cursor-default' : 'cursor-pointer active:brightness-110',
                    isTarget ? 'drop-target' : '',
                  ].join(' ')}
                >
                  {isLast && (
                    <span
                      className="board-mark-last pointer-events-none absolute inset-0"
                      style={{ background: 'var(--last-move)' }}
                    />
                  )}
                  {isTarget && !piece && (
                    <span
                      className="board-mark-legal pointer-events-none absolute h-[28%] w-[28%] min-h-2.5 min-w-2.5 rounded-full"
                      style={{
                        background: 'var(--mark-legal, var(--brass))',
                        boxShadow:
                          '0 0 0 2px var(--mark-legal-ring, rgba(0,0,0,0.45)), 0 1px 2px rgba(0,0,0,0.25)',
                      }}
                    />
                  )}
                  {isTarget && piece && (
                    <span
                      className="board-mark-capture pointer-events-none absolute inset-[7%] rounded-full"
                      style={{
                        boxShadow:
                          'inset 0 0 0 2.5px var(--mark-capture, var(--ember)), inset 0 0 0 4px var(--mark-legal-ring, rgba(0,0,0,0.35))',
                      }}
                    />
                  )}
                  {showPiece && piece && (
                    <div
                      className={[
                        'relative z-[1] h-[78%] w-[78%] touch-none',
                        skinId === 'pixel' ? 'piece-pixel' : '',
                        !disabled && piece.color === turn ? 'cursor-grab' : '',
                        drag?.from === square && drag.moved ? 'opacity-0' : '',
                      ].join(' ')}
                      onPointerDown={(e) => onPiecePointerDown(e, square, piece)}
                      style={{
                        transform:
                          isSelected && skinId !== 'pixel' && !(drag?.from === square)
                            ? 'scale(1.08)'
                            : undefined,
                        transition:
                          skinId === 'pixel'
                            ? undefined
                            : 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    >
                      <PieceGlyph
                        type={piece.type as PieceType}
                        color={piece.color as PieceColor}
                        skinId={skinId}
                        className="pointer-events-none h-full w-full"
                      />
                    </div>
                  )}
                  {fi === 0 && (
                    <span
                      className={`pointer-events-none absolute top-0.5 left-1 z-[2] text-[10px] font-semibold ${
                        skinId === 'pixel' ? 'font-pixel text-[8px]' : ''
                      }`}
                      style={{
                        color: isLight
                          ? 'var(--mark-coord-on-light, rgba(0,0,0,0.65))'
                          : 'var(--mark-coord-on-dark, rgba(255,255,255,0.75))',
                      }}
                    >
                      {rank}
                    </span>
                  )}
                  {ri === 7 && (
                    <span
                      className={`pointer-events-none absolute right-1 bottom-0.5 z-[2] text-[10px] font-semibold ${
                        skinId === 'pixel' ? 'font-pixel text-[8px]' : ''
                      }`}
                      style={{
                        color: isLight
                          ? 'var(--mark-coord-on-light, rgba(0,0,0,0.65))'
                          : 'var(--mark-coord-on-dark, rgba(255,255,255,0.75))',
                      }}
                    >
                      {file}
                    </span>
                  )}
                </div>
              )
            }),
          )}

          {slide && slideFrom && slideTo && (
            <motion.div
              key={slide.key}
              className={[
                'pointer-events-none absolute z-20 h-[12.25%] w-[12.25%] -translate-x-1/2 -translate-y-1/2',
                skinId === 'pixel' ? 'piece-pixel' : '',
              ].join(' ')}
              initial={{ left: `${slideFrom.x}%`, top: `${slideFrom.y}%` }}
              animate={{ left: `${slideTo.x}%`, top: `${slideTo.y}%` }}
              transition={{ duration: SLIDE_MS / 1000, ease: [0.22, 1, 0.36, 1] }}
            >
              <PieceGlyph
                type={slide.piece.type as PieceType}
                color={slide.piece.color as PieceColor}
                skinId={skinId}
                className="h-full w-full"
              />
            </motion.div>
          )}
        </div>
      </motion.div>

      {drag?.moved && (
        <div
          className={[
            'pointer-events-none fixed z-50 h-14 w-14 -translate-x-1/2 -translate-y-1/2 drop-shadow-xl',
            skinId === 'pixel' ? 'piece-pixel' : '',
          ].join(' ')}
          style={{ left: drag.x, top: drag.y }}
        >
          <PieceGlyph
            type={drag.piece.type as PieceType}
            color={drag.piece.color as PieceColor}
            skinId={skinId}
            className="h-full w-full opacity-95"
          />
        </div>
      )}

      {zooming && <div className="kill-cam-vignette pointer-events-none absolute inset-0" />}
    </div>
  )
}
