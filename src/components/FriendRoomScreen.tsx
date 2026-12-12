import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Copy, Link2, Share2, Users, X } from 'lucide-react'
import {
  friendShareUrl,
  joinFriendRoom,
  leaveMatchmaking,
  makeRoomCode,
  pollMatchStatus,
} from '../lib/matchClient'
import { useI18n } from '../lib/i18n/I18nProvider'
import type { RankedMatchInfo } from './MatchmakingScreen'

type Props = {
  playerId: string
  playerName: string
  rating: number
  initialRoom?: string
  onMatched: (info: RankedMatchInfo) => void
  onCancel: () => void
}

export function FriendRoomScreen({
  playerId,
  playerName,
  rating,
  initialRoom,
  onMatched,
  onCancel,
}: Props) {
  const { t } = useI18n()
  const [roomCode, setRoomCode] = useState(
    () => (initialRoom?.trim().toUpperCase() || makeRoomCode()).slice(0, 6),
  )
  const [joinInput, setJoinInput] = useState(initialRoom?.trim().toUpperCase() ?? '')
  const [phase, setPhase] = useState<'pick' | 'waiting'>(initialRoom ? 'waiting' : 'pick')
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')
  const matchedRef = useRef(false)
  const activeCode = useRef(roomCode)

  useEffect(() => {
    if (phase !== 'waiting') return
    let cancelled = false

    const finish = async () => {
      const statusNow = await pollMatchStatus(playerId)
      if (cancelled || matchedRef.current) return
      if (statusNow?.state === 'matched') {
        matchedRef.current = true
        onMatched({
          match: statusNow.match,
          color: statusNow.color,
          opponent: statusNow.opponent,
          ghost: false,
          friendly: true,
        })
      }
    }

    const tick = async () => {
      const code = activeCode.current
      const joined = await joinFriendRoom({
        playerId,
        name: playerName,
        rating,
        roomCode: code,
      })
      if (cancelled || matchedRef.current) return
      if (joined && 'state' in joined && joined.state === 'error') {
        setError(t.roomBadCode)
        setPhase('pick')
        return
      }
      if (joined && joined.state === 'matched') {
        await finish()
        return
      }
      setError('')
    }

    void tick()
    const poll = window.setInterval(async () => {
      if (cancelled || matchedRef.current) return
      await tick()
      await finish()
    }, 900)

    return () => {
      cancelled = true
      window.clearInterval(poll)
      void leaveMatchmaking(playerId)
    }
  }, [phase, playerId, playerName, rating, onMatched, t.roomBadCode])

  const startHost = () => {
    const code = makeRoomCode()
    activeCode.current = code
    setRoomCode(code)
    setJoinInput(code)
    setPhase('waiting')
  }

  const startJoin = () => {
    const code = joinInput.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6)
    if (code.length < 4) {
      setError(t.roomBadCode)
      return
    }
    activeCode.current = code
    setRoomCode(code)
    setPhase('waiting')
  }

  const share = async () => {
    const url = friendShareUrl(roomCode)
    try {
      if (navigator.share) {
        await navigator.share({
          title: t.brand,
          text: t.roomShareText.replace('{code}', roomCode),
          url,
        })
        return
      }
    } catch {
      /* fall through to clipboard */
    }
    try {
      await navigator.clipboard.writeText(`${t.roomShareText.replace('{code}', roomCode)}\n${url}`)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setError(t.roomCopyFail)
    }
  }

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(roomCode)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setError(t.roomCopyFail)
    }
  }

  return (
    <div className="grain relative flex min-h-dvh flex-col items-center justify-center px-5">
      <motion.div
        className="w-full max-w-md border border-[var(--brass-dim)]/40 bg-[color-mix(in_srgb,var(--ink)_80%,transparent)] p-6"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center text-[var(--brass)]">
          <Users size={28} />
        </div>
        <p className="font-display text-center text-xs tracking-[0.28em] text-[var(--brass)] uppercase">
          {t.friendRoom}
        </p>
        <h2 className="font-display mt-2 text-center text-2xl text-[var(--parchment)]">
          {phase === 'waiting' ? t.roomWaiting : t.roomTitle}
        </h2>
        <p className="mt-3 text-center text-sm text-[var(--parchment-dim)]">{t.roomBody}</p>

        {phase === 'pick' && (
          <div className="mt-6 grid gap-3">
            <button
              type="button"
              onClick={startHost}
              className="flex items-center justify-center gap-2 bg-[var(--ember)] py-3 font-display text-[var(--ink)]"
            >
              <Link2 size={16} />
              {t.roomHost}
            </button>
            <div>
              <label className="text-xs tracking-wide text-[var(--brass-dim)] uppercase">
                {t.roomJoinLabel}
                <input
                  value={joinInput}
                  onChange={(e) =>
                    setJoinInput(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))
                  }
                  placeholder="AB12"
                  className="mt-2 w-full border border-[var(--brass-dim)]/40 bg-[color-mix(in_srgb,var(--ink)_80%,transparent)] px-3 py-2.5 text-center font-display text-xl tracking-[0.35em] text-[var(--parchment)] outline-none focus:border-[var(--brass)]"
                />
              </label>
              <button
                type="button"
                onClick={startJoin}
                className="mt-3 w-full border border-[var(--brass)]/60 py-3 font-display text-[var(--brass)]"
              >
                {t.roomJoin}
              </button>
            </div>
          </div>
        )}

        {phase === 'waiting' && (
          <div className="mt-6 text-center">
            <p className="text-xs tracking-wide text-[var(--brass-dim)] uppercase">{t.roomCode}</p>
            <p className="font-display mt-2 text-4xl tracking-[0.35em] text-[var(--brass)]">
              {roomCode}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => void share()}
                className="inline-flex items-center gap-2 border border-[var(--brass)]/60 px-3 py-2 text-sm text-[var(--brass)]"
              >
                <Share2 size={14} />
                {t.roomShare}
              </button>
              <button
                type="button"
                onClick={() => void copyCode()}
                className="inline-flex items-center gap-2 border border-[var(--brass-dim)]/50 px-3 py-2 text-sm text-[var(--parchment-dim)]"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? t.roomCopied : t.roomCopy}
              </button>
            </div>
            <p className="mt-4 text-xs text-[var(--parchment-dim)]">{t.roomHint}</p>
          </div>
        )}

        {error && <p className="mt-3 text-center text-sm text-[var(--ember)]">{error}</p>}

        <button
          type="button"
          onClick={() => {
            void leaveMatchmaking(playerId)
            onCancel()
          }}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 border border-[var(--brass-dim)]/50 px-4 py-2 text-sm text-[var(--parchment-dim)]"
        >
          <X size={14} />
          {t.cancel}
        </button>
      </motion.div>
    </div>
  )
}
