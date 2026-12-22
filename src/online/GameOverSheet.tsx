import { Sheet } from '../components/Sheet'
import { useI18n } from '../lib/i18n/I18nProvider'
import type { ArenaResult } from '../lib/rating'
import { movesPlayed, renderResultCard, type ResultCardInput } from '../lib/resultCard'
import { shareApp } from '../lib/shareApp'

type Props = {
  result: ArenaResult
  note: string
  board: Pick<ResultCardInput, 'fen' | 'orientation' | 'skinId' | 'lastMove'>
  onRematch: () => void
  onHome: () => void
}

export function GameOverSheet({ result, note, board, onRematch, onHome }: Props) {
  const { t, tf } = useI18n()
  const [title, text] = {
    win: [t.gameOverWin, t.shareResultWin],
    loss: [t.gameOverLoss, t.shareResultLoss],
    draw: [t.gameOverDraw, t.shareResultDraw],
  }[result] as [string, string]
  const share = () =>
    void shareApp({
      title: t.brand,
      text,
      card: () =>
        renderResultCard({
          ...board,
          brand: t.brand,
          headline: title,
          sub: tf(t.cardMoves, { n: movesPlayed(board.fen) }),
        }),
    })
  return (
    <Sheet title={title}>
      {note && <p className="fine">{note}</p>}
      <button type="button" className="btn btn--red" onClick={onRematch}>
        {t.rematch}
      </button>
      <div className="row">
        <button type="button" className="btn btn--quiet" onClick={share}>
          {t.shareResult}
        </button>
        <button type="button" className="btn btn--quiet" onClick={onHome}>
          {t.lobby}
        </button>
      </div>
    </Sheet>
  )
}
