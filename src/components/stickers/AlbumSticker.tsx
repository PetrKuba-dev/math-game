import { AnimatePresence, motion } from 'framer-motion'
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
  onPin: (stickerId: string | null) => void
}

export const AlbumSticker = forwardRef<HTMLDivElement, AlbumStickerProps>(
  function AlbumSticker(
    {
      sticker,
      placement,
      owned,
      pinned,
      selected,
      interactive,
      onSelect,
      onPin,
    },
    ref,
  ) {
    const popoverBelow = placement.y < 35

    return (
      <div
        ref={ref}
        data-sticker-slot={sticker.id}
        className={[
          'absolute aspect-square',
          selected ? 'z-30' : 'z-10',
        ].join(' ')}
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
            className="album-sticker-shadow block size-full transition-transform duration-150 hover:scale-105 active:scale-95"
            onClick={(event) => {
              event.stopPropagation()
              onSelect(selected ? null : sticker.id)
            }}
          >
            <StickerImage
              src={sticker.image}
              alt={sticker.name}
              className="size-full"
            />
          </button>
        ) : (
          <div className="album-slot relative flex size-full items-center justify-center rounded-[22%]">
            <StickerImage
              src={sticker.image}
              alt=""
              silhouette
              className="absolute inset-[8%] size-[84%] opacity-[0.12]!"
            />
            <span className="relative text-[max(14px,6cqw)] font-bold text-[#8a6d45]/70">
              ?
            </span>
          </div>
        )}

        {owned && pinned && (
          <span
            className="pointer-events-none absolute -right-[12%] -top-[14%] text-[max(14px,5cqw)] drop-shadow"
            aria-hidden
          >
            📌
          </span>
        )}

        <AnimatePresence>
          {owned && selected && (
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ type: 'spring', stiffness: 420, damping: 26 }}
              className="absolute inset-0 z-40"
              style={{ rotate: -placement.rotate }}
              onClick={(event) => event.stopPropagation()}
            >
              <div
                className={[
                  'absolute left-1/2 flex w-max max-w-40 -translate-x-1/2 flex-col items-center gap-1.5 rounded-2xl bg-arcade-bg px-3 py-2 text-center text-white shadow-xl ring-2 ring-arcade-yellow/70',
                  popoverBelow ? 'top-full mt-1' : 'bottom-full mb-1',
                ].join(' ')}
              >
                <span className="text-sm font-bold leading-tight">
                  {sticker.name}
                </span>
                <button
                  type="button"
                  className={[
                    'rounded-xl px-3 py-1 text-xs font-semibold transition active:scale-95',
                    pinned
                      ? 'bg-arcade-purple text-white'
                      : 'bg-arcade-pink text-white',
                  ].join(' ')}
                  onClick={() => {
                    onPin(pinned ? null : sticker.id)
                    onSelect(null)
                  }}
                >
                  {pinned ? '📌 Odepnout' : '📌 Připnout'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  },
)
