import { useSyncExternalStore } from 'react'
import { isSkinId, type SkinId } from './skins'

export type ShowMode = 'full' | 'quick' | 'off'
export type Settings = {
  skin: SkinId
  show: ShowMode
  sound: boolean
  haptics: boolean
  flip: boolean
}

const KEY = 'piecesfight.settings.v2'
const DEFAULTS: Settings = { skin: 'ring', show: 'full', sound: true, haptics: true, flip: false }

function load(): Settings {
  try {
    const s = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } as Settings
    return isSkinId(s.skin) ? s : { ...s, skin: DEFAULTS.skin }
  } catch {
    return DEFAULTS
  }
}

let current = load()
const listeners = new Set<() => void>()

export const getSettings = () => current

export function updateSettings(patch: Partial<Settings>) {
  current = { ...current, ...patch }
  try {
    localStorage.setItem(KEY, JSON.stringify(current))
  } catch {
    /* storage full or blocked: keep it for this session */
  }
  listeners.forEach((fn) => fn())
}

export function useSettings() {
  return useSyncExternalStore((fn) => {
    listeners.add(fn)
    return () => listeners.delete(fn)
  }, getSettings)
}
