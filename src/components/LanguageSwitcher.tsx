import { useI18n } from '../lib/i18n/I18nProvider'
import type { UiLocale } from '../lib/i18n'
import { playUiTap } from '../lib/sound'

const LABELS: Record<UiLocale, string> = {
  ko: '한국어',
  en: 'English',
}

type Props = {
  /** Settings sheet: full-width segmented control */
  variant?: 'inline' | 'settings'
}

export function LanguageSwitcher({ variant = 'inline' }: Props) {
  const { locale, setLocale, t } = useI18n()

  if (variant === 'settings') {
    return (
      <section>
        <p className="text-xs tracking-wide text-[var(--brass-dim)] uppercase">{t.lang}</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(Object.keys(LABELS) as UiLocale[]).map((code) => {
            const selected = locale === code
            return (
              <button
                key={code}
                type="button"
                onClick={() => {
                  if (code === locale) return
                  playUiTap()
                  setLocale(code)
                }}
                className={[
                  'btn-arena border py-2.5 text-sm',
                  selected
                    ? 'border-[var(--brass)] bg-[var(--brass)]/15 text-[var(--brass)]'
                    : 'border-[var(--brass-dim)]/35 text-[var(--parchment-dim)]',
                ].join(' ')}
                aria-pressed={selected}
              >
                {LABELS[code]}
              </button>
            )
          })}
        </div>
      </section>
    )
  }

  return (
    <label className="inline-flex items-center gap-1.5 text-[11px] text-[var(--parchment-dim)]">
      <span className="tracking-wide uppercase">{t.lang}</span>
      <select
        value={locale}
        onChange={(e) => setLocale(e.target.value as UiLocale)}
        className="ui-chip px-2 py-1 text-[var(--parchment)] outline-none"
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
