import { isPremium, setPremium } from './storage'

/** Optional hosted checkout (Lemon Squeezy / Stripe Payment Link / Toss). */
export function premiumCheckoutUrl() {
  const env = (import.meta as ImportMeta & { env?: Record<string, string> }).env
  const fromEnv =
    env?.PREMIUM_CHECKOUT_URL || env?.VITE_PREMIUM_CHECKOUT_URL || ''
  return fromEnv.trim()
}

export function premiumReturnUnlocked(): boolean {
  try {
    const params = new URLSearchParams(window.location.search)
    const flag = params.get('premium')
    if (flag === '1' || flag === 'success' || flag === 'unlocked') {
      setPremium(true)
      const clean = new URL(window.location.href)
      clean.searchParams.delete('premium')
      window.history.replaceState({}, '', clean.pathname + clean.search)
      return true
    }
  } catch {
    /* ignore */
  }
  return isPremium()
}

export type PurchaseResult = 'opened_checkout' | 'local_unlocked' | 'already'

/**
 * Prefer real checkout URL when configured; otherwise unlock locally
 * so web/Android builds stay usable without a store account.
 */
export async function purchasePremium(): Promise<PurchaseResult> {
  if (isPremium()) return 'already'
  const url = premiumCheckoutUrl()
  if (url) {
    // Return URL should include ?premium=1 on this origin.
    const dest = new URL(url)
    if (!dest.searchParams.has('checkout')) {
      /* leave merchant link as-is */
    }
    window.location.assign(dest.toString())
    return 'opened_checkout'
  }
  setPremium(true)
  return 'local_unlocked'
}
