import { useEffect, useRef } from 'react'
import { ADSENSE_CLIENT, ADSENSE_SLOT } from '../lib/adsense'
import { useI18n } from '../lib/i18n/I18nProvider'

type Props = {
  onUpgrade: () => void
  /** Remount key when the same banner is reused across screens. */
  slotKey?: string
}

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[]
  }
}

/**
 * Web AdSense banner. Keep off the chessboard — lobby, waiting, and below-board only.
 * Premium hides this entirely.
 */
export function AdBanner({ onUpgrade, slotKey = 'banner' }: Props) {
  const { t } = useI18n()
  const pushed = useRef(false)

  useEffect(() => {
    if (pushed.current) return
    pushed.current = true
    try {
      ;(window.adsbygoogle = window.adsbygoogle || []).push({})
    } catch {
      // Ad blockers / script missing.
    }
  }, [slotKey])

  return (
    <div
      className="relative border-t border-[var(--brass-dim)]/40 bg-[#100a07] px-3 pt-2"
      style={{ paddingBottom: 'calc(0.5rem + var(--safe-bottom))' }}
    >
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <p className="text-[10px] tracking-wide text-[var(--brass-dim)] uppercase">{t.adSample}</p>
        <button
          type="button"
          onClick={onUpgrade}
          className="btn-arena shrink-0 border border-[var(--brass)] px-2 py-1 text-[10px] text-[var(--brass)]"
        >
          {t.removeAdsShort}
        </button>
      </div>
      <div className="flex w-full justify-center overflow-hidden" style={{ minHeight: 90, minWidth: 250 }}>
        <ins
          key={slotKey}
          className="adsbygoogle"
          style={{ display: 'block', width: '100%', minHeight: 90 }}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={ADSENSE_SLOT}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </div>
  )
}
