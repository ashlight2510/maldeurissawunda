import { AnimatePresence, motion } from 'framer-motion'
import { PieceGlyph } from './PieceGlyph'
import type { SkinId } from '../lib/skins'
import { getSkin } from '../lib/skins'

type Props = {
  skinId: SkinId
}

/** Waiting-room board: empty arena with a few idle pieces. Theme swap = stage lighting change. */
export function ArenaIdleStage({ skinId }: Props) {
  const skin = getSkin(skinId)
  const tiles = Array.from({ length: 64 }, (_, i) => {
    const file = i % 8
    const rank = Math.floor(i / 8)
    return (file + rank) % 2
  })

  return (
    <div className={`lobby-stage ${skin.boardClass} relative mx-auto w-full max-w-md overflow-hidden p-2 sm:p-3`}>
      <AnimatePresence mode="wait">
        <motion.div
          key={skinId}
          className="relative aspect-square w-full"
          initial={{ opacity: 0.35, filter: 'brightness(0.7)' }}
          animate={{ opacity: 1, filter: 'brightness(1)' }}
          exit={{ opacity: 0.2, filter: 'brightness(0.6)' }}
          transition={{ duration: 0.35 }}
        >
          <div className="grid h-full w-full grid-cols-8 grid-rows-8 overflow-hidden border border-black/35">
            {tiles.map((light, i) => (
              <div
                key={i}
                className={light ? 'square-light' : 'square-dark'}
                aria-hidden
              />
            ))}
          </div>

          {/* Idle cast — positions are % of the board */}
          <IdlePiece
            skinId={skinId}
            type="n"
            color="b"
            className="left-[14%] top-[28%]"
            bob={2.6}
            delay={0}
          />
          <IdlePiece
            skinId={skinId}
            type="p"
            color="w"
            className="left-[42%] top-[48%]"
            bob={3.1}
            delay={0.4}
          />
          <IdlePiece
            skinId={skinId}
            type="q"
            color="w"
            className="right-[16%] top-[22%]"
            bob={2.9}
            delay={0.7}
          />
          <IdlePiece
            skinId={skinId}
            type="r"
            color="b"
            className="right-[28%] bottom-[18%]"
            bob={3.4}
            delay={0.2}
          />

          <div className="lobby-stage-glow pointer-events-none absolute inset-0" />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function IdlePiece({
  skinId,
  type,
  color,
  className,
  bob,
  delay,
}: {
  skinId: SkinId
  type: 'p' | 'n' | 'b' | 'r' | 'q' | 'k'
  color: 'w' | 'b'
  className: string
  bob: number
  delay: number
}) {
  return (
    <motion.div
      className={`absolute z-[2] h-[18%] w-[18%] ${className}`}
      animate={{ y: [0, -5, 0], rotate: [0, color === 'b' ? -3 : 3, 0] }}
      transition={{ duration: bob, repeat: Infinity, ease: 'easeInOut', delay }}
    >
      <PieceGlyph type={type} color={color} skinId={skinId} className="h-full w-full drop-shadow-[0_6px_8px_rgba(0,0,0,0.45)]" />
    </motion.div>
  )
}
