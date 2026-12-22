import { Capacitor } from '@capacitor/core'

const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.battleboard.arena'
const SITE_URL = 'https://chess.funnyfunny.cloud'

export function appShareUrl() {
  if (Capacitor.isNativePlatform()) return PLAY_URL
  return /127\.0\.0\.1|localhost/.test(location.hostname) ? SITE_URL : location.origin
}

export async function shareApp(input: {
  title: string
  text: string
}): Promise<'shared' | 'copied' | 'failed'> {
  const url = appShareUrl()
  if (Capacitor.isNativePlatform()) {
    const { Share } = await import('@capacitor/share')
    // Rejects when the user closes the share sheet, which needs no message.
    return Share.share({ ...input, url }).then(
      () => 'shared' as const,
      () => 'failed' as const,
    )
  }
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ ...input, url })
      return 'shared'
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return 'failed'
    }
  }
  try {
    await navigator.clipboard.writeText(`${input.text}\n${url}`)
    return 'copied'
  } catch {
    return 'failed'
  }
}
