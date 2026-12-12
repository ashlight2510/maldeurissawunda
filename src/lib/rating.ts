/** Arena Score — Elo-like rating for Battleboard ranked */

export const ARENA_START = 1000
export const ARENA_FLOOR = 100

export function expectedScore(rating: number, opponent: number) {
  return 1 / (1 + 10 ** ((opponent - rating) / 400))
}

export function kFactor(rating: number, games: number) {
  if (games < 20) return 40
  if (rating < 1400) return 32
  if (rating < 1800) return 24
  return 16
}

export type ArenaResult = 'win' | 'loss' | 'draw'

export function applyArenaResult(
  rating: number,
  opponent: number,
  result: ArenaResult,
  gamesPlayed: number,
) {
  const score = result === 'win' ? 1 : result === 'draw' ? 0.5 : 0
  const exp = expectedScore(rating, opponent)
  const k = kFactor(rating, gamesPlayed)
  const next = Math.round(rating + k * (score - exp))
  return Math.max(ARENA_FLOOR, next)
}

export function ratingDelta(
  rating: number,
  opponent: number,
  result: ArenaResult,
  gamesPlayed: number,
) {
  return applyArenaResult(rating, opponent, result, gamesPlayed) - rating
}

export function rankTitle(rating: number) {
  if (rating >= 2000) return '워로드'
  if (rating >= 1700) return '결투사'
  if (rating >= 1400) return '기사'
  if (rating >= 1200) return '견습'
  return '신입'
}
