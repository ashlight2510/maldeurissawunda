import type { RankedMatchInfo } from '../components/MatchmakingScreen'
import type { ChatMessage, Difficulty, GameMode, LastMove, Screen } from './types'

const KEY = 'maldeurissawunda.sessionNav.v1'

export type GameResume = {
  fen: string
  lastMove: LastMove | null
  messages: ChatMessage[]
  chatOpen: boolean
}

export type SessionNav = {
  screen: Screen
  mode: GameMode
  difficulty: Difficulty
  friendRoomCode?: string
  ranked?: RankedMatchInfo & { playerId: string }
  game?: GameResume
  savedAt: number
}

function isScreen(v: unknown): v is Screen {
  return (
    v === 'home' ||
    v === 'game' ||
    v === 'matchmaking' ||
    v === 'friend' ||
    v === 'nearby' ||
    v === 'premium'
  )
}

function isMode(v: unknown): v is GameMode {
  return v === 'ai' || v === 'local' || v === 'ranked'
}

function isDifficulty(v: unknown): v is Difficulty {
  return v === 'casual' || v === 'duelist' || v === 'warlord'
}

export function loadSessionNav(): SessionNav | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (!raw) return null
    const data = JSON.parse(raw) as SessionNav
    if (!data || !isScreen(data.screen) || !isMode(data.mode) || !isDifficulty(data.difficulty)) {
      return null
    }
    // Stale after 6 hours
    if (Date.now() - (data.savedAt || 0) > 6 * 60 * 60 * 1000) {
      clearSessionNav()
      return null
    }
    return data
  } catch {
    return null
  }
}

export function saveSessionNav(nav: Omit<SessionNav, 'savedAt'>) {
  try {
    const payload: SessionNav = { ...nav, savedAt: Date.now() }
    sessionStorage.setItem(KEY, JSON.stringify(payload))
  } catch {
    /* ignore */
  }
}

export function clearSessionNav() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}
