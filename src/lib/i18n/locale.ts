import type { UiLocale } from './dictionaries'

const KEY = 'maldeurissawunda.uiLocale.v1'

export function isUiLocale(v: unknown): v is UiLocale {
  return v === 'en' || v === 'ko'
}

export function deviceDefaultLocale(): UiLocale {
  if (typeof navigator === 'undefined') return 'ko'
  const nav = navigator.language?.toLowerCase() ?? ''
  return nav.startsWith('en') ? 'en' : 'ko'
}

export function loadUiLocale(): UiLocale {
  try {
    const v = localStorage.getItem(KEY)
    if (isUiLocale(v)) return v
    return deviceDefaultLocale()
  } catch {
    return 'ko'
  }
}

export function saveUiLocale(locale: UiLocale) {
  try {
    localStorage.setItem(KEY, locale)
  } catch {
    /* ignore */
  }
  applyDocumentLang(locale)
}

export function applyDocumentLang(locale: UiLocale) {
  if (typeof document === 'undefined') return
  document.documentElement.lang = locale
}
