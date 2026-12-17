type SoundName =
  | 'correct'
  | 'wrong'
  | 'coin'
  | 'coinClink'
  | 'coinSpend'
  | 'coinBag'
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
let activeVoices = 0
const MAX_VOICES = 10
const lastPlayedAt = new Map<SoundName, number>()
const THROTTLE_MS: Partial<Record<SoundName, number>> = {
  coinClink: 45,
  coinSpend: 50,
  coinBag: 180,
  coin: 60,
}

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

function voiceGain(base: number): number {
  if (activeVoices <= 3) return base
  if (activeVoices <= 6) return base * 0.7
  return base * 0.45
}

function trackVoice(duration: number, delay: number): void {
  activeVoices += 1
  window.setTimeout(
    () => {
      activeVoices = Math.max(0, activeVoices - 1)
    },
    Math.ceil((duration + delay) * 1000) + 30,
  )
}

function tone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainValue = 0.08,
  delay = 0,
): void {
  const ctx = getContext()
  if (!ctx || activeVoices >= MAX_VOICES) return
  const now = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  const level = voiceGain(gainValue)
  osc.type = type
  osc.frequency.setValueAtTime(frequency, now)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(level, now + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + duration + 0.02)
  trackVoice(duration, delay)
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
  if (!ctx || activeVoices >= MAX_VOICES) return
  const now = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  const level = voiceGain(gainValue)
  osc.type = type
  osc.frequency.setValueAtTime(from, now)
  osc.frequency.exponentialRampToValueAtTime(to, now + duration)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(level, now + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + duration + 0.02)
  trackVoice(duration, delay)
}

function allowPlay(name: SoundName): boolean {
  const gap = THROTTLE_MS[name]
  if (!gap) return true
  const now = performance.now()
  const last = lastPlayedAt.get(name) ?? 0
  if (now - last < gap) return false
  lastPlayedAt.set(name, now)
  return true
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
  if (!allowPlay(name)) return

  switch (name) {
    // --------------------------------------------------
    // CORE GAMEPLAY
    // --------------------------------------------------

    case 'correct':
      // Gentle, rewarding three-note arpeggio
      tone(587.33, 0.09, 'sine', 0.045)
      tone(739.99, 0.11, 'triangle', 0.04, 0.085)
      tone(880, 0.15, 'sine', 0.035, 0.17)
      break

    case 'wrong':
      // Soft descending response, never harsh
      tone(392, 0.11, 'sine', 0.035)
      tone(329.63, 0.15, 'triangle', 0.03, 0.1)
      break

    case 'heart':
      // Gentle descending double pulse
      tone(349.23, 0.12, 'sine', 0.04)
      tone(261.63, 0.18, 'sine', 0.035, 0.11)
      break

    case 'gameOver':
      // Calm, melancholic descending melody
      tone(440, 0.17, 'sine', 0.045)
      tone(392, 0.19, 'triangle', 0.04, 0.17)
      tone(329.63, 0.24, 'sine', 0.035, 0.34)
      tone(293.66, 0.38, 'triangle', 0.03, 0.55)
      break

    // --------------------------------------------------
    // COINS & ECONOMY
    // --------------------------------------------------

    case 'coinClink': {
      // Tiny, soft metallic sparkle
      const jitter = Math.random() * 18
      tone(1174.66 + jitter, 0.045, 'sine', 0.022)
      tone(1567.98 + jitter, 0.075, 'sine', 0.018, 0.035)
      break
    }

    case 'coin':
      // Slightly richer coin reward
      tone(783.99, 0.065, 'sine', 0.032)
      tone(1046.5, 0.085, 'triangle', 0.028, 0.045)
      tone(1318.51, 0.11, 'sine', 0.022, 0.09)
      break

    case 'coinSpend':
      // Soft downward coin movement
      tone(880, 0.06, 'sine', 0.025)
      sweep(1046.5, 659.25, 0.16, 'sine', 0.028, 0.045)
      break

    case 'coinBag':
      // A handful of coins falling into a bag
      tone(392, 0.09, 'sine', 0.035)
      tone(783.99, 0.07, 'triangle', 0.027, 0.075)
      tone(987.77, 0.08, 'sine', 0.025, 0.13)
      tone(1174.66, 0.12, 'triangle', 0.023, 0.19)
      tone(1567.98, 0.17, 'sine', 0.018, 0.26)
      break

    case 'steal':
      // Playful downward swoop
      sweep(880, 440, 0.2, 'sine', 0.035)
      tone(392, 0.1, 'triangle', 0.025, 0.17)
      break

    // --------------------------------------------------
    // SHOP & ITEMS
    // --------------------------------------------------

    case 'buy':
      // Friendly confirmation
      tone(523.25, 0.09, 'sine', 0.04)
      tone(659.25, 0.13, 'triangle', 0.035, 0.08)
      break

    case 'hint':
      // Light, clear magical hint
      tone(783.99, 0.09, 'sine', 0.032)
      tone(987.77, 0.11, 'sine', 0.03, 0.08)
      tone(1174.66, 0.17, 'triangle', 0.027, 0.16)
      break

    case 'skip':
      // Quick ascending glide
      sweep(392, 783.99, 0.16, 'sine', 0.035)
      tone(987.77, 0.09, 'triangle', 0.025, 0.14)
      break

    case 'boost':
      // Magical power activation
      sweep(392, 783.99, 0.2, 'triangle', 0.03)
      tone(523.25, 0.1, 'sine', 0.025, 0.12)
      tone(659.25, 0.11, 'triangle', 0.027, 0.2)
      tone(783.99, 0.18, 'sine', 0.025, 0.29)
      break

    case 'boostEnd':
      // Soft descending magical fade
      sweep(783.99, 392, 0.32, 'sine', 0.03)
      tone(329.63, 0.18, 'triangle', 0.022, 0.27)
      break

    case 'potion':
      // Bubbling, sparkling potion
      tone(261.63, 0.12, 'sine', 0.035)
      sweep(330, 523.25, 0.22, 'sine', 0.025, 0.12)
      tone(659.25, 0.13, 'triangle', 0.025, 0.3)
      tone(987.77, 0.19, 'sine', 0.02, 0.43)
      tone(1174.66, 0.23, 'triangle', 0.018, 0.55)
      break

    // --------------------------------------------------
    // STICKERS & COLLECTION
    // --------------------------------------------------

    case 'sticker':
      // Small, delightful collectible reward
      tone(659.25, 0.08, 'sine', 0.035)
      tone(880, 0.1, 'triangle', 0.032, 0.07)
      tone(1046.5, 0.16, 'sine', 0.028, 0.14)
      break

    case 'edition':
      // More special version of sticker reward
      tone(523.25, 0.11, 'sine', 0.04)
      tone(659.25, 0.12, 'triangle', 0.035, 0.1)
      tone(783.99, 0.13, 'sine', 0.033, 0.2)
      tone(1046.5, 0.2, 'triangle', 0.03, 0.31)
      tone(1318.51, 0.28, 'sine', 0.022, 0.45)
      break

    case 'revealCharge':
      // Gentle rising magical anticipation
      sweep(220, 330, 0.35, 'sine', 0.022)
      sweep(293.66, 440, 0.4, 'triangle', 0.023, 0.25)
      sweep(392, 587.33, 0.42, 'sine', 0.025, 0.55)
      tone(783.99, 0.2, 'triangle', 0.022, 0.88)
      break

    case 'revealBurst':
      // Sparkling reveal, brighter but still soft
      tone(783.99, 0.09, 'sine', 0.035)
      tone(987.77, 0.12, 'triangle', 0.032, 0.06)
      tone(1174.66, 0.15, 'sine', 0.028, 0.13)
      tone(1567.98, 0.22, 'triangle', 0.022, 0.22)
      break

    // --------------------------------------------------
    // BOSS EVENTS
    // --------------------------------------------------

      case 'bossStart':
      // Ominous boss entrance: dark, mysterious and threatening
      tone(110, 0.35, 'sine', 0.055)
      sweep(146.83, 98, 0.65, 'triangle', 0.045, 0.2)
      tone(155.56, 0.4, 'sine', 0.035, 0.55)
      sweep(220, 110, 0.55, 'triangle', 0.04, 0.85)
      tone(82.41, 0.5, 'sine', 0.05, 1.15)
      tone(164.81, 0.45, 'triangle', 0.025, 1.2)
      break

    case 'bossHit':
      // Soft impact with a low rounded body
      sweep(440, 196, 0.13, 'triangle', 0.04)
      tone(130.81, 0.12, 'sine', 0.045, 0.02)
      break

    case 'bossHeal':
      // Gentle restorative ascending tones
      sweep(261.63, 392, 0.22, 'sine', 0.035)
      sweep(329.63, 523.25, 0.24, 'triangle', 0.03, 0.14)
      tone(659.25, 0.18, 'sine', 0.025, 0.3)
      break

    case 'bossDefeat':
      // Defeat followed by a warm victory melody
      sweep(392, 130.81, 0.3, 'sine', 0.04)
      tone(523.25, 0.12, 'sine', 0.035, 0.38)
      tone(659.25, 0.13, 'triangle', 0.032, 0.5)
      tone(783.99, 0.16, 'sine', 0.03, 0.62)
      tone(1046.5, 0.3, 'triangle', 0.025, 0.77)
      break
  }
}
