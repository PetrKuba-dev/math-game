import { motion } from 'framer-motion'
import { memo, useState } from 'react'
import type { CollectionState } from '../../game/engine/gameTypes'
import {
  ALBUM_FIELD_ASPECT,
  getStickerPlacement,
} from '../../game/stickers/albumLayout'
import {
  getEditionProgress,
  isEditionComplete,
  ownsSticker,
} from '../../game/stickers/collection'
import {
  getEdition,
  getStickersForEdition,
} from '../../game/stickers/stickerCatalog'
import { AlbumSticker } from './AlbumSticker'
import { AlbumStickerDetail } from './AlbumStickerDetail'

export type AlbumPageSide = 'left' | 'right' | 'single'

export interface AlbumPageProps {
  editionId: string
  side: AlbumPageSide
  collection: CollectionState
  hiddenStickerId: string | null
  celebrating: boolean
  selectedStickerId: string | null
  interactive: boolean
  onSelectSticker: (stickerId: string | null) => void
  onSetPreferred: (editionId: string | null) => void
  onPin: (stickerId: string | null) => void
  registerSlotRef?: (stickerId: string, el: HTMLDivElement | null) => void
}

const SIDE_CLASS: Record<AlbumPageSide, string> = {
  left: 'album-paper-left',
  right: 'album-paper-right',
  single: 'album-paper-single',
}

export const AlbumPage = memo(function AlbumPage({
  editionId,
  side,
  collection,
  hiddenStickerId,
  celebrating,
  selectedStickerId,
  interactive,
  onSelectSticker,
  onSetPreferred,
  onPin,
  registerSlotRef,
}: AlbumPageProps) {
  // The detail stays mounted after deselecting so its exit animation can play.
  const [detailId, setDetailId] = useState<string | null>(null)
  const edition = getEdition(editionId)
  if (!edition) return null

  const stickers = getStickersForEdition(editionId)
  const progress = getEditionProgress(collection, editionId)
  const complete = isEditionComplete(collection, editionId)
  const isPreferred = collection.preferredEditionId === editionId
  const selectedIndex = stickers.findIndex((s) => s.id === selectedStickerId)
  if (selectedIndex >= 0 && detailId !== selectedStickerId) {
    setDetailId(selectedStickerId)
  }
  const detailIndex = stickers.findIndex((s) => s.id === detailId)
  const detailSticker = detailIndex >= 0 ? stickers[detailIndex] : undefined
  const closing = selectedIndex < 0
  const hasSelection = detailSticker !== undefined
  const isOwned = (stickerId: string) =>
    ownsSticker(collection, stickerId) && hiddenStickerId !== stickerId
  const percent =
    progress.total === 0 ? 0 : (progress.owned / progress.total) * 100

  return (
    <section
      aria-label={`Edice ${edition.name}`}
      className={[
        'album-paper @container relative w-(--page-w)',
        SIDE_CLASS[side],
        hasSelection ? 'z-5' : '',
      ].join(' ')}
    >
      <div className="flex flex-col p-[4cqw]">
        <header className="flex h-[15cqw] items-start justify-between gap-[2cqw]">
          <div className="min-w-0">
            <h3
              className="truncate text-[max(15px,5.2cqw)] font-bold leading-tight"
              style={{ color: edition.color }}
            >
              {edition.name}
            </h3>
            <p className="truncate text-[max(10px,3.2cqw)] text-[#8a6d45]">
              {edition.description}
            </p>
          </div>
          {complete ? (
            <span
              className="shrink-0 -rotate-6 rounded-full border-2 border-[#c9971c] px-[2.4cqw] py-[0.6cqw] text-[max(10px,3.2cqw)] font-bold uppercase text-[#b7860b]"
              aria-label="Edice dokončena"
            >
              ⭐ Hotovo
            </span>
          ) : (
            <button
              type="button"
              disabled={!interactive}
              aria-pressed={isPreferred}
              onClick={() => onSetPreferred(isPreferred ? null : editionId)}
              className={[
                'cursor-pointer shrink-0 rounded-full px-[2.6cqw] py-[1cqw] text-[max(10px,3.2cqw)] font-semibold transition active:scale-95',
                isPreferred
                  ? 'bg-arcade-cyan text-slate-900 shadow border-2 border-arcade-cyan'
                  : 'border-2 bg-white/50 hover:bg-white/80',
              ].join(' ')}
              style={
                isPreferred
                  ? undefined
                  : { borderColor: edition.color, color: edition.color }
              }
            >
              {isPreferred ? '🔍 Hledám' : '🔍 Hledat'}
            </button>
          )}
        </header>

        <div
          className="relative w-full"
          style={{ aspectRatio: `1 / ${ALBUM_FIELD_ASPECT}` }}
        >
          {stickers.map((sticker, index) => (
            <AlbumSticker
              key={sticker.id}
              registerSlotRef={registerSlotRef}
              sticker={sticker}
              placement={getStickerPlacement(editionId, index)}
              owned={isOwned(sticker.id)}
              pinned={collection.pinnedStickerId === sticker.id}
              selected={detailId === sticker.id}
              interactive={interactive}
              onSelect={onSelectSticker}
            />
          ))}
          {detailSticker && (
            <AlbumStickerDetail
              key={detailSticker.id}
              sticker={detailSticker}
              popoverBelow={
                getStickerPlacement(editionId, detailIndex).y < 35
              }
              owned={isOwned(detailSticker.id)}
              pinned={collection.pinnedStickerId === detailSticker.id}
              closing={closing}
              onExited={() => setDetailId(null)}
              onSelect={onSelectSticker}
              onPin={onPin}
            />
          )}
        </div>

        <footer className="mt-[2cqw] flex h-[7cqw] items-center gap-[3cqw]">
          <div
            className="h-[max(6px,2cqw)] flex-1 overflow-hidden rounded-full bg-[#8a6d45]/20"
            role="progressbar"
            aria-label={`Postup edice ${edition.name}`}
            aria-valuemin={0}
            aria-valuemax={progress.total}
            aria-valuenow={progress.owned}
          >
            <motion.div
              className="h-full rounded-full"
              initial={false}
              animate={{ width: `${percent}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              style={{ backgroundColor: complete ? '#f2b705' : edition.color }}
            />
          </div>
          <span
            className={[
              'text-[max(12px,4.2cqw)] font-bold tabular-nums',
              complete ? 'text-[#b7860b]' : 'text-[#6b543a]',
            ].join(' ')}
          >
            {complete ? '⭐ ' : ''}
            {progress.owned}/{progress.total}
          </span>
        </footer>
      </div>

      {celebrating && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0.6, 1] }}
          transition={{ duration: 1.2 }}
          style={{
            boxShadow:
              'inset 0 0 0 4px #ffd166, inset 0 0 40px rgba(255, 209, 102, 0.6)',
          }}
        />
      )}
    </section>
  )
})
