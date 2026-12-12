let ctx: AudioContext | null = null

function getCtx() {
  if (!ctx) {
    ctx = new AudioContext()
  }
  return ctx
}

function tone(freq: number, duration: number, type: OscillatorType, gain = 0.04) {
  const audio = getCtx()
  const osc = audio.createOscillator()
  const amp = audio.createGain()
  osc.type = type
  osc.frequency.value = freq
  amp.gain.value = gain
  amp.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + duration)
  osc.connect(amp)
  amp.connect(audio.destination)
  osc.start()
  osc.stop(audio.currentTime + duration)
}

export function playMove() {
  tone(220, 0.08, 'triangle', 0.03)
  tone(330, 0.1, 'sine', 0.025)
}

export function playCapture() {
  tone(120, 0.12, 'sawtooth', 0.05)
  setTimeout(() => tone(90, 0.18, 'square', 0.04), 80)
  setTimeout(() => tone(260, 0.1, 'triangle', 0.03), 180)
}

/** Metallic clang for Battle Chess style duels */
export function playSwordClash() {
  tone(180, 0.05, 'square', 0.045)
  setTimeout(() => tone(520, 0.08, 'sawtooth', 0.05), 30)
  setTimeout(() => tone(340, 0.12, 'triangle', 0.04), 70)
  setTimeout(() => tone(90, 0.16, 'square', 0.035), 140)
  setTimeout(() => tone(240, 0.1, 'sine', 0.03), 220)
}

export function playCheck() {
  tone(440, 0.1, 'square', 0.035)
  setTimeout(() => tone(554, 0.12, 'square', 0.03), 100)
}

export function playWin() {
  ;[392, 494, 587, 784].forEach((f, i) => {
    setTimeout(() => tone(f, 0.18, 'triangle', 0.045), i * 120)
  })
}

export function unlockAudio() {
  const audio = getCtx()
  if (audio.state === 'suspended') void audio.resume()
}
