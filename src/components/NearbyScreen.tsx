import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Loader2, Radio, X } from 'lucide-react'
import { makeRoomCode } from '../lib/matchClient'
import { startNearbyGuest, startNearbyHost, type NearbySession } from '../lib/nearbyPeer'
import { useI18n } from '../lib/i18n/I18nProvider'
import { playMatchFound, playUiTap, unlockAudio } from '../lib/sound'
import { isSupabaseConfigured } from '../lib/supabase/client'
import type { RankedMatchInfo } from './MatchmakingScreen'
import { createGhostMatch } from '../lib/matchClient'

type Props = {
  playerId: string
  playerName: string
  rating: number
  onMatched: (info: RankedMatchInfo & { nearby?: NearbySession }) => void
  onCancel: () => void
}

/**
 * Nearby local duel — WebRTC over Supabase signaling (same Wi‑Fi / internet).
 * No BLE stack required; works as “옆자리 대전”.
 */
export function NearbyScreen({ playerId, playerName, rating, onMatched, onCancel }: Props) {
  const { t } = useI18n()
  const [code] = useState(() => makeRoomCode())
  const [join, setJoin] = useState('')
  const [status, setStatus] = useState(t.nearbyHint)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const sessionRef = useRef<NearbySession | null>(null)
  const matchedRef = useRef(false)

  useEffect(() => {
    return () => {
      void sessionRef.current?.close()
    }
  }, [])

  const finish = (peerName: string, peerRating: number, session: NearbySession, color: 'w' | 'b') => {
    if (matchedRef.current) return
    matchedRef.current = true
    unlockAudio()
    playMatchFound()
    const ghost = createGhostMatch({
      playerId,
      name: playerName,
      rating,
    })
    // Re-label ghost match as a nearby peer shell; moves go through WebRTC in GameScreen.
    onMatched({
      ...ghost,
      ghost: true,
      friendly: true,
      color,
      opponent: { name: peerName, rating: peerRating },
      nearby: session,
    })
  }

  const host = async () => {
    if (!isSupabaseConfigured()) {
      setError(t.nearbyNeedOnline)
      return
    }
    playUiTap()
    setBusy(true)
    setError('')
    setStatus(t.nearbyHosting)
    try {
      const session = await startNearbyHost({
        code,
        name: playerName,
        rating,
        handlers: {
          onStatus: (s) => setStatus(s === 'connected' ? t.nearbyConnected : t.nearbyHosting),
          onPeer: (peer) => {
            sessionRef.current = session
            finish(peer.name, peer.rating, session, 'w')
          },
          onError: (m) => setError(m),
        },
      })
      sessionRef.current = session
    } catch (e) {
      setError(e instanceof Error ? e.message : t.nearbyFail)
      setBusy(false)
    }
  }

  const guest = async () => {
    if (!isSupabaseConfigured()) {
      setError(t.nearbyNeedOnline)
      return
    }
    const c = join.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6)
    if (c.length < 4) {
      setError(t.roomBadCode)
      return
    }
    playUiTap()
    setBusy(true)
    setError('')
    setStatus(t.nearbyJoining)
    try {
      const session = await startNearbyGuest({
        code: c,
        name: playerName,
        rating,
        handlers: {
          onStatus: (s) => setStatus(s === 'connected' ? t.nearbyConnected : t.nearbyJoining),
          onPeer: (peer) => {
            sessionRef.current = session
            finish(peer.name, peer.rating, session, 'b')
          },
          onError: (m) => setError(m),
        },
      })
      sessionRef.current = session
    } catch (e) {
      setError(e instanceof Error ? e.message : t.nearbyFail)
      setBusy(false)
    }
  }

  return (
    <div className="arena-root grain relative flex min-h-dvh flex-col">
      <div
        className="flex flex-1 flex-col items-center justify-center px-4"
        style={{
          paddingTop: 'calc(1rem + var(--safe-top))',
          paddingBottom: 'calc(1rem + var(--safe-bottom))',
        }}
      >
        <motion.div
          className="panel-slab w-full max-w-md p-5"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center text-[var(--brass)]">
            <Radio size={26} />
          </div>
          <p className="text-center text-[10px] tracking-[0.16em] text-[var(--brass)] uppercase">
            {t.nearbyTitle}
          </p>
          <h2 className="font-display mt-2 text-center text-2xl text-[var(--parchment)]">
            {t.nearbyHeadline}
          </h2>
          <p className="mt-2 text-center text-sm text-[var(--parchment-dim)]">{t.nearbyBody}</p>

          <div className="mt-5 grid gap-3">
            <div className="rounded-[var(--radius)] border border-[var(--brass)]/30 bg-[var(--ink)]/40 px-3 py-3 text-center">
              <p className="text-[10px] tracking-wide text-[var(--brass-dim)] uppercase">{t.nearbyYourCode}</p>
              <p className="mt-1 font-mono text-2xl tracking-[0.3em] text-[var(--brass)]">{code}</p>
              <button
                type="button"
                disabled={busy}
                onClick={() => void host()}
                className="btn-arena btn-arena-primary mt-3 w-full py-2.5 font-display text-sm disabled:opacity-60"
              >
                {busy ? <Loader2 className="mx-auto animate-spin" size={16} /> : t.nearbyHost}
              </button>
            </div>

            <div>
              <label className="text-xs tracking-wide text-[var(--brass-dim)] uppercase">
                {t.nearbyJoinLabel}
              </label>
              <input
                value={join}
                onChange={(e) => setJoin(e.target.value.toUpperCase())}
                maxLength={6}
                className="mt-1 w-full rounded-[var(--radius)] border border-[var(--brass-dim)]/35 bg-[var(--ink)]/50 px-3 py-2 font-mono tracking-widest text-[var(--parchment)]"
                placeholder="ABCD12"
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => void guest()}
                className="btn-arena btn-arena-ghost mt-2 w-full py-2.5 font-display text-sm"
              >
                {t.nearbyJoin}
              </button>
            </div>
          </div>

          <p className="mt-4 text-center text-[12px] text-[var(--brass)]" role="status">
            {status}
          </p>
          {error && (
            <p className="mt-2 text-center text-[12px] text-[var(--ember)]" role="alert">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={() => {
              playUiTap()
              void sessionRef.current?.close()
              onCancel()
            }}
            className="btn-arena btn-arena-ghost mt-4 inline-flex w-full items-center justify-center gap-2 py-2 text-sm text-[var(--parchment-dim)]"
          >
            <X size={14} />
            {t.cancel}
          </button>
        </motion.div>
      </div>
    </div>
  )
}
