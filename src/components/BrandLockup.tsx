import { motion } from 'framer-motion'
import { useI18n } from '../lib/i18n/I18nProvider'

type Props = {
  className?: string
  /** Compact header mark without tagline */
  compact?: boolean
}

export function BrandLockup({ className = '', compact = false }: Props) {
  const { t, locale } = useI18n()
  const primary = locale === 'ko' ? t.brandKo : t.brandEn
  const secondary = locale === 'ko' ? t.brandEn : t.brandKo

  return (
    <motion.div
      className={`brand-lockup brand-lockup--${locale} ${compact ? 'brand-lockup--compact' : ''} ${className}`.trim()}
      initial={compact ? false : { opacity: 0, y: 10 }}
      animate={compact ? undefined : { opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <div className="brand-lockup__row">
        <img
          src="/brand/mark.svg"
          alt=""
          width={compact ? 40 : 72}
          height={compact ? 40 : 72}
          className="brand-lockup__mark"
          draggable={false}
        />
        <div className="brand-lockup__text">
          <h1 className="brand-lockup__primary">{primary}</h1>
          <p className="brand-lockup__secondary">{secondary}</p>
        </div>
      </div>
      {!compact && <p className="brand-lockup__tagline">{t.taglineHero}</p>}
    </motion.div>
  )
}
