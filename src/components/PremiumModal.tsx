import { motion } from 'framer-motion'
import { useI18n } from '../lib/i18n/I18nProvider'

type Props = {
  open: boolean
  onClose: () => void
  onPurchase: () => void
  isPremium: boolean
}

export function PremiumModal({ open, onClose, onPurchase, isPremium }: Props) {
  const { t } = useI18n()
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-4 sm:items-center">
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md border border-[var(--brass-dim)] bg-[#17100c] p-5 shadow-2xl"
      >
        <p className="font-display text-xs tracking-[0.28em] text-[var(--brass)] uppercase">
          {t.premiumTitle}
        </p>
        <h2 className="font-display mt-2 text-2xl text-[var(--parchment)]">{t.premiumHeadline}</h2>
        <p className="mt-2 text-sm text-[var(--parchment-dim)]">{t.premiumBody}</p>
        <ul className="mt-4 space-y-2 text-sm text-[var(--parchment)]">
          <li>{t.premiumBullet1}</li>
          <li>{t.premiumBullet2}</li>
          <li>{t.premiumBullet3}</li>
        </ul>
        {isPremium ? (
          <p className="mt-5 rounded-sm border border-[var(--brass)]/40 bg-[var(--brass)]/10 px-3 py-2 text-sm text-[var(--brass)]">
            {t.premiumOwned}
          </p>
        ) : (
          <button
            type="button"
            onClick={onPurchase}
            className="mt-5 w-full bg-[var(--ember)] py-3 font-display text-sm tracking-wide text-[#1a0e08]"
          >
            {t.premiumBuy}
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="mt-3 w-full border border-[var(--brass-dim)]/50 py-2.5 text-sm text-[var(--parchment-dim)]"
        >
          {t.close}
        </button>
      </motion.div>
    </div>
  )
}
