import { useCallback, useEffect, useState } from 'react'
import { HomeScreen } from './components/HomeScreen'
import { GameScreen } from './components/GameScreen'
import { PremiumModal } from './components/PremiumModal'
import {
  MatchmakingScreen,
  type RankedMatchInfo,
} from './components/MatchmakingScreen'
import {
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

  useEffect(() => {
    setPremiumState(isPremium())
    setPlayerNameState(getPlayerName())
    setPlayerIdState(getPlayerId())
    setArenaRatingState(getArenaRating())
    const saved = getSkinId()
    setSkinIdState(saved)
    applySkinVars(saved)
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
    setScreen('matchmaking')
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
          onOpenPremium={() => setPremiumOpen(true)}
        />
      )}
      {screen === 'matchmaking' && playerId && (
        <MatchmakingScreen
          playerId={playerId}
          playerName={playerName}
          rating={arenaRating}
          onMatched={onMatched}
          onCancel={() => setScreen('home')}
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
