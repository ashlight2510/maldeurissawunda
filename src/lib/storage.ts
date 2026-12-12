import { isSkinId, type SkinId } from './skins'

const PREMIUM_KEY = 'battleboard_premium'
const NAME_KEY = 'battleboard_player_name'
const SKIN_KEY = 'battleboard_skin'
const AGE_KEY = 'battleboard_age_verified'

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
