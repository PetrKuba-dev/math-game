type SoundName =
  | 'correct'
  | 'wrong'
  | 'coin'
  | 'heart'
  | 'buy'
  | 'hint'
  | 'skip'
  | 'boost'
  | 'boostEnd'
  | 'potion'
  | 'gameOver'
  | 'sticker'
  | 'edition'
  | 'revealCharge'
  | 'revealBurst'
  | 'bossStart'
  | 'bossHit'
  | 'bossHeal'
  | 'bossDefeat'
  | 'steal'

let audioContext: AudioContext | null = null
let enabled = true

function getContext(): AudioContext | null {
  if (!enabled) return null
  try {
    if (!audioContext) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext
      audioContext = new Ctx()
    }
    if (audioContext.state === 'suspended') {
      void audioContext.resume()
    }
    return audioContext
  } catch {
    return null
  }
}

function tone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainValue = 0.08,
  delay = 0,
): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(frequency, now)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + duration + 0.02)
}

function sweep(
  from: number,
  to: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainValue = 0.07,
  delay = 0,
): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(from, now)
  osc.frequency.exponentialRampToValueAtTime(to, now + duration)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + duration + 0.02)
}

export function setSoundEnabled(value: boolean): void {
  enabled = value
}

export function isSoundEnabled(): boolean {
  return enabled
}

export function unlockAudio(): void {
  getContext()
}

export function playSound(name: SoundName): void {
  if (!enabled) return
  switch (name) {
    case 'correct':
      tone(523.25, 0.12, 'triangle', 0.09)
      tone(659.25, 0.14, 'triangle', 0.08, 0.1)
      tone(783.99, 0.18, 'triangle', 0.07, 0.2)
      break
    case 'wrong':
      tone(220, 0.18, 'sawtooth', 0.06)
      tone(180, 0.22, 'sawtooth', 0.05, 0.12)
      break
    case 'coin':
      tone(880, 0.08, 'square', 0.05)
      tone(1320, 0.1, 'square', 0.04, 0.07)
      break
    case 'heart':
      tone(300, 0.15, 'sine', 0.07)
      tone(200, 0.2, 'sine', 0.05, 0.1)
      break
    case 'buy':
      tone(440, 0.1, 'triangle', 0.07)
      tone(660, 0.12, 'triangle', 0.06, 0.08)
      break
    case 'hint':
      // Lightbulb "ping": three quick rising sparkles.
      tone(988, 0.1, 'sine', 0.06)
      tone(1319, 0.1, 'sine', 0.055, 0.07)
      tone(1760, 0.22, 'triangle', 0.05, 0.14)
      break
    case 'skip':
      // Whoosh forward followed by a small landing pip.
      sweep(260, 1100, 0.18, 'triangle', 0.06)
      tone(1320, 0.07, 'sine', 0.045, 0.17)
      break
    case 'boost':
      // Golden power-up: rising sweep and bright arpeggio.
      sweep(300, 900, 0.16, 'sawtooth', 0.035)
      tone(523.25, 0.1, 'square', 0.045, 0.08)
      tone(659.25, 0.1, 'square', 0.045, 0.16)
      tone(783.99, 0.1, 'square', 0.045, 0.24)
      tone(1046.5, 0.3, 'triangle', 0.065, 0.32)
      break
    case 'boostEnd':
      // Power-down: gentle falling sweep.
      sweep(880, 220, 0.4, 'triangle', 0.055)
      tone(330, 0.2, 'sine', 0.04, 0.3)
      break
    case 'potion':
      // Heartbeat "thump-thump" followed by a warm healing chime.
      tone(110, 0.14, 'sine', 0.14)
      tone(90, 0.16, 'sine', 0.12, 0.17)
      tone(659.25, 0.16, 'sine', 0.06, 0.4)
      tone(880, 0.16, 'triangle', 0.055, 0.5)
      tone(1318.5, 0.3, 'sine', 0.05, 0.6)
      break
    case 'gameOver':
      tone(392, 0.2, 'triangle', 0.07)
      tone(349, 0.22, 'triangle', 0.06, 0.15)
      tone(294, 0.35, 'triangle', 0.05, 0.3)
      break
    case 'sticker':
      tone(660, 0.08, 'sine', 0.07)
      tone(880, 0.1, 'triangle', 0.06, 0.07)
      tone(1175, 0.14, 'triangle', 0.05, 0.14)
      break
    case 'edition':
      tone(523.25, 0.12, 'triangle', 0.08)
      tone(659.25, 0.14, 'triangle', 0.07, 0.1)
      tone(783.99, 0.16, 'triangle', 0.07, 0.2)
      tone(1046.5, 0.28, 'triangle', 0.06, 0.32)
      break
    case 'revealCharge':
      tone(180, 0.35, 'sawtooth', 0.035)
      tone(240, 0.4, 'sawtooth', 0.04, 0.25)
      tone(320, 0.45, 'triangle', 0.045, 0.55)
      tone(420, 0.5, 'triangle', 0.05, 0.9)
      break
    case 'revealBurst':
      tone(880, 0.08, 'square', 0.08)
      tone(1175, 0.12, 'triangle', 0.07, 0.05)
      tone(1568, 0.18, 'triangle', 0.06, 0.12)
      tone(2093, 0.22, 'sine', 0.04, 0.2)
      break
    case 'bossStart':
      // Low drum rumble and a menacing falling horn.
      tone(98, 0.25, 'sawtooth', 0.07)
      tone(98, 0.25, 'sawtooth', 0.07, 0.3)
      sweep(330, 165, 0.6, 'square', 0.05, 0.6)
      break
    case 'bossHit':
      // Punchy impact.
      sweep(520, 120, 0.16, 'square', 0.07)
      tone(80, 0.18, 'sine', 0.14, 0.02)
      break
    case 'bossHeal':
      // Slimy rising wobble.
      sweep(180, 420, 0.3, 'triangle', 0.06)
      sweep(220, 520, 0.3, 'triangle', 0.045, 0.15)
      break
    case 'bossDefeat':
      // Falling boss, then a victory fanfare.
      sweep(400, 70, 0.5, 'sawtooth', 0.06)
      tone(523.25, 0.12, 'square', 0.05, 0.55)
      tone(659.25, 0.12, 'square', 0.05, 0.67)
      tone(783.99, 0.12, 'square', 0.05, 0.79)
      tone(1046.5, 0.4, 'triangle', 0.07, 0.91)
      break
    case 'steal':
      // Quick sneaky swipe away.
      tone(988, 0.06, 'square', 0.04)
      sweep(1200, 300, 0.25, 'triangle', 0.06, 0.06)
      break
  }
}
