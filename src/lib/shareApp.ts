import { Capacitor } from '@capacitor/core'

declare global {
  interface Window {
    ffShare?: (o: { text: string; url: string; file?: Blob }) => Promise<void>
  }
}

const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.battleboard.arena'
const SITE_URL = 'https://chess.funnyfunny.cloud'

export function appShareUrl() {
  if (Capacitor.isNativePlatform()) return PLAY_URL
  return /127\.0\.0\.1|localhost/.test(location.hostname) ? SITE_URL : location.origin
}

export async function shareApp({
  card,
  ...input
}: {
  title: string
  text: string
  /** Picture for the website's share window (public/ff-share.js). */
  card?: () => Promise<Blob>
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
  if (window.ffShare && card) {
    try {
      await window.ffShare({ text: input.text, url, file: await card() })
      return 'shared'
    } catch {
      /* no picture: use the plain share below */
    }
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
