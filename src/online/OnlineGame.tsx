import { useCallback, useEffect, useRef, useState } from 'react'
import { Chess, type Square } from 'chess.js'
import { Flag, MessageCircle } from 'lucide-react'
import { ChessBoard } from '../components/ChessBoard'
import { CombatOverlay } from '../components/CombatOverlay'
import { Face } from '../components/Portrait'
import { Sheet } from '../components/Sheet'
import { useBack } from '../lib/back'
import { hapticCombat } from '../lib/haptics'
import { useI18n } from '../lib/i18n/I18nProvider'
import { useText } from '../lib/i18n/useText'
import { abortRemoteMatch, fetchMatchState, pushMove, type RemoteMatch } from '../lib/matchClient'
import { pushMatchHistory } from '../lib/matchHistory'
import { applyArenaResult, type ArenaResult } from '../lib/rating'
import { useSettings } from '../lib/settings'
import { playCapture, playCheck, playMove, playWin, unlockAudio } from '../lib/sound'
import { getArenaGames, getArenaRating, setArenaGames, setArenaRating } from '../lib/storage'
import { isSupabaseConfigured } from '../lib/supabase/client'
import { sbListChat, sbSendChat } from '../lib/supabaseChat'
import { sbSettleRanked, sbSyncProfile } from '../lib/supabaseProfile'
import type { ChatMessage, CombatEvent, LastMove } from '../lib/types'
import { ChatPanel } from './ChatPanel'
import { GameOverSheet } from './GameOverSheet'
import type { RankedMatchInfo } from './MatchmakingScreen'

type Props = {
  info: RankedMatchInfo & { playerId: string }
  playerName: string
  onExit: () => void
  onRematch: () => void
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function OnlineGame({ info, playerName, onExit, onRematch }: Props) {
  const { t, tf } = useI18n()
  const tx = useText()
  const settings = useSettings()
  const { match, color: you, opponent, playerId, nearby } = info

  const [chess] = useState(() => new Chess(match.fen))
  const [version, setVersion] = useState(0)
  const [selected, setSelected] = useState<Square | null>(null)
  const [lastMove, setLastMove] = useState<LastMove | null>(match.lastMove)
  const [combat, setCombat] = useState<CombatEvent | null>(null)
  const [result, setResult] = useState<ArenaResult | null>(null)
  const [banner, setBanner] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  const [chatOpen, setChatOpen] = useState(false)
  const [muted, setMuted] = useState(false)
  const [unread, setUnread] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])

  /** True while our own move is on its way, when polled state is stale. */
  const sending = useRef(false)
  const settled = useRef(false)

  const say = useCallback((from: ChatMessage['from'], text: string) => {
    setMessages((prev) => [
      ...prev.slice(-60),
      { id: `${Date.now()}-${Math.random()}`, from, text, at: Date.now() },
    ])
  }, [])

  const finish = useCallback(
    async (outcome: ArenaResult, rated = true) => {
      if (settled.current) return
      settled.current = true
      setResult(outcome)
      if (outcome === 'win') playWin()
      const history = { mode: 'ranked' as const, opponent: opponent.name, result: outcome, color: you }
      const full = match.fen === new Chess().fen()
      const moves = full ? chess.history() : undefined
      if (info.friendly || nearby || !rated) {
        pushMatchHistory({ ...history, mode: 'friend', moves })
        return
      }
      const before = getArenaRating()
      const games = getArenaGames()
      const server = await sbSettleRanked({ matchId: match.id, playerId })
      const after = server?.rating ?? applyArenaResult(before, opponent.rating, outcome, games)
      setArenaRating(after)
      setArenaGames(server?.games ?? games + 1)
      if (!server) void sbSyncProfile({ playerId, name: playerName, rating: after, games: games + 1 })
      const delta = after - before
      setBanner(tf(t.arenaScoreLine, { before, after, delta: delta >= 0 ? `+${delta}` : delta }))
      pushMatchHistory({ ...history, ratingBefore: before, ratingAfter: after, moves })
    },
    [chess, info.friendly, match, nearby, opponent, playerId, playerName, t, tf, you],
  )

  const show = useCallback(
    (from: string, to: string) => {
      const piece = chess.get(from as Square)
      if (!piece) return false
      let m
      try {
        m = chess.move({ from, to, promotion: 'q' })
      } catch {
        return false
      }
      setSelected(null)
      setLastMove({ from: m.from, to: m.to })
      setVersion((v) => v + 1)
      if (m.captured) {
        playCapture()
        void hapticCombat()
        if (settings.show !== 'off')
          setCombat({
            id: chess.fen(),
            from: m.from,
            to: m.to,
            attacker: { type: m.piece, color: m.color },
            defender: { type: m.captured, color: m.color === 'w' ? 'b' : 'w' },
          })
      } else playMove()
      if (chess.isCheckmate()) void finish(m.color === you ? 'win' : 'loss')
      else if (chess.isGameOver()) void finish('draw')
      else if (chess.inCheck()) playCheck()
      return true
    },
    [chess, finish, settings.show, you],
  )

  const adopt = useCallback(
    (remote: RemoteMatch) => {
      if (remote.status === 'aborted') {
        setNotice(tx('상대가 나갔습니다', 'Your opponent left'))
        void finish('win', false)
        return
      }
      if (remote.fen !== chess.fen()) {
        const m = remote.lastMove
        const probe = new Chess(chess.fen())
        let follows = false
        try {
          if (m) probe.move({ from: m.from, to: m.to, promotion: 'q' })
          follows = probe.fen() === remote.fen
        } catch {
          /* not a continuation of our board: take the server's position */
        }
        if (m && follows) show(m.from, m.to)
        else {
          chess.load(remote.fen)
          setLastMove(m)
          setVersion((v) => v + 1)
        }
      }
      if (remote.status === 'draw') void finish('draw')
      else if (remote.status !== 'active')
        void finish((remote.status === 'white_win') === (you === 'w') ? 'win' : 'loss')
    },
    [chess, finish, show, tx, you],
  )

  const send = async (from: string, to: string) => {
    sending.current = true
    const status = chess.isCheckmate()
      ? you === 'w'
        ? ('white_win' as const)
        : ('black_win' as const)
      : chess.isDraw()
        ? ('draw' as const)
        : undefined
    for (let i = 0; i < 3; i++) {
      const ok = await pushMove({ matchId: match.id, playerId, from, to, fen: chess.fen(), status })
      if (ok) {
        setNotice('')
        break
      }
      setNotice(tx('연결이 불안정해요. 다시 보내는 중…', 'Connection is shaky. Retrying…'))
      await sleep(800 * (i + 1))
    }
    // If every attempt failed, the next poll brings the server's position back.
    sending.current = false
  }

  const tryMove = (from: Square, to: Square) => {
    if (locked || !show(from, to)) return false
    if (nearby) nearby.sendMove(from, to)
    else void send(from, to)
    return true
  }

  useEffect(() => {
    nearby?.setHandlers({
      onMove: (from, to) => void show(from, to),
      onChat: (text) => say('rival', text),
      onResign: () => {
        setNotice(t.nearbyPeerLeft)
        void finish('win')
      },
    })
  }, [nearby, show, say, finish, t.nearbyPeerLeft])

  useEffect(() => {
    if (nearby || result) return
    let live = true
    const pull = async () => {
      if (sending.current || combat) return
      const data = await fetchMatchState(match.id, playerId)
      // A move may have been sent while this request was in flight.
      if (live && data?.match && !sending.current) adopt(data.match)
    }
    const id = setInterval(() => void pull(), isSupabaseConfigured() ? 2000 : 600)
    return () => {
      live = false
      clearInterval(id)
    }
  }, [nearby, result, combat, match.id, playerId, adopt])

  useEffect(() => {
    if (nearby || !isSupabaseConfigured()) return
    let live = true
    let after: string | null = null
    const seen = new Set<string>()
    const id = setInterval(async () => {
      for (const row of await sbListChat({ matchId: match.id, playerId, afterIso: after })) {
        if (!live || seen.has(row.id)) continue
        seen.add(row.id)
        after = new Date(row.createdAt).toISOString()
        if (row.playerId === playerId) continue
        say('rival', row.body)
        setUnread((n) => n + 1)
      }
    }, 2000)
    return () => {
      live = false
      clearInterval(id)
    }
  }, [nearby, match.id, playerId, say])

  const leave = () => {
    if (!result) {
      if (nearby) nearby.resign()
      else void abortRemoteMatch(playerId)
    }
    void nearby?.close()
    onExit()
  }
  useBack(() => (result ? leave() : setLeaving(true)))

  const turn = chess.turn()
  const locked = turn !== you || Boolean(combat || result)
  const targets = selected
    ? chess.moves({ square: selected, verbose: true }).map((m) => m.to as Square)
    : []

  return (
    <main className="play" data-version={version}>
      <header className="bar">
        <button
          type="button"
          className="icon"
          onClick={() => (result ? leave() : setLeaving(true))}
          aria-label={t.lobby}
        >
          <Flag />
        </button>
        <h1>{info.friendly || nearby ? t.friendRoom : t.ranked}</h1>
        <button
          type="button"
          className="icon"
          aria-label={t.chat}
          onClick={() => {
            setChatOpen(true)
            setUnread(0)
          }}
        >
          <MessageCircle />
          {unread > 0 && !muted && <i className="dot" />}
        </button>
      </header>
      <section className="corner corner--red">
        <Face piece="n" gear="band" mood={turn === you ? 'calm' : 'angry'} />
        <div className="corner__text">
          <strong>{opponent.name}</strong>
          <p>{opponent.rating}</p>
        </div>
      </section>
      <div className="stage">
        <ChessBoard
          chess={chess}
          orientation={you}
          selected={selected}
          legalTargets={targets}
          lastMove={lastMove}
          skinId={settings.skin}
          killCamSquare={combat ? (combat.to as Square) : null}
          disabled={locked}
          onSquareClick={(sq) => {
            unlockAudio()
            if (selected === sq) return setSelected(null)
            if (selected && tryMove(selected, sq)) return
            setSelected(chess.get(sq)?.color === you ? sq : null)
          }}
          onAttemptMove={tryMove}
        />
        <CombatOverlay
          event={combat}
          skinId={settings.skin}
          quick={settings.show === 'quick'}
          onDone={() => setCombat(null)}
        />
      </div>
      <section className="corner corner--blue">
        <p className="status" role="status">
          {notice || (turn === you ? tx('내 차례', 'Your move') : tx('상대 차례', 'Their move'))}
        </p>
      </section>

      {chatOpen && (
        <Sheet title={t.chat} onClose={() => setChatOpen(false)}>
          <ChatPanel
            messages={muted ? messages.filter((m) => m.from !== 'rival') : messages}
            onSend={(text) => {
              say('you', text)
              if (nearby) nearby.sendChat(text)
              else void sbSendChat({ matchId: match.id, playerId, body: text })
            }}
          />
          <button type="button" className="btn btn--quiet" onClick={() => setMuted(!muted)}>
            {muted ? tx('상대 채팅 보기', 'Show their chat') : tx('상대 채팅 숨기기', 'Hide their chat')}
          </button>
        </Sheet>
      )}
      {leaving && (
        <Sheet title={tx('대국에서 나갈까요?', 'Leave this match?')} onClose={() => setLeaving(false)}>
          <button type="button" className="btn btn--red" onClick={leave}>
            {tx('나가기', 'Leave')}
          </button>
          <button type="button" className="btn" onClick={() => setLeaving(false)}>
            {tx('계속 두기', 'Keep playing')}
          </button>
        </Sheet>
      )}
      {result && !combat && (
        <GameOverSheet
          result={result}
          note={banner ?? notice}
          board={{ fen: chess.fen(), orientation: you, skinId: settings.skin, lastMove }}
          onRematch={onRematch}
          onHome={leave}
        />
      )}
    </main>
  )
}
