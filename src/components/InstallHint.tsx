import { useEffect, useState } from 'react'
import { Download, X } from 'lucide-react'
import { useI18n } from '../lib/i18n/I18nProvider'
import { playUiTap } from '../lib/sound'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const DISMISS_KEY = 'maldeurissawunda.installHint.dismissed'

export function InstallHint() {
  const { t } = useI18n()
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    try {
      if (localStorage.getItem(DISMISS_KEY) === '1') return
    } catch {
      /* ignore */
    }
    const onPrompt = (e: Event) => {
      e.preventDefault()
      setDeferred(e as BeforeInstallPromptEvent)
      setVisible(true)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [])

  if (!visible || !deferred) return null

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-[55] px-3"
      style={{ paddingBottom: 'calc(0.75rem + var(--safe-bottom))' }}
    >
      <div className="panel-slab mx-auto flex max-w-lg items-center gap-3 p-3 shadow-2xl">
        <p className="min-w-0 flex-1 text-left text-[12px] text-[var(--parchment)]">{t.installHint}</p>
        <button
          type="button"
          className="btn-arena btn-arena-primary inline-flex shrink-0 items-center gap-1 px-3 py-2 text-xs"
          onClick={() => {
            playUiTap()
            void deferred.prompt().then(() => {
              setVisible(false)
              setDeferred(null)
            })
          }}
        >
          <Download size={14} />
          {t.installAction}
        </button>
        <button
          type="button"
          className="ui-chip shrink-0 p-2"
          aria-label={t.close}
          onClick={() => {
            playUiTap()
            try {
              localStorage.setItem(DISMISS_KEY, '1')
            } catch {
              /* ignore */
            }
            setVisible(false)
          }}
        >
          <X size={14} />
        </button>
      </div>
    </div>
  )
}
