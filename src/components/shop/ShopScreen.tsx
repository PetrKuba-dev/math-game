import { motion } from 'framer-motion'
import type { GameState, InventoryItemId } from '../../game/engine/gameTypes'
import { canBuyItem } from '../../game/engine/selectors'
import { SHOP_ITEMS } from '../../game/economy/shopConfig'
import { getTotalProgress } from '../../game/stickers/collection'
import { Button } from '../ui/Button'
import { CoinsDisplay } from '../game/CoinsDisplay'
import { HeartsDisplay } from '../game/HeartsDisplay'
import { AlbumButton } from '../stickers/AlbumButton'
import { ExitGameButton } from '../ui/ExitGameButton'
import { SoundToggle } from '../ui/SoundToggle'
import { ShopItemCard } from './ShopItem'
import { StickerShopOffer } from './StickerShopOffer'

interface ShopScreenProps {
  state: GameState
  onBuy: (id: InventoryItemId) => void
  onBuySticker: (stickerId: string) => void
  onContinue: () => void
  onToggleSound: () => void
  onExitGame: () => void
  onOpenAlbum: () => void
}

export function ShopScreen({
  state,
  onBuy,
  onBuySticker,
  onContinue,
  onToggleSound,
  onExitGame,
  onOpenAlbum,
}: ShopScreenProps) {
  const progress = getTotalProgress(state.collection)

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col gap-4 p-4 sm:gap-6 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-arcade-yellow sm:text-3xl">
            🛒 Obchod
          </h1>
          <p className="mt-1 text-sm text-white/70 sm:text-base">
            Level {state.level} dokončen — vyber odměny!
          </p>
        </div>
        <div className="flex items-center gap-2">
          <AlbumButton
            owned={progress.owned}
            total={progress.total}
            onClick={onOpenAlbum}
          />
          <SoundToggle enabled={state.soundEnabled} onToggle={onToggleSound} />
          <ExitGameButton
            onExit={onExitGame}
            disabled={state.stickerReveal !== null}
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 rounded-3xl bg-black/25 px-4 py-3 sm:px-5 sm:py-4">
        <HeartsDisplay hearts={state.hearts} />
        <CoinsDisplay coins={state.coins} />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        {SHOP_ITEMS.map((item) => {
          const warning = null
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

      <StickerShopOffer
        offer={state.shopOffer}
        coins={state.coins}
        collection={state.collection}
        buyingDisabled={state.stickerReveal !== null}
        onBuy={onBuySticker}
        onOpenAlbum={onOpenAlbum}
      />

      <div className="sticky bottom-0 mt-auto flex flex-col gap-3 border-t border-white/10 bg-[#1a0b3c]/95 py-3 backdrop-blur-sm sm:static sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:border-0 sm:bg-transparent sm:py-0 sm:backdrop-blur-none pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-0">
        <Button
          size="lg"
          className="w-full sm:w-auto"
          disabled={state.stickerReveal !== null}
          onClick={onContinue}
        >
          Pokračovat
        </Button>
      </div>
    </motion.div>
  )
}
