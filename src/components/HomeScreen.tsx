import { motion } from 'framer-motion'
import type { Difficulty, GameMode } from '../lib/types'
import { getPlayerName, setPlayerName } from '../lib/storage'
import { useState } from 'react'
import { Crown, Swords, Users, Sparkles } from 'lucide-react'

type Props = {
  premium: boolean
  onStart: (mode: GameMode, difficulty: Difficulty) => void
  onOpenPremium: () => void
}

export function HomeScreen({ premium, onStart, onOpenPremium }: Props) {
  const [name, setName] = useState(getPlayerName())
  const [difficulty, setDifficulty] = useState<Difficulty>('duelist')

  return (
    <div className="grain relative flex min-h-dvh flex-col overflow-hidden">
      <div className="torch-flicker pointer-events-none absolute top-16 left-[12%] h-40 w-40 rounded-full bg-[var(--ember)]/35" />
      <div className="torch-flicker pointer-events-none absolute top-28 right-[8%] h-32 w-32 rounded-full bg-[var(--brass)]/20 [animation-delay:1.2s]" />

      <header
        className="relative z-10 px-5 pt-6"
        style={{ paddingTop: 'calc(1.5rem + var(--safe-top))' }}
      >
        <div className="flex items-center justify-between">
          <p className="font-display text-[11px] tracking-[0.35em] text-[var(--brass)] uppercase">
            Est. 1988 spirit
          </p>
          <button
            type="button"
            onClick={onOpenPremium}
            className="inline-flex items-center gap-1.5 border border-[var(--brass)]/50 px-2.5 py-1 text-[11px] text-[var(--brass)]"
          >
            <Sparkles size={14} />
            {premium ? 'Premium' : '광고 제거'}
          </button>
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
          <h1 className="font-display text-center text-5xl leading-none text-[var(--parchment)] sm:text-6xl">
            Battleboard
          </h1>
          <p className="mx-auto mt-4 max-w-sm text-center text-[var(--parchment-dim)]">
            매킨토시 배틀 체스처럼, 말이 직접 싸우는 가벼운 아레나. 채팅으로 도발하고, 광고는
            프리미엄으로 끄세요.
          </p>
        </motion.div>

        <label className="mt-8 block text-xs tracking-wide text-[var(--brass-dim)] uppercase">
          플레이어 이름
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setPlayerName(e.target.value)
            }}
            className="mt-2 w-full border border-[var(--brass-dim)]/40 bg-[#120c09]/80 px-3 py-2.5 text-[var(--parchment)] outline-none focus:border-[var(--brass)]"
          />
        </label>

        <div className="mt-5">
          <p className="text-xs tracking-wide text-[var(--brass-dim)] uppercase">AI 난이도</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {(
              [
                ['casual', '캐주얼'],
                ['duelist', '결투사'],
                ['warlord', '군주'],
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
            onClick={() => onStart('ai', difficulty)}
            className="flex items-center justify-center gap-2 bg-[var(--ember)] py-3.5 font-display tracking-wide text-[#1a0e08]"
          >
            <Swords size={18} />
            AI와 결투
          </button>
          <button
            type="button"
            onClick={() => onStart('local', difficulty)}
            className="flex items-center justify-center gap-2 border border-[var(--brass)]/60 py-3.5 font-display tracking-wide text-[var(--brass)]"
          >
            <Users size={18} />
            같은 기기 2인
          </button>
        </div>
      </main>
    </div>
  )
}
