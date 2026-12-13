import { describe, expect, it } from 'vitest'
import { getRevealStyle } from './revealStyles'

describe('getRevealStyle', () => {
  it('defines a style for every rating 1–3', () => {
    for (const rating of [1, 2, 3] as const) {
      const style = getRevealStyle(rating)
      expect(style.chargeMs).toBeGreaterThan(0)
      expect(style.burstMs).toBeGreaterThan(0)
      expect(style.shakeIntensity).toBeGreaterThan(0)
      expect(style.glow.halo.length).toBeGreaterThan(0)
      expect(style.glow.rays.length).toBeGreaterThan(0)
      expect(style.glow.rayCount).toBeGreaterThan(0)
    }
  })

  it('makes charge duration grow with rating', () => {
    const a = getRevealStyle(1)
    const b = getRevealStyle(2)
    const c = getRevealStyle(3)
    expect(a.chargeMs).toBeLessThan(b.chargeMs)
    expect(b.chargeMs).toBeLessThan(c.chargeMs)
  })

  it('maps rating to the expected glow names', () => {
    expect(getRevealStyle(1).glow.name).toBe('silver')
    expect(getRevealStyle(2).glow.name).toBe('gold')
    expect(getRevealStyle(3).glow.name).toBe('rainbow')
  })

  it('gives higher ratings more shake and fake flashes', () => {
    expect(getRevealStyle(1).fakeFlashes).toBe(0)
    expect(getRevealStyle(3).fakeFlashes).toBeGreaterThan(
      getRevealStyle(1).fakeFlashes,
    )
    expect(getRevealStyle(3).shakeIntensity).toBeGreaterThan(
      getRevealStyle(1).shakeIntensity,
    )
  })
})
