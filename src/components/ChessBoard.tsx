import { motion } from 'framer-motion'
import type { Chess, Square } from 'chess.js'
import { PieceGlyph } from './PieceGlyph'
import type { LastMove } from '../lib/types'
import { getSkin, type SkinId } from '../lib/skins'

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
  onSquareClick: (square: Square) => void
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const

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

export function ChessBoard({
  chess,
  orientation,
  selected,
  legalTargets,
  lastMove,
  skinId,
  killCamSquare = null,
  disabled,
  onSquareClick,
}: Props) {
  const skin = getSkin(skinId)
  const ranks = orientation === 'w' ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8]
  const files = orientation === 'w' ? [...FILES] : [...FILES].reverse()
  const board = chess.board()
  const targetSet = new Set(legalTargets)
  const inCheck = chess.isCheck()
  const turn = chess.turn()
  const coordMuted =
    skinId === 'classic' ? 'text-black/40' : skinId === 'slime' ? 'text-black/30' : 'text-black/35'
  const origin = killCamSquare ? killCamOrigin(killCamSquare, orientation) : { x: '50%', y: '50%' }
  const zooming = Boolean(killCamSquare)

  return (
    <div
      className={`${skin.boardClass} relative aspect-square w-full max-w-[min(92vw,560px)] overflow-hidden p-2 sm:p-3`}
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
          className={[
            'grid h-full w-full grid-cols-8 grid-rows-8 overflow-hidden border border-black/30',
            zooming ? 'kill-cam-active' : '',
          ].join(' ')}
        >
          {ranks.map((rank, ri) =>
            files.map((file, fi) => {
              const square = `${file}${rank}` as Square
              const fileIndex = file.charCodeAt(0) - 97
              const rankIndex = rank - 1
              const piece = board[7 - rankIndex]?.[fileIndex] ?? null
              const isLight = (fileIndex + rankIndex) % 2 === 1
              const isSelected = selected === square
              const isTarget = targetSet.has(square)
              const isLast =
                lastMove && (lastMove.from === square || lastMove.to === square)
              const isKillFocus = killCamSquare === square
              const isKingCheck =
                inCheck && piece?.type === 'k' && piece.color === turn

              return (
                <button
                  key={square}
                  type="button"
                  disabled={disabled}
                  onClick={() => onSquareClick(square)}
                  className={[
                    'relative flex items-center justify-center outline-none transition-[filter]',
                    isLight ? 'square-light' : 'square-dark',
                    isSelected ? 'ring-2 ring-inset ring-[var(--brass)]' : '',
                    isKingCheck ? 'ring-2 ring-inset ring-[var(--blood)]' : '',
                    isKillFocus ? 'kill-cam-square' : '',
                    disabled ? 'cursor-default' : 'cursor-pointer active:brightness-110',
                  ].join(' ')}
                  aria-label={square}
                >
                  {isLast && (
                    <span
                      className="pointer-events-none absolute inset-0"
                      style={{ background: 'var(--last-move)' }}
                    />
                  )}
                  {isTarget && !piece && (
                    <span className="absolute h-3 w-3 rounded-full bg-[var(--brass)]/55" />
                  )}
                  {isTarget && piece && (
                    <span className="absolute inset-1 rounded-full border-2 border-[var(--ember)]/80" />
                  )}
                  {piece && (
                    <motion.div
                      layoutId={`${skinId}-${piece.color}${piece.type}-${square}`}
                      className={[
                        'relative z-[1] h-[78%] w-[78%]',
                        skinId === 'pixel' ? 'piece-pixel' : '',
                      ].join(' ')}
                      initial={false}
                      animate={{
                        scale: isSelected ? (skinId === 'pixel' ? 1 : 1.08) : 1,
                      }}
                      transition={
                        skinId === 'pixel'
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 380, damping: 24 }
                      }
                    >
                      <PieceGlyph
                        type={piece.type}
                        color={piece.color}
                        skinId={skinId}
                        className="h-full w-full"
                      />
                    </motion.div>
                  )}
                  {fi === 0 && (
                    <span
                      className={`pointer-events-none absolute top-0.5 left-1 text-[10px] ${
                        skinId === 'pixel' ? 'font-pixel text-[8px] text-black/50' : coordMuted
                      }`}
                    >
                      {rank}
                    </span>
                  )}
                  {ri === 7 && (
                    <span
                      className={`pointer-events-none absolute right-1 bottom-0.5 text-[10px] ${
                        skinId === 'pixel' ? 'font-pixel text-[8px] text-black/50' : coordMuted
                      }`}
                    >
                      {file}
                    </span>
                  )}
                </button>
              )
            }),
          )}
        </div>
      </motion.div>
      {zooming && <div className="kill-cam-vignette pointer-events-none absolute inset-0" />}
    </div>
  )
}
