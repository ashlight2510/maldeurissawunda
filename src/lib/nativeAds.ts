import { Capacitor } from '@capacitor/core'

/** Google sample / test app id — replace via ADMOB_* secrets for production. */
const TEST_APP_ID = 'ca-app-pub-3940256099942544~3347511713'
const TEST_BANNER = 'ca-app-pub-3940256099942544/6300978111'

function env(name: string) {
  return (
    (import.meta as ImportMeta & { env?: Record<string, string> }).env?.[name] ||
    ''
  ).trim()
}

export function admobAppId() {
  return env('ADMOB_ANDROID_APP_ID') || TEST_APP_ID
}

export function admobBannerId() {
  return env('ADMOB_BANNER_ID') || TEST_BANNER
}

let ready = false

/** Initialize AdMob on native; no-op on web (AdSense stays). */
export async function initNativeAds() {
  if (!Capacitor.isNativePlatform() || ready) return false
  try {
    const { AdMob } = await import('@capacitor-community/admob')
    await AdMob.initialize({
      initializeForTesting: !env('ADMOB_ANDROID_APP_ID'),
    })
    ready = true
    return true
  } catch {
    return false
  }
}

export async function showNativeBanner() {
  if (!Capacitor.isNativePlatform()) return false
  try {
    await initNativeAds()
    const { AdMob, BannerAdSize, BannerAdPosition } = await import(
      '@capacitor-community/admob'
    )
    await AdMob.showBanner({
      adId: admobBannerId(),
      adSize: BannerAdSize.ADAPTIVE_BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 0,
      isTesting: !env('ADMOB_BANNER_ID'),
    })
    return true
  } catch {
    return false
  }
}

export async function hideNativeBanner() {
  if (!Capacitor.isNativePlatform()) return
  try {
    const { AdMob } = await import('@capacitor-community/admob')
    await AdMob.hideBanner()
  } catch {
    /* ignore */
  }
}
