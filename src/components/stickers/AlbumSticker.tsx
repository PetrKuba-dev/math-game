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
          'absolute aspect-square transition-[transform, opacity] duration-300',
          selected ? 'z-30 bg-arcade-bg-paper/90 pl-10 pt-20 pb-5 rounded-2xl' : 'z-10',
        ].join(' ')}
        style={{
          left: selected ? '50%' : `${placement.x}%`,
          top: selected ? '50%' : `${placement.y}%`,
          width: selected ? '100%' : `${ALBUM_STICKER_SIZE * placement.scale}%`,
          transform: selected ? 'translate(-50%, -50%) rotate(0deg)' : `translate(-50%, -50%) rotate(${placement.rotate}deg)`,
        }}
      >
        {owned ? (
          <button
            type="button"
            aria-label={`${sticker.name}${pinned ? ' (připnuto)' : ''}`}
            aria-expanded={selected}
            disabled={!interactive}
            className={`cursor-pointer album-sticker-shadow block size-full transition-transform duration-150 ${!selected ? 'hover:scale-105 active:scale-95'  : ''}}`}
            onClick={(event) => {
              event.stopPropagation()
              onSelect(selected ? null : sticker.id)
            }}
          >
            <StickerImage
              src={sticker.image}
              // alt={sticker.name}
              className={`size-full ${pinned && !selected ? 'sticker-pinned' : ''}`}
            />
          </button>
        ) : (
          <button
            type="button"
            aria-label="Neznámá samolepka"
            aria-expanded={selected}
            disabled={!interactive}
            className={`cursor-pointer relative flex size-full items-center justify-center rounded-[22%] transition-transform duration-150 ${!selected ? 'hover:scale-105 active:scale-95' : ''}`}
            onClick={(event) => {
              event.stopPropagation()
              onSelect(selected ? null : sticker.id)
            }}
          >
            <StickerImage
              src={sticker.image}
              alt=""
              silhouette
              className={`absolute size-[90%] sticker-silhouette transition-opacity duration-150 ${selected ? 'opacity-[0.8]!' : 'opacity-[0.3]!'}`}
            />
            <span className={`relative font-bold ${selected ? 'text-white text-[max(14px,8cqw)]' : 'text-[max(14px,6cqw)]'}`}>
              ?
            </span>
          </button>
        )}

        {/* {owned && pinned && !selected && (
          <span
            className="pointer-events-none absolute -right-[12%] -top-[14%] text-[max(14px,5cqw)] drop-shadow"
            aria-hidden
          >
            📌
          </span>
        )} */}

        <AnimatePresence>
          {selected && (
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{
                opacity: 1,
                scale: 1,
                transition: { type: 'spring', stiffness: 420, damping: 26, delay: 0.2 },
              }}
              exit={{
                opacity: 0,
                scale: 0.85,
                transition: { type: 'spring', stiffness: 420, damping: 26 },
              }}
              className="absolute inset-0 z-40 h-fit"
              onClick={(event) => event.stopPropagation()}
            >
              <div
                className={[
                  'relative mt-2 left-2 h-fit flex w-max max-w-40 flex-col items-center gap-1.5 rounded-2xl bg-arcade-bg px-3 py-2 text-center text-white shadow-xl ring-2 ring-arcade-yellow/70',
                  popoverBelow ? 'top-full mt-1' : 'bottom-full mb-1',
                ].join(' ')}
              >

                <span className="text-base font-semibold">
                  {owned ? sticker.name : '?'}
                </span>
                <div className="flex items-center gap-1 -mt-1">
                  {Array.from({ length: 3 }).map((_, index) => {
                    return (
                      <span
                        key={index}
                        aria-hidden
                        className={
                          index < sticker.rating
                            ? 'text-arcade-yellow drop-shadow-[0_2px_2px_rgba(0,0,0,0.55)]'
                            : 'text-white/20'
                        }
                        style={{
                          fontSize: '12px',
                        }}
                      >
                        ⭐
                      </span>
                    )
                  })}
                </div>

                {owned ? (
                  <button
                    type="button"
                    className={[
                      'cursor-pointer rounded-xl px-3 py-1 text-xs font-semibold transition active:scale-95',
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
                ) : (
                  <span className="text-xs font-semibold text-arcade-yellow">
                    🪙 {sticker.price}
                  </span>
                )}
              </div>
              <div className="absolute top-2 right-2 rounded-xl bg-arcade-bg/10">
                <button
                    type="button"
                    className="cursor-pointer text-xs font-semibold transition active:scale-95 px-3 py-2"
                    onClick={() => {
                      onSelect(null)
                    }}
                  >
                  ❌
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  },
)
