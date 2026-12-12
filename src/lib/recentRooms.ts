const KEY = 'maldeurissawunda.recentRooms.v1'
const MAX = 6

export type RecentRoom = {
  code: string
  at: number
}

export function loadRecentRooms(): RecentRoom[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const data = JSON.parse(raw) as RecentRoom[]
    return Array.isArray(data) ? data.slice(0, MAX) : []
  } catch {
    return []
  }
}

export function rememberRoom(code: string) {
  const normalized = code.trim().toUpperCase().slice(0, 6)
  if (normalized.length < 4) return
  try {
    const prev = loadRecentRooms().filter((r) => r.code !== normalized)
    const next = [{ code: normalized, at: Date.now() }, ...prev].slice(0, MAX)
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* ignore */
  }
}
