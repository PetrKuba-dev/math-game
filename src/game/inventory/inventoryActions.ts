import type { Inventory, InventoryItemId } from '../engine/gameTypes'

export function createEmptyInventory(): Inventory {
  return { hint: 0, skip: 0, potion: 0, boost: 0 }
}

export function addItem(inventory: Inventory, id: InventoryItemId, amount = 1): Inventory {
  return { ...inventory, [id]: inventory[id] + amount }
}

export function consumeItem(
  inventory: Inventory,
  id: InventoryItemId,
): Inventory | null {
  if (inventory[id] <= 0) return null
  return { ...inventory, [id]: inventory[id] - 1 }
}
