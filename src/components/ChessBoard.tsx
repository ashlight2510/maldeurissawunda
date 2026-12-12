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
  disabled?: boolean
  onSquareClick: (square: Square) => void
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const

export function ChessBoard({
  chess,
  orientation,
  selected,
  legalTargets,
  lastMove,
  skinId,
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

  return (
    <div
      className={`${skin.boardClass} relative aspect-square w-full max-w-[min(92vw,560px)] p-2 sm:p-3`}
    >
      <div className="grid h-full w-full grid-cols-8 grid-rows-8 overflow-hidden border border-black/30">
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
    </div>
  )
}
