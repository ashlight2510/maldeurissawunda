import { motion } from 'framer-motion'
import type { Difficulty, GameMode } from '../lib/types'
import { getPlayerName, setPlayerName } from '../lib/storage'
import { useState } from 'react'
import { Crown, Swords, Users, Sparkles, Zap } from 'lucide-react'
import { SkinPicker } from './SkinPicker'
import { LanguageSwitcher } from './LanguageSwitcher'
import { getSkin, type SkinId } from '../lib/skins'
import { rankTitle } from '../lib/rating'
import { matchBackend } from '../lib/matchClient'
import { useI18n } from '../lib/i18n/I18nProvider'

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

  return (
    <div className="grain relative flex min-h-dvh flex-col overflow-hidden">
      <div className="torch-flicker pointer-events-none absolute top-16 left-[12%] h-40 w-40 rounded-full bg-[var(--ember)]/35" />
      <div className="torch-flicker pointer-events-none absolute top-28 right-[8%] h-32 w-32 rounded-full bg-[var(--brass)]/20 [animation-delay:1.2s]" />

      <header
        className="relative z-10 px-5 pt-6"
        style={{ paddingTop: 'calc(1.5rem + var(--safe-top))' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-display text-[11px] tracking-[0.35em] text-[var(--brass)] uppercase">
            {skin.accentLabel}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <LanguageSwitcher />
            <div className="border border-[var(--brass)]/40 px-2.5 py-1 text-[11px] text-[var(--brass)]">
              {arenaRating} · {rankTitle(arenaRating)}
            </div>
            <button
              type="button"
              onClick={onOpenPremium}
              className="inline-flex items-center gap-1.5 border border-[var(--brass)]/50 px-2.5 py-1 text-[11px] text-[var(--brass)]"
            >
              <Sparkles size={14} />
              {premium ? t.premium : t.removeAds}
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-5 pb-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
        >
          <div className="mb-6 flex justify-center">
            <motion.div
              className="relative"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Crown className="h-14 w-14 text-[var(--brass)]" strokeWidth={1.25} />
            </motion.div>
          </div>
          <h1 className="font-display text-center text-4xl leading-none text-[var(--parchment)] sm:text-5xl">
            {t.brand}
          </h1>
          <p className="mx-auto mt-4 max-w-sm text-center text-[var(--parchment-dim)]">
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
        </motion.div>

        <div className="mt-7">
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
            className="mt-2 w-full border border-[var(--brass-dim)]/40 bg-[color-mix(in_srgb,var(--ink)_80%,transparent)] px-3 py-2.5 text-[var(--parchment)] outline-none focus:border-[var(--brass)]"
          />
        </label>

        <div className="mt-5">
          <p className="text-xs tracking-wide text-[var(--brass-dim)] uppercase">
            {t.aiDifficulty}
          </p>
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
                onClick={() => setDifficulty(id)}
                className={[
                  'border py-2 text-sm',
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
            onClick={onRanked}
            className="flex items-center justify-center gap-2 bg-[var(--ember)] py-3.5 font-display tracking-wide text-[var(--ink)]"
          >
            <Zap size={18} />
            {t.rankedMatch}
          </button>
          <button
            type="button"
            onClick={() => onStart('ai', difficulty)}
            className="flex items-center justify-center gap-2 border border-[var(--brass)]/60 py-3.5 font-display tracking-wide text-[var(--brass)]"
          >
            <Swords size={18} />
            {t.vsAi}
          </button>
          <button
            type="button"
            onClick={() => onStart('local', difficulty)}
            className="flex items-center justify-center gap-2 border border-[var(--brass-dim)]/50 py-3 font-display tracking-wide text-[var(--parchment-dim)]"
          >
            <Users size={18} />
            {t.localTwo}
          </button>
          <button
            type="button"
            onClick={onFriendRoom}
            className="flex items-center justify-center gap-2 border border-[var(--brass)]/40 py-3 font-display tracking-wide text-[var(--parchment)]"
          >
            <Users size={18} />
            {t.friendRoom}
          </button>
        </div>
      </main>
    </div>
  )
}
