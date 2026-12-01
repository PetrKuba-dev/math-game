import { motion } from 'framer-motion'
import { gameConfig } from '../../config/gameConfig'
import type { GameState, InventoryItemId } from '../../game/engine/gameTypes'
import { canBuyItem, canUsePotion } from '../../game/engine/selectors'
import { SHOP_ITEMS } from '../../game/economy/shopConfig'
import { Button } from '../ui/Button'
import { CoinsDisplay } from '../game/CoinsDisplay'
import { HeartsDisplay } from '../game/HeartsDisplay'
import { SoundToggle } from '../ui/SoundToggle'
import { ShopItemCard } from './ShopItem'

interface ShopScreenProps {
  state: GameState
  onBuy: (id: InventoryItemId) => void
  onUsePotion: () => void
  onContinue: () => void
  onToggleSound: () => void
}

export function ShopScreen({
  state,
  onBuy,
  onUsePotion,
  onContinue,
  onToggleSound,
}: ShopScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto flex h-full w-full max-w-5xl flex-col gap-6 p-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-arcade-yellow">🛒 Obchod</h1>
          <p className="text-white/70">Level {state.level} dokončen — vyber odměny!</p>
        </div>
        <SoundToggle enabled={state.soundEnabled} onToggle={onToggleSound} />
      </div>

      <div className="flex items-center justify-between gap-4 rounded-3xl bg-black/25 px-5 py-4">
        <HeartsDisplay hearts={state.hearts} />
        <CoinsDisplay coins={state.coins} />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {SHOP_ITEMS.map((item) => {
          const warning =
            item.id === 'potion' && state.hearts >= gameConfig.hearts.max
              ? 'Teď ho nepotřebuješ — můžeš ho koupit do zásoby.'
              : null
          return (
            <ShopItemCard
              key={item.id}
              item={item}
              owned={state.inventory[item.id]}
              canAfford={canBuyItem(state, item.id)}
              warning={warning}
              onBuy={() => onBuy(item.id)}
            />
          )
        })}
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="ghost"
          disabled={!canUsePotion(state)}
          onClick={onUsePotion}
        >
          Použít lektvar
        </Button>
        <Button size="lg" onClick={onContinue}>
          Pokračovat
        </Button>
      </div>
    </motion.div>
  )
}
