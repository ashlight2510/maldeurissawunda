import { Capacitor } from '@capacitor/core'

declare global {
  interface Window {
    ffShare?: (o: { text: string; url: string; file?: Blob }) => Promise<void>
  }
}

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
  /** 공유 창에 넣을 결과 그림 */
  card?: () => Promise<Blob>
}): Promise<'shared' | 'copied' | 'failed'> {
  const url = appShareUrl()
  const text = `${input.text}\n${url}`
  // 웹에서는 그림 미리보기와 X·스레드 버튼이 있는 공유 창(public/ff-share.js)을 연다
  if (window.ffShare && input.card && !Capacitor.isNativePlatform()) {
    try {
      const file = await input.card()
      await window.ffShare({ text: input.text.replace(/\s*chess\.funnyfunny\.cloud/, ''), url, file })
      return 'shared'
    } catch {
      /* 그림을 못 만들면 아래의 기본 공유로 넘어간다 */
    }
  }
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
