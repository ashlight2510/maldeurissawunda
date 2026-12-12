import { motion } from 'framer-motion'
import type { Difficulty, GameMode } from '../lib/types'
import { getPlayerName, setPlayerName } from '../lib/storage'
import { useState } from 'react'
import { Settings2, Swords, Users, Zap } from 'lucide-react'
import { AdBanner } from './AdBanner'
import { LobbySettingsSheet } from './LobbySettingsSheet'
import { LanguageSwitcher } from './LanguageSwitcher'
import { ArenaIdleStage } from './ArenaIdleStage'
import { BrandLockup } from './BrandLockup'
import { getSkin, type SkinId } from '../lib/skins'
import { rankTitle } from '../lib/rating'
import { useI18n } from '../lib/i18n/I18nProvider'
import { playUiTap, unlockAudio } from '../lib/sound'
import { isSupabaseConfigured } from '../lib/supabase/client'
import {
  GOOGLE_OAUTH_CALLBACK_URI,
  GOOGLE_REDIRECT_URI_PENDING,
} from '../lib/supabase/publicDefaults'

type Props = {
  premium: boolean
  skinId: SkinId
  arenaRating: number
  googleUserEmail?: string | null
  googleBusy?: boolean
  googleHint?: string | null
  onSkinChange: (id: SkinId) => void
  onStart: (mode: GameMode, difficulty: Difficulty) => void
  onRanked: () => void
  onFriendRoom: () => void
  onOpenPremium: () => void
  onGoogleSignIn: () => void
  onGoogleSignOut: () => void
}

export function HomeScreen({
  premium,
  skinId,
  arenaRating,
  googleUserEmail,
  googleBusy,
  googleHint,
  onSkinChange,
  onStart,
  onRanked,
  onFriendRoom,
  onOpenPremium,
  onGoogleSignIn,
  onGoogleSignOut,
}: Props) {
  const { t, locale } = useI18n()
  const [name, setName] = useState(getPlayerName())
  const [difficulty, setDifficulty] = useState<Difficulty>('duelist')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [copiedCallback, setCopiedCallback] = useState(false)
  const skin = getSkin(skinId)
  const skinLabel = locale === 'en' ? skin.name : skin.nameKo
  const showGoogleRedirectHint =
    !googleUserEmail && (GOOGLE_REDIRECT_URI_PENDING || googleHint === 'redirect')
  const showGoogleErrorHint = !googleUserEmail && Boolean(googleHint) && googleHint !== 'redirect'

  const tap = (fn: () => void) => {
    unlockAudio()
    playUiTap()
    fn()
  }

  return (
    <div className="arena-root grain scanlines crt-vignette relative flex min-h-dvh flex-col">
      <div className="torch-flicker pointer-events-none absolute top-10 left-[8%] h-48 w-48 rounded-full bg-[var(--ember)]/25" />
      <div className="torch-flicker pointer-events-none absolute top-28 right-[6%] h-36 w-36 rounded-full bg-[var(--brass)]/14 [animation-delay:1.2s]" />

      <section
        className="relative z-10 flex min-h-dvh flex-col px-5"
        style={{ paddingTop: 'calc(1rem + var(--safe-top))' }}
      >
        <header className="flex flex-wrap items-center justify-between gap-2">
          <LanguageSwitcher />
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[11px] text-[var(--brass)]">
              {arenaRating} · {rankTitle(arenaRating)}
            </p>
            <button
              type="button"
              onClick={() => tap(() => setSettingsOpen(true))}
              className="btn-arena border border-[var(--brass)]/45 px-2.5 py-1 text-[11px] text-[var(--brass)]"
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
              className="btn-arena border border-[var(--brass)]/45 px-2.5 py-1 text-[11px] text-[var(--brass)]"
            >
              {premium ? t.premium : t.removeAds}
            </button>
          </div>
        </header>

        <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center gap-3 pb-3 pt-2">
          <BrandLockup />

          <motion.div
            className="mx-auto w-full max-w-[min(100%,280px)] sm:max-w-md"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05 }}
          >
            <ArenaIdleStage skinId={skinId} />
            <p className="mt-2 text-center font-pixel text-[8px] text-[var(--brass-dim)]">
              {skinLabel}
              {name.trim() ? ` · ${name.trim()}` : ''}
            </p>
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
            <button
              type="button"
              onClick={() => tap(() => onStart('ai', difficulty))}
              className="btn-arena btn-arena-ghost flex items-center justify-center gap-2 py-3 font-display tracking-wide"
            >
              <Swords size={18} />
              {t.vsAi}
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
        </div>
      </section>

      {!premium && <AdBanner onUpgrade={onOpenPremium} slotKey="lobby" />}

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
    </div>
  )
}
