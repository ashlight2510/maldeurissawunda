import type { Difficulty } from './types'

function jitter(min: number, max: number) {
  return min + Math.random() * (max - min)
}

/** Quiet move → AI / ghost reply. Slightly longer after a capture settle. */
export function aiThinkMs(difficulty: Difficulty, afterCapture: boolean) {
  const band =
    difficulty === 'casual'
      ? [1000, 1750]
      : difficulty === 'warlord'
        ? [1200, 2100]
        : [1100, 1850]
  const captureExtra = afterCapture ? jitter(350, 650) : jitter(80, 220)
  return Math.round(jitter(band[0], band[1]) + captureExtra)
}

/** Breath after combat overlay ends before the board unlocks. */
export function combatSettleMs() {
  return Math.round(jitter(320, 580))
}

/** Rival chat reply delay (non-online). */
export function rivalReplyMs() {
  return Math.round(jitter(900, 1600))
}
