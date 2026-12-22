import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import QRCode from 'qrcode'
import { Copy, Loader2, Radio, Share2, X } from 'lucide-react'
import { makeRoomCode } from '../lib/matchClient'
import { startNearbyGuest, startNearbyHost, type NearbySession } from '../lib/nearbyPeer'
import { useI18n } from '../lib/i18n/I18nProvider'
import { playMatchFound, playRoomShare, playUiTap, unlockAudio } from '../lib/sound'
import { isSupabaseConfigured } from '../lib/supabase/client'
import type { RankedMatchInfo } from './MatchmakingScreen'
import { createGhostMatch } from '../lib/matchClient'
import { appShareUrl } from '../lib/shareApp'

type Props = {
  playerId: string
  playerName: string
  rating: number
  initialJoinCode?: string
  onMatched: (info: RankedMatchInfo & { nearby?: NearbySession }) => void
  onCancel: () => void
}

/**
 * Nearby local duel — WebRTC over Supabase signaling (same Wi‑Fi / internet).
 * No BLE stack required; works as “옆자리 대전”.
 */
export function NearbyScreen({
  playerId,
  playerName,
  rating,
  initialJoinCode,
  onMatched,
  onCancel,
}: Props) {
  const { t } = useI18n()
  const [code] = useState(() => makeRoomCode())
  const [join, setJoin] = useState(() => (initialJoinCode ?? '').toUpperCase())
  const [status, setStatus] = useState(t.nearbyHint)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [shareHint, setShareHint] = useState<string | null>(null)
  const [qrDataUrl, setQrDataUrl] = useState('')
  const sessionRef = useRef<NearbySession | null>(null)
  const matchedRef = useRef(false)
  const autoJoinRef = useRef(false)

  const inviteUrl = `${appShareUrl()}?nearby=${code}`

  useEffect(() => {
    let cancelled = false
    void QRCode.toDataURL(inviteUrl, {
      margin: 1,
      width: 180,
      color: { dark: '#1a140c', light: '#f3e6c8' },
    }).then((url) => {
      if (!cancelled) setQrDataUrl(url)
    })
    return () => {
      cancelled = true
    }
  }, [inviteUrl])

  useEffect(() => {
    return () => {
      void sessionRef.current?.close()
    }
  }, [])

  useEffect(() => {
    if (autoJoinRef.current) return
    const c = (initialJoinCode ?? '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '')
    if (c.length < 4) return
    autoJoinRef.current = true
    setJoin(c)
    window.setTimeout(() => {
      void guestWithCode(c)
    }, 120)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one-shot deep link join
  }, [initialJoinCode])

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

  const guestWithCode = async (raw: string) => {
    if (!isSupabaseConfigured()) {
      setError(t.nearbyNeedOnline)
      return
    }
    const c = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6)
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

  const guest = async () => guestWithCode(join)

  const onShareInvite = async () => {
    unlockAudio()
    playRoomShare()
    const text = `${t.nearbyShare} ${code}\n${inviteUrl}`
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title: t.nearbyTitle, text, url: inviteUrl })
        return
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return
    }
    try {
      await navigator.clipboard.writeText(text)
      setShareHint(t.nearbyShareCopied)
    } catch {
      setShareHint(t.shareAppFail)
    }
    window.setTimeout(() => setShareHint(null), 1800)
  }

  const onCopyCode = async () => {
    playUiTap()
    try {
      await navigator.clipboard.writeText(inviteUrl)
      setShareHint(t.nearbyShareCopied)
      window.setTimeout(() => setShareHint(null), 1800)
    } catch {
      setShareHint(t.shareAppFail)
      window.setTimeout(() => setShareHint(null), 1800)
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
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt=""
                  width={180}
                  height={180}
                  className="mx-auto mt-3 rounded-md border border-[var(--brass-dim)]/25"
                />
              ) : null}
              <p className="mt-2 text-[11px] text-[var(--parchment-dim)]">{t.nearbyQrHint}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => void onShareInvite()}
                  className="btn-arena btn-arena-ghost inline-flex items-center justify-center gap-1.5 py-2 text-xs"
                >
                  <Share2 size={14} />
                  {t.nearbyShare}
                </button>
                <button
                  type="button"
                  onClick={() => void onCopyCode()}
                  className="btn-arena btn-arena-ghost inline-flex items-center justify-center gap-1.5 py-2 text-xs"
                >
                  <Copy size={14} />
                  URL
                </button>
              </div>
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
          {shareHint && (
            <p className="mt-1 text-center text-[12px] text-[var(--brass)]" role="status">
              {shareHint}
            </p>
          )}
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
