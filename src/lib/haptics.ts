import { Capacitor } from '@capacitor/core'
import { getSettings } from './settings'

/** Light haptic for captures / combat — Capacitor on Android, Vibration API on web. */
export async function hapticCombat() {
  if (!getSettings().haptics) return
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
