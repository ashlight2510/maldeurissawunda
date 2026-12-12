import { motion } from 'framer-motion'
import { useI18n } from '../lib/i18n/I18nProvider'

type Props = {
  open: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function AgeGateModal({ open, onConfirm, onCancel }: Props) {
  const { t } = useI18n()
  if (!open) return null

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/75 p-4 sm:items-center">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md border border-[var(--ember)]/50 bg-[#17060e] p-5 shadow-2xl"
      >
        <p className="font-display text-xs tracking-[0.28em] text-[var(--ember)] uppercase">
          {t.ageTitle}
        </p>
        <h2 className="font-display mt-2 text-2xl text-[var(--parchment)]">{t.ageHeadline}</h2>
        <p className="mt-2 text-sm text-[var(--parchment-dim)]">{t.ageBody}</p>
        <button
          type="button"
          onClick={onConfirm}
          className="mt-5 w-full bg-[var(--ember)] py-3 font-display text-sm tracking-wide text-[#12060c]"
        >
          {t.ageConfirm}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="mt-3 w-full border border-[var(--brass-dim)]/50 py-2.5 text-sm text-[var(--parchment-dim)]"
        >
          {t.ageCancel}
        </button>
      </motion.div>
    </div>
  )
}
