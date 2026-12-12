import { useI18n } from '../lib/i18n/I18nProvider'

type Props = {
  onUpgrade: () => void
}

export function AdBanner({ onUpgrade }: Props) {
  const { t } = useI18n()

  return (
    <div
      className="relative flex items-center gap-3 border-t border-[var(--brass-dim)]/40 bg-[#100a07] px-3 py-2"
      style={{ paddingBottom: 'calc(0.5rem + var(--safe-bottom))' }}
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[var(--ember)]/80 font-display text-[10px] text-[#1a0e08]">
        AD
      </div>
      <p className="min-w-0 flex-1 text-sm text-[var(--parchment-dim)]">{t.adSample}</p>
      <button
        type="button"
        onClick={onUpgrade}
        className="btn-arena shrink-0 border border-[var(--brass)] px-2.5 py-1.5 text-[11px] text-[var(--brass)]"
      >
        {t.removeAdsShort}
      </button>
    </div>
  )
}
