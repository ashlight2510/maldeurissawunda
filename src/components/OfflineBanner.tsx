import { useEffect, useState } from 'react'
import { useI18n } from '../lib/i18n/I18nProvider'

export function OfflineBanner() {
  const { t } = useI18n()
  const [offline, setOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  )

  useEffect(() => {
    const on = () => setOffline(false)
    const off = () => setOffline(true)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])

  if (!offline) return null

  return (
    <div
      className="fixed inset-x-0 top-0 z-[60] border-b border-[var(--ember)]/40 bg-[var(--ink)]/95 px-3 py-2 text-center text-[12px] text-[var(--ember)]"
      style={{ paddingTop: 'calc(0.5rem + var(--safe-top))' }}
      role="status"
    >
      {t.offlineBanner}
    </div>
  )
}
