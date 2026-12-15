import { gameConfig } from '../../config/gameConfig'
import type { ChestReward, InventoryItemId } from '../engine/gameTypes'
import type { Rng } from '../random'
import { pick, randInt, weightedPick } from '../random'
import { BOSS_EDITION_ID, getStickersForEdition } from '../stickers/stickerCatalog'

const chestConfig = gameConfig.boss.chest

export interface RollChestOptions {
  level: number
  ownedStickerIds: readonly string[]
  rng: Rng
}

/** 1 for the first boss (level 10), then grows linearly with every further boss. */
export function getChestCoinScale(level: number): number {
  const bossNumber = Math.max(1, Math.floor(level / gameConfig.shop.everyLevels))
  return 1 + (bossNumber - 1) * chestConfig.coinGrowthPerBoss
}

function rollCoins(range: { min: number; max: number }, level: number, rng: Rng): number {
  const scale = getChestCoinScale(level)
  return randInt(rng, Math.round(range.min * scale), Math.round(range.max * scale))
}

export function rollChest({ level, ownedStickerIds, rng }: RollChestOptions): ChestReward {
  const owned = new Set(ownedStickerIds)
  const missingStickers = getStickersForEdition(BOSS_EDITION_ID).filter(
    (sticker) => !owned.has(sticker.id),
  )
  const weights = chestConfig.kindWeights

  const kind = weightedPick(rng, [
    { item: 'coins' as const, weight: weights.coins },
    { item: 'coinsAndItem' as const, weight: weights.coinsAndItem },
    {
      item: 'sticker' as const,
      weight: missingStickers.length > 0 ? weights.sticker : 0,
    },
  ])

  if (kind === 'sticker') {
    return { kind: 'sticker', stickerId: pick(rng, missingStickers).id }
  }

  if (kind === 'coinsAndItem') {
    const itemWeights = chestConfig.itemWeights
    const itemId = weightedPick(
      rng,
      (Object.keys(itemWeights) as InventoryItemId[]).map((id) => ({
        item: id,
        weight: itemWeights[id],
      })),
    )
    return {
      kind: 'coinsAndItem',
      coins: rollCoins(chestConfig.coinsWithItem, level, rng),
      itemId,
      itemCount: randInt(rng, chestConfig.itemCount.min, chestConfig.itemCount.max),
    }
  }

  return { kind: 'coins', coins: rollCoins(chestConfig.coins, level, rng) }
}
