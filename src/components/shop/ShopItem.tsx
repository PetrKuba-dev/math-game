import type { ShopItem as ShopItemModel } from '../../game/engine/gameTypes'
import { Button } from '../ui/Button'
import { ShopShelfSlot } from './ShopShelf'

interface ShopItemProps {
  item: ShopItemModel
  owned: number
  canAfford: boolean
  /** Final price (after discount). */
  price: number
  discounted?: boolean
  warning?: string | null
  onBuy: (button: HTMLButtonElement) => void
}

export function ShopItemCard({
  item,
  owned,
  canAfford,
  price,
  discounted = false,
  warning,
  onBuy,
}: ShopItemProps) {
  return (
    <ShopShelfSlot
      footer={
        <Button
          variant="success"
          className="min-w-24"
          disabled={!canAfford}
          onClick={(event) => onBuy(event.currentTarget)}
        >
          {discounted ? (
            <span className="flex items-center gap-2">
              <span className="text-sm line-through decoration-red-600 decoration-[3px] opacity-80">
                🪙 {item.price}
              </span>
              <span>🪙 {price}</span>
            </span>
          ) : (
            <>🪙 {price}</>
          )}
        </Button>
      }
    >
      <h3 className="relative self-start sm:self-center shop-sign px-5 py-2 text-center text-base font-bold leading-tight sm:text-lg">
        {item.name}
        {discounted && (
          <span className="shop-discount-tag absolute -right-10 -top-3 z-10 rotate-12 whitespace-nowrap px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-white sm:text-sm">
            SLEVA 50%
          </span>
        )}
      </h3>
      <div className="relative">
        <div className="text-5xl lg:text-6xl" aria-hidden>
          {item.icon}
        </div>
        <span
          aria-label={`Máš: ${owned}`}
          className="absolute right-0 -bottom-1 flex size-6 items-center justify-center rounded-full bg-arcade-yellow text-sm font-bold text-arcade-bg shadow-md"
        >
          {owned}
        </span>
      </div>
      {warning && (
        <p className="text-center text-sm font-semibold text-arcade-orange">
          {warning}
        </p>
      )}
    </ShopShelfSlot>
  )
}
