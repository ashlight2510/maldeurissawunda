import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  createGhostMatch,
  joinMatchmaking,
  leaveMatchmaking,
  pollMatchStatus,
  type MatchColor,
  type RemoteMatch,
} from '../lib/matchClient'
import { rankTitle } from '../lib/rating'
import { Swords, X } from 'lucide-react'

export type RankedMatchInfo = {
  match: RemoteMatch
  color: MatchColor
  opponent: { name: string; rating: number }
  ghost: boolean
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
  const [dots, setDots] = useState(0)
  const [status, setStatus] = useState('상대를 찾는 중')
  const [elapsed, setElapsed] = useState(0)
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
    let ghostTimer: number | undefined

    const finish = (info: RankedMatchInfo) => {
      if (cancelled || matchedRef.current) return
      matchedRef.current = true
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

      setStatus('대기열에서 기다리는 중')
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

    // If no human pair after ~4s (single player / published static), ghost match
    ghostTimer = window.setTimeout(() => {
      if (cancelled || matchedRef.current) return
      setStatus('근처 아레나 상대 연결')
      const ghost = createGhostMatch({ playerId, name: playerName, rating })
      finish({ ...ghost, ghost: true })
    }, 4200)

    return () => {
      cancelled = true
      window.clearInterval(poll)
      if (ghostTimer) window.clearTimeout(ghostTimer)
      void leaveMatchmaking(playerId)
    }
  }, [playerId, playerName, rating, onMatched])

  return (
    <div className="grain relative flex min-h-dvh flex-col items-center justify-center px-5">
      <motion.div
        className="w-full max-w-md border border-[var(--brass-dim)]/40 bg-[color-mix(in_srgb,var(--ink)_80%,transparent)] p-6 text-center"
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
        <p className="font-display text-xs tracking-[0.28em] text-[var(--brass)] uppercase">
          Random Match
        </p>
        <h2 className="font-display mt-2 text-2xl text-[var(--parchment)]">
          {status}
          {'.'.repeat(dots)}
        </h2>
        <p className="mt-3 text-sm text-[var(--parchment-dim)]">
          내 아레나 점수{' '}
          <span className="text-[var(--brass)]">
            {rating} · {rankTitle(rating)}
          </span>
        </p>
        <p className="mt-1 text-xs text-[var(--parchment-dim)]">{elapsed}s · 두 명이 모이면 즉시 시작</p>
        <button
          type="button"
          onClick={() => {
            void leaveMatchmaking(playerId)
            onCancel()
          }}
          className="mt-6 inline-flex items-center gap-2 border border-[var(--brass-dim)]/50 px-4 py-2 text-sm text-[var(--parchment-dim)]"
        >
          <X size={14} />
          취소
        </button>
      </motion.div>
    </div>
  )
}
