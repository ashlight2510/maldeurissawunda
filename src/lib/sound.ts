/**
 * Procedural SFX via Web Audio API — original synthesis, no sample packs required.
 * Inspired by classic arena / board-game Foley (wood thud, metal clash, crowd hush).
 */

let ctx: AudioContext | null = null
let master: GainNode | null = null

function getCtx() {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = 0.85
    master.connect(ctx.destination)
  }
  return ctx
}

function out() {
  getCtx()
  return master!
}

function now() {
  return getCtx().currentTime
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
}

/** Soft wood / stone settle */
export function playMove() {
  unlockAudio()
  const t = now()
  noiseBurst(t, 0.06, 0.045, 420, 'lowpass')
  osc('triangle', 180, t, 0.07, 0.035, 110)
  osc('sine', 320, t + 0.02, 0.05, 0.02, 240)
}

/** Heavy hit + grit */
export function playCapture() {
  unlockAudio()
  const t = now()
  noiseBurst(t, 0.1, 0.08, 180, 'lowpass')
  osc('sawtooth', 95, t, 0.14, 0.06, 55)
  osc('square', 70, t + 0.04, 0.12, 0.04, 40)
  noiseBurst(t + 0.08, 0.08, 0.05, 900, 'bandpass')
  osc('triangle', 240, t + 0.12, 0.1, 0.03, 160)
}

/** Battle Chess–feel metallic duel */
export function playSwordClash() {
  unlockAudio()
  const t = now()
  noiseBurst(t, 0.04, 0.07, 2400, 'highpass')
  osc('square', 220, t, 0.05, 0.05, 180)
  noiseBurst(t + 0.03, 0.07, 0.09, 1800, 'bandpass')
  osc('sawtooth', 680, t + 0.035, 0.09, 0.055, 320)
  osc('triangle', 440, t + 0.08, 0.12, 0.04, 200)
  noiseBurst(t + 0.12, 0.1, 0.05, 700, 'bandpass')
  osc('square', 110, t + 0.14, 0.16, 0.04, 70)
  osc('sine', 880, t + 0.18, 0.08, 0.025, 400)
}

export function playCheck() {
  unlockAudio()
  const t = now()
  osc('square', 466, t, 0.09, 0.04)
  osc('square', 622, t + 0.09, 0.11, 0.038)
  noiseBurst(t + 0.05, 0.06, 0.03, 1500, 'highpass')
}

export function playWin() {
  unlockAudio()
  const t = now()
  ;[392, 494, 587, 740, 880].forEach((f, i) => {
    osc('triangle', f, t + i * 0.11, 0.22, 0.045)
  })
  noiseBurst(t + 0.45, 0.25, 0.035, 600, 'bandpass')
}

export function playUiTap() {
  unlockAudio()
  const t = now()
  osc('sine', 660, t, 0.04, 0.025, 420)
  noiseBurst(t, 0.03, 0.02, 2000, 'highpass')
}

export function playMatchFound() {
  unlockAudio()
  const t = now()
  osc('triangle', 330, t, 0.1, 0.04)
  osc('triangle', 415, t + 0.08, 0.12, 0.04)
  osc('triangle', 554, t + 0.18, 0.16, 0.045)
  noiseBurst(t + 0.2, 0.12, 0.03, 900, 'bandpass')
}

export function playRoomShare() {
  unlockAudio()
  const t = now()
  osc('sine', 520, t, 0.06, 0.03, 780)
  osc('sine', 780, t + 0.05, 0.08, 0.028)
}
