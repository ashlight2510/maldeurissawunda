import { motion } from 'framer-motion'
import type { Difficulty, GameMode } from '../lib/types'
import { getArenaGames, getPlayerName, setPlayerName } from '../lib/storage'
import { useState } from 'react'
import { CalendarDays, Flame, Radio, Settings2, Share2, Swords, Trophy, Users, Zap } from 'lucide-react'
import { isDailyDoneToday } from '../lib/dailyDuel'
import { loadMatchHistory } from '../lib/matchHistory'
import { loadStreak, streakLabel } from '../lib/streak'
import { LobbySettingsSheet } from './LobbySettingsSheet'
import { RankingSheet } from './RankingSheet'
import { ArenaIdleStage } from './ArenaIdleStage'
import { BrandLockup } from './BrandLockup'
import { getSkin, type SkinId } from '../lib/skins'
import { rankTitle } from '../lib/rating'
import { useI18n } from '../lib/i18n/I18nProvider'
import { playRoomShare, playUiTap, unlockAudio } from '../lib/sound'
import { shareApp } from '../lib/shareApp'
import { renderResultCard } from '../lib/resultCard'
import { isSupabaseConfigured } from '../lib/supabase/client'
import {
  GOOGLE_OAUTH_CALLBACK_URI,
  GOOGLE_REDIRECT_URI_PENDING,
} from '../lib/supabase/publicDefaults'

type Props = {
  premium: boolean
  skinId: SkinId
  arenaRating: number
  playerId: string
  googleUserEmail?: string | null
  googleBusy?: boolean
  googleHint?: string | null
  onSkinChange: (id: SkinId) => void
  onStart: (mode: GameMode, difficulty: Difficulty) => void
  onDailyDuel: () => void
  onRanked: () => void
  onFriendRoom: () => void
  onNearby: () => void
  onOpenPremium: () => void
  onGoogleSignIn: () => void
  onGoogleSignOut: () => void
}

export function HomeScreen({
  premium,
  skinId,
  arenaRating,
  playerId,
  googleUserEmail,
  googleBusy,
  googleHint,
  onSkinChange,
  onStart,
  onDailyDuel,
  onRanked,
  onFriendRoom,
  onNearby,
  onOpenPremium,
  onGoogleSignIn,
  onGoogleSignOut,
}: Props) {
  const { t, locale, tf } = useI18n()
  const [name, setName] = useState(getPlayerName())
  const [difficulty, setDifficulty] = useState<Difficulty>('duelist')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [rankingOpen, setRankingOpen] = useState(false)
  const [copiedCallback, setCopiedCallback] = useState(false)
  const [shareHint, setShareHint] = useState<string | null>(null)
  const streak = streakLabel(loadStreak())
  const dailyDone = isDailyDoneToday()
  const lastMatch = loadMatchHistory()[0]
  const skin = getSkin(skinId)
  const skinLabel = locale === 'en' ? skin.name : skin.nameKo
  const lastResultLabel =
    lastMatch?.result === 'win'
      ? t.historyWin
      : lastMatch?.result === 'loss'
        ? t.historyLoss
        : lastMatch?.result === 'draw'
          ? t.historyDraw
          : null
  const showGoogleRedirectHint =
    !googleUserEmail && (GOOGLE_REDIRECT_URI_PENDING || googleHint === 'redirect')
  const showGoogleErrorHint = !googleUserEmail && Boolean(googleHint) && googleHint !== 'redirect'

  const tap = (fn: () => void) => {
    unlockAudio()
    playUiTap()
    fn()
  }

  const onShare = () => {
    unlockAudio()
    playRoomShare()
    void shareApp({
      title: t.brand,
      text: t.shareAppText,
      card: () =>
        renderResultCard({
          fen: 'r1b1kb1r/pppp1Qpp/2n2n2/4q3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 5',
          orientation: 'w',
          skinId,
          brand: t.brand,
          headline: t.cardInvite,
        }),
    }).then((result) => {
      if (result === 'copied') {
        setShareHint(t.shareAppCopied)
        window.setTimeout(() => setShareHint(null), 1800)
      } else if (result === 'failed') {
        setShareHint(t.shareAppFail)
        window.setTimeout(() => setShareHint(null), 1800)
      }
    })
  }

  const noisyFx = skinId === 'mac1988' || skinId === 'pixel' || skinId === 'adult'

  return (
    <div
      className={[
        'arena-root relative flex min-h-dvh flex-col',
        noisyFx ? 'grain scanlines crt-vignette' : 'grain',
      ].join(' ')}
    >
      <div className="pointer-events-none absolute top-10 left-[8%] h-56 w-56 rounded-full bg-[var(--ember)]/18 blur-3xl" />
      <div className="pointer-events-none absolute top-32 right-[4%] h-44 w-44 rounded-full bg-[var(--brass)]/12 blur-3xl" />

      <section
        className="relative z-10 flex min-h-dvh flex-col px-5"
        style={{ paddingTop: 'calc(1rem + var(--safe-top))' }}
      >
        <header className="flex flex-wrap items-center justify-end gap-2">
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => tap(() => setRankingOpen(true))}
              className="ui-chip inline-flex items-center gap-1 px-2.5 py-1 text-[11px] text-[var(--brass)]"
              aria-haspopup="dialog"
              aria-expanded={rankingOpen}
            >
              <Trophy size={12} aria-hidden />
              {arenaRating} · {rankTitle(arenaRating)}
            </button>
            {streak > 0 && (
              <span className="ui-chip inline-flex items-center gap-1 px-2.5 py-1 text-[11px] text-[var(--ember)]">
                <Flame size={12} aria-hidden />
                {tf(t.streakLabel, { n: String(streak) })}
              </span>
            )}
            <button
              type="button"
              onClick={onShare}
              className="btn-arena btn-arena-ghost px-2.5 py-1 text-[11px]"
              aria-label={t.shareApp}
            >
              <span className="inline-flex items-center gap-1">
                <Share2 size={12} aria-hidden />
                {t.shareApp}
              </span>
            </button>
            <button
              type="button"
              onClick={() => tap(() => setSettingsOpen(true))}
              className="btn-arena btn-arena-ghost px-2.5 py-1 text-[11px]"
              aria-haspopup="dialog"
              aria-expanded={settingsOpen}
            >
              <span className="inline-flex items-center gap-1">
                <Settings2 size={12} aria-hidden />
                {t.settingsTitle}
              </span>
            </button>
            <button
              type="button"
              onClick={() => tap(onOpenPremium)}
              className="btn-arena btn-arena-ghost px-2.5 py-1 text-[11px]"
            >
              {premium ? t.premium : t.removeAds}
            </button>
          </div>
        </header>
        {shareHint && (
          <p className="mt-2 text-center text-[11px] text-[var(--brass)]" role="status">
            {shareHint}
          </p>
        )}

        <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center gap-3 pb-3 pt-2">
          <BrandLockup />

          <motion.div
            className="mx-auto w-full max-w-[min(100%,280px)] sm:max-w-md"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05 }}
          >
            <ArenaIdleStage skinId={skinId} />
            <p className="mt-2 text-center text-[11px] tracking-wide text-[var(--brass-dim)]">
              {skinLabel}
              {name.trim() ? ` · ${name.trim()}` : ''}
            </p>
            {lastMatch && lastResultLabel && (
              <button
                type="button"
                onClick={() => tap(() => setRankingOpen(true))}
                className="mt-1 block w-full text-center text-[11px] text-[var(--parchment-dim)] underline-offset-2 hover:underline"
              >
                {t.lastResult}: {lastResultLabel} · {lastMatch.opponent}
              </button>
            )}
          </motion.div>

          <motion.div
            className="grid gap-2.5"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.12 }}
          >
            <button
              type="button"
              onClick={() => tap(onRanked)}
              className="btn-arena btn-arena-primary flex items-center justify-center gap-2 py-3 font-display tracking-wide"
            >
              <Zap size={18} />
              {t.rankedMatch}
            </button>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => tap(() => setRankingOpen(true))}
                className="btn-arena btn-arena-ghost flex items-center justify-center gap-2 py-3 font-display tracking-wide"
              >
                <Trophy size={18} />
                {t.rankingOpen}
              </button>
              <button
                type="button"
                onClick={onShare}
                className="btn-arena btn-arena-ghost flex items-center justify-center gap-2 py-3 font-display tracking-wide"
              >
                <Share2 size={18} />
                {t.shareApp}
              </button>
            </div>
            <button
              type="button"
              onClick={() => tap(() => onStart('ai', difficulty))}
              className="btn-arena btn-arena-ghost flex items-center justify-center gap-2 py-3 font-display tracking-wide"
            >
              <Swords size={18} />
              {t.vsAi}
            </button>
            <button
              type="button"
              disabled={dailyDone}
              onClick={() => tap(onDailyDuel)}
              className="btn-arena btn-arena-ghost flex flex-col items-center justify-center gap-0.5 py-2.5 font-display tracking-wide disabled:opacity-55"
            >
              <span className="inline-flex items-center gap-2">
                <CalendarDays size={18} />
                {dailyDone ? t.dailyDuelDone : t.dailyDuel}
              </span>
              <span className="text-[10px] font-sans font-normal tracking-normal text-[var(--parchment-dim)]">
                {t.dailyDuelHint}
              </span>
            </button>
            {isSupabaseConfigured() && (
              <div className="grid gap-1.5">
                {googleUserEmail ? (
                  <button
                    type="button"
                    onClick={() => tap(onGoogleSignOut)}
                    disabled={googleBusy}
                    className="btn-arena btn-arena-ghost flex items-center justify-center gap-2 py-2.5 text-sm text-[var(--parchment-dim)]"
                  >
                    {googleBusy ? t.googleBusy : `${t.googleSignOut} · ${googleUserEmail}`}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => tap(onGoogleSignIn)}
                    disabled={googleBusy}
                    className="btn-arena flex items-center justify-center gap-2 border border-[var(--brass)]/50 bg-white/95 py-2.5 font-display text-sm tracking-wide text-[#1a0e08]"
                  >
                    <span aria-hidden className="text-base font-bold text-[#4285F4]">
                      G
                    </span>
                    {googleBusy ? t.googleBusy : t.googleSignIn}
                  </button>
                )}
                {googleUserEmail && (
                  <p className="text-center text-[10px] text-[var(--brass)]">{t.googleSignedIn}</p>
                )}
                {showGoogleRedirectHint && (
                  <div className="rounded-md border border-[var(--ember)]/40 bg-[var(--ember)]/10 px-3 py-2 text-left">
                    <p className="text-[11px] leading-snug text-[var(--ember)]">
                      {t.googleNeedRedirect}
                    </p>
                    <p className="mt-1 text-[10px] leading-snug text-[var(--parchment-dim)]">
                      {t.googleNeedRedirectDetail}
                    </p>
                    <code className="mt-1 block break-all text-[9px] text-[var(--brass)]">
                      {GOOGLE_OAUTH_CALLBACK_URI}
                    </code>
                    <button
                      type="button"
                      className="mt-2 text-[10px] text-[var(--brass)] underline"
                      onClick={() => {
                        void navigator.clipboard
                          ?.writeText(GOOGLE_OAUTH_CALLBACK_URI)
                          .then(() => {
                            setCopiedCallback(true)
                            window.setTimeout(() => setCopiedCallback(false), 1600)
                          })
                      }}
                    >
                      {copiedCallback ? t.googleCopied : t.googleCopyCallback}
                    </button>
                  </div>
                )}
                {showGoogleErrorHint && (
                  <div className="rounded-md border border-[var(--ember)]/40 bg-[var(--ember)]/10 px-3 py-2 text-left">
                    <p className="text-[11px] leading-snug text-[var(--ember)]">
                      {/exchange external code/i.test(googleHint || '')
                        ? t.googleExchangeFailed
                        : googleHint}
                    </p>
                    {/exchange external code/i.test(googleHint || '') && (
                      <p className="mt-1 text-[10px] leading-snug text-[var(--parchment-dim)]">
                        {t.googleExchangeFailedDetail}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
            <p className="text-center text-[10px] tracking-wide text-[var(--brass-dim)]">
              {isSupabaseConfigured() ? t.onlineReady : t.offlinePractice}
            </p>
          </motion.div>

          <button
            type="button"
            onClick={() => tap(() => setSettingsOpen(true))}
            className="btn-arena btn-arena-ghost mb-1 inline-flex items-center justify-center gap-2 self-center px-4 py-2 text-[12px] text-[var(--parchment-dim)]"
            aria-haspopup="dialog"
            aria-expanded={settingsOpen}
          >
            <Settings2 size={14} aria-hidden />
            {t.setupScroll}
          </button>
        </div>
      </section>

      <section
        id="lobby-setup"
        className="relative z-10 mx-auto w-full max-w-lg scroll-mt-4 px-5 pb-12"
        style={{ paddingBottom: 'calc(3rem + var(--safe-bottom))' }}
      >
        <div className="grid gap-3">
          <p className="text-xs tracking-wide text-[var(--brass-dim)] uppercase">{t.moreModes}</p>
          <button
            type="button"
            onClick={() => tap(() => onStart('local', difficulty))}
            className="btn-arena btn-arena-ghost flex items-center justify-center gap-2 py-3 font-display tracking-wide text-[var(--parchment-dim)]"
          >
            <Users size={18} />
            {t.localTwo}
          </button>
          <button
            type="button"
            onClick={() => tap(onFriendRoom)}
            className="btn-arena btn-arena-ghost flex items-center justify-center gap-2 py-3 font-display tracking-wide"
          >
            <Users size={18} />
            {t.friendRoom}
          </button>
          <button
            type="button"
            onClick={() => tap(onNearby)}
            className="btn-arena btn-arena-ghost flex items-center justify-center gap-2 py-3 font-display tracking-wide"
          >
            <Radio size={18} />
            {t.nearbyOpen}
          </button>
          <a
            href="/privacy.html"
            className="mt-2 text-center text-[11px] text-[var(--brass-dim)] underline-offset-2 hover:underline"
          >
            {t.privacy}
          </a>
        </div>
      </section>

      <LobbySettingsSheet
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        skinId={skinId}
        onSkinChange={onSkinChange}
        playerName={name}
        onPlayerNameChange={(next) => {
          setName(next)
          setPlayerName(next)
        }}
        difficulty={difficulty}
        onDifficultyChange={setDifficulty}
      />
      <RankingSheet
        open={rankingOpen}
        onClose={() => setRankingOpen(false)}
        playerId={playerId}
        playerName={name}
        arenaRating={arenaRating}
        arenaGames={getArenaGames()}
        skinId={skinId}
      />
    </div>
  )
}
