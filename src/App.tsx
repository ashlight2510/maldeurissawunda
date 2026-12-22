import { useEffect, useState, type ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Capacitor, registerPlugin, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { loadGame, type GameSetup, type SavedGame } from './game/savedGame'
import { getOpponent } from './game/opponents'
import { useBack } from './lib/back'
import { useText } from './lib/i18n/useText'
import { useSettings } from './lib/settings'
import { applySkinVars } from './lib/skins'
import { playUiTap, unlockAudio } from './lib/sound'
import { CardScreen, HomeScreen } from './screens/HomeScreen'
import { PlayScreen } from './screens/PlayScreen'
import { PuzzleScreen } from './screens/PuzzleScreen'
import { RecordsScreen } from './screens/RecordsScreen'
import { SettingsScreen } from './screens/SettingsScreen'

const Backdrop = registerPlugin<{ setColor(o: { color: string }): Promise<void> }>('Backdrop')

type Screen = 'home' | 'play' | 'card' | 'puzzles' | 'records' | 'settings'

export default function App() {
  const tx = useText()
  const { skin } = useSettings()
  const [screen, setScreen] = useState<Screen>('home')
  const [game, setGame] = useState<{ id: number; data: SavedGame } | null>(null)

  useEffect(() => applySkinVars(skin), [skin])
  useEffect(() => {
    window.scrollTo(0, 0)
    document.documentElement.dataset.screen = screen
    if (!Capacitor.isNativePlatform()) return
    // DARK means light icons, for the navy ring.
    const navy = screen === 'play'
    void SystemBars.setStyle({ style: navy ? SystemBarsStyle.Dark : SystemBarsStyle.Light })
    void Backdrop.setColor({ color: navy ? '#22306e' : '#ffcb3d' })
  }, [screen])

  const open = (next: Screen) => {
    unlockAudio()
    playUiTap()
    setScreen(next)
  }
  const start = (data: SavedGame) => {
    setGame((g) => ({ id: (g?.id ?? 0) + 1, data }))
    open('play')
  }
  const begin = (setup: GameSetup) => start({ ...setup, moves: [], helps: 0 })
  const home = () => setScreen('home')

  if (screen === 'play' && game) {
    const { kind, opponentId, ladder, you } = game.data
    return (
      <PlayScreen
        key={game.id}
        game={game.data}
        onExit={home}
        onRematch={() => begin({ kind, opponentId, ladder, you })}
        onNext={(id) => begin({ kind: 'ai', opponentId: getOpponent(id).id, ladder: true, you: 'w' })}
      />
    )
  }
  if (screen === 'card')
    return (
      <Page title={tx('대진표', 'Fight card')} onBack={home}>
        <CardScreen onStart={begin} />
      </Page>
    )
  if (screen === 'puzzles')
    return (
      <Page title={tx('훈련', 'Training')} onBack={home}>
        <PuzzleScreen />
      </Page>
    )
  if (screen === 'records')
    return (
      <Page title={tx('전적', 'Records')} onBack={home}>
        <RecordsScreen />
      </Page>
    )
  if (screen === 'settings')
    return (
      <Page title={tx('설정', 'Settings')} onBack={home}>
        <SettingsScreen />
      </Page>
    )
  const saved = loadGame()
  return (
    <HomeScreen
      saved={saved}
      onResume={() => saved && start(saved)}
      onStart={begin}
      onOpen={open}
    />
  )
}

function Page({ title, onBack, children }: { title: string; onBack: () => void; children: ReactNode }) {
  const tx = useText()
  useBack(onBack)
  return (
    <main className="screen">
      <header className="bar">
        <button type="button" className="icon" onClick={onBack} aria-label={tx('뒤로', 'Back')}>
          <ArrowLeft />
        </button>
        <h1>{title}</h1>
        <span className="icon" />
      </header>
      {children}
    </main>
  )
}
