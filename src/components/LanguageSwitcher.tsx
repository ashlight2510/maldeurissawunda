import { useI18n } from '../lib/i18n/I18nProvider'
import type { UiLocale } from '../lib/i18n'

const LABELS: Record<UiLocale, string> = {
  ko: '한국어',
  en: 'English',
}

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n()

  return (
    <label className="inline-flex items-center gap-1.5 text-[11px] text-[var(--parchment-dim)]">
      <span className="tracking-wide uppercase">{t.lang}</span>
      <select
        value={locale}
        onChange={(e) => setLocale(e.target.value as UiLocale)}
        className="border border-[var(--brass-dim)]/50 bg-[var(--ink)] px-2 py-1 text-[var(--parchment)] outline-none"
      >
        {(Object.keys(LABELS) as UiLocale[]).map((code) => (
          <option key={code} value={code}>
            {LABELS[code]}
          </option>
        ))}
      </select>
    </label>
  )
}
