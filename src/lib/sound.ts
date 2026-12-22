/**
 * Game SFX: CC0 sample packs (Kenney / StarNinjas) with procedural Web Audio fallback.
 * Samples live in /public/sfx — see docs/ATTRIBUTION.md.
 */

import { getSettings } from './settings'

let ctx: AudioContext | null = null
let master: GainNode | null = null
let loadPromise: Promise<void> | null = null

const buffers = new Map<string, AudioBuffer>()

const SFX_FILES = [
  'move',
  'move2',
  'move3',
  'capture',
  'capture2',
  'clash',
  'clash2',
  'clash3',
  'draw',
  'check',
  'win',
  'ui',
  'match',
  'share',
  'metal',
] as const

type SfxId = (typeof SFX_FILES)[number]

function getCtx() {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = 0.9
    master.connect(ctx.destination)
  }
  return ctx
}

function out() {
  getCtx()
  master!.gain.value = getSettings().sound ? 0.9 : 0
  return master!
}

function now() {
  return getCtx().currentTime
}

async function ensureSamples() {
  if (loadPromise) return loadPromise
  loadPromise = (async () => {
    const audio = getCtx()
    await Promise.all(
      SFX_FILES.map(async (id) => {
        try {
          const res = await fetch(`/sfx/${id}.mp3`)
          if (!res.ok) return
          const raw = await res.arrayBuffer()
          const buf = await audio.decodeAudioData(raw.slice(0))
          buffers.set(id, buf)
        } catch {
          /* keep procedural fallback for this id */
        }
      }),
    )
  })()
  return loadPromise
}

function playBuffer(id: SfxId, gain = 0.7, rate = 1) {
  const buf = buffers.get(id)
  if (!buf) return false
  const audio = getCtx()
  const src = audio.createBufferSource()
  src.buffer = buf
  src.playbackRate.value = rate
  const g = audio.createGain()
  g.gain.value = gain
  src.connect(g)
  g.connect(out())
  src.start()
  return true
}

function pick(ids: SfxId[]): SfxId {
  return ids[Math.floor(Math.random() * ids.length)]!
}

function envGain(
  start: number,
  _peak: number,
  attack: number,
  release: number,
  peakLevel: number,
) {
  const audio = getCtx()
  const g = audio.createGain()
  g.gain.setValueAtTime(0.0001, start)
  g.gain.exponentialRampToValueAtTime(peakLevel, start + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, start + attack + release)
  g.connect(out())
  return g
}

function osc(
  type: OscillatorType,
  freq: number,
  start: number,
  dur: number,
  peak: number,
  freqEnd?: number,
) {
  const audio = getCtx()
  const o = audio.createOscillator()
  o.type = type
  o.frequency.setValueAtTime(freq, start)
  if (freqEnd != null) {
    o.frequency.exponentialRampToValueAtTime(Math.max(freqEnd, 20), start + dur)
  }
  const g = envGain(start, peak, Math.min(0.01, dur * 0.15), dur * 0.85, peak)
  o.connect(g)
  o.start(start)
  o.stop(start + dur + 0.02)
}

function noiseBurst(
  start: number,
  dur: number,
  peak: number,
  filterFreq: number,
  type: BiquadFilterType = 'bandpass',
) {
  const audio = getCtx()
  const size = Math.ceil(audio.sampleRate * dur)
  const buffer = audio.createBuffer(1, size, audio.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < size; i++) data[i] = Math.random() * 2 - 1
  const src = audio.createBufferSource()
  src.buffer = buffer
  const filter = audio.createBiquadFilter()
  filter.type = type
  filter.frequency.value = filterFreq
  filter.Q.value = type === 'bandpass' ? 1.2 : 0.7
  const g = envGain(start, peak, 0.005, dur * 0.9, peak)
  src.connect(filter)
  filter.connect(g)
  src.start(start)
  src.stop(start + dur + 0.02)
}

export function unlockAudio() {
  const audio = getCtx()
  if (audio.state === 'suspended') void audio.resume()
  void ensureSamples()
}

/** Soft wood place (Kenney RPG bookPlace*) */
export function playMove() {
  unlockAudio()
  const rate = 0.94 + Math.random() * 0.12
  if (playBuffer(pick(['move', 'move2', 'move3']), 0.75, rate)) return
  const t = now()
  noiseBurst(t, 0.06, 0.045, 420, 'lowpass')
  osc('triangle', 180, t, 0.07, 0.035, 110)
  osc('sine', 320, t + 0.02, 0.05, 0.02, 240)
}

/** Capture hit (Kenney chop / knife) */
export function playCapture() {
  unlockAudio()
  const rate = 0.92 + Math.random() * 0.14
  if (playBuffer(pick(['capture', 'capture2']), 0.82, rate)) {
    playBuffer('metal', 0.28, 1.1)
    return
  }
  const t = now()
  noiseBurst(t, 0.1, 0.08, 180, 'lowpass')
  osc('sawtooth', 95, t, 0.14, 0.06, 55)
  osc('square', 70, t + 0.04, 0.12, 0.04, 40)
  noiseBurst(t + 0.08, 0.08, 0.05, 900, 'bandpass')
  osc('triangle', 240, t + 0.12, 0.1, 0.03, 160)
}

/** Battle Chess–feel metallic duel (StarNinjas CC0) */
export function playSwordClash() {
  playCombatHit('sword')
}

/** Hit SFX shaped by attack weapon — not every clash is a sword ring. */
export function playCombatHit(
  kind: 'sword' | 'spear' | 'lance' | 'staff' | 'tower' | 'crown' = 'sword',
) {
  unlockAudio()
  const t = now()
  switch (kind) {
    case 'spear': {
      // dry wood poke + short metal tip
      if (playBuffer(pick(['capture', 'capture2']), 0.78, 1.05 + Math.random() * 0.1)) {
        playBuffer('metal', 0.22, 1.35)
        return
      }
      noiseBurst(t, 0.05, 0.07, 900, 'bandpass')
      osc('triangle', 260, t, 0.08, 0.04, 140)
      noiseBurst(t + 0.05, 0.06, 0.045, 1600, 'highpass')
      return
    }
    case 'lance': {
      // heavy stomp + scrape
      if (playBuffer(pick(['clash', 'clash3']), 0.75, 0.78 + Math.random() * 0.08)) {
        playBuffer('capture', 0.55, 0.85)
        return
      }
      noiseBurst(t, 0.09, 0.09, 220, 'lowpass')
      osc('sawtooth', 90, t, 0.14, 0.06, 45)
      noiseBurst(t + 0.06, 0.07, 0.05, 1100, 'bandpass')
      return
    }
    case 'staff': {
      // bright ring + wood
      if (playBuffer(pick(['clash2', 'metal']), 0.72, 1.15 + Math.random() * 0.12)) {
        playBuffer('move2', 0.4, 0.9)
        return
      }
      osc('triangle', 520, t, 0.1, 0.045, 280)
      noiseBurst(t + 0.02, 0.06, 0.05, 2000, 'highpass')
      osc('sine', 740, t + 0.08, 0.12, 0.03, 420)
      return
    }
    case 'tower': {
      // masonry boom
      if (playBuffer(pick(['clash3', 'capture']), 0.88, 0.7 + Math.random() * 0.08)) {
        playBuffer('clash', 0.35, 0.65)
        return
      }
      noiseBurst(t, 0.12, 0.1, 140, 'lowpass')
      osc('square', 55, t, 0.18, 0.07, 35)
      noiseBurst(t + 0.08, 0.1, 0.06, 500, 'bandpass')
      return
    }
    case 'crown': {
      // heavy regal clang
      if (playBuffer(pick(['clash', 'clash2']), 0.85, 0.82 + Math.random() * 0.08)) {
        playBuffer('draw', 0.4, 0.85)
        playBuffer('metal', 0.3, 0.9)
        return
      }
      osc('sawtooth', 160, t, 0.12, 0.055, 90)
      noiseBurst(t + 0.04, 0.08, 0.07, 1400, 'bandpass')
      osc('triangle', 360, t + 0.1, 0.14, 0.04, 180)
      return
    }
    default: {
      const rate = 0.9 + Math.random() * 0.18
      const ok = playBuffer(pick(['clash', 'clash2', 'clash3']), 0.9, rate)
      playBuffer('draw', 0.45, 0.95 + Math.random() * 0.1)
      if (ok) return
      noiseBurst(t, 0.04, 0.07, 2400, 'highpass')
      osc('square', 220, t, 0.05, 0.05, 180)
      noiseBurst(t + 0.03, 0.07, 0.09, 1800, 'bandpass')
      osc('sawtooth', 680, t + 0.035, 0.09, 0.055, 320)
      osc('triangle', 440, t + 0.08, 0.12, 0.04, 200)
      noiseBurst(t + 0.12, 0.1, 0.05, 700, 'bandpass')
      osc('square', 110, t + 0.14, 0.16, 0.04, 70)
      osc('sine', 880, t + 0.18, 0.08, 0.025, 400)
    }
  }
}

export function playCheck() {
  unlockAudio()
  if (playBuffer('check', 0.7, 1)) return
  const t = now()
  osc('square', 466, t, 0.09, 0.04)
  osc('square', 622, t + 0.09, 0.11, 0.038)
  noiseBurst(t + 0.05, 0.06, 0.03, 1500, 'highpass')
}

export function playWin() {
  unlockAudio()
  if (playBuffer('win', 0.8, 1)) {
    window.setTimeout(() => playBuffer('match', 0.45, 1.05), 180)
    return
  }
  const t = now()
  ;[392, 494, 587, 740, 880].forEach((f, i) => {
    osc('triangle', f, t + i * 0.11, 0.22, 0.045)
  })
  noiseBurst(t + 0.45, 0.25, 0.035, 600, 'bandpass')
}

export function playUiTap() {
  unlockAudio()
  if (playBuffer('ui', 0.55, 0.98 + Math.random() * 0.06)) return
  const t = now()
  osc('sine', 660, t, 0.04, 0.025, 420)
  noiseBurst(t, 0.03, 0.02, 2000, 'highpass')
}

export function playMatchFound() {
  unlockAudio()
  if (playBuffer('match', 0.85, 1)) return
  const t = now()
  osc('triangle', 330, t, 0.1, 0.04)
  osc('triangle', 415, t + 0.08, 0.12, 0.04)
  osc('triangle', 554, t + 0.18, 0.16, 0.045)
  noiseBurst(t + 0.2, 0.12, 0.03, 900, 'bandpass')
}

export function playRoomShare() {
  unlockAudio()
  if (playBuffer('share', 0.7, 1)) return
  const t = now()
  osc('sine', 520, t, 0.06, 0.03, 780)
  osc('sine', 780, t + 0.05, 0.08, 0.028)
}
