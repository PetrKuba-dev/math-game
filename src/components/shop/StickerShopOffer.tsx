import type { CollectionState } from '../../game/engine/gameTypes'
import { getTotalProgress } from '../../game/stickers/collection'
import {
  getEdition,
  getSticker,
} from '../../game/stickers/stickerCatalog'
import { Button } from '../ui/Button'
import { RatingStars } from '../stickers/RatingStars'
import { StickerImage } from '../stickers/StickerImage'
import {
  ShopPlank,
  ShopShelf,
  ShopShelfRow,
  ShopShelfSlot,
} from './ShopShelf'

interface StickerShopOfferProps {
  offer: string[]
  coins: number
  collection: CollectionState
  buyingDisabled: boolean
  onBuy: (stickerId: string, button: HTMLButtonElement) => void
  onOpenAlbum: () => void
}

export function StickerShopOffer({
  offer,
  coins,
  collection,
  buyingDisabled,
  onBuy,
  onOpenAlbum,
}: StickerShopOfferProps) {
  const total = getTotalProgress(collection)
  const completeCollection = total.owned === total.total && total.total > 0

  return (
    <ShopShelf
      title="✨ Samolepky"
      action={
        <Button size="sm" variant="ghost" onClick={onOpenAlbum}>
          📒 Album
        </Button>
      }
    >
      {offer.length === 0 ? (
        <>
          <div className="flex flex-col items-center px-4 py-6 text-center">
            <div className="mb-2 text-3xl">
              {completeCollection ? '🎉' : '🔒'}
            </div>
            <p className="text-lg font-semibold">
              {completeCollection
                ? 'Máš všechno! 🎉'
                : 'Další samolepky přijdou v dalším obchodě'}
            </p>
          </div>
          <ShopPlank />
        </>
      ) : (
        <ShopShelfRow size="3">
          {offer.map((stickerId) => {
            const sticker = getSticker(stickerId)
            if (!sticker) return null
            const edition = getEdition(sticker.editionId)
            const owned = collection.ownedStickerIds.includes(stickerId)
            const canAfford = coins >= sticker.price

            return (
              <ShopShelfSlot
                key={stickerId}
                rootProps={{ 'data-shop-sticker': stickerId }}
                  footer={
                    <Button
                      variant="success"
                      className="min-w-24"
                      aria-label={
                        owned
                          ? 'Samolepka už je získaná'
                          : `Koupit samolepku za ${sticker.price} mincí`
                      }
                      disabled={owned || !canAfford || buyingDisabled}
                      onClick={(event) => onBuy(stickerId, event.currentTarget)}
                    >
                      {owned ? 'Získáno ✓' : `🪙 ${sticker.price}`}
                    </Button>
                  }
                >
                  <RatingStars rating={sticker.rating} className="mb-1" />
                  <div className="relative">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-white/10 rounded-full blur-xl">
                    </div>
                    <StickerImage
                      src={sticker.image}
                      alt=""
                      // silhouette={true}
                      className={`size-32 shrink-0 opacity-50 lg:size-36 ${owned ? 'brightness-100' : 'brightness-0'} transition-all duration-300 delay-1000`}
                    />
                  </div>
                  {edition && (

                    <div 
                      className="rounded-full flex items-center justify-center w-10 h-10"
                      style={{ backgroundColor: edition.color }}
                      >
                      <span
                        className="text-xl pb-0.5"
                      >
                        {edition.icon}
                      </span>
                    </div>
                  )}
              </ShopShelfSlot>
            )
          })}
        </ShopShelfRow>
      )}
    </ShopShelf>
  )
}
