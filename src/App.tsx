import { useCallback, useEffect, useState } from 'react'
import { HomeScreen } from './components/HomeScreen'
import { GameScreen } from './components/GameScreen'
import { PremiumModal } from './components/PremiumModal'
import {
  MatchmakingScreen,
  type RankedMatchInfo,
} from './components/MatchmakingScreen'
import { FriendRoomScreen } from './components/FriendRoomScreen'
import {
  getArenaGames,
  getArenaRating,
  getPlayerId,
  getPlayerName,
  getSkinId,
  isPremium,
  setPlayerName,
  setPremium,
  setSkinId as persistSkin,
} from './lib/storage'
import { unlockAudio } from './lib/sound'
import { applySkinVars, type SkinId } from './lib/skins'
import { isSupabaseConfigured } from './lib/supabase/client'
import {
  consumeAuthCallback,
  displayNameFromUser,
  signInWithGoogle,
  signOutAuth,
  subscribeAuth,
  type AuthSnapshot,
} from './lib/supabaseAuth'
import { sbGetProfile, sbSyncProfile } from './lib/supabaseProfile'
import type { Difficulty, GameMode, Screen } from './lib/types'

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [mode, setMode] = useState<GameMode>('ai')
  const [difficulty, setDifficulty] = useState<Difficulty>('duelist')
  const [gameId, setGameId] = useState(0)
  const [premium, setPremiumState] = useState(false)
  const [premiumOpen, setPremiumOpen] = useState(false)
  const [playerName, setPlayerNameState] = useState('도전자')
  const [playerId, setPlayerIdState] = useState('')
  const [skinId, setSkinIdState] = useState<SkinId>('mac1988')
  const [arenaRating, setArenaRatingState] = useState(1000)
  const [ranked, setRanked] = useState<(RankedMatchInfo & { playerId: string }) | null>(
    null,
  )
  const [friendRoomCode, setFriendRoomCode] = useState<string | undefined>()
  const [googleEmail, setGoogleEmail] = useState<string | null>(null)
  const [googleBusy, setGoogleBusy] = useState(false)
  const [googleHint, setGoogleHint] = useState<string | null>(null)

  const applyAuth = useCallback(async (snap: AuthSnapshot) => {
    const guestId = getPlayerId()
    const rating = getArenaRating()
    const games = getArenaGames()

    if (snap.user) {
      const uid = snap.user.id
      const name = displayNameFromUser(snap.user, getPlayerName())
      setGoogleEmail(snap.user.email ?? uid.slice(0, 8))
      setPlayerIdState(uid)
      setPlayerName(name)
      setPlayerNameState(name)
      setGoogleHint(null)

      if (isSupabaseConfigured()) {
        const remote = await sbGetProfile(uid)
        if (remote && remote.rating > 0) {
          setArenaRatingState(remote.rating)
        }
        await sbSyncProfile({
          playerId: uid,
          name,
          rating: remote?.rating || rating,
          games: remote?.games || games,
        })
      }
      return
    }

    setGoogleEmail(null)
    setPlayerIdState(guestId)
    const localName = getPlayerName()
    setPlayerNameState(localName)
    if (isSupabaseConfigured()) {
      await sbSyncProfile({
        playerId: guestId,
        name: localName,
        rating,
        games,
      })
    }
  }, [])

  useEffect(() => {
    setPremiumState(isPremium())
    const name = getPlayerName()
    const id = getPlayerId()
    const rating = getArenaRating()
    setPlayerNameState(name)
    setPlayerIdState(id)
    setArenaRatingState(rating)
    const saved = getSkinId()
    setSkinIdState(saved)
    applySkinVars(saved)

    const room = new URLSearchParams(window.location.search).get('room')
    if (room && room.trim().length >= 4) {
      setFriendRoomCode(room.trim().toUpperCase())
      setScreen('friend')
    }

    const oauthErr = new URLSearchParams(window.location.search)
    const errCode = oauthErr.get('error')
    const errDesc = (oauthErr.get('error_description') ?? '').replace(/\+/g, ' ')
    if (errCode || errDesc) {
      const blob = `${errCode} ${errDesc}`
      if (/redirect_uri|mismatch/i.test(blob)) setGoogleHint('redirect')
      else setGoogleHint(errDesc || errCode)
      const clean = new URL(window.location.href)
      clean.searchParams.delete('error')
      clean.searchParams.delete('error_description')
      clean.searchParams.delete('error_code')
      window.history.replaceState({}, '', clean.pathname + clean.search)
    }

    let unsub = () => {}
    void (async () => {
      if (!isSupabaseConfigured()) return
      const snap = await consumeAuthCallback()
      await applyAuth(snap)
      unsub = subscribeAuth((next) => {
        void applyAuth(next)
      })
    })()

    return () => unsub()
  }, [applyAuth])

  const onSkinChange = useCallback((id: SkinId) => {
    setSkinIdState(id)
    persistSkin(id)
    applySkinVars(id)
  }, [])

  const startGame = useCallback((nextMode: GameMode, nextDifficulty: Difficulty) => {
    unlockAudio()
    setMode(nextMode)
    setDifficulty(nextDifficulty)
    setPlayerNameState(getPlayerName())
    setRanked(null)
    setGameId((id) => id + 1)
    setScreen('game')
  }, [])

  const startRankedSearch = () => {
    unlockAudio()
    setPlayerNameState(getPlayerName())
    setArenaRatingState(getArenaRating())
    setFriendRoomCode(undefined)
    setScreen('matchmaking')
  }

  const startFriendRoom = (code?: string) => {
    unlockAudio()
    setPlayerNameState(getPlayerName())
    setArenaRatingState(getArenaRating())
    setFriendRoomCode(code)
    setScreen('friend')
  }

  const onMatched = useCallback(
    (info: RankedMatchInfo) => {
      setRanked({ ...info, playerId: playerId || getPlayerId() })
      setMode('ranked')
      setGameId((id) => id + 1)
      setScreen('game')
    },
    [playerId],
  )

  const purchasePremium = () => {
    setPremium(true)
    setPremiumState(true)
    setPremiumOpen(false)
  }

  const onGoogleSignIn = async () => {
    setGoogleBusy(true)
    setGoogleHint(null)
    try {
      await signInWithGoogle()
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Google sign-in failed'
      if (/provider is not enabled|unsupported provider|redirect_uri|mismatch/i.test(raw)) {
        setGoogleHint('redirect')
      } else {
        setGoogleHint(raw)
      }
      setGoogleBusy(false)
    }
  }

  const onGoogleSignOut = async () => {
    setGoogleBusy(true)
    try {
      await signOutAuth()
      await applyAuth({ user: null, session: null })
    } finally {
      setGoogleBusy(false)
    }
  }

  return (
    <>
      {screen === 'home' && (
        <HomeScreen
          premium={premium}
          skinId={skinId}
          arenaRating={arenaRating}
          googleUserEmail={googleEmail}
          googleBusy={googleBusy}
          googleHint={googleHint}
          onSkinChange={onSkinChange}
          onStart={startGame}
          onRanked={startRankedSearch}
          onFriendRoom={() => startFriendRoom()}
          onOpenPremium={() => setPremiumOpen(true)}
          onGoogleSignIn={() => void onGoogleSignIn()}
          onGoogleSignOut={() => void onGoogleSignOut()}
        />
      )}
      {screen === 'matchmaking' && playerId && (
        <MatchmakingScreen
          playerId={playerId}
          playerName={playerName}
          rating={arenaRating}
          premium={premium}
          onMatched={onMatched}
          onCancel={() => setScreen('home')}
          onOpenPremium={() => setPremiumOpen(true)}
        />
      )}
      {screen === 'friend' && playerId && (
        <FriendRoomScreen
          playerId={playerId}
          playerName={playerName}
          rating={arenaRating}
          premium={premium}
          initialRoom={friendRoomCode}
          onMatched={onMatched}
          onCancel={() => {
            setFriendRoomCode(undefined)
            const url = new URL(window.location.href)
            url.searchParams.delete('room')
            window.history.replaceState({}, '', url.pathname + url.search)
            setScreen('home')
          }}
          onOpenPremium={() => setPremiumOpen(true)}
        />
      )}
      {screen === 'game' && (
        <GameScreen
          key={`${gameId}-${skinId}-${mode}`}
          mode={mode}
          difficulty={difficulty}
          premium={premium}
          playerName={playerName}
          skinId={skinId}
          ranked={ranked ?? undefined}
          onExit={() => {
            setRanked(null)
            setArenaRatingState(getArenaRating())
            setScreen('home')
          }}
          onOpenPremium={() => setPremiumOpen(true)}
          onRatingChange={setArenaRatingState}
        />
      )}
      <PremiumModal
        open={premiumOpen}
        onClose={() => setPremiumOpen(false)}
        onPurchase={purchasePremium}
        isPremium={premium}
      />
    </>
  )
}
