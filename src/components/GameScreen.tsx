import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Chess, type Square } from 'chess.js'
import { ChessBoard } from './ChessBoard'
import { CombatOverlay } from './CombatOverlay'
import { ChatPanel } from './ChatPanel'
import {
  combatLine,
  mateLine,
  openingLine,
  rivalLine,
  rivalReplyTo,
} from '../lib/banter'
import { chooseAiMove } from '../lib/ai'
import { aiThinkMs, combatSettleMs, playerBreathMs, rivalReplyMs } from '../lib/pace'
import { playCapture, playCheck, playMove, playWin, unlockAudio } from '../lib/sound'
import type {
  ChatMessage,
  CombatEvent,
  Difficulty,
  GameMode,
  LastMove,
  PieceType,
} from '../lib/types'
import { getSkin, type SkinId } from '../lib/skins'
import {
  abortRemoteMatch,
  fetchMatchState,
  isGhostMatch,
  pushMove,
  type MatchColor,
  type RemoteMatch,
} from '../lib/matchClient'
import { subscribeMatch } from '../lib/supabaseMatch'
import { sbListChat, sbSendChat } from '../lib/supabaseChat'
import { sbSettleRanked, sbSyncProfile } from '../lib/supabaseProfile'
import { isSupabaseConfigured } from '../lib/supabase/client'
import { pushMatchHistory } from '../lib/matchHistory'
import { applyArenaResult, ratingDelta, type ArenaResult } from '../lib/rating'
import { markDailyDone } from '../lib/dailyDuel'
import { hapticCombat } from '../lib/haptics'
import { rememberRival } from '../lib/rivals'
import { notePlayDay } from '../lib/streak'
import { GameOverSheet } from './GameOverSheet'
import {
  BOARD_SIZE_MAX_PX,
  BOARD_SIZE_ORDER,
  getArenaGames,
  getArenaRating,
  getBoardSizeId,
  setArenaGames,
  setArenaRating,
  setBoardSizeId,
  type BoardSizeId,
} from '../lib/storage'
import type { RankedMatchInfo } from './MatchmakingScreen'
import type { GameResume } from '../lib/sessionNav'
import { useI18n } from '../lib/i18n/I18nProvider'
import { MessageCircle, RotateCcw, Home, ZoomIn, ZoomOut } from 'lucide-react'

type Props = {
  mode: GameMode
  difficulty: Difficulty
  premium: boolean
  playerName: string
  skinId: SkinId
  ranked?: RankedMatchInfo & { playerId: string }
  resume?: GameResume | null
  onPersistGame?: (snap: GameResume) => void
  onExit: () => void
  onRematch?: () => void
  onOpenPremium: () => void
  onRatingChange?: (rating: number) => void
}

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function statusFromChess(chess: Chess): RemoteMatch['status'] | undefined {
  if (chess.isCheckmate()) return chess.turn() === 'w' ? 'black_win' : 'white_win'
  if (chess.isDraw()) return 'draw'
  return undefined
}

export function GameScreen({
  mode,
  difficulty,
  premium: _premium,
  playerName,
  skinId,
  ranked,
  resume = null,
  onPersistGame,
  onExit,
  onRematch,
  onOpenPremium: _onOpenPremium,
  onRatingChange,
}: Props) {
  const { t, tf } = useI18n()
  const skin = getSkin(skinId)
  const myColor: MatchColor = ranked?.color ?? 'w'
  const isRanked = mode === 'ranked' && !!ranked
  const isNearby = Boolean(ranked?.nearby)
  const isGhost =
    isRanked && !isNearby && (ranked.ghost || isGhostMatch(ranked.match.id))
  const onlineMatch =
    isRanked && !!ranked && !isGhost && !isNearby && isSupabaseConfigured()

  const [chess] = useState(() => {
    const c = new Chess()
    if (resume?.fen) {
      try {
        c.load(resume.fen)
      } catch {
        /* start fresh */
      }
    }
    return c
  })
  const [, setTick] = useState(0)
  const refresh = () => setTick((t) => t + 1)

  const [selected, setSelected] = useState<Square | null>(null)
  const [lastMove, setLastMove] = useState<LastMove | null>(() => resume?.lastMove ?? null)
  const [combat, setCombat] = useState<CombatEvent | null>(null)
  const [busy, setBusy] = useState(false)
  const [inputLocked, setInputLocked] = useState(false)
  const [chatOpen, setChatOpen] = useState(() => resume?.chatOpen ?? true)
  const [boardSizeId, setBoardSizeIdState] = useState<BoardSizeId>(() => getBoardSizeId())
  const [ratingBanner, setRatingBanner] = useState<string | null>(null)
  const [gameOverResult, setGameOverResult] = useState<ArenaResult | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (resume?.messages?.length) return resume.messages
    return [
      {
        id: uid(),
        from: 'herald',
        text: isRanked
          ? `랭크 매치 · vs ${ranked!.opponent.name} (${ranked!.opponent.rating}) · 당신은 ${myColor === 'w' ? '백' : '흑'}`
          : openingLine(skinId),
        at: Date.now(),
      },
    ]
  })

  const pendingAi = useRef(false)
  const aiAfterCapture = useRef(false)
  const ratedRef = useRef(false)
  const lastRemoteFen = useRef(chess.fen())
  const seenChatIds = useRef(new Set<string>())
  const chatAfterIso = useRef<string | null>(null)
  const persistRef = useRef(onPersistGame)
  persistRef.current = onPersistGame
  const settleTimer = useRef<number | null>(null)
  const breathTimer = useRef<number | null>(null)

  const orientation = isRanked ? myColor : 'w'

  // Ghost ranked as Black: opponent (White) moves first — only if still opening
  useEffect(() => {
    if (isGhost && myColor === 'b' && chess.history().length === 0) {
      pendingAi.current = true
    }
  }, [isGhost, myColor, chess])

  // AI / local: if it's Black's turn after resume, queue AI (ai mode) or leave to human (local)
  useEffect(() => {
    if (mode === 'ai' && chess.turn() === 'b' && !chess.isGameOver()) {
      pendingAi.current = true
    }
  }, [mode, chess])

  useEffect(() => {
    persistRef.current?.({
      fen: chess.fen(),
      lastMove,
      messages,
      chatOpen,
    })
  }, [chess, lastMove, messages, chatOpen, chess.fen()])

  const legalTargets = useMemo(() => {
    if (!selected) return [] as Square[]
    return chess
      .moves({ square: selected, verbose: true })
      .map((m) => m.to as Square)
  }, [chess, selected, chess.fen()])

  const statusText = useMemo(() => {
    if (chess.isCheckmate()) {
      return chess.turn() === 'w' ? t.mateWhite : t.mateBlack
    }
    if (chess.isDraw()) return t.draw
    if (chess.isCheck()) return chess.turn() === 'w' ? t.checkWhite : t.checkBlack
    if (isRanked) {
      return chess.turn() === myColor
        ? tf(t.yourTurn, { name: playerName })
        : tf(t.oppTurn, { name: ranked!.opponent.name })
    }
    if (mode === 'ai') {
      return chess.turn() === 'w' ? tf(t.yourTurn, { name: playerName }) : t.aiThinking
    }
    return chess.turn() === 'w' ? t.whiteTurn : t.blackTurn
  }, [chess, mode, playerName, chess.fen(), isRanked, myColor, ranked, t, tf])

  const pushChat = useCallback((from: ChatMessage['from'], text: string) => {
    setMessages((prev) => [...prev.slice(-40), { id: uid(), from, text, at: Date.now() }])
  }, [])

  const recordHistory = useCallback(
    (result: ArenaResult, opts?: { ratingBefore?: number; ratingAfter?: number }) => {
      const modeLabel = isRanked
        ? ranked?.friendly
          ? 'friend'
          : 'ranked'
        : mode === 'local'
          ? 'local'
          : 'ai'
      const opponent = isRanked
        ? ranked!.opponent.name
        : mode === 'ai'
          ? resume?.fen
            ? `Daily · AI`
            : `AI · ${difficulty}`
          : t.local
      pushMatchHistory({
        mode: modeLabel,
        opponent,
        result,
        ratingBefore: opts?.ratingBefore,
        ratingAfter: opts?.ratingAfter,
        difficulty: mode === 'ai' ? difficulty : undefined,
        moves: chess.history(),
      })
      if (isRanked) rememberRival(ranked!.opponent.name)
      if (resume?.fen && mode === 'ai') markDailyDone()
    },
    [isRanked, ranked, mode, difficulty, t.local, chess, resume?.fen],
  )

  const finalizeResult = useCallback((result: ArenaResult) => {
    setGameOverResult(result)
    notePlayDay()
  }, [])

  const settleRating = useCallback(
    (result: ArenaResult) => {
      if (!isRanked || !ranked || ratedRef.current) return
      ratedRef.current = true
      finalizeResult(result)
      if (ranked.friendly) {
        recordHistory(result)
        return
      }
      const before = getArenaRating()
      const games = getArenaGames()
      const localNext = applyArenaResult(before, ranked.opponent.rating, result, games)
      const localDelta = ratingDelta(before, ranked.opponent.rating, result, games)

      const applyLocal = (next: number, delta: number, gamesAfter: number) => {
        setArenaRating(next)
        setArenaGames(gamesAfter)
        onRatingChange?.(next)
        recordHistory(result, { ratingBefore: before, ratingAfter: next })
        const sign = delta >= 0 ? `+${delta}` : `${delta}`
        setRatingBanner(tf(t.arenaScoreLine, { before, after: next, delta: sign }))
        pushChat('herald', tf(t.arenaScoreLine, { before, after: next, delta: sign }))
      }

      if (onlineMatch && ranked) {
        void sbSettleRanked({ matchId: ranked.match.id, playerId: ranked.playerId }).then(
          (settled) => {
            if (settled) {
              applyLocal(settled.rating, settled.delta, settled.games)
              return
            }
            applyLocal(localNext, localDelta, games + 1)
            void sbSyncProfile({
              playerId: ranked.playerId,
              name: playerName,
              rating: localNext,
              games: games + 1,
            })
          },
        )
      } else {
        applyLocal(localNext, localDelta, games + 1)
      }
    },
    [
      isRanked,
      ranked,
      onRatingChange,
      pushChat,
      t,
      tf,
      onlineMatch,
      playerName,
      recordHistory,
      finalizeResult,
    ],
  )

  const finishMoveSideEffects = useCallback(
    (wasCapture: boolean, attackerType?: PieceType, defenderType?: PieceType) => {
      if (wasCapture) {
        playCapture()
        void hapticCombat()
      } else playMove()
      if (chess.isCheckmate()) {
        playWin()
        pushChat('herald', mateLine(skinId, chess.turn() === 'w'))
        if (isRanked) {
          const iWon =
            (myColor === 'w' && chess.turn() === 'b') ||
            (myColor === 'b' && chess.turn() === 'w')
          settleRating(iWon ? 'win' : 'loss')
        } else if (!ratedRef.current) {
          ratedRef.current = true
          // After mate, chess.turn() is the side that was mated.
          const whiteWon = chess.turn() === 'b'
          // AI: player is White. Local: show from White's perspective.
          const localResult: ArenaResult = whiteWon ? 'win' : 'loss'
          recordHistory(localResult)
          finalizeResult(localResult)
        }
      } else if (chess.isDraw()) {
        if (isRanked) settleRating('draw')
        else if (!ratedRef.current) {
          ratedRef.current = true
          recordHistory('draw')
          finalizeResult('draw')
        }
      } else if (chess.isCheck()) {
        playCheck()
        pushChat(
          'herald',
          skinId === 'anime' ? '체크☆' : skinId === 'slime' ? '체크 보잉!' : '체크!',
        )
      }
      if (wasCapture && attackerType) {
        pushChat('piece', combatLine(skinId, attackerType, defenderType))
      }
      if (mode === 'ai' && chess.turn() === 'b' && !chess.isGameOver()) {
        aiAfterCapture.current = wasCapture
        pendingAi.current = true
      }
      if (isGhost && chess.turn() !== myColor && !chess.isGameOver()) {
        aiAfterCapture.current = wasCapture
        pendingAi.current = true
      }
    },
    [
      chess,
      mode,
      pushChat,
      skinId,
      isRanked,
      isGhost,
      myColor,
      settleRating,
      recordHistory,
      finalizeResult,
    ],
  )

  const applyMove = useCallback(
    (from: Square, to: Square, opts?: { silentRemote?: boolean }) => {
      const moving = chess.get(from)
      const captured = chess.get(to)
      if (!moving) return false

      try {
        const result = chess.move({ from, to, promotion: 'q' })
        if (!result) return false
      } catch {
        return false
      }

      setSelected(null)
      setLastMove({ from, to })
      refresh()
      lastRemoteFen.current = chess.fen()

      if (captured) {
        setBusy(true)
        setCombat({
          id: uid(),
          from,
          to,
          attacker: { type: moving.type, color: moving.color },
          defender: { type: captured.type, color: captured.color },
        })
        finishMoveSideEffects(true, moving.type, captured.type)
      } else {
        // Quiet move: short breath so the slide lands before the next input/AI beat
        if (breathTimer.current) window.clearTimeout(breathTimer.current)
        setInputLocked(true)
        breathTimer.current = window.setTimeout(() => {
          breathTimer.current = null
          setInputLocked(false)
        }, playerBreathMs())
        finishMoveSideEffects(false)
      }

      if (isRanked && ranked && !opts?.silentRemote && !isGhost && !isNearby) {
        void pushMove({
          matchId: ranked.match.id,
          playerId: ranked.playerId,
          from,
          to,
          fen: chess.fen(),
          status: statusFromChess(chess),
        })
      }
      if (ranked?.nearby && !opts?.silentRemote) {
        ranked.nearby.sendMove(from, to)
      }
      return true
    },
    [chess, finishMoveSideEffects, isRanked, ranked, isGhost, isNearby],
  )

  // Nearby WebRTC moves / chat (after applyMove exists)
  useEffect(() => {
    if (!ranked?.nearby) return
    const session = ranked.nearby
    session.setHandlers({
      onMove: (from, to) => {
        applyMove(from as Square, to as Square, { silentRemote: true })
      },
      onChat: (text) => pushChat('rival', text),
      onResign: () => {
        pushChat('herald', t.nearbyPeerLeft)
        finalizeResult('win')
      },
    })
  }, [ranked?.nearby, applyMove, pushChat, finalizeResult, t])

  const canControlTurn = () => {
    if (busy || inputLocked || chess.isGameOver()) return false
    if (mode === 'ai' && chess.turn() === 'b') return false
    if (isRanked && chess.turn() !== myColor) return false
    return true
  }

  const onSquareClick = (square: Square) => {
    unlockAudio()
    if (!canControlTurn()) return

    const piece = chess.get(square)
    if (selected) {
      if (selected === square) {
        setSelected(null)
        return
      }
      const moved = applyMove(selected, square)
      if (!moved && piece && piece.color === chess.turn()) {
        if (isRanked && piece.color !== myColor) return
        setSelected(square)
      }
      return
    }
    if (piece && piece.color === chess.turn()) {
      if (isRanked && piece.color !== myColor) return
      setSelected(square)
    }
  }

  const onAttemptMove = useCallback(
    (from: Square, to: Square) => {
      unlockAudio()
      if (!canControlTurn()) return false
      const piece = chess.get(from)
      if (!piece || piece.color !== chess.turn()) return false
      if (isRanked && piece.color !== myColor) return false
      setSelected(from)
      return applyMove(from, to)
    },
    // canControlTurn closes over busy/mode/turn — refresh via deps below
    [applyMove, busy, inputLocked, chess, isRanked, mode, myColor],
  )

  const onCombatDone = useCallback(() => {
    if (settleTimer.current) window.clearTimeout(settleTimer.current)
    settleTimer.current = window.setTimeout(() => {
      settleTimer.current = null
      setCombat(null)
      setBusy(false)
    }, combatSettleMs())
  }, [])

  useEffect(() => {
    return () => {
      if (settleTimer.current) window.clearTimeout(settleTimer.current)
      if (breathTimer.current) window.clearTimeout(breathTimer.current)
    }
  }, [])

  // AI / ghost opponent — natural think time, slower after captures
  useEffect(() => {
    if (!pendingAi.current || busy || inputLocked || combat || chess.isGameOver()) return
    const aiTurn =
      (mode === 'ai' && chess.turn() === 'b') ||
      (isGhost && chess.turn() !== myColor)
    if (!aiTurn) return

    pendingAi.current = false
    const afterCapture = aiAfterCapture.current
    aiAfterCapture.current = false
    const fen = chess.fen()
    const diff: Difficulty =
      isGhost && ranked
        ? ranked.opponent.rating >= 1600
          ? 'warlord'
          : ranked.opponent.rating >= 1300
            ? 'duelist'
            : 'casual'
        : difficulty
    const delay = aiThinkMs(diff, afterCapture)
    let cancelled = false
    const timer = window.setTimeout(() => {
      if (cancelled) return
      const move = chooseAiMove(fen, diff)
      if (!move) return
      applyMove(move.from as Square, move.to as Square)
      if (Math.random() < 0.4) {
        window.setTimeout(() => {
          if (!cancelled) pushChat('rival', rivalLine(skinId))
        }, rivalReplyMs() * 0.35)
      }
    }, delay)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      if (
        ((mode === 'ai' && chess.turn() === 'b') ||
          (isGhost && chess.turn() !== myColor)) &&
        !chess.isGameOver()
      ) {
        pendingAi.current = true
        aiAfterCapture.current = afterCapture
      }
    }
  }, [
    busy,
    inputLocked,
    combat,
    chess.fen(),
    mode,
    difficulty,
    applyMove,
    pushChat,
    skinId,
    isGhost,
    myColor,
    ranked,
  ])

  const applyRemoteMatch = useCallback(
    (match: RemoteMatch) => {
      if (match.fen === lastRemoteFen.current) {
        if (match.status === 'white_win' || match.status === 'black_win' || match.status === 'draw') {
          const result: ArenaResult =
            match.status === 'draw'
              ? 'draw'
              : (match.status === 'white_win' && myColor === 'w') ||
                  (match.status === 'black_win' && myColor === 'b')
                ? 'win'
                : 'loss'
          settleRating(result)
        }
        return
      }
      if (match.lastMove && chess.fen() !== match.fen) {
        const { from, to } = match.lastMove
        const probe = new Chess(lastRemoteFen.current)
        try {
          probe.move({ from: from as Square, to: to as Square, promotion: 'q' })
          if (probe.fen() === match.fen) {
            applyMove(from as Square, to as Square, { silentRemote: true })
          } else {
            chess.load(match.fen)
            lastRemoteFen.current = match.fen
            setLastMove(match.lastMove)
            refresh()
          }
        } catch {
          chess.load(match.fen)
          lastRemoteFen.current = match.fen
          setLastMove(match.lastMove)
          refresh()
        }
      }
      if (match.status === 'white_win' || match.status === 'black_win' || match.status === 'draw') {
        const result: ArenaResult =
          match.status === 'draw'
            ? 'draw'
            : (match.status === 'white_win' && myColor === 'w') ||
                (match.status === 'black_win' && myColor === 'b')
              ? 'win'
              : 'loss'
        settleRating(result)
      }
    },
    [applyMove, chess, myColor, settleRating],
  )

  // Poll remote opponent moves (RPC-only matches; no table realtime)
  useEffect(() => {
    if (!isRanked || !ranked || isGhost) return
    const unsub =
      isSupabaseConfigured()
        ? subscribeMatch(ranked.match.id, (m) => {
            if (!busy && !combat) applyRemoteMatch(m)
          })
        : () => {}
    const id = window.setInterval(async () => {
      if (busy || combat) return
      const data = await fetchMatchState(ranked.match.id, ranked.playerId)
      if (data?.match) applyRemoteMatch(data.match)
    }, isSupabaseConfigured() ? 2000 : 600)
    return () => {
      unsub()
      window.clearInterval(id)
    }
  }, [isRanked, ranked, isGhost, busy, combat, applyRemoteMatch])

  // Online match chat: poll new messages from opponent
  useEffect(() => {
    if (!onlineMatch || !ranked) return
    let cancelled = false
    const pull = async () => {
      const rows = await sbListChat({
        matchId: ranked.match.id,
        playerId: ranked.playerId,
        afterIso: chatAfterIso.current,
      })
      if (cancelled || !rows.length) return
      for (const row of rows) {
        if (seenChatIds.current.has(row.id)) continue
        seenChatIds.current.add(row.id)
        chatAfterIso.current = new Date(row.createdAt).toISOString()
        if (row.playerId === ranked.playerId) continue
        pushChat('rival', row.body)
      }
    }
    void pull()
    const id = window.setInterval(() => void pull(), 1600)
    return () => {
      cancelled = true
      window.clearInterval(id)
    }
  }, [onlineMatch, ranked, pushChat])

  const resetBoard = () => {
    if (isRanked) return
    chess.reset()
    setSelected(null)
    setLastMove(null)
    setCombat(null)
    setGameOverResult(null)
    ratedRef.current = false
    setBusy(false)
    pendingAi.current = false
    refresh()
    pushChat('herald', openingLine(skinId))
  }

  const onSendChat = (text: string) => {
    pushChat('you', text)
    if (ranked?.nearby) {
      ranked.nearby.sendChat(text)
      return
    }
    if (onlineMatch && ranked) {
      void sbSendChat({
        matchId: ranked.match.id,
        playerId: ranked.playerId,
        body: text,
      }).then((msg) => {
        if (msg) seenChatIds.current.add(msg.id)
      })
      return
    }
    window.setTimeout(() => {
      pushChat('rival', rivalReplyTo(skinId, text))
    }, rivalReplyMs())
  }

  const leave = () => {
    if (ranked?.nearby) {
      ranked.nearby.resign()
      void ranked.nearby.close()
    }
    if (isRanked && ranked && !isGhost && !isNearby) void abortRemoteMatch(ranked.playerId)
    onExit()
  }

  const boardDisabled =
    busy ||
    inputLocked ||
    (mode === 'ai' && chess.turn() === 'b') ||
    (isRanked && chess.turn() !== myColor)

  return (
    <div
      className={[
        'arena-root game-screen grain relative flex min-h-dvh flex-col',
        chatOpen ? 'game-screen--chat' : '',
      ].join(' ')}
    >
      <header
        className="relative z-10 flex shrink-0 items-center justify-between gap-2 px-2 py-2 sm:px-3 sm:py-2.5"
        style={{ paddingTop: 'calc(0.5rem + var(--safe-top))' }}
      >
        <button
          type="button"
          onClick={leave}
          className="btn-arena btn-arena-ghost inline-flex items-center gap-1 px-2.5 py-1.5 text-xs"
        >
          <Home size={14} />
          {t.lobby}
        </button>
        <div className="min-w-0 text-center">
          <p className="font-display text-[11px] tracking-[0.18em] text-[var(--brass)] uppercase">
            {skin.nameKo}
            {' · '}
            {mode === 'ranked'
              ? `${t.ranked} · ${ranked?.opponent.name ?? ''}`
              : mode === 'ai'
                ? `AI · ${
                    difficulty === 'casual'
                      ? t.casual
                      : difficulty === 'warlord'
                        ? t.warlord
                        : t.duelist
                  }`
                : t.local}
          </p>
          <p className="truncate text-sm text-[var(--parchment)]">{statusText}</p>
          {ratingBanner && (
            <p className="truncate text-[11px] text-[var(--ember)]">{ratingBanner}</p>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              const idx = BOARD_SIZE_ORDER.indexOf(boardSizeId)
              const next = BOARD_SIZE_ORDER[Math.max(0, idx - 1)]
              setBoardSizeIdState(next)
              setBoardSizeId(next)
            }}
            disabled={boardSizeId === 's'}
            className="ui-chip p-2 disabled:opacity-35"
            aria-label={t.boardSmaller}
            title={t.boardSmaller}
          >
            <ZoomOut size={16} />
          </button>
          <button
            type="button"
            onClick={() => {
              const idx = BOARD_SIZE_ORDER.indexOf(boardSizeId)
              const next = BOARD_SIZE_ORDER[Math.min(BOARD_SIZE_ORDER.length - 1, idx + 1)]
              setBoardSizeIdState(next)
              setBoardSizeId(next)
            }}
            disabled={boardSizeId === 'xxl'}
            className="ui-chip p-2 disabled:opacity-35"
            aria-label={t.boardBigger}
            title={t.boardBigger}
          >
            <ZoomIn size={16} />
          </button>
          <button
            type="button"
            onClick={() => setChatOpen((v) => !v)}
            className="ui-chip p-2"
            aria-label="채팅"
          >
            <MessageCircle size={16} />
          </button>
          {!isRanked && (
            <button
              type="button"
              onClick={resetBoard}
              className="ui-chip p-2"
              aria-label="다시"
            >
              <RotateCcw size={16} />
            </button>
          )}
        </div>
      </header>

      <div
        className={[
          'relative z-10 mx-auto flex w-full min-h-0 flex-1 flex-col gap-2 px-2 pb-2 sm:gap-3 sm:px-3 sm:pb-3',
          chatOpen
            ? 'md:flex-row md:items-stretch md:justify-center'
            : 'items-center',
        ].join(' ')}
        style={{ paddingBottom: 'calc(0.5rem + var(--safe-bottom))' }}
      >
        <div
          className={[
            'relative flex min-h-0 min-w-0 flex-col items-center justify-center',
            chatOpen ? 'md:flex-1' : 'w-full',
          ].join(' ')}
        >
          <ChessBoard
            chess={chess}
            orientation={orientation}
            selected={selected}
            legalTargets={legalTargets}
            lastMove={lastMove}
            skinId={skinId}
            maxSizePx={BOARD_SIZE_MAX_PX[boardSizeId]}
            killCamSquare={combat ? (combat.to as Square) : null}
            disabled={boardDisabled || Boolean(gameOverResult)}
            onSquareClick={onSquareClick}
            onAttemptMove={onAttemptMove}
          />
          <CombatOverlay event={combat} skinId={skinId} onDone={onCombatDone} />
          {gameOverResult && !combat && (
            <GameOverSheet
              open
              result={gameOverResult}
              ratingBanner={ratingBanner}
              fen={chess.fen()}
              orientation={orientation}
              skinId={skinId}
              lastMove={lastMove}
              canRematch={Boolean(onRematch) || !isRanked}
              onRematch={() => {
                if (onRematch) onRematch()
                else resetBoard()
              }}
              onHome={leave}
            />
          )}
        </div>

        {chatOpen && (
          <div className="flex w-full min-h-0 flex-col md:w-[min(34vw,380px)] md:max-w-[400px] md:shrink-0 md:self-stretch">
            <ChatPanel
              messages={messages}
              onSend={onSendChat}
              skinId={skinId}
              compact
              fillSide
            />
          </div>
        )}
      </div>
    </div>
  )
}
