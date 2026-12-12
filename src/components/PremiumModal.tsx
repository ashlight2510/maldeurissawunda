import { motion } from 'framer-motion'
import { useI18n } from '../lib/i18n/I18nProvider'
import { premiumCheckoutUrl } from '../lib/billing'

type Props = {
  open: boolean
  onClose: () => void
  onPurchase: () => void
  isPremium: boolean
  purchaseBusy?: boolean
}

export function PremiumModal({
  open,
  onClose,
  onPurchase,
  isPremium,
  purchaseBusy = false,
}: Props) {
  const { t } = useI18n()
  if (!open) return null
  const hasCheckout = Boolean(premiumCheckoutUrl())

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-4 sm:items-center">
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        className="panel-slab w-full max-w-md p-5 shadow-2xl"
      >
        <p className="font-display text-xs tracking-[0.28em] text-[var(--brass)] uppercase">
          {t.premiumTitle}
        </p>
        <h2 className="font-display mt-2 text-2xl text-[var(--parchment)]">{t.premiumHeadline}</h2>
        <p className="mt-2 text-sm text-[var(--parchment-dim)]">
          {hasCheckout ? t.premiumBodyCheckout : t.premiumBody}
        </p>
        <ul className="mt-4 space-y-2 text-sm text-[var(--parchment)]">
          {[t.premiumBullet1, t.premiumBullet2, t.premiumBullet3]
            .filter(Boolean)
            .map((line) => (
              <li key={line}>· {line}</li>
            ))}
        </ul>
        {isPremium ? (
          <p className="mt-5 border border-[var(--brass)]/40 bg-[var(--brass)]/10 px-3 py-2 text-sm text-[var(--brass)]">
            {t.premiumOwned}
          </p>
        ) : (
          <button
            type="button"
            disabled={purchaseBusy}
            onClick={onPurchase}
            className="btn-arena btn-arena-primary mt-5 w-full py-3 font-display text-sm tracking-wide disabled:opacity-60"
          >
            {purchaseBusy
              ? t.premiumBusy
              : hasCheckout
                ? t.premiumBuyCheckout
                : t.premiumBuy}
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="btn-arena btn-arena-ghost mt-3 w-full py-2.5 text-sm text-[var(--parchment-dim)]"
        >
          {t.close}
        </button>
      </motion.div>
    </div>
  )
}
