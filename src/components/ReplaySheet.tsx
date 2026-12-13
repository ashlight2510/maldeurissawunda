import { useEffect, useId, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Chess } from 'chess.js'
import { ChevronLeft, ChevronRight, Play, SkipBack, SkipForward, X } from 'lucide-react'
import { ChessBoard } from './ChessBoard'
import { useI18n } from '../lib/i18n/I18nProvider'
import type { MatchHistoryEntry } from '../lib/matchHistory'
import type { SkinId } from '../lib/skins'
import { playUiTap } from '../lib/sound'

type Props = {
  entry: MatchHistoryEntry | null
  skinId: SkinId
  open: boolean
  onClose: () => void
}

export function ReplaySheet({ entry, skinId, open, onClose }: Props) {
  const { t } = useI18n()
  const titleId = useId()
  const moves = entry?.moves ?? []
  const [ply, setPly] = useState(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!open) return
    setPly(0)
    setPlaying(false)
  }, [open, entry?.id])

  useEffect(() => {
    if (!open || !playing) return
    if (ply >= moves.length) {
      setPlaying(false)
      return
    }
    const id = window.setTimeout(() => setPly((p) => Math.min(moves.length, p + 1)), 700)
    return () => window.clearTimeout(id)
  }, [open, playing, ply, moves.length])

  const chess = useMemo(() => {
    const c = new Chess()
    for (const san of moves.slice(0, ply)) {
      try {
        c.move(san)
      } catch {
        break
      }
    }
    return c
  }, [moves, ply])

  const lastMove = useMemo(() => {
    if (ply <= 0) return null
    const prev = new Chess()
    for (const san of moves.slice(0, ply - 1)) {
      try {
        prev.move(san)
      } catch {
        return null
      }
    }
    try {
      const m = prev.move(moves[ply - 1]!)
      return m ? { from: m.from, to: m.to } : null
    } catch {
      return null
    }
  }, [moves, ply])

  if (!entry) return null

  const sheet = (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/75"
            aria-label={t.close}
            onClick={() => {
              playUiTap()
              onClose()
            }}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="panel-slab relative z-10 flex max-h-[min(94dvh,760px)] w-full max-w-md flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl"
            initial={{ y: 40, opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 48, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[var(--brass-dim)]/25 px-4 py-3">
              <div className="min-w-0">
                <p id={titleId} className="font-display text-[12px] tracking-[0.14em] text-[var(--brass)] uppercase">
                  {t.replayTitle}
                </p>
                <p className="mt-1 truncate text-sm text-[var(--parchment)]">
                  {entry.opponent}
                  <span className="ml-2 text-[11px] text-[var(--parchment-dim)]">
                    {entry.result === 'win'
                      ? t.historyWin
                      : entry.result === 'loss'
                        ? t.historyLoss
                        : t.historyDraw}
                  </span>
                </p>
              </div>
              <button
                type="button"
                className="btn-arena btn-arena-ghost p-2"
                aria-label={t.close}
                onClick={() => {
                  playUiTap()
                  onClose()
                }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex flex-1 flex-col items-center gap-3 overflow-y-auto px-4 py-3">
              {moves.length === 0 ? (
                <p className="py-10 text-center text-sm text-[var(--parchment-dim)]">{t.replayEmpty}</p>
              ) : (
                <>
                  <ChessBoard
                    chess={chess}
                    orientation="w"
                    selected={null}
                    legalTargets={[]}
                    lastMove={lastMove}
                    skinId={skinId}
                    disabled
                    maxSizePx={360}
                    onSquareClick={() => {}}
                  />
                  <p className="font-mono text-[11px] text-[var(--brass)]">
                    {ply}/{moves.length}
                    {ply > 0 ? ` · ${moves[ply - 1]}` : ''}
                  </p>
                  <div className="flex w-full items-center justify-center gap-2">
                    <button
                      type="button"
                      className="btn-arena btn-arena-ghost p-2"
                      aria-label={t.replayStart}
                      onClick={() => {
                        playUiTap()
                        setPlaying(false)
                        setPly(0)
                      }}
                    >
                      <SkipBack size={16} />
                    </button>
                    <button
                      type="button"
                      className="btn-arena btn-arena-ghost p-2"
                      aria-label={t.replayPrev}
                      onClick={() => {
                        playUiTap()
                        setPlaying(false)
                        setPly((p) => Math.max(0, p - 1))
                      }}
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      className="btn-arena btn-arena-primary px-4 py-2"
                      onClick={() => {
                        playUiTap()
                        if (ply >= moves.length) setPly(0)
                        setPlaying((v) => !v)
                      }}
                    >
                      <span className="inline-flex items-center gap-1.5 text-sm">
                        <Play size={14} />
                        {playing ? t.replayPause : t.replayPlay}
                      </span>
                    </button>
                    <button
                      type="button"
                      className="btn-arena btn-arena-ghost p-2"
                      aria-label={t.replayNext}
                      onClick={() => {
                        playUiTap()
                        setPlaying(false)
                        setPly((p) => Math.min(moves.length, p + 1))
                      }}
                    >
                      <ChevronRight size={18} />
                    </button>
                    <button
                      type="button"
                      className="btn-arena btn-arena-ghost p-2"
                      aria-label={t.replayEnd}
                      onClick={() => {
                        playUiTap()
                        setPlaying(false)
                        setPly(moves.length)
                      }}
                    >
                      <SkipForward size={16} />
                    </button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )

  return createPortal(sheet, document.body)
}
