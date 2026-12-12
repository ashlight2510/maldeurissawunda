import { useCallback, useEffect, useState } from 'react'
import { HomeScreen } from './components/HomeScreen'
import { GameScreen } from './components/GameScreen'
import { PremiumModal } from './components/PremiumModal'
import {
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
  const [skinId, setSkinIdState] = useState<SkinId>('mac1988')

  useEffect(() => {
    setPremiumState(isPremium())
    setPlayerNameState(getPlayerName())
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
          onSkinChange={onSkinChange}
          onStart={startGame}
          onOpenPremium={() => setPremiumOpen(true)}
        />
      )}
      {screen === 'game' && (
        <GameScreen
          key={`${gameId}-${skinId}`}
          mode={mode}
          difficulty={difficulty}
          premium={premium}
          playerName={playerName}
          skinId={skinId}
          onExit={() => setScreen('home')}
          onOpenPremium={() => setPremiumOpen(true)}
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
