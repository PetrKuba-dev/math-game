import type { CollectionState } from '../../game/engine/gameTypes'
import { getTotalProgress } from '../../game/stickers/collection'
import {
  getEdition,
  getSticker,
} from '../../game/stickers/stickerCatalog'
import { Button } from '../ui/Button'
import { StickerImage } from '../stickers/StickerImage'

interface StickerShopOfferProps {
  offer: string[]
  coins: number
  collection: CollectionState
  buyingDisabled: boolean
  onBuy: (stickerId: string) => void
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
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold text-arcade-cyan sm:text-2xl">
          ✨ Samolepky
        </h2>
        <Button size="sm" variant="ghost" onClick={onOpenAlbum}>
          📒 Album
        </Button>
      </div>

      {offer.length === 0 ? (
        <div className="rounded-3xl bg-white/10 px-4 py-6 text-center glow-soft">
          <div className="mb-2 text-3xl">{completeCollection ? '🎉' : '🔒'}</div>
          <p className="text-lg font-semibold">
            {completeCollection
              ? 'Máš všechno! 🎉'
              : 'Další samolepky přijdou v dalším obchodě'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          {offer.map((stickerId) => {
            const sticker = getSticker(stickerId)
            if (!sticker) return null
            const edition = getEdition(sticker.editionId)
            const owned = collection.ownedStickerIds.includes(stickerId)
            const canAfford = coins >= sticker.price

            return (
              <div
                key={stickerId}
                data-shop-sticker={stickerId}
                className={[
                  'flex flex-col rounded-3xl bg-white/10 p-4 glow-soft sm:p-5',
                  owned ? 'ring-2 ring-arcade-green' : '',
                ].join(' ')}
              >
                <div className="flex items-start gap-3 sm:flex-col sm:items-center sm:gap-2">
                  <StickerImage
                    src={sticker.image}
                    alt={sticker.name}
                    className="size-16 shrink-0 sm:size-24"
                  />
                  <div className="min-w-0 flex-1 text-left sm:text-center">
                    <h3 className="text-lg font-bold sm:text-xl">
                      {sticker.name}
                    </h3>
                    <p className="mt-1 text-sm text-white/70">
                      {edition?.name ?? ''}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-lg font-bold text-arcade-yellow">
                    🪙 {sticker.price}
                  </span>
                  {owned && (
                    <span className="text-sm font-semibold text-arcade-green">
                      Získáno ✓
                    </span>
                  )}
                </div>
                <Button
                  className="mt-4 w-full"
                  variant="success"
                  disabled={owned || !canAfford || buyingDisabled}
                  onClick={() => onBuy(stickerId)}
                >
                  {owned ? 'Získáno' : 'Koupit'}
                </Button>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
