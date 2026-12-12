import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Copy, DoorOpen, Link2, Loader2, RefreshCw, Share2, Users, X } from 'lucide-react'
import {
  friendShareUrl,
  joinFriendRoom,
  leaveMatchmaking,
  listOpenRooms,
  makeRoomCode,
  pollMatchStatus,
  type LobbyRoom,
} from '../lib/matchClient'
import { rankTitle } from '../lib/rating'
import { useI18n } from '../lib/i18n/I18nProvider'
import { playMatchFound, playRoomShare, playUiTap, unlockAudio } from '../lib/sound'
import { isSupabaseConfigured } from '../lib/supabase/client'
import { loadRecentRooms, rememberRoom } from '../lib/recentRooms'
import type { RankedMatchInfo } from './MatchmakingScreen'

type Props = {
  playerId: string
  playerName: string
  rating: number
  premium?: boolean
  initialRoom?: string
  onMatched: (info: RankedMatchInfo) => void
  onCancel: () => void
  onOpenPremium?: () => void
}

export function FriendRoomScreen({
  playerId,
  playerName,
  rating,
  premium: _premium = false,
  initialRoom,
  onMatched,
  onCancel,
  onOpenPremium: _onOpenPremium,
}: Props) {
  const { t } = useI18n()
  const [roomCode, setRoomCode] = useState(
    () => (initialRoom?.trim().toUpperCase() || makeRoomCode()).slice(0, 6),
  )
  const [joinInput, setJoinInput] = useState(initialRoom?.trim().toUpperCase() ?? '')
  const [phase, setPhase] = useState<'pick' | 'waiting'>(initialRoom ? 'waiting' : 'pick')
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')
  const [rooms, setRooms] = useState<LobbyRoom[]>([])
  const [lobbyLoading, setLobbyLoading] = useState(false)
  const [recent, setRecent] = useState(() => loadRecentRooms())
  const matchedRef = useRef(false)
  const activeCode = useRef(roomCode)

  const refreshLobby = useCallback(async () => {
    setLobbyLoading(true)
    try {
      const rows = await listOpenRooms(24)
      setRooms(rows.filter((r) => r.roomCode !== activeCode.current || phase !== 'waiting'))
    } finally {
      setLobbyLoading(false)
    }
  }, [phase])

  useEffect(() => {
    if (phase !== 'pick') return
    void refreshLobby()
    const id = window.setInterval(() => void refreshLobby(), 4000)
    return () => window.clearInterval(id)
  }, [phase, refreshLobby])

  useEffect(() => {
    if (phase !== 'waiting') return
    let cancelled = false

    const finish = async () => {
      const statusNow = await pollMatchStatus(playerId)
      if (cancelled || matchedRef.current) return
      if (statusNow?.state === 'matched') {
        matchedRef.current = true
        unlockAudio()
        playMatchFound()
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
    playUiTap()
    const code = makeRoomCode()
    activeCode.current = code
    rememberRoom(code)
    setRecent(loadRecentRooms())
    setRoomCode(code)
    setJoinInput(code)
    setPhase('waiting')
  }

  const startJoin = (codeRaw?: string) => {
    playUiTap()
    const code = (codeRaw ?? joinInput)
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 6)
    if (code.length < 4) {
      setError(t.roomBadCode)
      return
    }
    activeCode.current = code
    rememberRoom(code)
    setRecent(loadRecentRooms())
    setRoomCode(code)
    setJoinInput(code)
    setPhase('waiting')
  }

  const share = async () => {
    playRoomShare()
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
    playUiTap()
    try {
      await navigator.clipboard.writeText(roomCode)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setError(t.roomCopyFail)
    }
  }

  return (
    <div className="arena-root grain relative flex min-h-dvh flex-col">
      <div
        className="flex flex-1 flex-col items-center justify-center px-4 py-5 sm:px-5"
        style={{
          paddingTop: 'calc(1rem + var(--safe-top))',
          paddingBottom: 'calc(1rem + var(--safe-bottom))',
        }}
      >
        <motion.div
          className="panel-slab w-full max-w-lg p-5 sm:p-6"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center text-[var(--brass)]">
            <Users size={26} />
          </div>
          <p className="text-center text-[10px] tracking-[0.16em] text-[var(--brass)] uppercase">
            {t.friendRoom}
          </p>
          <h2 className="font-display mt-2 text-center text-2xl text-[var(--parchment)]">
            {phase === 'waiting' ? t.roomWaiting : t.roomTitle}
          </h2>
          <p className="mt-2 text-center text-sm text-[var(--parchment-dim)]">{t.roomBody}</p>

          {phase === 'pick' && (
            <div className="mt-5 grid gap-4">
              <button
                type="button"
                onClick={startHost}
                className="btn-arena btn-arena-primary flex items-center justify-center gap-2 py-3 font-display"
              >
                <Link2 size={16} />
                {t.roomHost}
              </button>

              {recent.length > 0 && (
                <section>
                  <p className="text-xs tracking-wide text-[var(--brass-dim)] uppercase">
                    {t.recentRooms}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {recent.map((r) => (
                      <button
                        key={r.code}
                        type="button"
                        onClick={() => startJoin(r.code)}
                        className="btn-arena btn-arena-ghost px-3 py-2 font-mono text-xs tracking-wider"
                      >
                        {r.code}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              <section>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs tracking-wide text-[var(--brass-dim)] uppercase">
                    {t.roomLobby}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      playUiTap()
                      void refreshLobby()
                    }}
                    className="ui-chip inline-flex items-center gap-1 px-2 py-1 text-[11px]"
                  >
                    {lobbyLoading ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : (
                      <RefreshCw size={12} />
                    )}
                    {t.roomLobbyRefresh}
                  </button>
                </div>

                <div className="mt-2 max-h-[min(36dvh,280px)] space-y-1.5 overflow-y-auto overscroll-contain">
                  {rooms.length === 0 && !lobbyLoading && (
                    <p className="rounded-[var(--radius)] border border-[var(--brass-dim)]/25 px-3 py-4 text-center text-[12px] text-[var(--parchment-dim)]">
                      {isSupabaseConfigured() ? t.roomLobbyEmpty : t.roomLobbyOffline}
                    </p>
                  )}
                  {rooms.map((room) => (
                    <button
                      key={`${room.roomCode}-${room.joinedAt}`}
                      type="button"
                      onClick={() => startJoin(room.roomCode)}
                      className="btn-arena flex w-full items-center gap-3 border border-[var(--brass-dim)]/30 bg-[var(--ink)]/35 px-3 py-2.5 text-left hover:border-[var(--brass)]/50"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[calc(var(--radius)-2px)] bg-[var(--brass)]/15 text-[var(--brass)]">
                        <DoorOpen size={16} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm text-[var(--parchment)]">
                          {room.hostName}
                        </span>
                        <span className="block text-[11px] text-[var(--parchment-dim)]">
                          {room.hostRating} · {rankTitle(room.hostRating)} · {room.roomCode}
                        </span>
                      </span>
                      <span className="shrink-0 text-[12px] font-medium text-[var(--brass)]">
                        {t.roomJoinNow}
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              <div>
                <label className="text-xs tracking-wide text-[var(--brass-dim)] uppercase">
                  {t.roomJoinLabel}
                  <input
                    value={joinInput}
                    onChange={(e) =>
                      setJoinInput(
                        e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6),
                      )
                    }
                    placeholder="AB12"
                    className="panel-slab mt-2 w-full px-3 py-2.5 text-center font-display text-xl tracking-[0.35em] text-[var(--parchment)] outline-none focus:border-[var(--brass)]"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => startJoin()}
                  className="btn-arena btn-arena-ghost mt-3 w-full py-3 font-display"
                >
                  {t.roomJoin}
                </button>
              </div>
            </div>
          )}

          {phase === 'waiting' && (
            <div className="mt-5 text-center">
              <p className="text-xs tracking-wide text-[var(--brass-dim)] uppercase">{t.roomCode}</p>
              <p className="font-display mt-2 text-3xl tracking-[0.2em] text-[var(--brass)]">
                {roomCode}
              </p>
              <p className="mt-2 text-[11px] text-[var(--parchment-dim)]">{t.roomWaitingYou}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => void share()}
                  className="btn-arena btn-arena-ghost inline-flex items-center gap-2 px-3 py-2 text-sm"
                >
                  <Share2 size={14} />
                  {t.roomShare}
                </button>
                <button
                  type="button"
                  onClick={() => void copyCode()}
                  className="btn-arena btn-arena-ghost inline-flex items-center gap-2 px-3 py-2 text-sm text-[var(--parchment-dim)]"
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
              playUiTap()
              void leaveMatchmaking(playerId)
              onCancel()
            }}
            className="btn-arena btn-arena-ghost mt-5 inline-flex w-full items-center justify-center gap-2 px-4 py-2 text-sm text-[var(--parchment-dim)]"
          >
            <X size={14} />
            {t.cancel}
          </button>
        </motion.div>
      </div>
    </div>
  )
}
