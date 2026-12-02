import { motion } from 'framer-motion'
import type { GameState, InventoryItemId } from '../../game/engine/gameTypes'
import { canUseItem } from '../../game/engine/selectors'
import { Button } from '../ui/Button'
import { INVENTORY_ITEMS } from './inventoryItems'

interface InventoryPanelProps {
  state: GameState
  onUse: (id: InventoryItemId) => void
}

export function InventoryPanel({ state, onUse }: InventoryPanelProps) {
  return (
    <aside className="hidden w-full flex-col gap-3 rounded-3xl bg-black/25 p-4 glow-soft lg:flex lg:w-56">
      <h2 className="text-center text-lg font-bold text-arcade-cyan">Inventář</h2>
      {INVENTORY_ITEMS.map((item) => {
        const count = state.inventory[item.id]
        const usable = canUseItem(state, item.id)
        return (
          <motion.div
            key={item.id}
            layout
            className={[
              'rounded-2xl border border-white/10 bg-white/5 p-3',
              count === 0 ? 'opacity-50' : '',
            ].join(' ')}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-2xl">{item.icon}</div>
                <div className="text-sm font-semibold">{item.name}</div>
              </div>
              <div className="text-xl font-bold text-arcade-yellow">×{count}</div>
            </div>
            <Button
              size="sm"
              variant="ghost"
              className="mt-2 w-full"
              disabled={!usable}
              onClick={() => onUse(item.id)}
            >
              Použít
            </Button>
          </motion.div>
        )
      })}
    </aside>
  )
}
