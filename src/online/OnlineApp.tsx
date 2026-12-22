import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, Link2, Radio, Trophy, Zap } from 'lucide-react'
import { useBack } from '../lib/back'
import { useI18n } from '../lib/i18n/I18nProvider'
import { useText } from '../lib/i18n/useText'
import { pollMatchStatus } from '../lib/matchClient'
import {
  getArenaGames,
  getArenaRating,
  getPlayerId,
  getPlayerName,
  setArenaRating,
  setPlayerName,
} from '../lib/storage'
import {
  consumeAuthCallback,
  displayNameFromUser,
  signInWithGoogle,
  signOutAuth,
  subscribeAuth,
  type AuthSnapshot,
} from '../lib/supabaseAuth'
import { sbGetProfile, sbSyncProfile } from '../lib/supabaseProfile'
import { FriendRoomScreen } from './FriendRoomScreen'
import { MatchmakingScreen, type RankedMatchInfo } from './MatchmakingScreen'
import { NearbyScreen } from './NearbyScreen'
import { OnlineGame } from './OnlineGame'
import { RankingSheet } from './RankingSheet'

type View = 'menu' | 'random' | 'friend' | 'nearby' | 'game'

export default function OnlineApp({
  room,
  nearby,
  onClose,
}: {
  room?: string
  nearby?: string
  onClose: () => void
}) {
  const { t } = useI18n()
  const tx = useText()
  const [view, setView] = useState<View>(room ? 'friend' : nearby ? 'nearby' : 'menu')
  const [name, setName] = useState(getPlayerName)
  const [playerId, setPlayerId] = useState(getPlayerId)
  const [rating, setRating] = useState(getArenaRating)
  const [email, setEmail] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [ranking, setRanking] = useState(false)
  const [info, setInfo] = useState<(RankedMatchInfo & { playerId: string }) | null>(null)

  const menu = useCallback(() => {
    setInfo(null)
    setRating(getArenaRating())
    setView('menu')
  }, [])
  const back = () => (view === 'menu' ? onClose() : menu())
  useBack(back)

  const begin = useCallback(
    (match: RankedMatchInfo, id = playerId) => {
      setInfo({ ...match, playerId: id })
      setView('game')
    },
    [playerId],
  )

  useEffect(() => {
    let live = true
    const apply = async (snap: AuthSnapshot) => {
      const id = snap.user?.id ?? getPlayerId()
      const who = displayNameFromUser(snap.user, getPlayerName())
      const remote = await sbGetProfile(id)
      if (!live) return
      setPlayerId(id)
      setName(who)
      setEmail(snap.user ? (snap.user.email ?? who) : null)
      if (remote?.rating) {
        setArenaRating(remote.rating)
        setRating(remote.rating)
      }
      await sbSyncProfile({
        playerId: id,
        name: who,
        rating: remote?.rating ?? getArenaRating(),
        games: remote?.games ?? getArenaGames(),
      })
    }
    let off = () => {}
    void (async () => {
      const snap = await consumeAuthCallback()
      if (!live) return
      await apply(snap)
      off = subscribeAuth((next) => void apply(next))
      if (room || nearby) return
      const id = snap.user?.id ?? getPlayerId()
      const active = await pollMatchStatus(id)
      if (live && active?.state === 'matched') {
        begin({ match: active.match, color: active.color, opponent: active.opponent, ghost: false }, id)
      }
    })()
    return () => {
      live = false
      off()
    }
    // Runs once per opening; the invite codes never change while open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return createPortal(
    <div className="online">
      {view === 'menu' && (
        <main className="screen">
          <header className="bar">
            <button type="button" className="icon" onClick={onClose} aria-label={t.close}>
              <ArrowLeft />
            </button>
            <h1>{t.randomMatch}</h1>
            <span className="icon" />
          </header>
          <div className="page">
            <section className="panel">
              <label className="field">
                {t.playerName}
                <input
                  value={name}
                  maxLength={24}
                  autoComplete="nickname"
                  onChange={(e) => {
                    setName(e.target.value)
                    setPlayerName(e.target.value)
                  }}
                />
              </label>
            </section>
            <button type="button" className="btn btn--red btn--big" onClick={() => setView('random')}>
              <Zap /> {t.rankedMatch}
            </button>
            <button type="button" className="btn" onClick={() => setView('friend')}>
              <Link2 /> {t.friendRoom}
            </button>
            <button type="button" className="btn" onClick={() => setView('nearby')}>
              <Radio /> {t.nearbyOpen}
            </button>
            <button type="button" className="btn" onClick={() => setRanking(true)}>
              <Trophy /> {t.rankingOpen} · {rating}
            </button>
            <button
              type="button"
              className="btn btn--quiet"
              onClick={() => {
                const run = email ? signOutAuth() : signInWithGoogle()
                run.catch(() => setError(tx('구글 로그인에 실패했어요. 잠시 뒤 다시 해 주세요.', 'Google sign-in failed. Try again later.')))
              }}
            >
              {email ? `${t.googleSignOut} · ${email}` : t.googleSignIn}
            </button>
            {error && <p className="fine">{error}</p>}
          </div>
        </main>
      )}
      {view === 'random' && (
        <MatchmakingScreen
          playerId={playerId}
          playerName={name}
          rating={rating}
          onMatched={begin}
          onCancel={menu}
        />
      )}
      {view === 'friend' && (
        <FriendRoomScreen
          playerId={playerId}
          playerName={name}
          rating={rating}
          initialRoom={room}
          onMatched={begin}
          onCancel={menu}
        />
      )}
      {view === 'nearby' && (
        <NearbyScreen
          playerId={playerId}
          playerName={name}
          rating={rating}
          initialJoinCode={nearby}
          onMatched={begin}
          onCancel={menu}
        />
      )}
      {view === 'game' && info && (
        <OnlineGame
          key={info.match.id}
          info={info}
          playerName={name}
          onExit={menu}
          onRematch={() => setView(info.nearby ? 'nearby' : info.friendly ? 'friend' : 'random')}
        />
      )}
      {ranking && <RankingSheet playerId={playerId} rating={rating} onClose={() => setRanking(false)} />}
    </div>,
    document.body,
  )
}
