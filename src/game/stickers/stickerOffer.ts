import { gameConfig } from '../../config/gameConfig'
import {
  getOtherEditionOfferWeight,
  getPreferredEditionOfferWeight,
} from '../generator/weights'
import type { Rng } from '../random'
import { pick, weightedPick } from '../random'
import type { Sticker } from '../engine/gameTypes'
import { BOSS_EDITION_ID, STICKERS } from './stickerCatalog'

export interface CreateStickerOfferOptions {
  owned: readonly string[]
  level: number
  preferredEditionId: string | null
  rng: Rng
  offerSize?: number
}

function pickOfferSticker(
  rng: Rng,
  level: number,
  preferred: Sticker[],
  others: Sticker[],
): Sticker | null {
  if (preferred.length === 0 && others.length === 0) return null
  if (preferred.length === 0) return pick(rng, others)
  if (others.length === 0) return pick(rng, preferred)

  const source = weightedPick(rng, [
    { item: 'preferred' as const, weight: getPreferredEditionOfferWeight(level) },
    { item: 'others' as const, weight: getOtherEditionOfferWeight() },
  ])
  const pool = source === 'preferred' ? preferred : others
  return pick(rng, pool)
}

export function createStickerOffer(
  options: CreateStickerOfferOptions,
): string[] {
  const offerSize = options.offerSize ?? gameConfig.stickers.offerSize
  const owned = new Set(options.owned)

  const available = STICKERS.filter(
    (sticker) =>
      !owned.has(sticker.id) &&
      sticker.unlockAtLevel <= options.level &&
      sticker.editionId !== BOSS_EDITION_ID,
  )

  if (available.length === 0) return []

  let preferred: Sticker[] = []
  let others: Sticker[] = []

  for (const sticker of available) {
    if (
      options.preferredEditionId &&
      sticker.editionId === options.preferredEditionId
    ) {
      preferred.push(sticker)
    } else {
      others.push(sticker)
    }
  }

  const picked: string[] = []

  for (let i = 0; i < offerSize; i += 1) {
    const sticker = pickOfferSticker(
      options.rng,
      options.level,
      preferred,
      others,
    )
    if (!sticker) break

    picked.push(sticker.id)
    if (sticker.editionId === options.preferredEditionId) {
      preferred = preferred.filter((entry) => entry.id !== sticker.id)
    } else {
      others = others.filter((entry) => entry.id !== sticker.id)
    }
  }

  return picked
}