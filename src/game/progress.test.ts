import { expect, it } from 'vitest'
import puzzles from './puzzles.json'
import { dailyPuzzles, dailyState, getProgress, nextBout, recordSolved, recordWin, starsFor } from './progress'

it('gives three different daily puzzles of rising length', () => {
  for (const day of ['2026-12-23', '2027-01-01', '2028-02-29']) {
    expect(dailyPuzzles(day).map((i) => puzzles[i]!.n)).toEqual([1, 2, 3])
  }
})

it('counts a streak only for consecutive completed days', () => {
  const play = (day: string) => dailyPuzzles(day).forEach((i) => recordSolved(i, day))
  play('2026-12-30')
  play('2026-12-31')
  play('2027-01-01')
  expect(dailyState(getProgress(), '2027-01-01')).toMatchObject({ streak: 3, complete: true })
  expect(dailyState(getProgress(), '2027-01-02').streak).toBe(3)
  expect(dailyState(getProgress(), '2027-01-03').streak).toBe(0)
  play('2027-01-05')
  expect(dailyState(getProgress(), '2027-01-05').streak).toBe(1)
})

it('keeps the best star count and unlocks in order', () => {
  expect(nextBout(getProgress())).toBe(0)
  recordWin('sprout', 5)
  recordWin('sprout', 0)
  recordWin('sprout', 2)
  expect(getProgress().stars.sprout).toBe(3)
  expect(nextBout(getProgress())).toBe(1)
  expect([0, 3, 4].map(starsFor)).toEqual([3, 2, 1])
})
