import type { Difficulty } from './types'

function jitter(min: number, max: number) {
  return min + Math.random() * (max - min)
}

/**
 * Quiet move → AI / ghost reply.
 * Aimed at a human “thinking” beat, not a snap response.
 */
export function aiThinkMs(difficulty: Difficulty, afterCapture: boolean) {
  const band =
    difficulty === 'casual'
      ? [1400, 2300]
      : difficulty === 'warlord'
        ? [1600, 2700]
        : [1500, 2400]
  const captureExtra = afterCapture ? jitter(500, 900) : jitter(150, 400)
  return Math.round(jitter(band[0], band[1]) + captureExtra)
}

/** Breath after combat overlay ends before the board unlocks. */
export function combatSettleMs() {
  return Math.round(jitter(450, 750))
}

/** Brief lock after your own quiet move so the beat can land. */
export function playerBreathMs() {
  return Math.round(jitter(180, 320))
}

/** Rival chat reply delay (non-online). */
export function rivalReplyMs() {
  return Math.round(jitter(1100, 1900))
}
