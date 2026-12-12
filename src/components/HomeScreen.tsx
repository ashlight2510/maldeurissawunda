import { motion } from 'framer-motion'
import type { Difficulty, GameMode } from '../lib/types'
import { getPlayerName, setPlayerName } from '../lib/storage'
import { useState } from 'react'
import { Swords, Users, Sparkles, Zap } from 'lucide-react'
import { SkinPicker } from './SkinPicker'
import { LanguageSwitcher } from './LanguageSwitcher'
import { getSkin, type SkinId } from '../lib/skins'
import { rankTitle } from '../lib/rating'
import { matchBackend } from '../lib/matchClient'
import { useI18n } from '../lib/i18n/I18nProvider'
import { playUiTap, unlockAudio } from '../lib/sound'
import { PieceGlyph } from './PieceGlyph'

type Props = {
  premium: boolean
  skinId: SkinId
  arenaRating: number
  onSkinChange: (id: SkinId) => void
  onStart: (mode: GameMode, difficulty: Difficulty) => void
  onRanked: () => void
  onFriendRoom: () => void
  onOpenPremium: () => void
}

export function HomeScreen({
  premium,
  skinId,
  arenaRating,
  onSkinChange,
  onStart,
  onRanked,
  onFriendRoom,
  onOpenPremium,
}: Props) {
  const { t, tf, locale } = useI18n()
  const [name, setName] = useState(getPlayerName())
  const [difficulty, setDifficulty] = useState<Difficulty>('duelist')
  const skin = getSkin(skinId)
  const backend = matchBackend()
  const skinLabel = locale === 'en' ? skin.name : skin.nameKo

  const tap = (fn: () => void) => {
    unlockAudio()
    playUiTap()
    fn()
  }

  return (
    <div className="arena-root grain scanlines crt-vignette relative flex min-h-dvh flex-col overflow-hidden">
      <div className="torch-flicker pointer-events-none absolute top-10 left-[8%] h-48 w-48 rounded-full bg-[var(--ember)]/30" />
      <div className="torch-flicker pointer-events-none absolute top-24 right-[4%] h-36 w-36 rounded-full bg-[var(--brass)]/18 [animation-delay:1.2s]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 overflow-hidden">
        <div className="sweep-light absolute top-0 left-0 h-full w-1/3 bg-gradient-to-r from-transparent via-[var(--brass)]/15 to-transparent" />
      </div>

      <header
        className="relative z-10 px-5 pt-6"
        style={{ paddingTop: 'calc(1.5rem + var(--safe-top))' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-pixel text-[9px] text-[var(--brass-dim)] uppercase">{skin.accentLabel}</p>
          <div className="flex flex-wrap items-center gap-2">
            <LanguageSwitcher />
            <div className="panel-slab px-2.5 py-1 font-pixel text-[8px] text-[var(--brass)]">
              {arenaRating} · {rankTitle(arenaRating)}
            </div>
            <button
              type="button"
              onClick={() => tap(onOpenPremium)}
              className="btn-arena inline-flex items-center gap-1.5 border border-[var(--brass)]/45 px-2.5 py-1 text-[11px] text-[var(--brass)]"
            >
              <Sparkles size={14} />
              {premium ? t.premium : t.removeAds}
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-lg flex-1 flex-col px-5 pb-10">
        <motion.div
          className="mt-4"
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
        >
          <div className="crt-bezel mx-auto w-full max-w-md">
            <div className="crt-screen relative px-4 pt-8 pb-6 sm:px-6 sm:pt-10 sm:pb-8">
              <div className="pointer-events-none absolute inset-x-6 top-3 flex justify-between">
                <span className="font-pixel text-[7px] text-[var(--brass)]/50">CH.01</span>
                <span className="font-pixel text-[7px] text-[var(--ember)]/70">LIVE</span>
              </div>

              <div className="relative z-[1] mb-5 flex justify-center gap-3">
                <motion.div
                  animate={{ y: [0, -7, 0], rotate: [0, -4, 0] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <PieceGlyph type="n" color="b" skinId={skinId} className="h-14 w-14" />
                </motion.div>
                <motion.div
                  className="self-center font-pixel text-[10px] text-[var(--ember)]"
                  animate={{ opacity: [0.4, 1, 0.4], scale: [1, 1.15, 1] }}
                  transition={{ duration: 1.4, repeat: Infinity }}
                >
                  VS
                </motion.div>
                <motion.div
                  animate={{ y: [0, -7, 0], rotate: [0, 4, 0] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: 0.35 }}
                >
                  <PieceGlyph type="q" color="w" skinId={skinId} className="h-14 w-14" />
                </motion.div>
              </div>

              <h1 className="brand-hero phosphor-pulse relative z-[1]">{t.brand}</h1>
              <p className="relative z-[1] mx-auto mt-4 max-w-xs text-center text-sm text-[var(--parchment-dim)]">
                {tf(t.tagline, {
                  skin: skinLabel,
                  backend:
                    backend === 'supabase' ? t.matchBackendSupabase : t.matchBackendLocal,
                })
                  .split(skinLabel)
                  .map((part, i, arr) =>
                    i < arr.length - 1 ? (
                      <span key={i}>
                        {part}
                        <span className="text-[var(--brass)]">{skinLabel}</span>
                      </span>
                    ) : (
                      <span key={i}>{part}</span>
                    ),
                  )}
              </p>
            </div>
          </div>
        </motion.div>

        <div className="mt-6">
          <SkinPicker
            value={skinId}
            onChange={(id) => {
              playUiTap()
              onSkinChange(id)
            }}
          />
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
          <button
            type="button"
            onClick={() => tap(onRanked)}
            className="btn-arena btn-arena-primary flex items-center justify-center gap-2 py-3.5 font-display tracking-wide"
          >
            <Zap size={18} />
            {t.rankedMatch}
          </button>
          <button
            type="button"
            onClick={() => tap(() => onStart('ai', difficulty))}
            className="btn-arena btn-arena-ghost flex items-center justify-center gap-2 py-3.5 font-display tracking-wide"
          >
            <Swords size={18} />
            {t.vsAi}
          </button>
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
      </main>
    </div>
  )
}
