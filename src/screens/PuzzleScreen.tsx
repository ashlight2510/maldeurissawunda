import { useEffect, useMemo, useState } from 'react'
import { Chess, type Square } from 'chess.js'
import { ChessBoard } from '../components/ChessBoard'
import { PieceGlyph } from '../components/PieceGlyph'
import { Sheet } from '../components/Sheet'
import { dailyPuzzles, dailyState, recordSolved, useProgress } from '../game/progress'
import puzzles from '../game/puzzles.json'
import { playUci } from '../game/savedGame'
import { useBack } from '../lib/back'
import { useText } from '../lib/i18n/useText'
import { useSettings } from '../lib/settings'
import { playCapture, playCheck, playMove, playWin, unlockAudio } from '../lib/sound'
import type { LastMove, PieceType } from '../lib/types'

export function PuzzleScreen() {
  const tx = useText()
  const progress = useProgress()
  const today = dailyPuzzles()
  const daily = dailyState(progress)
  const [open, setOpen] = useState<{ index: number; daily: boolean } | null>(null)

  if (open) {
    const nextIndex = open.daily
      ? today.find((i) => i !== open.index && !daily.done.includes(i))
      : puzzles.findIndex((_, i) => i !== open.index && !progress.solved.includes(i))
    const next = nextIndex === undefined || nextIndex < 0 ? null : nextIndex
    return (
      <Puzzle
        key={open.index}
        index={open.index}
        onClose={() => setOpen(null)}
        onNext={next === null ? null : () => setOpen({ index: next, daily: open.daily })}
      />
    )
  }

  return (
    <div className="page">
      <section className="panel">
        <h2>{tx('오늘의 세 문제', "Today's three")}</h2>
        <p>
          {daily.streak > 0
            ? tx(`${daily.streak}일 연속 훈련 중`, `${daily.streak}-day streak`)
            : tx('세 문제를 다 풀면 연속 기록이 시작됩니다', 'Solve all three to start a streak')}
        </p>
        <div className="today">
          {today.map((index) => (
            <button
              key={index}
              type="button"
              className={daily.done.includes(index) ? 'is-done' : ''}
              onClick={() => setOpen({ index, daily: true })}
            >
              <strong>{tx(`${puzzles[index]!.n}수`, `Mate in ${puzzles[index]!.n}`)}</strong>
              <span>
                {daily.done.includes(index) ? tx('해결', 'Solved') : tx('메이트', 'Try it')}
              </span>
            </button>
          ))}
        </div>
      </section>
      {[1, 2, 3].map((n) => {
        const list = puzzles.flatMap((p, i) => (p.n === n ? [i] : []))
        const done = list.filter((i) => progress.solved.includes(i)).length
        return (
          <section key={n} className="panel">
            <h2>
              {tx(`${n}수 메이트`, `Mate in ${n}`)}{' '}
              <small>
                {done}/{list.length}
              </small>
            </h2>
            <div className="numbers">
              {list.map((i, k) => (
                <button
                  key={i}
                  type="button"
                  className={progress.solved.includes(i) ? 'is-done' : ''}
                  onClick={() => setOpen({ index: i, daily: false })}
                >
                  {k + 1}
                </button>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}

function Puzzle({
  index,
  onClose,
  onNext,
}: {
  index: number
  onClose: () => void
  onNext: (() => void) | null
}) {
  const tx = useText()
  const { skin } = useSettings()
  const puzzle = puzzles[index]!
  const [step, setStep] = useState(0)
  const [chess, setChess] = useState(() => new Chess(puzzle.fen))
  const you = useMemo(() => new Chess(puzzle.fen).turn(), [puzzle.fen])
  const [selected, setSelected] = useState<Square | null>(null)
  const [lastMove, setLastMove] = useState<LastMove | null>(null)
  const [hint, setHint] = useState<LastMove | null>(null)
  const [promo, setPromo] = useState<LastMove | null>(null)
  const [wrong, setWrong] = useState(0)
  const solved = chess.isCheckmate() && chess.turn() !== you
  const waiting = step % 2 === 1 && !solved

  useBack(onClose)

  const play = (uci: string) => {
    const next = new Chess(chess.fen())
    const m = playUci(next, uci)
    if (m.captured) playCapture()
    else playMove()
    if (next.inCheck()) playCheck()
    setChess(next)
    setLastMove({ from: m.from, to: m.to })
    setSelected(null)
    setHint(null)
    setStep(step + 1)
    return next
  }

  const answer = (uci: string) => {
    const trial = new Chess(chess.fen())
    playUci(trial, uci)
    // Any mate finishes the puzzle; before that only the solution keeps it forced.
    if (trial.isCheckmate()) {
      play(uci)
      recordSolved(index)
      playWin()
    } else if (uci === puzzle.line[step]) {
      setWrong(0)
      play(uci)
    } else {
      setSelected(null)
      setWrong((w) => w + 1)
    }
  }

  useEffect(() => {
    if (!waiting) return
    const id = setTimeout(() => play(puzzle.line[step]!), 550)
    return () => clearTimeout(id)
    // `play` closes over this very step, so step is the only trigger needed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waiting, step])

  const tryMove = (from: Square, to: Square) => {
    const options = chess.moves({ square: from, verbose: true }).filter((m) => m.to === to)
    if (!options.length) return false
    if (options[0]!.promotion) setPromo({ from, to })
    else answer(from + to)
    return true
  }

  const left = Math.ceil((puzzle.line.length - step) / 2)
  return (
    <div className="page page--puzzle">
      <p className={wrong ? 'coach is-wrong' : 'coach'} key={wrong} role="status">
        {solved
          ? tx('정답! 체크메이트입니다.', 'Correct! Checkmate.')
          : wrong
            ? tx('그 수로는 빠져나갑니다. 다시!', 'They slip away. Try again!')
            : `${you === 'w' ? tx('백', 'White') : tx('흑', 'Black')}${tx(
                `이 ${left}수 안에 메이트`,
                ` mates in ${left}`,
              )}`}
      </p>
      <ChessBoard
        chess={chess}
        orientation={you}
        selected={selected}
        legalTargets={
          selected ? chess.moves({ square: selected, verbose: true }).map((m) => m.to as Square) : []
        }
        lastMove={lastMove}
        hint={hint}
        skinId={skin}
        disabled={waiting || solved || Boolean(promo)}
        onSquareClick={(sq) => {
          unlockAudio()
          if (selected === sq) return setSelected(null)
          if (selected && tryMove(selected, sq)) return
          setSelected(chess.get(sq)?.color === you ? sq : null)
        }}
        onAttemptMove={tryMove}
      />
      <div className="row">
        {solved ? (
          onNext && (
            <button type="button" className="btn btn--red" onClick={onNext}>
              {tx('다음 문제', 'Next puzzle')}
            </button>
          )
        ) : (
          <button
            type="button"
            className="btn"
            disabled={waiting}
            onClick={() => {
              const uci = puzzle.line[step]!
              // First tap shows which piece, second tap shows where it goes.
              const from = uci.slice(0, 2)
              setHint({ from, to: hint ? uci.slice(2, 4) : from })
            }}
          >
            {hint ? tx('정답 보기', 'Show the move') : tx('힌트', 'Hint')}
          </button>
        )}
        <button type="button" className="btn btn--quiet" onClick={onClose}>
          {tx('문제 목록', 'All puzzles')}
        </button>
      </div>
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
                  answer(promo.from + promo.to + type)
                }}
              >
                <PieceGlyph type={type} color={you} skinId={skin} />
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </div>
  )
}
