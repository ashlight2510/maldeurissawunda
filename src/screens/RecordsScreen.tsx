import { useMemo, useState } from 'react'
import { ReplaySheet } from '../components/ReplaySheet'
import { OPPONENTS } from '../game/opponents'
import { useText } from '../lib/i18n/useText'
import { loadMatchHistory, type MatchHistoryEntry } from '../lib/matchHistory'
import { useSettings } from '../lib/settings'

export function RecordsScreen() {
  const tx = useText()
  const { skin } = useSettings()
  const list = useMemo(loadMatchHistory, [])
  const [open, setOpen] = useState<MatchHistoryEntry | null>(null)
  const versus = list.filter((e) => e.mode !== 'local')
  const count = (r: string) => versus.filter((e) => e.result === r).length

  const name = (e: MatchHistoryEntry) => {
    if (e.mode === 'local') return tx('둘이서 한 판', 'Two players')
    const foe = OPPONENTS.find((o) => o.id === e.opponent)
    return foe ? tx(foe.name) : e.opponent
  }
  const badge = (e: MatchHistoryEntry) =>
    e.result === 'draw'
      ? tx('무', 'D')
      : e.mode === 'local'
        ? e.result === 'win'
          ? tx('백', 'W')
          : tx('흑', 'B')
        : e.result === 'win'
          ? tx('승', 'W')
          : tx('패', 'L')

  return (
    <div className="page">
      <p className="tally">
        <b>{count('win')}</b> {tx('승', 'won')} <b>{count('loss')}</b> {tx('패', 'lost')}{' '}
        <b>{count('draw')}</b> {tx('무', 'drawn')}
      </p>
      {list.length === 0 && (
        <p className="empty">
          {tx('아직 끝낸 판이 없어요. 첫 경기를 치러 보세요.', 'No finished games yet. Go win your first bout.')}
        </p>
      )}
      <ul className="records">
        {list.map((e) => (
          <li key={e.id}>
            <button type="button" onClick={() => setOpen(e)}>
              <span className={`badge badge--${e.mode === 'local' ? 'draw' : e.result}`}>{badge(e)}</span>
              <strong>{name(e)}</strong>
              <span>
                {tx(`${e.moves?.length ?? 0}수`, `${Math.ceil((e.moves?.length ?? 0) / 2)} moves`)} ·{' '}
                {new Date(e.at).toLocaleDateString(tx('ko-KR', 'en-US'), {
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {open && <ReplaySheet entry={open} title={name(open)} skinId={skin} onClose={() => setOpen(null)} />}
    </div>
  )
}
