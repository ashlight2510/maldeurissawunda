import { motion } from 'framer-motion'
import { Home, RotateCcw, Share2 } from 'lucide-react'
import { useI18n } from '../lib/i18n/I18nProvider'
import type { ArenaResult } from '../lib/rating'
import { playUiTap } from '../lib/sound'
import { shareApp } from '../lib/shareApp'
import { renderResultCard } from '../lib/resultCard'
import type { LastMove, PieceColor } from '../lib/types'
import type { SkinId } from '../lib/skins'

type Props = {
  open: boolean
  result: ArenaResult
  ratingBanner?: string | null
  fen: string
  orientation: PieceColor
  skinId: SkinId
  lastMove: LastMove | null
  canRematch: boolean
  onRematch: () => void
  onHome: () => void
}

export function GameOverSheet({
  open,
  result,
  ratingBanner,
  fen,
  orientation,
  skinId,
  lastMove,
  canRematch,
  onRematch,
  onHome,
}: Props) {
  const { t, tf } = useI18n()
  if (!open) return null

  const title =
    result === 'win' ? t.gameOverWin : result === 'loss' ? t.gameOverLoss : t.gameOverDraw
  const shareText =
    result === 'win'
      ? t.shareResultWin
      : result === 'loss'
        ? t.shareResultLoss
        : t.shareResultDraw

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-end justify-center bg-black/55 p-3 sm:items-center">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="panel-slab w-full max-w-sm p-4 shadow-2xl"
      >
        <p className="font-display text-xs tracking-[0.28em] text-[var(--brass)] uppercase">
          {t.gameOverTitle}
        </p>
        <h2 className="font-display mt-2 text-2xl text-[var(--parchment)]">{title}</h2>
        {ratingBanner && (
          <p className="mt-2 text-sm text-[var(--ember)]">{ratingBanner}</p>
        )}
        <div className="mt-4 grid gap-2">
          {canRematch && (
            <button
              type="button"
              onClick={() => {
                playUiTap()
                onRematch()
              }}
              className="btn-arena btn-arena-primary flex items-center justify-center gap-2 py-3 font-display text-sm tracking-wide"
            >
              <RotateCcw size={16} />
              {t.rematch}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              playUiTap()
              // FEN 의 마지막 칸은 흑이 둔 뒤에 올라가므로, 흑 차례면 이번 수까지 센다
              const [, turn, , , , full] = fen.split(' ')
              const moves = Number(full) - (turn === 'w' ? 1 : 0)
              void shareApp({
                title: t.brand,
                text: shareText,
                card: () =>
                  renderResultCard({
                    fen,
                    orientation,
                    skinId,
                    lastMove,
                    brand: t.brand,
                    headline: title,
                    sub: tf(t.cardMoves, { n: moves }),
                  }),
              })
            }}
            className="btn-arena btn-arena-ghost flex items-center justify-center gap-2 py-2.5 text-sm"
          >
            <Share2 size={16} />
            {t.shareResult}
          </button>
          <button
            type="button"
            onClick={() => {
              playUiTap()
              onHome()
            }}
            className="btn-arena btn-arena-ghost flex items-center justify-center gap-2 py-2.5 text-sm text-[var(--parchment-dim)]"
          >
            <Home size={16} />
            {t.lobby}
          </button>
        </div>
      </motion.div>
    </div>
  )
}
