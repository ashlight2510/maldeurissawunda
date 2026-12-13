import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Crown, Loader2, Medal, Trophy, X } from 'lucide-react'
import { rankTitle } from '../lib/rating'
import { loadMatchHistory, type MatchHistoryEntry } from '../lib/matchHistory'
import { loadRivals, type Rival } from '../lib/rivals'
import { useI18n } from '../lib/i18n/I18nProvider'
import { playUiTap } from '../lib/sound'
import { isSupabaseConfigured } from '../lib/supabase/client'
import { sbGetLeaderboard, type LeaderboardRow } from '../lib/supabaseProfile'
import { ReplaySheet } from './ReplaySheet'
import type { SkinId } from '../lib/skins'

type Props = {
  open: boolean
  onClose: () => void
  playerId: string
  playerName: string
  arenaRating: number
  arenaGames: number
  skinId: SkinId
}

function medalFor(rank: number) {
  if (rank === 1) return <Crown size={14} className="text-[var(--ember)]" aria-hidden />
  if (rank === 2) return <Medal size={14} className="text-[var(--brass)]" aria-hidden />
  if (rank === 3) return <Medal size={14} className="text-[var(--brass-dim)]" aria-hidden />
  return (
    <span className="w-3.5 text-center text-[10px] tabular-nums text-[var(--parchment-dim)]">
      {rank}
    </span>
  )
}

export function RankingSheet({
  open,
  onClose,
  playerId,
  playerName,
  arenaRating,
  arenaGames,
  skinId,
}: Props) {
  const { t } = useI18n()
  const titleId = useId()
  const [rows, setRows] = useState<LeaderboardRow[]>([])
  const [history, setHistory] = useState<MatchHistoryEntry[]>([])
  const [rivals, setRivals] = useState<Rival[]>([])
  const [loading, setLoading] = useState(false)
  const [source, setSource] = useState<'live' | 'local' | 'empty'>('empty')
  const [replay, setReplay] = useState<MatchHistoryEntry | null>(null)

  useEffect(() => {
    if (!open) return
    setRivals(loadRivals())
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  useEffect(() => {
    if (!open) return
    let cancelled = false
    setLoading(true)
    setHistory(loadMatchHistory().slice(0, 12))
    void (async () => {
      const remote = isSupabaseConfigured() ? await sbGetLeaderboard(25) : []
      if (cancelled) return

      if (remote.length) {
        setRows(remote)
        setSource('live')
        setLoading(false)
        return
      }

      // Offline / RPC not deployed yet: show you at the top so the screen isn't empty
      setRows([
        {
          playerId: playerId || 'you',
          displayName: playerName || t.playerName,
          rating: arenaRating,
          games: arenaGames,
          rank: 1,
        },
      ])
      setSource(isSupabaseConfigured() ? 'empty' : 'local')
      setLoading(false)
    })()
    return () => {
      cancelled = true
    }
  }, [open, playerId, playerName, arenaRating, arenaGames, t.playerName])

  const myRank =
    rows.find((r) => r.playerId === playerId)?.rank ??
    (source !== 'live' ? 1 : null)

  const sheet = (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/70"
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
            className="panel-slab relative z-10 flex max-h-[min(92dvh,720px)] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl"
            initial={{ y: 56, opacity: 0.85 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 64, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[var(--brass-dim)]/25 px-4 py-3.5 sm:px-5">
              <div className="min-w-0">
                <p
                  id={titleId}
                  className="flex items-center gap-2 font-display text-[12px] tracking-[0.14em] text-[var(--brass)] uppercase"
                >
                  <Trophy size={14} aria-hidden />
                  {t.rankingTitle}
                </p>
                <p className="mt-1 text-sm text-[var(--parchment-dim)]">{t.rankingHint}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  playUiTap()
                  onClose()
                }}
                className="btn-arena btn-arena-ghost shrink-0 p-2 text-[var(--parchment-dim)]"
                aria-label={t.close}
              >
                <X size={18} />
              </button>
            </div>

            <div className="mx-4 mt-3 rounded-[var(--radius)] border border-[var(--brass-dim)]/30 bg-[var(--ink)]/40 px-3 py-2.5 sm:mx-5">
              <p className="text-[10px] tracking-wide text-[var(--brass-dim)] uppercase">
                {t.rankingYou}
              </p>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <p className="truncate font-display text-base text-[var(--parchment)]">
                  {playerName || t.playerName}
                </p>
                <p className="shrink-0 text-sm text-[var(--brass)]">
                  {arenaRating}
                  <span className="ml-1.5 text-[11px] text-[var(--parchment-dim)]">
                    {rankTitle(arenaRating)}
                  </span>
                </p>
              </div>
              <p className="mt-0.5 text-[11px] text-[var(--parchment-dim)]">
                {myRank != null
                  ? t.rankingYourRank.replace('{rank}', String(myRank))
                  : t.rankingUnranked}
                {' · '}
                {t.rankingGames.replace('{n}', String(arenaGames))}
              </p>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3 sm:px-5">
              {loading ? (
                <div className="flex items-center justify-center gap-2 py-16 text-[var(--parchment-dim)]">
                  <Loader2 size={18} className="animate-spin" />
                  {t.rankingLoading}
                </div>
              ) : (
                <ul className="space-y-1.5">
                  {rows.map((row) => {
                    const mine = row.playerId === playerId
                    return (
                      <li
                        key={`${row.rank}-${row.playerId}`}
                        className={[
                          'flex items-center gap-3 rounded-[var(--radius)] border px-3 py-2.5',
                          mine
                            ? 'border-[var(--brass)]/55 bg-[var(--brass)]/10'
                            : 'border-[var(--brass-dim)]/25 bg-[var(--ink)]/30',
                        ].join(' ')}
                      >
                        <div className="flex w-6 shrink-0 justify-center">{medalFor(row.rank)}</div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm text-[var(--parchment)]">
                            {row.displayName}
                            {mine ? (
                              <span className="ml-1.5 text-[10px] text-[var(--brass)]">
                                {t.rankingYouBadge}
                              </span>
                            ) : null}
                          </p>
                          <p className="text-[10px] text-[var(--parchment-dim)]">
                            {rankTitle(row.rating)} ·{' '}
                            {t.rankingGames.replace('{n}', String(row.games))}
                          </p>
                        </div>
                        <p className="shrink-0 font-display text-sm tabular-nums text-[var(--brass)]">
                          {row.rating}
                        </p>
                      </li>
                    )
                  })}
                </ul>
              )}

              {!loading && source === 'local' && (
                <p className="mt-3 text-center text-[11px] text-[var(--parchment-dim)]">
                  {t.rankingLocalHint}
                </p>
              )}
              {!loading && source === 'empty' && (
                <p className="mt-3 text-center text-[11px] text-[var(--parchment-dim)]">
                  {t.rankingEmptyHint}
                </p>
              )}

              <section className="mt-5 border-t border-[var(--brass-dim)]/20 pt-4">
                <p className="text-xs tracking-wide text-[var(--brass-dim)] uppercase">
                  {t.rivalsTitle}
                </p>
                {rivals.length === 0 ? (
                  <p className="mt-2 text-[12px] text-[var(--parchment-dim)]">{t.rivalsEmpty}</p>
                ) : (
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {rivals.slice(0, 8).map((r) => (
                      <li
                        key={r.name}
                        className="rounded-[var(--radius)] border border-[var(--brass-dim)]/25 px-2.5 py-1 text-[11px] text-[var(--parchment)]"
                      >
                        {r.name}
                        <span className="ml-1 text-[var(--parchment-dim)]">×{r.games}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="mt-5 border-t border-[var(--brass-dim)]/20 pt-4">
                <p className="text-xs tracking-wide text-[var(--brass-dim)] uppercase">
                  {t.historyTitle}
                </p>
                {history.length === 0 ? (
                  <p className="mt-2 text-[12px] text-[var(--parchment-dim)]">{t.historyEmpty}</p>
                ) : (
                  <ul className="mt-2 space-y-1.5">
                    {history.map((h) => {
                      const label =
                        h.result === 'win'
                          ? t.historyWin
                          : h.result === 'loss'
                            ? t.historyLoss
                            : t.historyDraw
                      const when = new Date(h.at).toLocaleString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                      return (
                        <li key={h.id}>
                          <button
                            type="button"
                            className="w-full rounded-[var(--radius)] border border-[var(--brass-dim)]/20 px-2.5 py-2 text-left text-[12px] transition hover:border-[var(--brass)]/40"
                            onClick={() => {
                              playUiTap()
                              if (h.moves && h.moves.length > 0) setReplay(h)
                            }}
                            disabled={!h.moves?.length}
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className={[
                                  'w-6 shrink-0 text-center font-semibold',
                                  h.result === 'win'
                                    ? 'text-[var(--brass)]'
                                    : h.result === 'loss'
                                      ? 'text-[var(--ember)]'
                                      : 'text-[var(--parchment-dim)]',
                                ].join(' ')}
                              >
                                {label}
                              </span>
                              <span className="min-w-0 flex-1 truncate text-[var(--parchment)]">
                                {h.opponent}
                              </span>
                              <span className="shrink-0 text-[10px] text-[var(--parchment-dim)]">
                                {when}
                              </span>
                            </div>
                            {h.moves && h.moves.length > 0 && (
                              <p className="mt-1 line-clamp-2 font-mono text-[10px] leading-snug text-[var(--parchment-dim)]">
                                {t.replayOpen} · {h.moves.slice(0, 16).join(' ')}
                                {h.moves.length > 16 ? ' …' : ''}
                              </p>
                            )}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </section>
            </div>
          </motion.div>
          <ReplaySheet
            entry={replay}
            skinId={skinId}
            open={Boolean(replay)}
            onClose={() => setReplay(null)}
          />
        </motion.div>
      )}
    </AnimatePresence>
  )

  return createPortal(sheet, document.body)
}
