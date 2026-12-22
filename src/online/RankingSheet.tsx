import { useEffect, useState } from 'react'
import { Sheet } from '../components/Sheet'
import { useI18n } from '../lib/i18n/I18nProvider'
import { sbGetLeaderboard, type LeaderboardRow } from '../lib/supabaseProfile'

type Props = { playerId: string; rating: number; onClose: () => void }

export function RankingSheet({ playerId, rating, onClose }: Props) {
  const { t, tf } = useI18n()
  const [rows, setRows] = useState<LeaderboardRow[] | null>(null)
  useEffect(() => {
    let live = true
    void sbGetLeaderboard(30).then((r) => live && setRows(r))
    return () => {
      live = false
    }
  }, [])
  return (
    <Sheet title={t.rankingTitle} onClose={onClose}>
      <p className="fine">
        {t.rankingYou} {rating}
      </p>
      {!rows && <p className="empty">{t.rankingLoading}</p>}
      {rows?.length === 0 && <p className="empty">{t.rankingEmptyHint}</p>}
      <ol className="ranking">
        {rows?.map((r) => (
          <li key={r.playerId} className={r.playerId === playerId ? 'is-me' : ''}>
            <b>{r.rank}</b>
            <span>{r.displayName}</span>
            <small>{tf(t.rankingGames, { n: r.games })}</small>
            <strong>{r.rating}</strong>
          </li>
        ))}
      </ol>
      <button type="button" className="btn" onClick={onClose}>
        {t.close}
      </button>
    </Sheet>
  )
}
