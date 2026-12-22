import { useSyncExternalStore } from 'react'
import { OPPONENTS } from './opponents'
import puzzles from './puzzles.json'

export type Progress = {
  /** opponent id → best stars (1–3) */
  stars: Record<string, number>
  solved: number[]
  /** local days on which all daily puzzles were solved */
  daily: { day: string; done: number[]; streak: number; lastDay: string }
}

const KEY = 'piecesfight.progress.v2'
const EMPTY: Progress = {
  stars: {},
  solved: [],
  daily: { day: '', done: [], streak: 0, lastDay: '' },
}

function load(): Progress {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return EMPTY
  }
}

let current = load()
const listeners = new Set<() => void>()

function save(next: Progress) {
  current = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* storage full or blocked */
  }
  listeners.forEach((fn) => fn())
}

export const getProgress = () => current
export const resetProgress = () => save(EMPTY)

export function useProgress() {
  return useSyncExternalStore((fn) => {
    listeners.add(fn)
    return () => listeners.delete(fn)
  }, getProgress)
}

/** Index of the next bout: the first opponent not beaten yet. */
export function nextBout(p: Progress) {
  const i = OPPONENTS.findIndex((o) => !p.stars[o.id])
  return i < 0 ? OPPONENTS.length : i
}

export function starsFor(helps: number) {
  return helps === 0 ? 3 : helps <= 3 ? 2 : 1
}

export function recordWin(opponentId: string, helps: number) {
  const best = Math.max(current.stars[opponentId] ?? 0, starsFor(helps))
  save({ ...current, stars: { ...current.stars, [opponentId]: best } })
}

export function dayKey(d = new Date()) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function dayBefore(day: string) {
  const [y, m, d] = day.split('-').map(Number)
  return dayKey(new Date(y!, m! - 1, d! - 1))
}

/** One mate-in-1, one in 2 and one in 3, the same for everyone on a given day. */
export function dailyPuzzles(day = dayKey()): number[] {
  const [y, m, d] = day.split('-').map(Number)
  const n = Math.round(Date.UTC(y!, m! - 1, d!) / 86400000)
  return [1, 2, 3].map((mate) => {
    const pool = puzzles.flatMap((p, i) => (p.n === mate ? [i] : []))
    // 7919 is prime, so consecutive days walk the whole pool before repeating.
    return pool[(n * 7919) % pool.length]!
  })
}

export function dailyState(p: Progress, day = dayKey()) {
  const done = p.daily.day === day ? p.daily.done : []
  const alive = p.daily.lastDay === day || p.daily.lastDay === dayBefore(day)
  return { done, streak: alive ? p.daily.streak : 0, complete: done.length >= 3 }
}

export function recordSolved(index: number, day = dayKey()) {
  const solved = current.solved.includes(index) ? current.solved : [...current.solved, index]
  let daily = current.daily
  const state = dailyState(current, day)
  if (dailyPuzzles(day).includes(index) && !state.done.includes(index)) {
    const done = [...state.done, index]
    const complete = done.length === 3
    daily = {
      day,
      done,
      streak: complete ? state.streak + 1 : daily.streak,
      lastDay: complete ? day : daily.lastDay,
    }
  }
  save({ ...current, solved, daily })
}
