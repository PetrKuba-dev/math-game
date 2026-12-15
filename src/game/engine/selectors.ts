import { gameConfig } from '../../config/gameConfig'
import { isShopLevel } from '../economy/shopConfig'
import type { GameState, InventoryItemId } from './gameTypes'
import { canSimplify } from './simplifyTask'

export function canUseHint(state: GameState): boolean {
  return (
    state.phase === 'playing' &&
    state.inventory.hint > 0 &&
    state.task !== null &&
    canSimplify(state.task)
  )
}

export function canUseSkip(state: GameState): boolean {
  return state.phase === 'playing' && state.inventory.skip > 0 && state.task !== null
}

export function canUsePotion(state: GameState): boolean {
  return (
    (state.phase === 'playing' || state.phase === 'shop') &&
    state.inventory.potion > 0 &&
    state.hearts < gameConfig.hearts.max
  )
}

export function canUseBoost(state: GameState): boolean {
  return (
    state.phase === 'playing' &&
    state.inventory.boost > 0 &&
    state.boostRemainingMs === 0 &&
    state.task !== null &&
    state.boss === null
  )
}

export function canUseItem(state: GameState, id: InventoryItemId): boolean {
  switch (id) {
    case 'hint':
      return canUseHint(state)
    case 'skip':
      return canUseSkip(state)
    case 'potion':
      return canUsePotion(state)
    case 'boost':
      return canUseBoost(state)
  }
}

export function isItemDiscounted(
  state: Pick<GameState, 'shopDiscount'>,
  id: InventoryItemId,
): boolean {
  return state.shopDiscount?.itemId === id && state.shopDiscount.usesLeft > 0
}

export function getItemPrice(
  state: Pick<GameState, 'shopDiscount'>,
  id: InventoryItemId,
): number {
  const base = gameConfig.shop.prices[id]
  return isItemDiscounted(state, id)
    ? Math.max(1, Math.round(base * gameConfig.shop.discount.multiplier))
    : base
}

export function canBuyItem(state: GameState, id: InventoryItemId): boolean {
  if (state.phase !== 'shop') return false
  return state.coins >= getItemPrice(state, id)
}

export function getLevelWindow(level: number): number[] {
  const levels: number[] = []
  for (let offset = -3; offset <= 3; offset += 1) {
    const value = level + offset
    if (value >= 1) levels.push(value)
  }
  return levels
}

export function isCommercialLevel(level: number): boolean {
  return isShopLevel(level)
}

export { isShopLevel }
