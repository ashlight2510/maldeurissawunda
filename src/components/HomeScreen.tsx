import { motion } from 'framer-motion'
import type { Difficulty, GameMode } from '../lib/types'
import { getPlayerName, setPlayerName } from '../lib/storage'
import { useState } from 'react'
import { ChevronDown, Swords, Users, Zap } from 'lucide-react'
import { AdBanner } from './AdBanner'
import { SkinPicker } from './SkinPicker'
import { LanguageSwitcher } from './LanguageSwitcher'
import { ArenaIdleStage } from './ArenaIdleStage'
import { getSkin, type SkinId } from '../lib/skins'
import { rankTitle } from '../lib/rating'
import { useI18n } from '../lib/i18n/I18nProvider'
import { playUiTap, unlockAudio } from '../lib/sound'
import { isSupabaseConfigured } from '../lib/supabase/client'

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
  const skin = getSkin(skinId)
  const skinLabel = locale === 'en' ? skin.name : skin.nameKo

  const tap = (fn: () => void) => {
    unlockAudio()
    playUiTap()
    fn()
  }

  const scrollToSetup = () => {
    playUiTap()
    document.getElementById('lobby-setup')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="arena-root grain scanlines crt-vignette relative flex min-h-dvh flex-col">
      <div className="torch-flicker pointer-events-none absolute top-10 left-[8%] h-48 w-48 rounded-full bg-[var(--ember)]/25" />
      <div className="torch-flicker pointer-events-none absolute top-28 right-[6%] h-36 w-36 rounded-full bg-[var(--brass)]/14 [animation-delay:1.2s]" />

      {/* —— First viewport: arena stage —— */}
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
              onClick={() => tap(onOpenPremium)}
              className="btn-arena border border-[var(--brass)]/45 px-2.5 py-1 text-[11px] text-[var(--brass)]"
            >
              {premium ? t.premium : t.removeAds}
            </button>
          </div>
        </header>

        <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center gap-3 pb-3 pt-2">
          <motion.div
            className="text-center"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="brand-hero phosphor-pulse">{t.brand}</h1>
            <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--parchment-dim)]">
              {t.taglineHero}
            </p>
          </motion.div>

          <motion.div
            className="mx-auto w-full max-w-[min(100%,280px)] sm:max-w-md"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05 }}
          >
            <ArenaIdleStage skinId={skinId} />
            <p className="mt-2 text-center font-pixel text-[8px] text-[var(--brass-dim)]">
              {skinLabel}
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
                {googleHint && (
                  <p className="text-center text-[10px] leading-snug text-[var(--ember)]">
                    {googleHint === 'redirect' ? t.googleNeedRedirect : googleHint}
                  </p>
                )}
              </div>
            )}
            <p className="text-center text-[10px] tracking-wide text-[var(--brass-dim)]">
              {isSupabaseConfigured() ? t.onlineReady : t.offlinePractice}
            </p>
          </motion.div>

          <button
            type="button"
            onClick={scrollToSetup}
            className="mb-1 inline-flex items-center justify-center gap-1 self-center text-[11px] text-[var(--parchment-dim)]"
          >
            {t.setupScroll}
            <ChevronDown size={14} className="lobby-scroll-chevron" />
          </button>
        </div>
      </section>

      {/* —— Below fold: theme + setup —— */}
      <section
        id="lobby-setup"
        className="relative z-10 mx-auto w-full max-w-lg scroll-mt-4 px-5 pb-12"
        style={{ paddingBottom: 'calc(3rem + var(--safe-bottom))' }}
      >
        <p className="font-pixel text-[9px] text-[var(--brass-dim)] uppercase">{t.setupLabel}</p>

        <div className="mt-4">
          <SkinPicker value={skinId} onChange={onSkinChange} />
        </div>

        <label className="mt-6 block text-xs tracking-wide text-[var(--brass-dim)] uppercase">
          {t.playerName}
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setPlayerName(e.target.value)
            }}
            className="panel-slab mt-2 w-full px-3 py-2.5 text-[var(--parchment)] outline-none focus:border-[var(--brass)]"
          />
        </label>

        <div className="mt-5">
          <p className="text-xs tracking-wide text-[var(--brass-dim)] uppercase">{t.aiDifficulty}</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {(
              [
                ['casual', t.casual],
                ['duelist', t.duelist],
                ['warlord', t.warlord],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  playUiTap()
                  setDifficulty(id)
                }}
                className={[
                  'btn-arena border py-2 text-sm',
                  difficulty === id
                    ? 'border-[var(--brass)] bg-[var(--brass)]/15 text-[var(--brass)]'
                    : 'border-[var(--brass-dim)]/35 text-[var(--parchment-dim)]',
                ].join(' ')}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-3">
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
    </div>
  )
}
