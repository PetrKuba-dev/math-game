import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useId } from 'react'
import type { GameState, InventoryItemId } from '../../game/engine/gameTypes'
import { canUseItem } from '../../game/engine/selectors'
import { ShopPlank } from '../shop/ShopShelf'
import { Button } from '../ui/Button'
import { InventoryItemButton } from './InventoryItemButton'
import { INVENTORY_ITEMS } from './inventoryItems'

interface InventoryDrawerProps {
  state: GameState
  open: boolean
  onOpenChange: (open: boolean) => void
  onUse: (id: InventoryItemId) => void
}

export function InventoryDrawer({
  state,
  open,
  onOpenChange,
  onUse,
}: InventoryDrawerProps) {
  const panelId = useId()

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onOpenChange(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onOpenChange])

  const handleUse = (id: InventoryItemId) => {
    onUse(id)
    onOpenChange(false)
  }

  return (
    <div className="lg:hidden">
      <AnimatePresence>
        {open && (
          <motion.button
            type="button"
            aria-label="Zavřít inventář"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-black/50"
            onClick={() => onOpenChange(false)}
          />
        )}
      </AnimatePresence>

      <div className="fixed inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom)]">
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id={panelId}
              role="dialog"
              aria-label="Inventář"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="rounded-t-3xl border-t border-white/10 bg-[#1a0b3c] px-4 pb-3 pt-4 shadow-2xl"
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-bold text-arcade-cyan">Inventář</h2>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label="Zavřít"
                  onClick={() => onOpenChange(false)}
                >
                  ❌
                </Button>
              </div>
              <div className="shop-shelf-unit">
                <div className="shop-shelf-back overflow-hidden px-2 pt-4">
                  <div className="grid grid-cols-4 gap-2 px-1 pb-3">
                    {INVENTORY_ITEMS.map((item) => (
                      <InventoryItemButton
                        key={item.id}
                        item={item}
                        count={state.inventory[item.id]}
                        usable={canUseItem(state, item.id)}
                        onUse={handleUse}
                      />
                    ))}
                  </div>
                  <ShopPlank />
                  <div className="h-3" />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="border-t border-white/10 bg-[#1a0b3c]/95 px-3 py-2 backdrop-blur-sm">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            className="flex w-full items-center justify-between gap-3 rounded-2xl bg-white/10 px-4 py-3 font-semibold transition active:scale-[0.98]"
            onClick={() => onOpenChange(!open)}
          >
            <span className="text-arcade-cyan">
              {open ? 'Zavřít inventář' : 'Inventář'}
            </span>
            <span className="flex flex-wrap items-center justify-end gap-x-2 gap-y-1 text-sm text-white/90">
              {INVENTORY_ITEMS.map((item) => (
                <span key={item.id} className="tabular-nums">
                  {item.icon}×{state.inventory[item.id]}
                </span>
              ))}
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}
