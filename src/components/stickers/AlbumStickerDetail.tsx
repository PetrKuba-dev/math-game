import { useEffect, useRef, useState } from 'react'
import type { Sticker } from '../../game/engine/gameTypes'
import { StickerImage } from './StickerImage'

interface AlbumStickerDetailProps {
  sticker: Sticker
  /** True when the info card should open below the sticker instead of above. */
  popoverBelow: boolean
  owned: boolean
  pinned: boolean
  /** Plays the exit animation; `onExited` fires once it finishes. */
  closing: boolean
  onExited: () => void
  onSelect: (stickerId: string | null) => void
  onPin: (stickerId: string | null) => void
}

/**
 * Enlarged view of one album sticker. It is mounted only for the selected
 * sticker, so the full-size image is decoded for a single sticker at a time.
 * The (already decoded) thumbnail is shown until the full image is ready.
 */
export function AlbumStickerDetail({
  sticker,
  popoverBelow,
  owned,
  pinned,
  closing,
  onExited,
  onSelect,
  onPin,
}: AlbumStickerDetailProps) {
  const fullRef = useRef<HTMLImageElement>(null)
  const [fullReady, setFullReady] = useState(false)

  // Safety net in case `animationend` never fires (e.g. the page is hidden).
  useEffect(() => {
    if (!closing) return
    const timer = window.setTimeout(onExited, 400)
    return () => window.clearTimeout(timer)
  }, [closing, onExited])

  useEffect(() => {
    const img = fullRef.current
    if (!img) return
    let cancelled = false
    const markReady = () => {
      if (!cancelled) setFullReady(true)
    }
    img.decode().then(markReady, markReady)
    return () => {
      cancelled = true
    }
  }, [sticker.image])

  const fullClassName = [
    'select-none object-contain',
    owned
      ? 'size-full'
      : 'absolute size-[90%] brightness-0 sticker-silhouette opacity-[0.8]!',
    fullReady ? '' : 'invisible',
  ].join(' ')

  const price = sticker.price

  return (
    <div
      data-sticker-detail={sticker.id}
      className={[
        'absolute left-1/2 top-1/2 z-30 aspect-square w-full -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-arcade-bg-paper/90 pb-5 pl-10 pt-20',
        closing ? 'album-detail-out pointer-events-none' : 'album-detail-in',
      ].join(' ')}
      onAnimationEnd={(event) => {
        if (closing && event.target === event.currentTarget) onExited()
      }}
    >
      {owned ? (
        <button
          type="button"
          aria-label={`${sticker.name}${pinned ? ' (připnuto)' : ''}`}
          aria-expanded
          className="cursor-pointer album-sticker-shadow relative block size-full"
          onClick={() => onSelect(null)}
        >
          {!fullReady && (
            <StickerImage
              src={sticker.thumbnail}
              alt=""
              className="absolute inset-0 size-full"
            />
          )}
          <img
            ref={fullRef}
            src={sticker.image}
            alt=""
            decoding="async"
            draggable={false}
            className={`absolute inset-0 ${fullClassName}`}
          />
        </button>
      ) : (
        <button
          type="button"
          aria-label="Neznámá samolepka"
          aria-expanded
          className="cursor-pointer relative flex size-full items-center justify-center rounded-[22%]"
          onClick={() => onSelect(null)}
        >
          {!fullReady && (
            <StickerImage
              src={sticker.thumbnail}
              alt=""
              silhouette
              className="absolute size-[90%] sticker-silhouette opacity-[0.8]!"
            />
          )}
          <img
            ref={fullRef}
            src={sticker.image}
            alt=""
            aria-hidden
            decoding="async"
            draggable={false}
            className={fullClassName}
          />
          <span className="relative font-bold text-white text-[max(14px,8cqw)]">
            ?
          </span>
        </button>
      )}

      <div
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
            {Array.from({ length: 3 }).map((_, index) => (
              <span
                key={index}
                aria-hidden
                className={
                  index < sticker.rating
                    ? 'text-arcade-yellow drop-shadow-[0_2px_2px_rgba(0,0,0,0.55)]'
                    : 'text-white/20'
                }
                style={{ fontSize: '12px' }}
              >
                ⭐
              </span>
            ))}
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
            price && (
            <span className="text-xs font-semibold text-arcade-yellow">
                🪙 {sticker.price}
              </span>
            )
          )}
        </div>
        <div className="absolute top-2 right-2 rounded-xl bg-arcade-bg/10">
          <button
            type="button"
            className="cursor-pointer text-xs font-semibold transition active:scale-95 px-3 py-2"
            onClick={() => onSelect(null)}
          >
            ❌
          </button>
        </div>
      </div>
    </div>
  )
}
