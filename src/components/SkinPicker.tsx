import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronRight, X } from 'lucide-react'
import { PieceGlyph } from './PieceGlyph'
import { AgeGateModal } from './AgeGateModal'
import { COMING_SOON, SKIN_LIST, getSkin, type SkinId } from '../lib/skins'
import { isAgeVerified, setAgeVerified } from '../lib/storage'
import { useI18n } from '../lib/i18n/I18nProvider'
import { playUiTap } from '../lib/sound'

type Props = {
  value: SkinId
  onChange: (id: SkinId) => void
}

export function SkinPicker({ value, onChange }: Props) {
  const { t, locale } = useI18n()
  const [open, setOpen] = useState(false)
  const [ageOpen, setAgeOpen] = useState(false)
  const [pendingAdult, setPendingAdult] = useState(false)
  const current = getSkin(value)
  const currentName = locale === 'en' ? current.name : current.nameKo

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const select = (id: SkinId) => {
    const skin = getSkin(id)
    if (skin.mature && !isAgeVerified()) {
      setPendingAdult(true)
      setAgeOpen(true)
      return
    }
    playUiTap()
    onChange(id)
    setOpen(false)
  }

  return (
    <div>
      <p className="text-xs tracking-wide text-[var(--brass-dim)] uppercase">{t.skinTheme}</p>

      <button
        type="button"
        onClick={() => {
          playUiTap()
          setOpen(true)
        }}
        className="btn-arena panel-slab mt-2 flex w-full items-center gap-3 px-3 py-3 text-left"
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <div className="flex -space-x-2">
          <PieceGlyph type="q" color="w" skinId={value} className="h-10 w-10" />
          <PieceGlyph type="n" color="b" skinId={value} className="h-10 w-10" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display text-sm text-[var(--parchment)]">{currentName}</p>
          <p className="mt-0.5 truncate text-[11px] text-[var(--parchment-dim)]">
            {current.tagline}
          </p>
        </div>
        <span className="inline-flex items-center gap-1 font-pixel text-[8px] text-[var(--brass)]">
          {t.skinChange}
          <ChevronRight size={14} />
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-black/65"
              aria-label={t.cancel}
              onClick={() => setOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={t.skinTheme}
              className="panel-slab relative z-10 max-h-[min(88dvh,720px)] w-full max-w-lg overflow-y-auto rounded-t-2xl p-4 sm:rounded-2xl sm:p-5"
              initial={{ y: 40, opacity: 0.8 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 48, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <p className="font-pixel text-[9px] text-[var(--brass)] uppercase">
                    {t.skinTheme}
                  </p>
                  <p className="mt-1 text-sm text-[var(--parchment-dim)]">{t.skinPickHint}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="btn-arena btn-arena-ghost p-2 text-[var(--parchment-dim)]"
                  aria-label={t.cancel}
                >
                  <X size={16} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {SKIN_LIST.map((skin) => {
                  const selected = skin.id === value
                  const name = locale === 'en' ? skin.name : skin.nameKo
                  return (
                    <button
                      key={skin.id}
                      type="button"
                      onClick={() => select(skin.id)}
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
                      <div className="flex -space-x-1.5">
                        <PieceGlyph type="q" color="w" skinId={skin.id} className="h-9 w-9" />
                        <PieceGlyph type="n" color="b" skinId={skin.id} className="h-9 w-9" />
                      </div>
                      <div>
                        <p className="font-display text-[13px] leading-tight text-[var(--parchment)]">
                          {name}
                        </p>
                        {skin.mature && (
                          <span className="mt-1 inline-block text-[9px] tracking-wide text-[var(--ember)] uppercase">
                            19+
                          </span>
                        )}
                        <p className="mt-1 line-clamp-2 text-[10px] leading-snug text-[var(--parchment-dim)]">
                          {skin.tagline}
                        </p>
                      </div>
                    </button>
                  )
                })}

                {COMING_SOON.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between border border-dashed border-[var(--brass-dim)]/40 bg-[#000]/15 p-3 opacity-75"
                  >
                    <p className="text-[9px] tracking-wide text-[var(--brass-dim)] uppercase">
                      {t.soon}
                    </p>
                    <div>
                      <p className="font-display mt-2 text-[13px] text-[var(--parchment)]">
                        {item.nameKo}
                      </p>
                      <p className="mt-1 line-clamp-2 text-[10px] leading-snug text-[var(--parchment-dim)]">
                        {item.tagline}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AgeGateModal
        open={ageOpen}
        onConfirm={() => {
          setAgeVerified(true)
          setAgeOpen(false)
          if (pendingAdult) {
            onChange('adult')
            setOpen(false)
          }
          setPendingAdult(false)
        }}
        onCancel={() => {
          setAgeOpen(false)
          setPendingAdult(false)
        }}
      />
    </div>
  )
}
