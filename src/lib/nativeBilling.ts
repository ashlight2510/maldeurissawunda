import { Capacitor } from '@capacitor/core'
import { purchasePremium, type PurchaseResult } from './billing'

function revenueCatKey() {
  return (
    (import.meta as ImportMeta & { env?: Record<string, string> }).env
      ?.REVENUECAT_API_KEY || ''
  ).trim()
}

/**
 * Native IAP when RevenueCat key is set; otherwise fall back to web checkout /
 * local sample unlock so builds stay usable without Play Console.
 */
export async function purchasePremiumNative(): Promise<PurchaseResult> {
  if (Capacitor.isNativePlatform() && revenueCatKey()) {
    try {
      // Optional native IAP: install `@revenuecat/purchases-capacitor` then this loads.
      const mod = (await new Function(
        'return import("@revenuecat/purchases-capacitor")',
      )().catch(() => null)) as {
        Purchases?: {
          configure: (a: { apiKey: string }) => Promise<void>
          getOfferings: () => Promise<{
            current?: { availablePackages?: unknown[] }
          }>
          purchasePackage: (a: { aPackage: unknown }) => Promise<void>
        }
      } | null
      if (mod?.Purchases) {
        await mod.Purchases.configure({ apiKey: revenueCatKey() })
        const offerings = await mod.Purchases.getOfferings()
        const pkg = offerings.current?.availablePackages?.[0]
        if (pkg) {
          await mod.Purchases.purchasePackage({ aPackage: pkg })
          const { setPremium } = await import('./storage')
          setPremium(true)
          return 'local_unlocked'
        }
      }
    } catch {
      /* fall through to web path */
    }
  }
  return purchasePremium()
}
