import { forwardRef } from 'react'
import type { Sticker } from '../../game/engine/gameTypes'
import { Button } from '../ui/Button'
import { StickerImage } from './StickerImage'

interface StickerSlotProps {
  sticker: Sticker
  index: number
  owned: boolean
  pinned: boolean
  forceHidden?: boolean
  onPin: () => void
  onUnpin: () => void
}

export const StickerSlot = forwardRef<HTMLDivElement, StickerSlotProps>(
  function StickerSlot(
    { sticker, index, owned, pinned, forceHidden = false, onPin, onUnpin },
    ref,
  ) {
    const showOwned = owned && !forceHidden

    return (
      <div
        ref={ref}
        data-sticker-slot={sticker.id}
        className={[
          'flex flex-col items-center gap-1 rounded-2xl p-2',
          showOwned ? 'bg-white/15' : 'bg-black/20',
          pinned ? 'ring-2 ring-arcade-yellow' : '',
        ].join(' ')}
      >
        <div className="relative flex size-16 items-center justify-center sm:size-20">
          <StickerImage
            src={sticker.image}
            alt={sticker.name}
            silhouette={!showOwned}
            className="size-full"
          />
          {!showOwned && (
            <span className="absolute text-lg font-bold text-white/50">
              {index + 1}
            </span>
          )}
          {pinned && (
            <span className="absolute -right-1 -top-1 text-sm" aria-hidden>
              📌
            </span>
          )}
        </div>
        <div
          className={[
            'w-full truncate text-center text-xs font-semibold sm:text-sm',
            showOwned ? 'text-white' : 'text-white/40',
          ].join(' ')}
        >
          {showOwned ? sticker.name : '???'}
        </div>
        {showOwned && (
          <Button
            size="sm"
            variant={pinned ? 'secondary' : 'ghost'}
            className="mt-1 w-full px-2 py-1 text-xs"
            onClick={pinned ? onUnpin : onPin}
          >
            {pinned ? '📌 Připnuto' : 'Připnout'}
          </Button>
        )}
      </div>
    )
  },
)
