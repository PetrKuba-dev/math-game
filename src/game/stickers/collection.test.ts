import { describe, expect, it } from 'vitest'
import {
  createEmptyCollection,
  getEditionProgress,
  isEditionComplete,
  pinSticker,
  purchaseSticker,
  sanitizeCollection,
  setPreferredEdition,
} from './collection'
import { getStickersForEdition } from './stickerCatalog'

describe('collection', () => {
  it('tracks edition progress and completion', () => {
    const stickers = getStickersForEdition('dragon-realm')
    let collection = createEmptyCollection()
    expect(getEditionProgress(collection, 'dragon-realm')).toEqual({
      owned: 0,
      total: 10,
    })

    for (const sticker of stickers.slice(0, 9)) {
      const result = purchaseSticker(collection, sticker.id)
      expect(result).not.toBeNull()
      collection = result!.collection
      expect(result!.completedEditionId).toBeNull()
    }

    expect(isEditionComplete(collection, 'dragon-realm')).toBe(false)
    const last = purchaseSticker(collection, stickers[9]!.id)
    expect(last?.completedEditionId).toBe('dragon-realm')
    expect(isEditionComplete(last!.collection, 'dragon-realm')).toBe(true)
  })

  it('clears preferred edition when completed', () => {
    const stickers = getStickersForEdition('magic-forest')
    let collection = setPreferredEdition(createEmptyCollection(), 'magic-forest')
    for (const sticker of stickers.slice(0, 9)) {
      collection = purchaseSticker(collection, sticker.id)!.collection
    }
    const last = purchaseSticker(collection, stickers[9]!.id)!
    expect(last.collection.preferredEditionId).toBeNull()
    expect(last.completedEditionId).toBe('magic-forest')
  })

  it('does not celebrate the same edition twice', () => {
    const stickers = getStickersForEdition('undersea')
    let collection = createEmptyCollection()
    for (const sticker of stickers) {
      collection = purchaseSticker(collection, sticker.id)!.collection
    }
    expect(collection.celebratedEditionIds).toContain('undersea')
    expect(purchaseSticker(collection, stickers[0]!.id)).toBeNull()
  })

  it('pins only owned stickers', () => {
    const stickers = getStickersForEdition('dragon-realm')
    let collection = createEmptyCollection()
    expect(pinSticker(collection, stickers[0]!.id).pinnedStickerId).toBeNull()
    collection = purchaseSticker(collection, stickers[0]!.id)!.collection
    collection = pinSticker(collection, stickers[0]!.id)
    expect(collection.pinnedStickerId).toBe(stickers[0]!.id)
    collection = pinSticker(collection, null)
    expect(collection.pinnedStickerId).toBeNull()
  })

  it('rejects preferred edition that is complete', () => {
    const stickers = getStickersForEdition('dragon-realm')
    let collection = createEmptyCollection()
    for (const sticker of stickers) {
      collection = purchaseSticker(collection, sticker.id)!.collection
    }
    expect(
      setPreferredEdition(collection, 'dragon-realm').preferredEditionId,
    ).toBeNull()
  })

  it('sanitizes invalid persisted data', () => {
    const stickers = getStickersForEdition('dragon-realm')
    const sanitized = sanitizeCollection({
      ownedStickerIds: [stickers[0]!.id, stickers[0]!.id, 'nope'],
      pinnedStickerId: 'nope',
      preferredEditionId: 'dragon-realm',
      celebratedEditionIds: ['nope', 'dragon-realm'],
    })
    expect(sanitized.ownedStickerIds).toEqual([stickers[0]!.id])
    expect(sanitized.pinnedStickerId).toBeNull()
    expect(sanitized.preferredEditionId).toBe('dragon-realm')
    expect(sanitized.celebratedEditionIds).not.toContain('nope')
  })
})
