import { gameConfig } from '../config/gameConfig'
import type { CollectionState } from '../game/engine/gameTypes'
import {
  createEmptyCollection,
  sanitizeCollection,
} from '../game/stickers/collection'

function getStorage(): Storage | null {
  try {
    const scope = globalThis as typeof globalThis & { localStorage?: Storage }
    return scope.localStorage ?? null
  } catch {
    return null
  }
}

export function loadBestLevel(): number {
  const storage = getStorage()
  if (!storage) return 0
  try {
    const raw = storage.getItem(gameConfig.storageKeys.bestLevel)
    if (raw === null) return 0
    const value = Number(raw)
    if (!Number.isInteger(value) || value < 0) return 0
    return value
  } catch {
    return 0
  }
}

export function saveBestLevel(level: number): void {
  const storage = getStorage()
  if (!storage) return
  if (!Number.isInteger(level) || level < 0) return
  try {
    const current = loadBestLevel()
    if (level > current) {
      storage.setItem(gameConfig.storageKeys.bestLevel, String(level))
    }
  } catch {
    // Ignore quota / access errors
  }
}

export function loadSoundEnabled(): boolean {
  const storage = getStorage()
  if (!storage) return true
  try {
    const raw = storage.getItem(gameConfig.storageKeys.soundEnabled)
    if (raw === null) return true
    return raw === 'true'
  } catch {
    return true
  }
}

export function saveSoundEnabled(enabled: boolean): void {
  const storage = getStorage()
  if (!storage) return
  try {
    storage.setItem(gameConfig.storageKeys.soundEnabled, String(enabled))
  } catch {
    // Ignore
  }
}

interface StoredCollection {
  version: number
  ownedStickerIds: string[]
  pinnedStickerId: string | null
  preferredEditionId: string | null
  celebratedEditionIds: string[]
}

export function loadCollection(): CollectionState {
  const storage = getStorage()
  if (!storage) return createEmptyCollection()
  try {
    const raw = storage.getItem(gameConfig.storageKeys.collection)
    if (raw === null) return createEmptyCollection()
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return createEmptyCollection()
    const data = parsed as Record<string, unknown>
    if (data.version !== gameConfig.stickers.collectionVersion) {
      return createEmptyCollection()
    }
    return sanitizeCollection(data)
  } catch {
    return createEmptyCollection()
  }
}

export function saveCollection(collection: CollectionState): void {
  const storage = getStorage()
  if (!storage) return
  const payload: StoredCollection = {
    version: gameConfig.stickers.collectionVersion,
    ownedStickerIds: collection.ownedStickerIds,
    pinnedStickerId: collection.pinnedStickerId,
    preferredEditionId: collection.preferredEditionId,
    celebratedEditionIds: collection.celebratedEditionIds,
  }
  try {
    storage.setItem(
      gameConfig.storageKeys.collection,
      JSON.stringify(payload),
    )
  } catch {
    // Ignore quota / access errors
  }
}
