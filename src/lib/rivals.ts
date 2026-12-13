const KEY = 'maldeurissawunda.rivals.v1'
const MAX = 12

export type Rival = {
  name: string
  lastAt: number
  games: number
}

export function loadRivals(): Rival[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const data = JSON.parse(raw) as Rival[]
    return Array.isArray(data) ? data.slice(0, MAX) : []
  } catch {
    return []
  }
}

export function rememberRival(name: string) {
  const n = name.trim().slice(0, 24)
  if (!n || /^AI/i.test(n)) return
  try {
    const prev = loadRivals().filter((r) => r.name !== n)
    const hit = loadRivals().find((r) => r.name === n)
    const next: Rival = {
      name: n,
      lastAt: Date.now(),
      games: (hit?.games ?? 0) + 1,
    }
    localStorage.setItem(KEY, JSON.stringify([next, ...prev].slice(0, MAX)))
  } catch {
    /* ignore */
  }
}
