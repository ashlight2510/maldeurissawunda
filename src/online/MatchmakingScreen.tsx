import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  joinMatchmaking,
  leaveMatchmaking,
  matchBackend,
  pollMatchStatus,
  type MatchColor,
  type RemoteMatch,
} from '../lib/matchClient'
import { rankTitle } from '../lib/rating'
import { useI18n } from '../lib/i18n/I18nProvider'
import { playMatchFound, playUiTap, unlockAudio } from '../lib/sound'
import { Swords, X } from 'lucide-react'

export type RankedMatchInfo = {
  match: RemoteMatch
  color: MatchColor
  opponent: { name: string; rating: number }
  ghost: boolean
  /** Friend-room games sync moves but skip Arena Score changes */
  friendly?: boolean
  /** WebRTC nearby session (옆자리 대전) */
  nearby?: import('../lib/nearbyPeer').NearbySession
}

type Props = {
  playerId: string
  playerName: string
  rating: number
  onMatched: (info: RankedMatchInfo) => void
  onCancel: () => void
}

export function MatchmakingScreen({
  playerId,
  playerName,
  rating,
  onMatched,
  onCancel,
}: Props) {
  const { t, tf } = useI18n()
  const backend = matchBackend()
  const [dots, setDots] = useState(0)
  const [status, setStatus] = useState(
    backend === 'supabase' ? t.searchingSupabase : t.searching,
  )
  const [elapsed, setElapsed] = useState(0)
  const [quiet, setQuiet] = useState(false)
  const matchedRef = useRef(false)

  useEffect(() => {
    const dotTimer = window.setInterval(() => setDots((d) => (d + 1) % 4), 400)
    const clock = window.setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => {
      window.clearInterval(dotTimer)
      window.clearInterval(clock)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    const finish = (info: RankedMatchInfo) => {
      if (cancelled || matchedRef.current) return
      matchedRef.current = true
      unlockAudio()
      playMatchFound()
      onMatched(info)
    }

    const tick = async () => {
      const joined = await joinMatchmaking({ playerId, name: playerName, rating })
      if (cancelled || matchedRef.current) return

      if (joined && 'state' in joined && joined.state === 'matched' && 'match' in joined) {
        const statusNow = await pollMatchStatus(playerId)
        if (statusNow?.state === 'matched') {
          finish({
            match: statusNow.match,
            color: statusNow.color,
            opponent: statusNow.opponent,
            ghost: false,
          })
          return
        }
      }

      setStatus(t.waitingQueue)
    }

    void tick()
    const poll = window.setInterval(async () => {
      if (cancelled || matchedRef.current) return
      const statusNow = await pollMatchStatus(playerId)
      if (statusNow?.state === 'matched') {
        finish({
          match: statusNow.match,
          color: statusNow.color,
          opponent: statusNow.opponent,
          ghost: false,
        })
      }
    }, 700)
    // The server forgets people who wait over 90 seconds, so keep the place alive.
    const rejoin = window.setInterval(() => void tick(), 15000)

    const quietTimer = window.setTimeout(() => setQuiet(true), 25000)

    return () => {
      cancelled = true
      window.clearInterval(poll)
      window.clearInterval(rejoin)
      window.clearTimeout(quietTimer)
      void leaveMatchmaking(playerId)
    }
  }, [playerId, playerName, rating, onMatched, backend, t])

  return (
    <div className="arena-root grain scanlines relative flex min-h-dvh flex-col">
      <div className="flex flex-1 flex-col items-center justify-center px-5">
        <motion.div
          className="panel-slab w-full max-w-md p-6 text-center"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
            className="mx-auto mb-4 flex h-14 w-14 items-center justify-center text-[var(--ember)]"
          >
            <Swords size={28} />
          </motion.div>
          <p className="font-pixel text-[9px] text-[var(--brass)] uppercase">{t.randomMatch}</p>
          <h2 className="font-display mt-3 text-2xl text-[var(--parchment)]">
            {status}
            {'.'.repeat(dots)}
          </h2>
          <p className="mt-3 text-sm text-[var(--parchment-dim)]">
            {t.arenaScore}{' '}
            <span className="text-[var(--brass)]">
              {rating} · {rankTitle(rating)}
            </span>
          </p>
          <p className="mt-1 text-xs text-[var(--parchment-dim)]">
            {tf(
              backend === 'supabase' ? t.matchHintSupabase : t.matchHintLocal,
              { elapsed },
            )}
          </p>
          {quiet && <p className="mt-4 text-sm">{t.queueQuiet}</p>}
          <button
            type="button"
            onClick={() => {
              playUiTap()
              void leaveMatchmaking(playerId)
              onCancel()
            }}
            className="btn-arena btn-arena-ghost mt-3 inline-flex items-center gap-2 px-4 py-2 text-sm text-[var(--parchment-dim)]"
          >
            <X size={14} />
            {t.cancel}
          </button>
        </motion.div>
      </div>
    </div>
  )
}
