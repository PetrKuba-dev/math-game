import { describe, expect, it } from 'vitest'
import {
  EDITIONS,
  getEdition,
  getSticker,
  getStickersForEdition,
  STICKERS,
} from './stickerCatalog'

describe('stickerCatalog', () => {
  it('has exactly 11 editions with 10 stickers each', () => {
    expect(EDITIONS).toHaveLength(11)
    expect(STICKERS).toHaveLength(110)
    for (const edition of EDITIONS) {
      expect(edition.stickerIds).toHaveLength(10)
      expect(getStickersForEdition(edition.id)).toHaveLength(10)
    }
  })

  it('has unique sticker IDs', () => {
    const ids = STICKERS.map((sticker) => sticker.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('assigns each sticker to exactly one edition', () => {
    for (const sticker of STICKERS) {
      const edition = getEdition(sticker.editionId)
      expect(edition).toBeDefined()
      expect(edition!.stickerIds).toContain(sticker.id)
      const owners = EDITIONS.filter((entry) =>
        entry.stickerIds.includes(sticker.id),
      )
      expect(owners).toHaveLength(1)
    }
  })

  it('gives every edition a color, accent and icon for the album tabs', () => {
    for (const edition of EDITIONS) {
      expect(edition.color).toMatch(/^#[0-9a-f]{6}$/i)
      expect(edition.accent).toMatch(/^#[0-9a-f]{6}$/i)
      expect(edition.icon.length).toBeGreaterThan(0)
    }
  })

  it('gives every sticker a rating of 1 to 3 stars', () => {
    for (const sticker of STICKERS) {
      expect([1, 2, 3]).toContain(sticker.rating)
    }
  })

  it('has positive prices and unlock levels that are multiples of 10', () => {
    for (const sticker of STICKERS) {
      expect(sticker.price).toBeGreaterThan(0)
      expect(sticker.unlockAtLevel).toBeGreaterThan(0)
      expect(sticker.unlockAtLevel % 10).toBe(0)
      expect(getSticker(sticker.id)).toEqual(sticker)
    }
  })
})
