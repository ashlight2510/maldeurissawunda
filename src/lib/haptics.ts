import { Capacitor } from '@capacitor/core'

/** Light haptic for captures / combat — Capacitor on Android, Vibration API on web. */
export async function hapticCombat() {
  try {
    if (Capacitor.isNativePlatform()) {
      const { Haptics, ImpactStyle } = await import('@capacitor/haptics')
      await Haptics.impact({ style: ImpactStyle.Medium })
      return
    }
  } catch {
    /* fall through */
  }
  try {
    navigator.vibrate?.(28)
  } catch {
    /* ignore */
  }
}

export async function hapticUi() {
  try {
    if (Capacitor.isNativePlatform()) {
      const { Haptics, ImpactStyle } = await import('@capacitor/haptics')
      await Haptics.impact({ style: ImpactStyle.Light })
      return
    }
  } catch {
    /* fall through */
  }
  try {
    navigator.vibrate?.(12)
  } catch {
    /* ignore */
  }
}
