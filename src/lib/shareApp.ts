/** Canonical public site for share sheets / clipboard. */
export const APP_SHARE_URL = 'https://chess.funnyfunny.cloud'

export function appShareUrl() {
  try {
    const origin = window.location.origin
    if (origin && !/127\.0\.0\.1|localhost/i.test(origin)) return origin
  } catch {
    /* ignore */
  }
  return APP_SHARE_URL
}

export async function shareApp(input: {
  title: string
  text: string
}): Promise<'shared' | 'copied' | 'failed'> {
  const url = appShareUrl()
  const text = `${input.text}\n${url}`
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      await navigator.share({ title: input.title, text: input.text, url })
      return 'shared'
    }
  } catch (err) {
    // User cancel — treat as done without error toast
    if (err instanceof DOMException && err.name === 'AbortError') return 'failed'
  }
  try {
    await navigator.clipboard.writeText(text)
    return 'copied'
  } catch {
    return 'failed'
  }
}
