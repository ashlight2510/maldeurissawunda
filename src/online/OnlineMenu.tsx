import { lazy, Suspense, useState } from 'react'
import { Globe } from 'lucide-react'
import { useText } from '../lib/i18n/useText'
import { InstallHint } from './InstallHint'

const OnlineApp = lazy(() => import('./OnlineApp'))

function inviteFromUrl() {
  const q = new URLSearchParams(location.search)
  const clean = (v: string | null) => {
    const code = v?.trim().toUpperCase()
    return code && /^[A-Z0-9]{4,6}$/.test(code) ? code : undefined
  }
  const invite = { room: clean(q.get('room')), nearby: clean(q.get('nearby')) }
  const auth = q.has('code') || q.has('error')
  return { ...invite, open: Boolean(invite.room || invite.nearby || auth) }
}

/** Web only: the Android build ships without online play. */
export default function OnlineMenu() {
  const tx = useText()
  const [invite] = useState(inviteFromUrl)
  const [open, setOpen] = useState(invite.open)
  return (
    <>
      <InstallHint />
      <button type="button" className="tile tile--online" onClick={() => setOpen(true)}>
        <Globe />
        <strong>{tx('온라인 대국', 'Play online')}</strong>
        <span>{tx('랜덤 상대, 친구 방, 랭킹', 'Random match, friend rooms, ranking')}</span>
      </button>
      {open && (
        <Suspense fallback={null}>
          <OnlineApp
            room={invite.room}
            nearby={invite.nearby}
            onClose={() => {
              history.replaceState({}, '', location.pathname)
              setOpen(false)
            }}
          />
        </Suspense>
      )}
    </>
  )
}
