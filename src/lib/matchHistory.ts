export type HistoryResult = 'win' | 'loss' | 'draw'

export type MatchHistoryEntry = {
  id: string
  at: number
  mode: 'ai' | 'local' | 'ranked' | 'friend'
  opponent: string
  result: HistoryResult
  ratingBefore?: number
  ratingAfter?: number
  difficulty?: string
  /** side the recorded player had; replays face this way */
  color?: 'w' | 'b'
  /** SAN move list for light local replay */
  moves?: string[]
}

const KEY = 'maldeurissawunda.matchHistory.v1'
const MAX = 40

export function loadMatchHistory(): MatchHistoryEntry[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const data = JSON.parse(raw) as MatchHistoryEntry[]
    return Array.isArray(data) ? data.slice(0, MAX) : []
  } catch {
    return []
  }
}

export function pushMatchHistory(entry: Omit<MatchHistoryEntry, 'id' | 'at'> & { id?: string; at?: number }) {
  try {
    const next: MatchHistoryEntry = {
      id: entry.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      at: entry.at ?? Date.now(),
      mode: entry.mode,
      opponent: entry.opponent.slice(0, 32),
      result: entry.result,
      ratingBefore: entry.ratingBefore,
      ratingAfter: entry.ratingAfter,
      difficulty: entry.difficulty,
      color: entry.color,
      moves: entry.moves?.slice(0, 600),
    }
    const prev = loadMatchHistory().filter((e) => e.id !== next.id)
    localStorage.setItem(KEY, JSON.stringify([next, ...prev].slice(0, MAX)))
  } catch {
    /* ignore */
  }
}

export function clearMatchHistory() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}
