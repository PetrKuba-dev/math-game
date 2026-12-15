import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../random'
import {
  BOSS_EDITION_ID,
  getSticker,
  getStickersForEdition,
  STICKERS,
} from './stickerCatalog'
import { createStickerOffer } from './stickerOffer'

describe('createStickerOffer', () => {
  it('biases the offer toward the preferred edition', () => {
    const preferredEditionId = 'dragon-realm'
    const preferredIds = new Set(
      getStickersForEdition(preferredEditionId).map((sticker) => sticker.id),
    )
    let preferredPicks = 0
    let totalPicks = 0
    for (let seed = 0; seed < 400; seed += 1) {
      const offer = createStickerOffer({
        owned: [],
        level: 50,
        preferredEditionId,
        rng: mulberry32(seed),
      })
      for (const id of offer) {
        totalPicks += 1
        if (preferredIds.has(id)) preferredPicks += 1
      }
    }
    expect(totalPicks).toBeGreaterThan(0)
    expect(preferredPicks / totalPicks).toBeGreaterThan(0.35)
  })

  it('fills remaining slots from other editions', () => {
    const preferredEditionId = 'dragon-realm'
    const preferred = getStickersForEdition(preferredEditionId)
    const owned = preferred.slice(0, 9).map((sticker) => sticker.id)
    const offer = createStickerOffer({
      owned,
      level: 50,
      preferredEditionId,
      rng: mulberry32(7),
    })
    expect(offer).toHaveLength(3)
    expect(offer).toContain(preferred[9]!.id)
    expect(offer.filter((id) => !owned.includes(id) && id !== preferred[9]!.id).length).toBe(2)
  })

  it('filters owned and locked stickers', () => {
    const early = STICKERS.filter((sticker) => sticker.unlockAtLevel <= 10)
    const owned = early.slice(0, 2).map((sticker) => sticker.id)
    const offer = createStickerOffer({
      owned,
      level: 10,
      preferredEditionId: null,
      rng: mulberry32(11),
    })
    expect(offer.length).toBeGreaterThan(0)
    expect(offer.every((id) => !owned.includes(id))).toBe(true)
    expect(
      offer.every((id) => {
        const sticker = STICKERS.find((entry) => entry.id === id)
        return sticker !== undefined && sticker.unlockAtLevel <= 10
      }),
    ).toBe(true)
  })

  it('returns fewer than 3 when fewer are available', () => {
    const available = STICKERS.filter(
      (sticker) => sticker.unlockAtLevel <= 10 && sticker.editionId !== BOSS_EDITION_ID,
    )
    const owned = available.slice(0, -2).map((sticker) => sticker.id)
    const offer = createStickerOffer({
      owned,
      level: 10,
      preferredEditionId: null,
      rng: mulberry32(3),
    })
    expect(offer.length).toBeLessThanOrEqual(2)
    expect(offer.length).toBeGreaterThan(0)
  })

  it('returns empty offer when everything is owned', () => {
    const offer = createStickerOffer({
      owned: STICKERS.map((sticker) => sticker.id),
      level: 100,
      preferredEditionId: null,
      rng: mulberry32(1),
    })
    expect(offer).toEqual([])
  })

  it('never offers boss-only stickers', () => {
    for (let seed = 0; seed < 100; seed += 1) {
      const offer = createStickerOffer({
        owned: [],
        level: 100,
        preferredEditionId: BOSS_EDITION_ID,
        rng: mulberry32(seed),
      })
      expect(offer.length).toBeGreaterThan(0)
      expect(offer.some((id) => getSticker(id)?.editionId === BOSS_EDITION_ID)).toBe(false)
    }
  })

  it('returns unique stickers', () => {
    const offer = createStickerOffer({
      owned: [],
      level: 80,
      preferredEditionId: null,
      rng: mulberry32(99),
    })
    expect(new Set(offer).size).toBe(offer.length)
  })

  it('is deterministic for the same seed', () => {
    const a = createStickerOffer({
      owned: [],
      level: 40,
      preferredEditionId: 'undersea',
      rng: mulberry32(12345),
    })
    const b = createStickerOffer({
      owned: [],
      level: 40,
      preferredEditionId: 'undersea',
      rng: mulberry32(12345),
    })
    expect(a).toEqual(b)
  })
})
