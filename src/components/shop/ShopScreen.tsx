import { motion } from 'framer-motion'
import type { GameState, InventoryItemId } from '../../game/engine/gameTypes'
import { canBuyItem, getItemPrice, isItemDiscounted } from '../../game/engine/selectors'
import { SHOP_ITEMS } from '../../game/economy/shopConfig'
import { getTotalProgress } from '../../game/stickers/collection'
import { setCoinAnchor } from '../coins/coinFx'
import { CoinWallet } from '../coins/CoinWallet'
import { Button } from '../ui/Button'
import { HeartsDisplay } from '../game/HeartsDisplay'
import { AlbumButton } from '../stickers/AlbumButton'
import { ExitGameButton } from '../ui/ExitGameButton'
import { SoundToggle } from '../ui/SoundToggle'
import { ShopItemCard } from './ShopItem'
import { ShopShelf, ShopShelfRow } from './ShopShelf'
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
    <div className="relative shop-room min-h-dvh w-full overflow-x-hidden">
      <div className="relative z-10 lg:absolute lg:right-0 top-0 flex items-center justify-end gap-2 mx-4 lg:mx-6 mt-4 lg:mt-6">
        <AlbumButton
            owned={progress.owned}
            total={progress.total}
            variant="dark"
            onClick={onOpenAlbum}
        />
        <SoundToggle 
          variant="dark"
          enabled={state.soundEnabled} 
          onToggle={onToggleSound} />
        <ExitGameButton
          variant="dark"
          onExit={onExitGame}
          disabled={state.stickerReveal !== null}
        />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative mx-auto flex min-h-dvh w-full max-w-[1440px] flex-col gap-4 p-4 sm:gap-6 sm:p-6"
      >

      <div className="relative z-1 flex gap-4 sm:gap-6 justify-between items-none lg:items-end flex-col lg:flex-row">
        <div className="flex gap-4 sm:gap-6 justify-between flex-col">
          <div className="w-full bg-arcade-bg/90 glow-soft rounded-3xl px-6 py-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-arcade-yellow sm:text-3xl">
                  🛒 Obchod
                </h1>
                <p className="mt-1 text-sm text-white/70 sm:text-base">
                  Level {state.level} dokončen — vyber odměny!
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-3xl pt-2">
              <HeartsDisplay hearts={state.hearts} />
            </div>
          </div>
          <ShopShelf title="🎒 Předměty">
            <ShopShelfRow>
              {SHOP_ITEMS.map((item) => {
                const warning = null
                return (
                  <ShopItemCard
                    key={item.id}
                    item={item}
                    owned={state.inventory[item.id]}
                    canAfford={canBuyItem(state, item.id)}
                    price={getItemPrice(state, item.id)}
                    discounted={isItemDiscounted(state, item.id)}
                    warning={warning}
                    onBuy={(el) => {
                      setCoinAnchor(el)
                      onBuy(item.id)
                    }}
                  />
                )
              })}
            </ShopShelfRow>
          </ShopShelf>

        </div>
        <div className="lg:mt-16">
          <StickerShopOffer
            offer={state.shopOffer}
            coins={state.coins}
            collection={state.collection}
            buyingDisabled={state.stickerReveal !== null}
            onBuy={(stickerId, el) => {
              setCoinAnchor(el)
              onBuySticker(stickerId)
            }}
            onOpenAlbum={onOpenAlbum}
          />
        </div>
      </div>

        <div className="relative z-1 bottom-0 mt-auto flex flex-col gap-3 border-t border-white/10 bg-[#1f0a4a]/95 py-3 backdrop-blur-sm sm:static sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:border-0 sm:bg-transparent sm:py-0 sm:backdrop-blur-none pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-0">
          <CoinWallet coins={state.coins} variant="floor" className="mx-auto sm:mx-0" />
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
    </div>
  )
}
