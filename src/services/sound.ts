type SoundName =
  | 'correct'
  | 'wrong'
  | 'coin'
  | 'heart'
  | 'buy'
  | 'item'
  | 'gameOver'
  | 'sticker'
  | 'edition'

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
    case 'item':
      tone(600, 0.1, 'sine', 0.06)
      tone(900, 0.12, 'sine', 0.05, 0.08)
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
  }
}
