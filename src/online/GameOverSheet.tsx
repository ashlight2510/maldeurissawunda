import { Sheet } from '../components/Sheet'
import { useI18n } from '../lib/i18n/I18nProvider'
import type { ArenaResult } from '../lib/rating'
import { shareApp } from '../lib/shareApp'

type Props = { result: ArenaResult; note: string; onRematch: () => void; onHome: () => void }

export function GameOverSheet({ result, note, onRematch, onHome }: Props) {
  const { t } = useI18n()
  const [title, text] = {
    win: [t.gameOverWin, t.shareResultWin],
    loss: [t.gameOverLoss, t.shareResultLoss],
    draw: [t.gameOverDraw, t.shareResultDraw],
  }[result] as [string, string]
  return (
    <Sheet title={title}>
      {note && <p className="fine">{note}</p>}
      <button type="button" className="btn btn--red" onClick={onRematch}>
        {t.rematch}
      </button>
      <div className="row">
        <button type="button" className="btn btn--quiet" onClick={() => void shareApp({ title: t.brand, text })}>
          {t.shareResult}
        </button>
        <button type="button" className="btn btn--quiet" onClick={onHome}>
          {t.lobby}
        </button>
      </div>
    </Sheet>
  )
}
