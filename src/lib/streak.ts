/** Local daily play streak for retention (device-only). */

const KEY = 'maldeurissawunda.streak.v1'

export type StreakState = {
  count: number
  /** YYYY-MM-DD in local time of last counted day */
  lastDay: string
}

function todayKey(d = new Date()) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function yesterdayKey(d = new Date()) {
  const y = new Date(d)
  y.setDate(y.getDate() - 1)
  return todayKey(y)
}

export function loadStreak(): StreakState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { count: 0, lastDay: '' }
    const data = JSON.parse(raw) as StreakState
    if (!data || typeof data.count !== 'number') return { count: 0, lastDay: '' }
    return { count: Math.max(0, Math.floor(data.count)), lastDay: String(data.lastDay || '') }
  } catch {
    return { count: 0, lastDay: '' }
  }
}

/** Call when a game finishes (any mode). Idempotent per local day. */
export function notePlayDay(): StreakState {
  const prev = loadStreak()
  const today = todayKey()
  if (prev.lastDay === today) return prev
  const next: StreakState = {
    count: prev.lastDay === yesterdayKey() ? prev.count + 1 : 1,
    lastDay: today,
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* ignore */
  }
  return next
}

export function streakLabel(state: StreakState): number {
  const today = todayKey()
  if (!state.lastDay) return 0
  if (state.lastDay === today || state.lastDay === yesterdayKey()) return state.count
  return 0
}
