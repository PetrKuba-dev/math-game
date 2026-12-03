import { describe, expect, it } from 'vitest'
import {
  ALBUM_FIELD_ASPECT,
  ALBUM_STICKER_SIZE,
  getEditionLayout,
  getStickerPlacement,
} from './albumLayout'
import { EDITIONS } from './stickerCatalog'

describe('albumLayout', () => {
  it('places every sticker of every edition', () => {
    for (const edition of EDITIONS) {
      expect(getEditionLayout(edition.id)).toHaveLength(
        edition.stickerIds.length,
      )
    }
  })

  it('is deterministic', () => {
    const first = getStickerPlacement('dragon-realm', 3)
    const again = getStickerPlacement('dragon-realm', 3)
    expect(again).toEqual(first)
  })

  it('keeps stickers inside the page with a gentle tilt', () => {
    for (const edition of EDITIONS) {
      for (const placement of getEditionLayout(edition.id)) {
        expect(placement.x).toBeGreaterThanOrEqual(10)
        expect(placement.x).toBeLessThanOrEqual(90)
        expect(placement.y).toBeGreaterThanOrEqual(5)
        expect(placement.y).toBeLessThanOrEqual(95)
        expect(Math.abs(placement.rotate)).toBeLessThanOrEqual(14)
        expect(placement.scale).toBeGreaterThan(0.85)
        expect(placement.scale).toBeLessThan(1.1)
      }
    }
  })

  it('never stacks stickers on top of each other', () => {
    for (const edition of EDITIONS) {
      const layout = getEditionLayout(edition.id)
      for (let i = 0; i < layout.length; i += 1) {
        for (let j = i + 1; j < layout.length; j += 1) {
          const a = layout[i]!
          const b = layout[j]!
          const distance = Math.hypot(
            a.x - b.x,
            (a.y - b.y) * ALBUM_FIELD_ASPECT,
          )
          expect(distance).toBeGreaterThan(ALBUM_STICKER_SIZE)
        }
      }
    }
  })

  it('arranges editions differently', () => {
    const signatures = new Set(
      EDITIONS.map((edition) =>
        getEditionLayout(edition.id)
          .map((p) => `${Math.round(p.x)}:${Math.round(p.y)}`)
          .join('|'),
      ),
    )
    expect(signatures.size).toBe(EDITIONS.length)
  })
})
