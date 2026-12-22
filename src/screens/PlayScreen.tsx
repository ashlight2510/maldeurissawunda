import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Chess, type Square } from 'chess.js'
import { ArrowLeft, Flag, Lightbulb, RefreshCw, Undo2 } from 'lucide-react'
import { ChessBoard } from '../components/ChessBoard'
import { CombatOverlay } from '../components/CombatOverlay'
import { Face, Portrait, type Mood } from '../components/Portrait'
import { PieceGlyph } from '../components/PieceGlyph'
import { Sheet } from '../components/Sheet'
import { Stars } from '../components/Stars'
import { askEngine, stopEngine } from '../engine/client'
import { getOpponent, OPPONENTS, type Cue } from '../game/opponents'
import { recordWin, starsFor } from '../game/progress'
import { playUci, saveGame, type SavedGame } from '../game/savedGame'
import { useBack } from '../lib/back'
import { hapticCombat } from '../lib/haptics'
import { useText } from '../lib/i18n/useText'
import { pushMatchHistory } from '../lib/matchHistory'
import { useSettings } from '../lib/settings'
import { movesPlayed, renderResultCard } from '../lib/resultCard'
import { shareApp } from '../lib/shareApp'
import { playCapture, playCheck, playMove, playWin, unlockAudio } from '../lib/sound'
import type { CombatEvent, LastMove, PieceColor, PieceType } from '../lib/types'

const START = new Chess().fen()
const VALUE: Record<PieceType, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }
const other = (c: PieceColor): PieceColor => (c === 'w' ? 'b' : 'w')

type Result = { winner: PieceColor | null; reason: 'mate' | 'resign' | 'draw' }

type Props = {
  game: SavedGame
  onExit: () => void
  onRematch: () => void
  onNext: (opponentId: string) => void
}

function captured(chess: Chess) {
  const left: Record<PieceColor, Record<PieceType, number>> = {
    w: { p: 8, n: 2, b: 2, r: 2, q: 1, k: 1 },
    b: { p: 8, n: 2, b: 2, r: 2, q: 1, k: 1 },
  }
  let balance = 0
  for (const cell of chess.board().flat()) {
    if (!cell) continue
    left[cell.color][cell.type]--
    balance += cell.color === 'w' ? VALUE[cell.type] : -VALUE[cell.type]
  }
  const list = (c: PieceColor) =>
    (['q', 'r', 'b', 'n', 'p'] as PieceType[]).flatMap((t) =>
      Array<PieceType>(Math.max(0, left[c][t])).fill(t),
    )
  return { w: list('w'), b: list('b'), balance }
}

export function PlayScreen({ game, onExit, onRematch, onNext }: Props) {
  const tx = useText()
  const settings = useSettings()
  const ai = game.kind === 'ai'
  const foe = getOpponent(game.opponentId)
  const bout = OPPONENTS.indexOf(foe)

  const [chess] = useState(() => {
    const c = new Chess()
    for (const m of game.moves) playUci(c, m)
    return c
  })
  const [moves, setMoves] = useState(game.moves)
  const [helps, setHelps] = useState(game.helps)
  const [selected, setSelected] = useState<Square | null>(null)
  const [hint, setHint] = useState<LastMove | null>(null)
  const [hinting, setHinting] = useState(false)
  const [promo, setPromo] = useState<LastMove | null>(null)
  const [combat, setCombat] = useState<CombatEvent | null>(null)
  const [result, setResult] = useState<Result | null>(null)
  const [resigning, setResigning] = useState(false)
  const [cue, setCue] = useState<Cue>('start')
  const [score, setScore] = useState(0)
  const ended = useRef(false)

  const turn = chess.turn()
  const yourTurn = !ai || turn === game.you
  const locked = !yourTurn || Boolean(combat || result || promo)
  const you = game.you

  const last = moves[moves.length - 1]
  const lastMove = last ? { from: last.slice(0, 2), to: last.slice(2, 4) } : null
  const targets = selected
    ? chess.moves({ square: selected, verbose: true }).map((m) => m.to as Square)
    : []

  const finish = useCallback(
    (r: Result) => {
      if (ended.current) return
      ended.current = true
      stopEngine()
      setResult(r)
      saveGame(null)
      const outcome = !r.winner ? 'draw' : r.winner === you ? 'win' : 'loss'
      if (ai) {
        setCue(outcome === 'win' ? 'lose' : outcome === 'loss' ? 'win' : 'draw')
        if (outcome === 'win' && game.ladder) recordWin(foe.id, helps)
      }
      if (outcome !== 'loss' || !ai) playWin()
      pushMatchHistory({
        mode: game.kind,
        opponent: ai ? foe.id : '',
        result: outcome,
        color: you,
        moves: chess.history(),
      })
    },
    [ai, chess, foe.id, game.kind, game.ladder, helps, you],
  )

  const commit = useCallback(
    (uci: string) => {
      const m = playUci(chess, uci)
      const next = [...moves, uci]
      setMoves(next)
      setSelected(null)
      setHint(null)
      setHinting(false)
      const mine = m.color === you
      if (m.captured) {
        playCapture()
        void hapticCombat()
        if (ai) setCue(mine ? 'hurt' : 'hit')
        if (settings.show !== 'off')
          setCombat({
            id: String(next.length),
            from: m.from,
            to: m.to,
            attacker: { type: m.piece, color: m.color },
            defender: { type: m.captured, color: other(m.color) },
          })
      } else playMove()
      if (chess.isGameOver()) {
        const mate = chess.isCheckmate()
        finish({ winner: mate ? m.color : null, reason: mate ? 'mate' : 'draw' })
        return
      }
      if (chess.inCheck()) {
        playCheck()
        if (ai) setCue(mine ? 'checked' : 'check')
      }
      saveGame({ ...game, moves: next, helps })
    },
    [ai, chess, finish, game, helps, moves, settings.show, you],
  )

  // The opponent waits for the capture scene, then takes a human-looking beat.
  useEffect(() => {
    if (!ai || result || combat || chess.isGameOver() || chess.turn() === you) return
    let stale = false
    const pause = new Promise((r) => setTimeout(r, 450 + Math.random() * 500))
    void Promise.all([askEngine(START, moves, foe.skill), pause]).then(([reply]) => {
      if (stale) return
      // If the worker ever dies, any legal move keeps the game playable.
      const fallback = () => {
        const m = chess.moves({ verbose: true })[0]!
        return m.from + m.to + (m.promotion ?? '')
      }
      setScore(reply?.score ?? 0)
      commit(reply?.uci ?? fallback())
    })
    return () => {
      stale = true
      stopEngine()
    }
  }, [ai, chess, combat, commit, foe.skill, moves, result, you])

  const tryMove = (from: Square, to: Square) => {
    if (locked) return false
    const options = chess.moves({ square: from, verbose: true }).filter((m) => m.to === to)
    if (!options.length) return false
    if (options[0]!.promotion) setPromo({ from, to })
    else commit(from + to)
    return true
  }

  const onSquare = (square: Square) => {
    unlockAudio()
    if (locked) return
    if (selected === square) return setSelected(null)
    if (selected && tryMove(selected, square)) return
    setSelected(chess.get(square)?.color === turn ? square : null)
  }

  const canUndo = !result && !combat && moves.length > (ai && you === 'b' ? 1 : 0)
  const undo = () => {
    stopEngine()
    const back = ai && chess.turn() === you ? 2 : 1
    for (let i = 0; i < back; i++) chess.undo()
    const next = moves.slice(0, -back)
    const used = ai ? helps + 1 : helps
    setMoves(next)
    setHelps(used)
    setSelected(null)
    setHint(null)
    setHinting(false)
    saveGame(next.length ? { ...game, moves: next, helps: used } : null)
  }

  const askHint = async () => {
    setHinting(true)
    const at = moves.length
    const reply = await askEngine(START, moves, { depth: 14, ms: 700, noise: 0 })
    setHinting(false)
    if (!reply || chess.history().length !== at) return
    setHint({ from: reply.uci.slice(0, 2), to: reply.uci.slice(2, 4) })
    setSelected(null)
    setHelps((h) => h + 1)
    saveGame({ ...game, moves, helps: helps + 1 })
  }

  useBack(onExit)

  const mood: Mood = result
    ? !result.winner
      ? 'calm'
      : result.winner === you
        ? 'ko'
        : 'happy'
    : cue === 'hurt' || cue === 'checked'
      ? 'angry'
      : score > 250
        ? 'happy'
        : score < -250
          ? 'worried'
          : 'calm'

  const facing: PieceColor = ai ? you : settings.flip ? (combat ? other(turn) : turn) : 'w'
  // Piece counts only change with the move list.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const tray = useMemo(() => captured(chess), [chess, moves])
  const lead = (c: PieceColor) => (c === 'w' ? tray.balance : -tray.balance)

  const trayOf = (of: PieceColor) => (
    <div className="tray">
      {tray[other(of)].map((type, i) => (
        <PieceGlyph key={i} type={type} color={other(of)} skinId={settings.skin} />
      ))}
      {lead(of) > 0 && <b>+{lead(of)}</b>}
    </div>
  )

  const status = result
    ? ''
    : ai
      ? yourTurn
        ? chess.inCheck()
          ? tx('체크! 왕을 지키세요', 'Check! Save your king')
          : tx('내 차례', 'Your move')
        : tx('상대가 생각 중', 'Thinking')
      : `${turn === 'w' ? tx('백 차례', 'White to move') : tx('흑 차례', 'Black to move')}${
          chess.inCheck() ? tx(' · 체크!', ' · Check!') : ''
        }`

  const top = other(facing)
  return (
    <main className="play">
      <header className="bar">
        <button type="button" className="icon" onClick={onExit} aria-label={tx('나가기', 'Leave')}>
          <ArrowLeft />
        </button>
        <h1>
          {!ai
            ? tx('둘이서 한 판', 'Two players')
            : game.ladder
              ? tx(`제${bout + 1}경기`, `Bout ${bout + 1}`)
              : tx('자유 대국', 'Free play')}
        </h1>
        <span className="icon" />
      </header>

      <section className="corner corner--red">
        {ai ? (
          <Portrait who={foe} mood={mood} />
        ) : (
          <Face piece="q" color={top} mood={top === turn ? 'angry' : 'calm'} />
        )}
        <div className="corner__text">
          <strong>{ai ? tx(foe.name) : top === 'w' ? tx('백', 'White') : tx('흑', 'Black')}</strong>
          {ai ? <p className="bubble">{tx(foe.lines[cue])}</p> : trayOf(top)}
        </div>
        {ai && trayOf(top)}
      </section>

      <div className="stage">
        <ChessBoard
          chess={chess}
          orientation={facing}
          selected={selected}
          legalTargets={targets}
          lastMove={lastMove}
          hint={hint}
          skinId={settings.skin}
          killCamSquare={combat ? (combat.to as Square) : null}
          disabled={locked}
          onSquareClick={onSquare}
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
          {status}
        </p>
        {trayOf(facing)}
      </section>

      <nav className="tools">
        <button type="button" onClick={undo} disabled={!canUndo}>
          <Undo2 />
          {tx('무르기', 'Undo')}
        </button>
        {ai && (
          <button type="button" onClick={() => void askHint()} disabled={locked || hinting}>
            <Lightbulb />
            {hinting ? tx('찾는 중', 'Looking') : tx('힌트', 'Hint')}
          </button>
        )}
        <button
          type="button"
          onClick={() => setResigning(true)}
          disabled={Boolean(result) || moves.length === 0}
        >
          <Flag />
          {tx('기권', 'Resign')}
        </button>
      </nav>

      {promo && (
        <Sheet title={tx('승진! 무엇이 될까요?', 'Promoted! To what?')} onClose={() => setPromo(null)}>
          <div className="promo">
            {(['q', 'r', 'b', 'n'] as PieceType[]).map((type) => (
              <button
                key={type}
                type="button"
                aria-label={type}
                onClick={() => {
                  setPromo(null)
                  commit(promo.from + promo.to + type)
                }}
              >
                <PieceGlyph type={type} color={turn} skinId={settings.skin} />
              </button>
            ))}
          </div>
        </Sheet>
      )}

      {resigning && (
        <Sheet title={tx('수건을 던질까요?', 'Throw in the towel?')} onClose={() => setResigning(false)}>
          <button
            type="button"
            className="btn btn--red"
            onClick={() => {
              setResigning(false)
              finish({ winner: ai ? other(you) : other(turn), reason: 'resign' })
            }}
          >
            {tx('기권하기', 'Resign')}
          </button>
          <button type="button" className="btn" onClick={() => setResigning(false)}>
            {tx('계속 싸우기', 'Keep fighting')}
          </button>
        </Sheet>
      )}

      {result && !combat && (
        <ResultSheet
          result={result}
          fen={chess.fen()}
          lastMove={lastMove}
          game={game}
          helps={helps}
          onExit={onExit}
          onRematch={onRematch}
          onNext={onNext}
        />
      )}
    </main>
  )
}

function ResultSheet({
  result,
  fen,
  lastMove,
  game,
  helps,
  onExit,
  onRematch,
  onNext,
}: {
  result: Result
  fen: string
  lastMove: LastMove | null
  game: SavedGame
  helps: number
  onExit: () => void
  onRematch: () => void
  onNext: (id: string) => void
}) {
  const tx = useText()
  const { skin } = useSettings()
  const ai = game.kind === 'ai'
  const foe = getOpponent(game.opponentId)
  const won = result.winner === game.you
  const next = OPPONENTS[OPPONENTS.indexOf(foe) + 1]
  const [note, setNote] = useState('')

  const title = !result.winner
    ? tx('무승부', 'Draw')
    : ai
      ? won
        ? tx('KO 승!', 'You win by KO!')
        : tx('KO 패', 'Knocked out')
      : result.winner === 'w'
        ? tx('백 승리!', 'White wins!')
        : tx('흑 승리!', 'Black wins!')

  return (
    <Sheet title={title}>
      {ai && (
        <div className="verdict">
          <Portrait who={foe} mood={!result.winner ? 'calm' : won ? 'ko' : 'happy'} />
          <p className="bubble">{tx(foe.lines[!result.winner ? 'draw' : won ? 'lose' : 'win'])}</p>
        </div>
      )}
      {ai && game.ladder && won && (
        <>
          <Stars count={starsFor(helps)} big />
          <p className="fine">
            {helps
              ? tx(`힌트와 무르기 ${helps}번`, `${helps} hints and undos`)
              : tx('도움 없이 이겼습니다', 'Won without any help')}
          </p>
        </>
      )}
      {ai && game.ladder && won && next && (
        <button type="button" className="btn btn--red" onClick={() => onNext(next.id)}>
          {tx(`다음 상대: ${next.name.ko}`, `Next: ${next.name.en}`)}
        </button>
      )}
      <button
        type="button"
        className={ai && game.ladder && won && next ? 'btn' : 'btn btn--red'}
        onClick={onRematch}
      >
        <RefreshCw size={18} /> {tx('한 판 더', 'Rematch')}
      </button>
      <div className="row">
        {ai && won && (
          <button
            type="button"
            className="btn btn--quiet"
            onClick={() => {
              void shareApp({
                title: tx('말들이싸운다', 'Pieces Fight'),
                text: tx(
                  `말들이싸운다에서 ${foe.name.ko}에게 이겼어요!`,
                  `I beat ${foe.name.en} in Pieces Fight!`,
                ),
                card: () =>
                  renderResultCard({
                    fen,
                    lastMove,
                    orientation: game.you,
                    skinId: skin,
                    brand: tx('말들이싸운다', 'Pieces Fight'),
                    headline: title,
                    sub: tx(`${movesPlayed(fen)}수 만에 끝`, `in ${movesPlayed(fen)} moves`),
                  }),
              }).then((r) => {
                if (r === 'copied') setNote(tx('복사했어요', 'Copied'))
              })
            }}
          >
            {note || tx('자랑하기', 'Share')}
          </button>
        )}
        <button type="button" className="btn btn--quiet" onClick={onExit}>
          {tx('나가기', 'Leave')}
        </button>
      </div>
    </Sheet>
  )
}
