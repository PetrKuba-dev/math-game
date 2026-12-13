import type { GameState, InventoryItemId } from '../../game/engine/gameTypes'
import { canUseItem } from '../../game/engine/selectors'
import { ShopPlank } from '../shop/ShopShelf'
import { InventoryItemButton } from './InventoryItemButton'
import { INVENTORY_ITEMS } from './inventoryItems'

interface InventoryPanelProps {
  state: GameState
  onUse: (id: InventoryItemId) => void
}

const ROWS = [INVENTORY_ITEMS.slice(0, 2), INVENTORY_ITEMS.slice(2, 4)]

export function InventoryPanel({ state, onUse }: InventoryPanelProps) {
  return (
    <aside className="hidden w-full self-start lg:block lg:w-56">
      <section className="shop-shelf-unit">
        <div className="mb-3 flex justify-center">
          <h2
            className="shop-sign px-4 py-1.5 text-xl font-bold"
            aria-label="Inventář"
          >
            🎒Inventář
          </h2>
        </div>
        <div className="shop-shelf-back overflow-hidden px-2 pt-4">
          {ROWS.map((row, index) => (
            <div key={index} className="flex flex-col">
              <div className="grid grid-cols-2 gap-2 px-1 pb-3">
                {row.map((item) => (
                  <InventoryItemButton
                    key={item.id}
                    item={item}
                    count={state.inventory[item.id]}
                    usable={canUseItem(state, item.id)}
                    onUse={onUse}
                  />
                ))}
              </div>
              <ShopPlank />
              <div className="h-3" />
            </div>
          ))}
        </div>
      </section>
    </aside>
  )
}
