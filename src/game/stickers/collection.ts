import type { CollectionState } from '../engine/gameTypes'
import {
  EDITIONS,
  getEdition,
  getSticker,
  STICKERS,
} from './stickerCatalog'

export function createEmptyCollection(): CollectionState {
  return {
    ownedStickerIds: [],
    pinnedStickerId: null,
    preferredEditionId: null,
    celebratedEditionIds: [],
  }
}

export function ownsSticker(
  collection: CollectionState,
  stickerId: string,
): boolean {
  return collection.ownedStickerIds.includes(stickerId)
}

export function getEditionProgress(
  collection: CollectionState,
  editionId: string,
): { owned: number; total: number } {
  const edition = getEdition(editionId)
  if (!edition) return { owned: 0, total: 0 }
  const owned = edition.stickerIds.filter((id) =>
    ownsSticker(collection, id),
  ).length
  return { owned, total: edition.stickerIds.length }
}

export function isEditionComplete(
  collection: CollectionState,
  editionId: string,
): boolean {
  const { owned, total } = getEditionProgress(collection, editionId)
  return total > 0 && owned === total
}

export function getTotalProgress(collection: CollectionState): {
  owned: number
  total: number
} {
  const owned = new Set(collection.ownedStickerIds).size
  return { owned, total: STICKERS.length }
}

export interface PurchaseResult {
  collection: CollectionState
  completedEditionId: string | null
}

export function purchaseSticker(
  collection: CollectionState,
  stickerId: string,
): PurchaseResult | null {
  const sticker = getSticker(stickerId)
  if (!sticker) return null
  if (ownsSticker(collection, stickerId)) return null

  const ownedStickerIds = [...collection.ownedStickerIds, stickerId]
  let next: CollectionState = {
    ...collection,
    ownedStickerIds,
  }

  const completedNow = isEditionComplete(next, sticker.editionId)
  const alreadyCelebrated = collection.celebratedEditionIds.includes(
    sticker.editionId,
  )
  let completedEditionId: string | null = null

  if (completedNow && !alreadyCelebrated) {
    completedEditionId = sticker.editionId
    next = {
      ...next,
      celebratedEditionIds: [
        ...next.celebratedEditionIds,
        sticker.editionId,
      ],
    }
  }

  if (
    completedNow &&
    next.preferredEditionId === sticker.editionId
  ) {
    next = { ...next, preferredEditionId: null }
  }

  return { collection: next, completedEditionId }
}

export function pinSticker(
  collection: CollectionState,
  stickerId: string | null,
): CollectionState {
  if (stickerId === null) {
    return { ...collection, pinnedStickerId: null }
  }
  if (!ownsSticker(collection, stickerId)) return collection
  if (!getSticker(stickerId)) return collection
  return { ...collection, pinnedStickerId: stickerId }
}

export function setPreferredEdition(
  collection: CollectionState,
  editionId: string | null,
): CollectionState {
  if (editionId === null) {
    return { ...collection, preferredEditionId: null }
  }
  if (!getEdition(editionId)) return collection
  if (isEditionComplete(collection, editionId)) return collection
  return { ...collection, preferredEditionId: editionId }
}

function uniqueValidIds(
  ids: unknown,
  isValid: (id: string) => boolean,
): string[] {
  if (!Array.isArray(ids)) return []
  const seen = new Set<string>()
  const result: string[] = []
  for (const value of ids) {
    if (typeof value !== 'string') continue
    if (!isValid(value)) continue
    if (seen.has(value)) continue
    seen.add(value)
    result.push(value)
  }
  return result
}

export function sanitizeCollection(raw: unknown): CollectionState {
  const empty = createEmptyCollection()
  if (!raw || typeof raw !== 'object') return empty

  const data = raw as Record<string, unknown>
  const ownedStickerIds = uniqueValidIds(
    data.ownedStickerIds,
    (id) => getSticker(id) !== undefined,
  )

  let collection: CollectionState = {
    ownedStickerIds,
    pinnedStickerId: null,
    preferredEditionId: null,
    celebratedEditionIds: [],
  }

  const pinned =
    typeof data.pinnedStickerId === 'string' ? data.pinnedStickerId : null
  if (pinned && ownsSticker(collection, pinned) && getSticker(pinned)) {
    collection = { ...collection, pinnedStickerId: pinned }
  }

  const preferred =
    typeof data.preferredEditionId === 'string'
      ? data.preferredEditionId
      : null
  if (
    preferred &&
    getEdition(preferred) &&
    !isEditionComplete(collection, preferred)
  ) {
    collection = { ...collection, preferredEditionId: preferred }
  }

  const celebratedFromStorage = uniqueValidIds(
    data.celebratedEditionIds,
    (id) => getEdition(id) !== undefined,
  )
  const completedNow = EDITIONS.filter((edition) =>
    isEditionComplete(collection, edition.id),
  ).map((edition) => edition.id)

  const celebrated = uniqueValidIds(
    [...celebratedFromStorage, ...completedNow],
    (id) => getEdition(id) !== undefined,
  )

  return { ...collection, celebratedEditionIds: celebrated }
}
