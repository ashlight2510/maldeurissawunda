import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Settings2, X } from 'lucide-react'
import { PieceGlyph } from './PieceGlyph'
import { AgeGateModal } from './AgeGateModal'
import { LanguageSwitcher } from './LanguageSwitcher'
import { SKIN_LIST, getSkin, type SkinId } from '../lib/skins'
import { isAgeVerified, setAgeVerified } from '../lib/storage'
import { useI18n } from '../lib/i18n/I18nProvider'
import { playUiTap } from '../lib/sound'
import type { Difficulty } from '../lib/types'

type Props = {
  open: boolean
  onClose: () => void
  skinId: SkinId
  onSkinChange: (id: SkinId) => void
  playerName: string
  onPlayerNameChange: (name: string) => void
  difficulty: Difficulty
  onDifficultyChange: (d: Difficulty) => void
}

export function LobbySettingsSheet({
  open,
  onClose,
  skinId,
  onSkinChange,
  playerName,
  onPlayerNameChange,
  difficulty,
  onDifficultyChange,
}: Props) {
  const { t, locale } = useI18n()
  const titleId = useId()
  const [ageOpen, setAgeOpen] = useState(false)
  const [pendingAdult, setPendingAdult] = useState(false)

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !ageOpen) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, ageOpen, onClose])

  const selectSkin = (id: SkinId) => {
    const skin = getSkin(id)
    if (skin.mature && !isAgeVerified()) {
      setPendingAdult(true)
      setAgeOpen(true)
      return
    }
    playUiTap()
    onSkinChange(id)
  }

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
            className="panel-slab relative z-10 flex max-h-[min(92dvh,760px)] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl"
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
                  className="flex items-center gap-2 font-pixel text-[9px] text-[var(--brass)] uppercase"
                >
                  <Settings2 size={12} aria-hidden />
                  {t.settingsTitle}
                </p>
                <p className="mt-1 text-sm text-[var(--parchment-dim)]">{t.settingsHint}</p>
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

            <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
              <LanguageSwitcher variant="settings" />

              <section>
                <p className="text-xs tracking-wide text-[var(--brass-dim)] uppercase">
                  {t.skinTheme}
                </p>
                <p className="mt-1 text-[11px] text-[var(--parchment-dim)]">{t.skinPickHint}</p>
                <p className="mt-3 text-[10px] tracking-wide text-[var(--brass-dim)] uppercase">
                  {locale === 'ko' ? '일반 룩' : 'Standard looks'}
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {SKIN_LIST.filter((s) => !s.mature).map((skin) => {
                    const selected = skin.id === skinId
                    const name = locale === 'en' ? skin.name : skin.nameKo
                    return (
                      <button
                        key={skin.id}
                        type="button"
                        onClick={() => selectSkin(skin.id)}
                        className={[
                          'btn-arena relative flex flex-col items-start gap-2 border p-3 text-left transition',
                          selected
                            ? 'border-[var(--brass)] bg-[var(--brass)]/12 shadow-[0_0_16px_rgba(200,240,106,0.18)]'
                            : 'border-[var(--brass-dim)]/35 bg-[#000]/20 hover:border-[var(--brass)]/50',
                        ].join(' ')}
                      >
                        {selected && (
                          <span className="absolute top-2 right-2 text-[var(--brass)]">
                            <Check size={14} />
                          </span>
                        )}
                        <div className="flex items-end gap-0.5">
                          <PieceGlyph type="p" color="w" skinId={skin.id} className="h-7 w-7" />
                          <PieceGlyph type="n" color="b" skinId={skin.id} className="h-8 w-8" />
                          <PieceGlyph type="r" color="w" skinId={skin.id} className="h-8 w-8" />
                          <PieceGlyph type="q" color="b" skinId={skin.id} className="h-9 w-9" />
                        </div>
                        <p className="text-[9px] tracking-wide text-[var(--parchment-dim)]">
                          {locale === 'ko' ? '폰·나이트·룩·퀸' : 'P · N · R · Q'}
                        </p>
                        <div>
                          <p className="font-display text-[13px] leading-tight text-[var(--parchment)]">
                            {name}
                          </p>
                          <p className="mt-1 line-clamp-2 text-[10px] leading-snug text-[var(--parchment-dim)]">
                            {skin.tagline}
                          </p>
                        </div>
                      </button>
                    )
                  })}
                </div>
                <p className="mt-4 text-[10px] tracking-wide text-[var(--ember)] uppercase">
                  {locale === 'ko' ? '19+ 벨벳 (성인 연출)' : '19+ Velvet (mature)'}
                </p>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {SKIN_LIST.filter((s) => s.mature).map((skin) => {
                    const selected = skin.id === skinId
                    const name = locale === 'en' ? skin.name : skin.nameKo
                    return (
                      <button
                        key={skin.id}
                        type="button"
                        onClick={() => selectSkin(skin.id)}
                        className={[
                          'btn-arena relative flex flex-col items-start gap-2 border p-3 text-left transition',
                          selected
                            ? 'border-[var(--ember)] bg-[var(--ember)]/15 shadow-[0_0_18px_rgba(255,61,127,0.25)]'
                            : 'border-[var(--ember)]/45 bg-[#2a0f1a]/40 hover:border-[var(--ember)]/70',
                        ].join(' ')}
                      >
                        {selected && (
                          <span className="absolute top-2 right-2 text-[var(--ember)]">
                            <Check size={14} />
                          </span>
                        )}
                        <span className="rounded-sm bg-[var(--ember)] px-1.5 py-0.5 text-[9px] font-semibold tracking-wide text-[#1a0810]">
                          19+
                        </span>
                        <div className="flex items-end gap-1">
                          <PieceGlyph type="p" color="w" skinId={skin.id} className="h-8 w-8" />
                          <PieceGlyph type="r" color="b" skinId={skin.id} className="h-9 w-9" />
                          <PieceGlyph type="q" color="w" skinId={skin.id} className="h-10 w-10" />
                          <PieceGlyph type="k" color="b" skinId={skin.id} className="h-9 w-9" />
                        </div>
                        <p className="text-[9px] tracking-wide text-[var(--brass)]">
                          {locale === 'ko'
                            ? '폰≠룩 실루엣 분리 · 밀착 전투'
                            : 'Distinct pawn/rook · close-up fights'}
                        </p>
                        <div>
                          <p className="font-display text-[13px] leading-tight text-[var(--parchment)]">
                            {name}
                          </p>
                          <p className="mt-1 line-clamp-2 text-[10px] leading-snug text-[var(--parchment-dim)]">
                            {skin.tagline}
                          </p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </section>

              <section>
                <label className="block text-xs tracking-wide text-[var(--brass-dim)] uppercase">
                  {t.playerName}
                  <input
                    value={playerName}
                    onChange={(e) => onPlayerNameChange(e.target.value)}
                    className="panel-slab mt-2 w-full px-3 py-2.5 text-[var(--parchment)] outline-none focus:border-[var(--brass)]"
                    autoComplete="nickname"
                    maxLength={24}
                  />
                </label>
              </section>

              <section>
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
                      onClick={() => {
                        playUiTap()
                        onDifficultyChange(id)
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
              </section>
            </div>

            <div className="shrink-0 border-t border-[var(--brass-dim)]/25 px-4 py-3 sm:px-5">
              <button
                type="button"
                onClick={() => {
                  playUiTap()
                  onClose()
                }}
                className="btn-arena btn-arena-primary w-full py-3 font-display tracking-wide"
              >
                {t.settingsDone}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )

  const ageGate = (
    <div className="relative z-[90]">
      <AgeGateModal
        open={ageOpen}
        onConfirm={() => {
          setAgeVerified(true)
          setAgeOpen(false)
          if (pendingAdult) onSkinChange('adult')
          setPendingAdult(false)
        }}
        onCancel={() => {
          setAgeOpen(false)
          setPendingAdult(false)
        }}
      />
    </div>
  )

  if (typeof document === 'undefined') return null
  return createPortal(
    <>
      {sheet}
      {ageGate}
    </>,
    document.body,
  )
}
