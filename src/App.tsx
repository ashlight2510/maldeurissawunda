import { useCallback, useEffect, useRef, useState } from 'react'
import { HomeScreen } from './components/HomeScreen'
import { GameScreen } from './components/GameScreen'
import { PremiumModal } from './components/PremiumModal'
import {
  MatchmakingScreen,
  type RankedMatchInfo,
} from './components/MatchmakingScreen'
import { FriendRoomScreen } from './components/FriendRoomScreen'
import { NearbyScreen } from './components/NearbyScreen'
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
import { premiumReturnUnlocked } from './lib/billing'
import { purchasePremiumNative } from './lib/nativeBilling'
import { initNativeAds, hideNativeBanner, showNativeBanner } from './lib/nativeAds'
import { initNativePush } from './lib/nativePush'
import { dailyDuelFen } from './lib/dailyDuel'
import { InstallHint } from './components/InstallHint'
import { OfflineBanner } from './components/OfflineBanner'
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
import { pollMatchStatus } from './lib/matchClient'
import {
  clearSessionNav,
  loadSessionNav,
  saveSessionNav,
  type GameResume,
} from './lib/sessionNav'
import type { Difficulty, GameMode, Screen } from './lib/types'

export default function App() {
  const restored = useRef(loadSessionNav())
  const [screen, setScreen] = useState<Screen>(() => {
    const params = new URLSearchParams(window.location.search)
    const room = params.get('room')
    if (room && room.trim().length >= 4) return 'friend'
    const nearby = params.get('nearby')
    if (nearby && nearby.trim().length >= 4) return 'nearby'
    return restored.current?.screen === 'premium'
      ? 'home'
      : (restored.current?.screen ?? 'home')
  })
  const [mode, setMode] = useState<GameMode>(() => restored.current?.mode ?? 'ai')
  const [difficulty, setDifficulty] = useState<Difficulty>(
    () => restored.current?.difficulty ?? 'duelist',
  )
  const [gameId, setGameId] = useState(0)
  const [premium, setPremiumState] = useState(false)
  const [premiumOpen, setPremiumOpen] = useState(false)
  const [premiumBusy, setPremiumBusy] = useState(false)
  const [playerName, setPlayerNameState] = useState('도전자')
  const [playerId, setPlayerIdState] = useState('')
  const [skinId, setSkinIdState] = useState<SkinId>('mac1988')
  const [arenaRating, setArenaRatingState] = useState(1000)
  const [ranked, setRanked] = useState<(RankedMatchInfo & { playerId: string }) | null>(
    () => restored.current?.ranked ?? null,
  )
  const [friendRoomCode, setFriendRoomCode] = useState<string | undefined>(() => {
    const room = new URLSearchParams(window.location.search).get('room')
    if (room && room.trim().length >= 4) return room.trim().toUpperCase()
    return restored.current?.friendRoomCode
  })
  const [nearbyJoinCode, setNearbyJoinCode] = useState<string | undefined>(() => {
    const nearby = new URLSearchParams(window.location.search).get('nearby')
    if (nearby && nearby.trim().length >= 4) return nearby.trim().toUpperCase()
    return undefined
  })
  const [gameResume, setGameResume] = useState<GameResume | null>(
    () => restored.current?.game ?? null,
  )
  const [googleEmail, setGoogleEmail] = useState<string | null>(null)
  const [googleBusy, setGoogleBusy] = useState(false)
  const [googleHint, setGoogleHint] = useState<string | null>(null)
  const resumedActive = useRef(false)

  const persistNav = useCallback(
    (patch?: {
      screen?: Screen
      mode?: GameMode
      difficulty?: Difficulty
      ranked?: (RankedMatchInfo & { playerId: string }) | null
      friendRoomCode?: string | undefined
      game?: GameResume | null
    }) => {
      const nextScreen = patch?.screen ?? screen
      const nextMode = patch?.mode ?? mode
      const nextDifficulty = patch?.difficulty ?? difficulty
      const nextRanked = patch && 'ranked' in patch ? patch.ranked : ranked
      const nextFriend =
        patch && 'friendRoomCode' in patch ? patch.friendRoomCode : friendRoomCode
      const nextGame = patch && 'game' in patch ? patch.game : gameResume

      if (nextScreen === 'home') {
        clearSessionNav()
        return
      }

      saveSessionNav({
        screen: nextScreen,
        mode: nextMode,
        difficulty: nextDifficulty,
        friendRoomCode: nextFriend,
        ranked: nextRanked ?? undefined,
        game: nextGame ?? undefined,
      })
    },
    [screen, mode, difficulty, ranked, friendRoomCode, gameResume],
  )

  useEffect(() => {
    persistNav()
  }, [persistNav])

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
    setPremiumState(premiumReturnUnlocked() || isPremium())
    const name = getPlayerName()
    const id = getPlayerId()
    const rating = getArenaRating()
    setPlayerNameState(name)
    setPlayerIdState(id)
    setArenaRatingState(rating)
    const saved = getSkinId()
    setSkinIdState(saved)
    applySkinVars(saved)

    const bootParams = new URLSearchParams(window.location.search)
    const room = bootParams.get('room')
    if (room && room.trim().length >= 4) {
      setFriendRoomCode(room.trim().toUpperCase())
      setScreen('friend')
    }
    const nearby = bootParams.get('nearby')
    if (nearby && nearby.trim().length >= 4) {
      setNearbyJoinCode(nearby.trim().toUpperCase())
      setScreen('nearby')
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

      // Rejoin an active online match after refresh (unless opening a friend invite link)
      if (!room && !resumedActive.current) {
        const active = await pollMatchStatus(id)
        if (active && active.state === 'matched') {
          resumedActive.current = true
          setRanked({
            match: active.match,
            color: active.color,
            opponent: active.opponent,
            ghost: false,
            playerId: id,
          })
          setMode('ranked')
          setGameResume(null)
          setGameId((g) => g + 1)
          setScreen('game')
        }
      }
    })()

    return () => unsub()
  }, [applyAuth])

  const onSkinChange = useCallback((id: SkinId) => {
    setSkinIdState(id)
    persistSkin(id)
    applySkinVars(id)
  }, [])

  const goHome = useCallback(() => {
    setRanked(null)
    setFriendRoomCode(undefined)
    setGameResume(null)
    clearSessionNav()
    setArenaRatingState(getArenaRating())
    setScreen('home')
  }, [])

  const startGame = useCallback((nextMode: GameMode, nextDifficulty: Difficulty) => {
    unlockAudio()
    setMode(nextMode)
    setDifficulty(nextDifficulty)
    setPlayerNameState(getPlayerName())
    setRanked(null)
    setGameResume(null)
    setGameId((id) => id + 1)
    setScreen('game')
  }, [])

  const startDailyDuel = useCallback(() => {
    unlockAudio()
    setMode('ai')
    setDifficulty('duelist')
    setPlayerNameState(getPlayerName())
    setRanked(null)
    setGameResume({
      fen: dailyDuelFen(),
      lastMove: null,
      messages: [],
      chatOpen: true,
    })
    setGameId((id) => id + 1)
    setScreen('game')
  }, [])

  const onRematch = useCallback(() => {
    unlockAudio()
    if (mode === 'ranked') {
      setRanked(null)
      setGameResume(null)
      setScreen('matchmaking')
      return
    }
    setGameResume(null)
    setGameId((id) => id + 1)
    setScreen('game')
  }, [mode])

  const startRankedSearch = () => {
    unlockAudio()
    setPlayerNameState(getPlayerName())
    setArenaRatingState(getArenaRating())
    setFriendRoomCode(undefined)
    setGameResume(null)
    setScreen('matchmaking')
  }

  const startFriendRoom = (code?: string) => {
    unlockAudio()
    setPlayerNameState(getPlayerName())
    setArenaRatingState(getArenaRating())
    setFriendRoomCode(code)
    setGameResume(null)
    setScreen('friend')
  }

  const onMatched = useCallback(
    (info: RankedMatchInfo) => {
      setRanked({ ...info, playerId: playerId || getPlayerId() })
      setMode('ranked')
      setGameResume(null)
      setGameId((id) => id + 1)
      setScreen('game')
    },
    [playerId],
  )

  const onPurchasePremium = () => {
    setPremiumBusy(true)
    void purchasePremiumNative().then((result) => {
      if (result === 'local_unlocked' || result === 'already') {
        setPremium(true)
        setPremiumState(true)
        setPremiumOpen(false)
        void hideNativeBanner()
      }
      // opened_checkout navigates away
      setPremiumBusy(false)
    })
  }

  useEffect(() => {
    void initNativePush()
    if (!premium) {
      void initNativeAds().then((ok) => {
        if (ok) void showNativeBanner()
      })
    } else {
      void hideNativeBanner()
    }
  }, [premium])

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

  const onPersistGame = useCallback((snap: GameResume) => {
    setGameResume(snap)
  }, [])

  return (
    <>
      <OfflineBanner />
      <InstallHint />
      {screen === 'home' && (
        <HomeScreen
          premium={premium}
          skinId={skinId}
          arenaRating={arenaRating}
          playerId={playerId}
          googleUserEmail={googleEmail}
          googleBusy={googleBusy}
          googleHint={googleHint}
          onSkinChange={onSkinChange}
          onStart={startGame}
          onDailyDuel={startDailyDuel}
          onRanked={startRankedSearch}
          onFriendRoom={() => startFriendRoom()}
          onNearby={() => {
            unlockAudio()
            setScreen('nearby')
          }}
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
          onCancel={goHome}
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
            goHome()
          }}
          onOpenPremium={() => setPremiumOpen(true)}
        />
      )}
      {screen === 'nearby' && playerId && (
        <NearbyScreen
          playerId={playerId}
          playerName={playerName}
          rating={arenaRating}
          initialJoinCode={nearbyJoinCode}
          onMatched={(info) => {
            setNearbyJoinCode(undefined)
            const url = new URL(window.location.href)
            url.searchParams.delete('nearby')
            window.history.replaceState({}, '', url.pathname + url.search)
            setRanked({ ...info, playerId: playerId || getPlayerId() })
            setMode('ranked')
            setGameResume(null)
            setGameId((id) => id + 1)
            setScreen('game')
          }}
          onCancel={() => {
            setNearbyJoinCode(undefined)
            const url = new URL(window.location.href)
            url.searchParams.delete('nearby')
            window.history.replaceState({}, '', url.pathname + url.search)
            goHome()
          }}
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
          resume={gameResume}
          onPersistGame={onPersistGame}
          onExit={goHome}
          onRematch={onRematch}
          onOpenPremium={() => setPremiumOpen(true)}
          onRatingChange={setArenaRatingState}
        />
      )}
      <PremiumModal
        open={premiumOpen}
        onClose={() => setPremiumOpen(false)}
        onPurchase={onPurchasePremium}
        isPremium={premium}
        purchaseBusy={premiumBusy}
      />
    </>
  )
}
