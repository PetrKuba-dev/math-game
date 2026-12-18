import { forwardRef } from 'react'
import type { Sticker } from '../../game/engine/gameTypes'
import {
  ALBUM_STICKER_SIZE,
  type StickerPlacement,
} from '../../game/stickers/albumLayout'
import { StickerImage } from './StickerImage'

interface AlbumStickerProps {
  sticker: Sticker
  placement: StickerPlacement
  owned: boolean
  pinned: boolean
  selected: boolean
  interactive: boolean
  onSelect: (stickerId: string | null) => void
}

/**
 * Grid tile of one sticker. It only ever shows the small thumbnail and its
 * geometry never changes; the enlarged view is `AlbumStickerDetail`.
 */
export const AlbumSticker = forwardRef<HTMLDivElement, AlbumStickerProps>(
  function AlbumSticker(
    { sticker, placement, owned, pinned, selected, interactive, onSelect },
    ref,
  ) {
    return (
      <div
        ref={ref}
        data-sticker-slot={sticker.id}
        className="absolute z-10 aspect-square"
        style={{
          left: `${placement.x}%`,
          top: `${placement.y}%`,
          width: `${ALBUM_STICKER_SIZE * placement.scale}%`,
          transform: `translate(-50%, -50%) rotate(${placement.rotate}deg)`,
        }}
      >
        {owned ? (
          <button
            type="button"
            aria-label={`${sticker.name}${pinned ? ' (připnuto)' : ''}`}
            aria-expanded={selected}
            disabled={!interactive}
            className={`cursor-pointer album-sticker-shadow block size-full transition-transform duration-150 hover:scale-105 active:scale-95 ${selected ? 'invisible' : ''}`}
            onClick={(event) => {
              event.stopPropagation()
              onSelect(sticker.id)
            }}
          >
            <StickerImage
              src={sticker.thumbnail}
              className={`size-full ${pinned ? 'sticker-pinned' : ''}`}
            />
          </button>
        ) : (
          <button
            type="button"
            aria-label="Neznámá samolepka"
            aria-expanded={selected}
            disabled={!interactive}
            className={`cursor-pointer relative flex size-full items-center justify-center rounded-[22%] transition-transform duration-150 hover:scale-105 active:scale-95 ${selected ? 'invisible' : ''}`}
            onClick={(event) => {
              event.stopPropagation()
              onSelect(sticker.id)
            }}
          >
            <StickerImage
              src={sticker.thumbnail}
              alt=""
              silhouette
              className="absolute size-[90%] sticker-silhouette transition-opacity duration-150 opacity-[0.3]!"
            />
            <span className="relative font-bold text-[max(14px,6cqw)]">?</span>
          </button>
        )}
      </div>
    )
  },
)
