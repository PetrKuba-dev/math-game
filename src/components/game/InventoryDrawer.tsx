import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useId } from 'react'
import type { GameState, InventoryItemId } from '../../game/engine/gameTypes'
import { canUseItem } from '../../game/engine/selectors'
import { Button } from '../ui/Button'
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
                  ✕
                </Button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {INVENTORY_ITEMS.map((item) => {
                  const count = state.inventory[item.id]
                  const usable = canUseItem(state, item.id)
                  return (
                    <div
                      key={item.id}
                      className={[
                        'flex flex-col items-center rounded-2xl border border-white/10 bg-white/5 p-3 text-center',
                        count === 0 ? 'opacity-50' : '',
                      ].join(' ')}
                    >
                      <div className="text-2xl">{item.icon}</div>
                      <div className="mt-1 text-xs font-semibold leading-tight">
                        {item.name}
                      </div>
                      <div className="mt-1 text-sm font-bold text-arcade-yellow">
                        ×{count}
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="mt-2 w-full px-2"
                        disabled={!usable}
                        onClick={() => handleUse(item.id)}
                      >
                        Použít
                      </Button>
                    </div>
                  )
                })}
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
            <span className="flex items-center gap-3 text-sm text-white/90">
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
