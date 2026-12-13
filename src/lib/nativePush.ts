import { Capacitor } from '@capacitor/core'

/** Register for FCM/APNs when google-services.json is present. Safe no-op otherwise. */
export async function initNativePush() {
  if (!Capacitor.isNativePlatform()) return null
  try {
    const { PushNotifications } = await import('@capacitor/push-notifications')
    const perm = await PushNotifications.requestPermissions()
    if (perm.receive !== 'granted') return null
    await PushNotifications.register()
    return new Promise<string | null>((resolve) => {
      const handle = PushNotifications.addListener('registration', (token) => {
        void handle.then((h) => h.remove())
        resolve(token.value)
      })
      PushNotifications.addListener('registrationError', () => {
        resolve(null)
      })
      window.setTimeout(() => resolve(null), 8000)
    })
  } catch {
    return null
  }
}
