import { gameConfig } from '../../config/gameConfig'
import { isShopLevel } from '../economy/shopConfig'
import type { GameState, InventoryItemId } from './gameTypes'

export function canUseHint(state: GameState): boolean {
  return (
    state.phase === 'playing' &&
    state.inventory.hint > 0 &&
    !state.hintUsedOnTask &&
    state.task !== null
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

export function canUseItem(state: GameState, id: InventoryItemId): boolean {
  switch (id) {
    case 'hint':
      return canUseHint(state)
    case 'skip':
      return canUseSkip(state)
    case 'potion':
      return canUsePotion(state)
  }
}

export function canBuyItem(state: GameState, id: InventoryItemId): boolean {
  if (state.phase !== 'shop') return false
  const price = gameConfig.shop.prices[id]
  return state.coins >= price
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
