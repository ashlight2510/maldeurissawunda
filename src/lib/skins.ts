import type { Two } from '../game/opponents'

export type SkinId = 'ring' | 'arena' | 'club' | 'print' | 'star' | 'pixel'

export type Skin = {
  id: SkinId
  name: Two
  /** folder under public/pieces — licences in docs/ATTRIBUTION.md */
  set: string
  light: string
  dark: string
  frame: string
}

const skin = (
  id: SkinId,
  ko: string,
  en: string,
  set: string,
  light: string,
  dark: string,
  frame: string,
): Skin => ({ id, name: { ko, en }, set, light, dark, frame })

export const SKIN_LIST: Skin[] = [
  skin('ring', '링 위', 'The Ring', 'rhosgfx', '#e9eefc', '#7d9be0', '#1b1721'),
  skin('arena', '나무 투기장', 'Wooden Pit', 'fantasy', '#eac98f', '#a8683c', '#4a2a16'),
  skin('club', '동네 기원', 'Chess Club', 'celtic', '#f0e6c8', '#6d9a63', '#2c4a2e'),
  skin('print', '신문지', 'Newsprint', 'chessnut', '#f3f1ea', '#a9aca6', '#1f2320'),
  skin('star', '보랏빛 밤', 'Violet Night', 'spatial', '#e9e2f5', '#8f7bbd', '#33265a'),
  skin('pixel', '오락실', 'Arcade', 'pixel', '#f0c08a', '#3f8f52', '#181425'),
]

export function isSkinId(value: string): value is SkinId {
  return SKIN_LIST.some((s) => s.id === value)
}

export function getSkin(id: SkinId): Skin {
  return SKIN_LIST.find((s) => s.id === id) ?? SKIN_LIST[0]!
}

/** Themes only recolour the board; the rest of the UI keeps the poster palette. */
export function applySkinVars(id: SkinId) {
  const s = getSkin(id)
  const root = document.documentElement
  root.style.setProperty('--board-light', s.light)
  root.style.setProperty('--board-dark', s.dark)
  root.style.setProperty('--board-frame', s.frame)
  root.dataset.skin = id
}
