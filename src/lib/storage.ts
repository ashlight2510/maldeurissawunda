import { isSkinId, type SkinId } from './skins'
import { ARENA_START } from './rating'

const PREMIUM_KEY = 'battleboard_premium'
const NAME_KEY = 'battleboard_player_name'
const SKIN_KEY = 'battleboard_skin'
const AGE_KEY = 'battleboard_age_verified'
const PLAYER_ID_KEY = 'battleboard_player_id'
const PLAYER_SECRET_KEY = 'battleboard_player_secret'
const ARENA_RATING_KEY = 'battleboard_arena_rating'
const ARENA_GAMES_KEY = 'battleboard_arena_games'
const BOARD_SIZE_KEY = 'battleboard_board_size'

export type BoardSizeId = 's' | 'm' | 'l' | 'xl' | 'xxl'

export const BOARD_SIZE_MAX_PX: Record<BoardSizeId, number> = {
  s: 480,
  m: 640,
  l: 820,
  xl: 1040,
  /** Fill nearly the full playable viewport (clamped by CSS). */
  xxl: 1400,
}

export const BOARD_SIZE_ORDER: BoardSizeId[] = ['s', 'm', 'l', 'xl', 'xxl']

export function isBoardSizeId(value: string): value is BoardSizeId {
  return (
    value === 's' ||
    value === 'm' ||
    value === 'l' ||
    value === 'xl' ||
    value === 'xxl'
  )
}

export function getBoardSizeId(): BoardSizeId {
  try {
    const value = localStorage.getItem(BOARD_SIZE_KEY) || 'xxl'
    return isBoardSizeId(value) ? value : 'xxl'
  } catch {
    return 'xxl'
  }
}

export function setBoardSizeId(id: BoardSizeId) {
  try {
    localStorage.setItem(BOARD_SIZE_KEY, id)
  } catch {
    /* ignore */
  }
}

export function isPremium(): boolean {
  try {
    return localStorage.getItem(PREMIUM_KEY) === '1'
  } catch {
    return false
  }
}

export function setPremium(value: boolean) {
  try {
    localStorage.setItem(PREMIUM_KEY, value ? '1' : '0')
  } catch {
    /* ignore */
  }
}

export function getPlayerName(): string {
  try {
    return localStorage.getItem(NAME_KEY) || '도전자'
  } catch {
    return '도전자'
  }
}

export function setPlayerName(name: string) {
  try {
    localStorage.setItem(NAME_KEY, name.trim() || '도전자')
  } catch {
    /* ignore */
  }
}

export function isAgeVerified(): boolean {
  try {
    return localStorage.getItem(AGE_KEY) === '1'
  } catch {
    return false
  }
}

export function setAgeVerified(value: boolean) {
  try {
    localStorage.setItem(AGE_KEY, value ? '1' : '0')
  } catch {
    /* ignore */
  }
}

export function getSkinId(): SkinId {
  try {
    const value = localStorage.getItem(SKIN_KEY) || 'mac1988'
    if (!isSkinId(value)) return 'mac1988'
    if (value === 'adult' && !isAgeVerified()) return 'mac1988'
    return value
  } catch {
    return 'mac1988'
  }
}

export function setSkinId(id: SkinId) {
  try {
    localStorage.setItem(SKIN_KEY, id)
  } catch {
    /* ignore */
  }
}

export function getPlayerId(): string {
  try {
    let id = localStorage.getItem(PLAYER_ID_KEY)
    if (!id) {
      id = `p_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
      localStorage.setItem(PLAYER_ID_KEY, id)
    }
    return id
  } catch {
    return `p_${Date.now().toString(36)}`
  }
}

/** Device-bound secret paired with player id for match RPCs (never sent except to match APIs). */
export function getPlayerSecret(): string {
  try {
    let secret = localStorage.getItem(PLAYER_SECRET_KEY)
    if (!secret || secret.length < 16) {
      const bytes = new Uint8Array(24)
      crypto.getRandomValues(bytes)
      secret = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
      localStorage.setItem(PLAYER_SECRET_KEY, secret)
    }
    return secret
  } catch {
    return `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}`
  }
}

export function getArenaRating(): number {
  try {
    const n = Number(localStorage.getItem(ARENA_RATING_KEY))
    return Number.isFinite(n) && n > 0 ? n : ARENA_START
  } catch {
    return ARENA_START
  }
}

export function setArenaRating(rating: number) {
  try {
    localStorage.setItem(ARENA_RATING_KEY, String(Math.round(rating)))
  } catch {
    /* ignore */
  }
}

export function getArenaGames(): number {
  try {
    const n = Number(localStorage.getItem(ARENA_GAMES_KEY))
    return Number.isFinite(n) && n >= 0 ? n : 0
  } catch {
    return 0
  }
}

export function setArenaGames(games: number) {
  try {
    localStorage.setItem(ARENA_GAMES_KEY, String(Math.max(0, Math.floor(games))))
  } catch {
    /* ignore */
  }
}
