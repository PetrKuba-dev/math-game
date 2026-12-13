import { motion } from 'framer-motion'
import type { InventoryItemId } from '../../game/engine/gameTypes'
import type { INVENTORY_ITEMS } from './inventoryItems'

interface InventoryItemButtonProps {
  item: (typeof INVENTORY_ITEMS)[number]
  count: number
  usable: boolean
  onUse: (id: InventoryItemId) => void
}

/** Large icon-only button with a count badge. No text, for non-readers. */
export function InventoryItemButton({
  item,
  count,
  usable,
  onUse,
}: InventoryItemButtonProps) {
  return (
    <motion.button
      type="button"
      aria-label={`${item.name} (${count})`}
      title={item.name}
      disabled={!usable}
      whileTap={usable ? { scale: 0.9 } : undefined}
      whileHover={usable ? { y: -2 } : undefined}
      onClick={() => onUse(item.id)}
      className="cursor-pointer relative mx-auto flex aspect-square w-full max-w-24 items-center justify-center rounded-2xl disabled:cursor-not-allowed"
    >
      <span
        className={[
          `flex h-full w-full items-center justify-center rounded-2xl text-4xl ring-2 sm:text-5xl bg-linear-to-b ${item.tone}`,
          usable
            ? `shadow-lg`
            : 'bg-white/5 ring-white/10 opacity-55',
        ].join(' ')}
      >
        <motion.span
          className="leading-none"
          animate={usable ? { scale: [1, 1.08, 1] } : { scale: 1 }}
          transition={
            usable
              ? { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }
              : undefined
          }
        >
          {item.icon}
        </motion.span>
      </span>
      <span
        className={[
          'absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-xs font-bold tabular-nums shadow',
          count > 0
            ? 'bg-arcade-yellow text-[#3b210c]'
            : 'bg-[#3b210c] text-white/60',
        ].join(' ')}
      >
        {count}
      </span>
    </motion.button>
  )
}
