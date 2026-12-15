import type { StickerRating } from '../../game/engine/gameTypes'

export interface RevealGlowStyle {
  name: 'silver' | 'gold' | 'rainbow'
  /** Soft halo behind the sticker */
  halo: string
  /** Rotating rays / conic layer */
  rays: string
  rayCount: number
  intensity: number
  particleColor: string
  /** Extra CSS filter for the ray layer (e.g. hue-rotate animation hint) */
  animateHue: boolean
}

export interface RevealStyle {
  chargeMs: number
  burstMs: number
  shakeIntensity: number
  fakeFlashes: number
  glow: RevealGlowStyle
}

const STYLES: Record<StickerRating, RevealStyle> = {
  1: {
    chargeMs: 1200,
    burstMs: 100,
    shakeIntensity: 1,
    fakeFlashes: 0,
    glow: {
      name: 'silver',
      halo: 'radial-gradient(circle, rgba(229,231,235,0.85) 0%, rgba(156,163,175,0.35) 40%, transparent 70%)',
      rays: 'conic-gradient(from 0deg, transparent 0deg, rgba(229,231,235,0.55) 8deg, transparent 16deg)',
      rayCount: 8,
      intensity: 1,
      particleColor: '#e5e7eb',
      animateHue: false,
    },
  },
  2: {
    chargeMs: 1600,
    burstMs: 120,
    shakeIntensity: 1.4,
    fakeFlashes: 0,
    glow: {
      name: 'gold',
      halo: 'radial-gradient(circle, rgba(251,191,36,0.9) 0%, rgba(245,158,11,0.4) 40%, transparent 70%)',
      rays: 'conic-gradient(from 0deg, transparent 0deg, rgba(251,191,36,0.7) 8deg, transparent 16deg)',
      rayCount: 12,
      intensity: 1.4,
      particleColor: '#fbbf24',
      animateHue: false,
    },
  },
  3: {
    chargeMs: 2000,
    burstMs: 180,
    shakeIntensity: 2,
    fakeFlashes: 0,
    glow: {
      name: 'rainbow',
      halo: 'radial-gradient(circle, rgba(255,255,255,0.85) 0%, rgba(168,85,247,0.35) 35%, transparent 70%)',
      rays: 'conic-gradient(from 0deg, #f43f5e, #f59e0b, #84cc16, #06b6d4, #8b5cf6, #f43f5e)',
      rayCount: 16,
      intensity: 2,
      particleColor: '#ffffff',
      animateHue: true,
    },
  },
}

export function getRevealStyle(rating: StickerRating): RevealStyle {
  return STYLES[rating]
}

export function buildShakeKeyframes(intensity: number, steps = 12) {
  const x: number[] = []
  const y: number[] = []
  const rotate: number[] = []
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1)
    const amp = intensity * (2 + t * 6)
    const sign = i % 2 === 0 ? 1 : -1
    x.push(sign * amp * (0.4 + Math.sin(i * 2.1) * 0.6))
    y.push(-sign * amp * (0.3 + Math.cos(i * 1.7) * 0.5))
    rotate.push(sign * amp * 0.35)
  }
  x.push(0)
  y.push(0)
  rotate.push(0)
  return { x, y, rotate }
}
