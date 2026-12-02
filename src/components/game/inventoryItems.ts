import type { InventoryItemId } from '../../game/engine/gameTypes'

export const INVENTORY_ITEMS: {
  id: InventoryItemId
  name: string
  icon: string
}[] = [
  { id: 'hint', name: 'Nápověda', icon: '💡' },
  { id: 'skip', name: 'Přeskočení', icon: '⏭️' },
  { id: 'potion', name: 'Lektvar', icon: '🧪' },
]
