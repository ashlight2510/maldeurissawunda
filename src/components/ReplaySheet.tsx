import { useEffect, useMemo, useState } from 'react'
import { Chess } from 'chess.js'
import { ChevronLeft, ChevronRight, Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import { ChessBoard } from './ChessBoard'
import { Sheet } from './Sheet'
import { useText } from '../lib/i18n/useText'
import type { MatchHistoryEntry } from '../lib/matchHistory'
import type { SkinId } from '../lib/skins'

type Props = { entry: MatchHistoryEntry; title: string; skinId: SkinId; onClose: () => void }

export function ReplaySheet({ entry, title, skinId, onClose }: Props) {
  const tx = useText()
  const moves = useMemo(() => entry.moves ?? [], [entry])
  const [ply, setPly] = useState(0)
  const [playing, setPlaying] = useState(false)
  const running = playing && ply < moves.length

  useEffect(() => {
    if (!running) return
    const id = setTimeout(() => setPly(ply + 1), 750)
    return () => clearTimeout(id)
  }, [running, ply])

  const { chess, last } = useMemo(() => {
    const c = new Chess()
    let m = null
    for (const san of moves.slice(0, ply)) m = c.move(san)
    return { chess: c, last: m && { from: m.from as string, to: m.to as string } }
  }, [moves, ply])

  const go = (to: number) => {
    setPlaying(false)
    setPly(Math.max(0, Math.min(moves.length, to)))
  }

  return (
    <Sheet title={title} onClose={onClose}>
      <ChessBoard
        chess={chess}
        orientation={entry.color ?? 'w'}
        selected={null}
        legalTargets={[]}
        lastMove={last}
        skinId={skinId}
        disabled
        onSquareClick={() => {}}
      />
      <p className="fine">
        {ply}/{moves.length} {moves[ply - 1] ?? ''}
      </p>
      <div className="player">
        <button type="button" onClick={() => go(0)} aria-label={tx('처음', 'Start')}>
          <SkipBack />
        </button>
        <button type="button" onClick={() => go(ply - 1)} aria-label={tx('이전 수', 'Back')}>
          <ChevronLeft />
        </button>
        <button
          type="button"
          className="is-main"
          aria-label={running ? tx('멈춤', 'Pause') : tx('재생', 'Play')}
          onClick={() => {
            if (ply >= moves.length) setPly(0)
            setPlaying(!running)
          }}
        >
          {running ? <Pause /> : <Play />}
        </button>
        <button type="button" onClick={() => go(ply + 1)} aria-label={tx('다음 수', 'Next')}>
          <ChevronRight />
        </button>
        <button type="button" onClick={() => go(moves.length)} aria-label={tx('끝', 'End')}>
          <SkipForward />
        </button>
      </div>
      <button type="button" className="btn btn--quiet" onClick={onClose}>
        {tx('닫기', 'Close')}
      </button>
    </Sheet>
  )
}
