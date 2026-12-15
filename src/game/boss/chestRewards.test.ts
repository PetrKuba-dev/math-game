import { describe, expect, it } from 'vitest'
import { gameConfig } from '../../config/gameConfig'
import { mulberry32 } from '../random'
import { BOSS_EDITION_ID, getStickersForEdition } from '../stickers/stickerCatalog'
import { getChestCoinScale, rollChest } from './chestRewards'

const chestConfig = gameConfig.boss.chest
const bossStickerIds = getStickersForEdition(BOSS_EDITION_ID).map((sticker) => sticker.id)

function rollMany(level: number, ownedStickerIds: string[] = [], count = 2000) {
  return Array.from({ length: count }, (_, seed) =>
    rollChest({ level, ownedStickerIds, rng: mulberry32(seed) }),
  )
}

describe('rollChest', () => {
  it('is deterministic for the same seed', () => {
    const a = rollChest({ level: 20, ownedStickerIds: [], rng: mulberry32(42) })
    const b = rollChest({ level: 20, ownedStickerIds: [], rng: mulberry32(42) })
    expect(a).toEqual(b)
  })

  it('roughly follows the configured kind weights', () => {
    const chests = rollMany(10)
    const total = Object.values(chestConfig.kindWeights).reduce((sum, w) => sum + w, 0)
    for (const kind of ['coins', 'coinsAndItem', 'sticker'] as const) {
      const share = chests.filter((chest) => chest.kind === kind).length / chests.length
      expect(share).toBeCloseTo(chestConfig.kindWeights[kind] / total, 1)
    }
  })

  it('keeps coins and item counts inside the configured ranges', () => {
    for (const level of [10, 50]) {
      const scale = getChestCoinScale(level)
      for (const chest of rollMany(level, [], 500)) {
        if (chest.kind === 'coins') {
          expect(chest.coins).toBeGreaterThanOrEqual(Math.round(chestConfig.coins.min * scale))
          expect(chest.coins).toBeLessThanOrEqual(Math.round(chestConfig.coins.max * scale))
        }
        if (chest.kind === 'coinsAndItem') {
          expect(chest.coins).toBeGreaterThanOrEqual(
            Math.round(chestConfig.coinsWithItem.min * scale),
          )
          expect(chest.coins).toBeLessThanOrEqual(
            Math.round(chestConfig.coinsWithItem.max * scale),
          )
          expect(chest.itemCount).toBeGreaterThanOrEqual(chestConfig.itemCount.min)
          expect(chest.itemCount).toBeLessThanOrEqual(chestConfig.itemCount.max)
        }
      }
    }
  })

  it('grows the coin rewards with the level', () => {
    expect(getChestCoinScale(10)).toBe(1)
    expect(getChestCoinScale(20)).toBeGreaterThan(1)
    expect(getChestCoinScale(50)).toBeGreaterThan(getChestCoinScale(20))
  })

  it('only gives missing stickers from the boss edition', () => {
    const owned = bossStickerIds.slice(0, 9)
    const stickers = rollMany(10, owned).filter((chest) => chest.kind === 'sticker')
    expect(stickers.length).toBeGreaterThan(0)
    for (const chest of stickers) {
      expect(chest).toEqual({ kind: 'sticker', stickerId: bossStickerIds[9] })
    }
  })

  it('never gives a sticker once the boss edition is complete', () => {
    const chests = rollMany(10, bossStickerIds, 500)
    expect(chests.some((chest) => chest.kind === 'sticker')).toBe(false)
  })
})
