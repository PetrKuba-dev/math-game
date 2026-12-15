import { beforeEach, describe, expect, it, vi } from 'vitest'
import { gameConfig } from '../config/gameConfig'
import { createEmptyCollection } from '../game/stickers/collection'
import { getStickersForEdition } from '../game/stickers/stickerCatalog'
import {
  clearRunCheckpoint,
  loadRunCheckpoint,
  saveRunCheckpoint,
  loadAlbumPage,
  loadBestLevel,
  loadCollection,
  loadSoundEnabled,
  saveAlbumPage,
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

  it('remembers the last album page and rejects invalid values', () => {
    expect(loadAlbumPage(10)).toBe(0)
    saveAlbumPage(6)
    expect(loadAlbumPage(10)).toBe(6)
    expect(loadAlbumPage(5)).toBe(0)
    localStorage.setItem(gameConfig.storageKeys.albumPage, 'nope')
    expect(loadAlbumPage(10)).toBe(0)
    localStorage.setItem(gameConfig.storageKeys.albumPage, '2.5')
    expect(loadAlbumPage(10)).toBe(0)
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

describe('run checkpoint', () => {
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
    })
  })

  const shopCheckpoint = {
    phase: 'shop' as const,
    level: 10,
    hearts: 3,
    coins: 20,
    inventory: { hint: 1, skip: 0, potion: 2, boost: 0 },
    task: null,
    hintUsedOnTask: false,
    shopOffer: [],
    stickerReveal: null,
    stats: { correct: 9, wrong: 2, coinsEarned: 30 },
    recentFingerprints: [],
    recentTypes: [],
    recentAnswerModes: [],
  }

  it('round-trips a shop checkpoint', () => {
    saveRunCheckpoint(shopCheckpoint)
    expect(loadRunCheckpoint()).toEqual(shopCheckpoint)
    clearRunCheckpoint()
    expect(loadRunCheckpoint()).toBeNull()
  })

  it('rejects wrong version, corrupt data and playing without task', () => {
    localStorage.setItem(gameConfig.storageKeys.runCheckpoint, '{nope')
    expect(loadRunCheckpoint()).toBeNull()
    localStorage.setItem(
      gameConfig.storageKeys.runCheckpoint,
      JSON.stringify({ ...shopCheckpoint, version: 999 }),
    )
    expect(loadRunCheckpoint()).toBeNull()
    saveRunCheckpoint({ ...shopCheckpoint, phase: 'playing' })
    expect(loadRunCheckpoint()).toBeNull()
  })

  it('round-trips a boss fight and a boss chest checkpoint', () => {
    const bossFight = {
      ...shopCheckpoint,
      phase: 'playing' as const,
      task: {
        id: 't1',
        type: 'calculation' as const,
        difficulty: 'easy' as const,
        question: '1 + 1 = ?',
        parts: [],
        answer: 2,
        answerMode: 'choice' as const,
        choices: [1, 2, 3, 4],
        reward: 2,
        operands: [1, 1],
        operation: '+' as const,
        hint: 'Sečti',
        fingerprint: '1+1',
      },
      boss: { id: 'vampire' as const, hp: 2, maxHp: 4 },
      lastBossId: 'vampire' as const,
    }
    saveRunCheckpoint(bossFight)
    expect(loadRunCheckpoint()).toEqual(bossFight)

    const chest = {
      ...shopCheckpoint,
      phase: 'bossReward' as const,
      boss: { id: 'giant' as const, hp: 0, maxHp: 5 },
      chest: { kind: 'coins' as const, coins: 20 },
    }
    saveRunCheckpoint(chest)
    expect(loadRunCheckpoint()).toEqual(chest)

    saveRunCheckpoint({ ...chest, chest: null })
    expect(loadRunCheckpoint()).toBeNull()
  })

  it('round-trips the boss choice checkpoint', () => {
    const choice = { ...shopCheckpoint, phase: 'bossChoice' as const, level: 9 }
    saveRunCheckpoint(choice)
    expect(loadRunCheckpoint()).toEqual(choice)
  })

  it('defaults missing boost in legacy inventory to zero', () => {
    localStorage.setItem(
      gameConfig.storageKeys.runCheckpoint,
      JSON.stringify({
        ...shopCheckpoint,
        version: gameConfig.runCheckpointVersion,
        inventory: { hint: 1, skip: 0, potion: 2 },
      }),
    )
    expect(loadRunCheckpoint()?.inventory).toEqual({
      hint: 1,
      skip: 0,
      potion: 2,
      boost: 0,
    })
  })
})
