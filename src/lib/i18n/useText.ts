import { useI18n } from './I18nProvider'
import type { Two } from '../../game/opponents'

/** Inline bilingual strings: tx('한국어', 'English') or tx({ ko, en }). */
export function useText() {
  const { locale } = useI18n()
  return (ko: string | Two, en = '') =>
    typeof ko === 'string' ? (locale === 'en' ? en : ko) : ko[locale]
}
