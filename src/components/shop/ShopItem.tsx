import type { ShopItem as ShopItemModel } from '../../game/engine/gameTypes'
import { Button } from '../ui/Button'

interface ShopItemProps {
  item: ShopItemModel
  owned: number
  canAfford: boolean
  warning?: string | null
  onBuy: () => void
}

export function ShopItemCard({
  item,
  owned,
  canAfford,
  warning,
  onBuy,
}: ShopItemProps) {
  return (
    <div className="flex flex-col rounded-3xl bg-white/10 p-4 glow-soft sm:p-5">
      <div className="flex items-start gap-3 sm:flex-col sm:gap-0">
        <div className="text-3xl sm:text-4xl">{item.icon}</div>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-bold sm:mt-2 sm:text-xl">{item.name}</h3>
          <p className="mt-1 text-sm text-white/70">{item.description}</p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span className="text-arcade-yellow font-bold text-lg">🪙 {item.price}</span>
        <span className="text-sm text-white/70">Máš: {owned}</span>
      </div>
      {warning && (
        <p className="mt-2 text-sm text-arcade-orange">{warning}</p>
      )}
      <Button
        className="mt-4 w-full"
        variant="success"
        disabled={!canAfford}
        onClick={onBuy}
      >
        Koupit
      </Button>
    </div>
  )
}
