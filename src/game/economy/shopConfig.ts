import { gameConfig } from '../../config/gameConfig'
import type { InventoryItemId, ShopItem } from '../engine/gameTypes'

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: 'hint',
    name: 'Nápověda',
    description: 'Zjednoduší odpovídání (kalkulátor → 4 → 2 možnosti)',
    price: gameConfig.shop.prices.hint,
    icon: '💡',
  },
  {
    id: 'skip',
    name: 'Přeskočení',
    description: 'Přeskočí úkol bez ztráty života',
    price: gameConfig.shop.prices.skip,
    icon: '⏭️',
  },
  {
    id: 'boost',
    name: 'Zlatý boost',
    description: 'Dvojnásobná odměna po dobu 30 s',
    price: gameConfig.shop.prices.boost,
    icon: '⏱️',
  },
  {
    id: 'potion',
    name: 'Lektvar života',
    description: 'Doplní jedno srdce',
    price: gameConfig.shop.prices.potion,
    icon: '🧪',
  },
]

export function getShopItem(id: InventoryItemId): ShopItem {
  const item = SHOP_ITEMS.find((entry) => entry.id === id)
  if (!item) throw new Error(`Unknown shop item: ${id}`)
  return item
}

export function isShopLevel(completedLevel: number): boolean {
  return (
    completedLevel > 0 && completedLevel % gameConfig.shop.everyLevels === 0
  )
}
