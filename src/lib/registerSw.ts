/** Register the offline shell worker (production / HTTPS / localhost only). */
export function registerServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return
  const isLocal =
    location.hostname === 'localhost' ||
    location.hostname === '127.0.0.1' ||
    location.protocol === 'https:'
  if (!isLocal && location.protocol !== 'https:') return

  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').catch(() => {
      /* ignore — private mode / http custom domain without cert */
    })
  })
}
