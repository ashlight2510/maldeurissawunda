import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  fillTemplate,
  getDict,
  type Dict,
  type UiLocale,
} from './dictionaries'
import { applyDocumentLang, loadUiLocale, saveUiLocale } from './locale'

type I18nValue = {
  locale: UiLocale
  t: Dict
  setLocale: (locale: UiLocale) => void
  tf: (template: string, vars: Record<string, string | number>) => string
}

const I18nContext = createContext<I18nValue | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<UiLocale>(() => {
    const initial = loadUiLocale()
    applyDocumentLang(initial)
    return initial
  })

  const setLocale = useCallback((next: UiLocale) => {
    setLocaleState(next)
    saveUiLocale(next)
    document.title = getDict(next).brand
  }, [])

  const value = useMemo<I18nValue>(
    () => ({
      locale,
      t: getDict(locale),
      setLocale,
      tf: fillTemplate,
    }),
    [locale, setLocale],
  )

  // Keep tab title in sync on first paint
  if (typeof document !== 'undefined' && document.title !== value.t.brand) {
    document.title = value.t.brand
  }

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}
