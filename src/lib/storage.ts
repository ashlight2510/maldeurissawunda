const PREMIUM_KEY = 'battleboard_premium'
const NAME_KEY = 'battleboard_player_name'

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
