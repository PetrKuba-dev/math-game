import type { InventoryItemId } from '../../game/engine/gameTypes'

export const INVENTORY_ITEMS: {
  id: InventoryItemId
  name: string
  icon: string
  /** Full Tailwind classes (no dynamic composition) for the icon backdrop. */
  tone: string
}[] = [
  {
    id: 'hint',
    name: 'Nápověda',
    icon: '💡',
    tone: 'from-yellow-300/60 to-yellow-500/20 ring-yellow-300/70',
  },
  {
    id: 'skip',
    name: 'Přeskočení',
    icon: '⏭️',
    tone: 'from-sky-300/60 to-sky-500/20 ring-sky-300/70',
  },
  {
    id: 'boost',
    name: 'Zlatý boost',
    icon: '⏱️',
    tone: 'from-orange-300/60 to-orange-500/20 ring-orange-300/70',
  },
  {
    id: 'potion',
    name: 'Lektvar',
    icon: '🧪',
    tone: 'from-emerald-300/60 to-emerald-500/20 ring-emerald-300/70',
  },
]
