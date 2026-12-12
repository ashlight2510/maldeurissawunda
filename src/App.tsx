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
  setPremium,
  setSkinId as persistSkin,
} from './lib/storage'
import { unlockAudio } from './lib/sound'
import { applySkinVars, type SkinId } from './lib/skins'
import { isSupabaseConfigured } from './lib/supabase/client'
import { sbSyncProfile } from './lib/supabaseProfile'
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

    if (isSupabaseConfigured()) {
      void sbSyncProfile({
        playerId: id,
        name,
        rating,
        games: getArenaGames(),
      })
    }
  }, [])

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

  const onMatched = useCallback((info: RankedMatchInfo) => {
    setRanked({ ...info, playerId: getPlayerId() })
    setMode('ranked')
    setGameId((id) => id + 1)
    setScreen('game')
  }, [])

  const purchasePremium = () => {
    setPremium(true)
    setPremiumState(true)
    setPremiumOpen(false)
  }

  return (
    <>
      {screen === 'home' && (
        <HomeScreen
          premium={premium}
          skinId={skinId}
          arenaRating={arenaRating}
          onSkinChange={onSkinChange}
          onStart={startGame}
          onRanked={startRankedSearch}
          onFriendRoom={() => startFriendRoom()}
          onOpenPremium={() => setPremiumOpen(true)}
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
