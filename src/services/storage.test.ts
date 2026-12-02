import { beforeEach, describe, expect, it, vi } from 'vitest'
import { gameConfig } from '../config/gameConfig'
import { createEmptyCollection } from '../game/stickers/collection'
import { getStickersForEdition } from '../game/stickers/stickerCatalog'
import {
  loadBestLevel,
  loadCollection,
  loadSoundEnabled,
  saveBestLevel,
  saveCollection,
  saveSoundEnabled,
} from './storage'

describe('storage', () => {
  beforeEach(() => {
    const store = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
      setItem: (key: string, value: string) => {
        store.set(key, value)
      },
      removeItem: (key: string) => {
        store.delete(key)
      },
      clear: () => store.clear(),
    })
  })

  it('stores and loads best level', () => {
    expect(loadBestLevel()).toBe(0)
    saveBestLevel(12)
    expect(loadBestLevel()).toBe(12)
    saveBestLevel(8)
    expect(loadBestLevel()).toBe(12)
    saveBestLevel(20)
    expect(loadBestLevel()).toBe(20)
  })

  it('ignores invalid best level values', () => {
    localStorage.setItem(gameConfig.storageKeys.bestLevel, 'nope')
    expect(loadBestLevel()).toBe(0)
    localStorage.setItem(gameConfig.storageKeys.bestLevel, '-3')
    expect(loadBestLevel()).toBe(0)
    localStorage.setItem(gameConfig.storageKeys.bestLevel, '4.5')
    expect(loadBestLevel()).toBe(0)
  })

  it('handles localStorage exceptions', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('denied')
      },
      setItem: () => {
        throw new Error('denied')
      },
    })
    expect(loadBestLevel()).toBe(0)
    expect(() => saveBestLevel(5)).not.toThrow()
    expect(loadSoundEnabled()).toBe(true)
    expect(() => saveSoundEnabled(false)).not.toThrow()
  })

  it('persists sound preference', () => {
    expect(loadSoundEnabled()).toBe(true)
    saveSoundEnabled(false)
    expect(loadSoundEnabled()).toBe(false)
  })

  it('stores and loads sticker collection', () => {
    const sticker = getStickersForEdition('dragon-realm')[0]!
    const collection = {
      ...createEmptyCollection(),
      ownedStickerIds: [sticker.id],
      pinnedStickerId: sticker.id,
      preferredEditionId: 'magic-forest',
      celebratedEditionIds: [],
    }
    saveCollection(collection)
    expect(loadCollection()).toEqual(collection)
  })

  it('ignores broken collection payloads', () => {
    localStorage.setItem(gameConfig.storageKeys.collection, '{nope')
    expect(loadCollection()).toEqual(createEmptyCollection())

    localStorage.setItem(
      gameConfig.storageKeys.collection,
      JSON.stringify({ version: 999, ownedStickerIds: ['x'] }),
    )
    expect(loadCollection()).toEqual(createEmptyCollection())
  })

  it('sanitizes unknown ids and unowned pinned stickers', () => {
    const sticker = getStickersForEdition('dragon-realm')[0]!
    localStorage.setItem(
      gameConfig.storageKeys.collection,
      JSON.stringify({
        version: gameConfig.stickers.collectionVersion,
        ownedStickerIds: [sticker.id, 'ghost', sticker.id],
        pinnedStickerId: 'ghost',
        preferredEditionId: 'not-real',
        celebratedEditionIds: ['ghost'],
      }),
    )
    const loaded = loadCollection()
    expect(loaded.ownedStickerIds).toEqual([sticker.id])
    expect(loaded.pinnedStickerId).toBeNull()
    expect(loaded.preferredEditionId).toBeNull()
  })
})
