import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import type { CollectionState } from '../../game/engine/gameTypes'
import {
  getEditionProgress,
  getTotalProgress,
  isEditionComplete,
  ownsSticker,
} from '../../game/stickers/collection'
import {
  EDITIONS,
  getEdition,
  getStickersForEdition,
} from '../../game/stickers/stickerCatalog'
import { Button } from '../ui/Button'
import { EditionCard } from './EditionCard'
import { StickerSlot } from './StickerSlot'

interface AlbumOverlayProps {
  open: boolean
  editionId: string | null
  collection: CollectionState
  hiddenStickerId?: string | null
  celebratingEditionId?: string | null
  onClose: () => void
  onOpenEdition: (editionId: string | null) => void
  onSetPreferred: (editionId: string | null) => void
  onPin: (stickerId: string | null) => void
  registerSlotRef?: (stickerId: string, el: HTMLDivElement | null) => void
}

export function AlbumOverlay({
  open,
  editionId,
  collection,
  hiddenStickerId = null,
  celebratingEditionId = null,
  onClose,
  onOpenEdition,
  onSetPreferred,
  onPin,
  registerSlotRef,
}: AlbumOverlayProps) {
  const total = getTotalProgress(collection)
  const edition = editionId ? getEdition(editionId) : null
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (editionId) onOpenEdition(null)
        else onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, editionId, onClose, onOpenEdition])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-100 flex items-end justify-center sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            aria-label="Zavřít album"
            className="absolute inset-0 bg-black/60"
            onClick={onClose}
          />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-label="Album samolepek"
            initial={{ y: 40, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 24, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className={[
              'relative z-10 flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl bg-[#1a0b3c] shadow-2xl sm:mx-4 sm:rounded-3xl',
              celebratingEditionId && editionId === celebratingEditionId
                ? 'ring-4 ring-arcade-yellow'
                : '',
            ].join(' ')}
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
              <div className="min-w-0">
                {edition ? (
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label="Zpět na přehled"
                      onClick={() => onOpenEdition(null)}
                    >
                      ←
                    </Button>
                    <div className="min-w-0">
                      <h2 className="truncate text-lg font-bold text-arcade-yellow sm:text-xl">
                        {edition.name}
                      </h2>
                      <p className="truncate text-sm text-white/60">
                        {edition.description}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <h2 className="text-lg font-bold text-arcade-yellow sm:text-xl">
                      📒 Album samolepek
                    </h2>
                    <p className="text-sm text-white/70">
                      Sbírka:{' '}
                      <span className="font-bold text-white">
                        {total.owned}/{total.total}
                      </span>
                    </p>
                  </div>
                )}
              </div>
              <Button
                size="sm"
                variant="ghost"
                aria-label="Zavřít"
                onClick={onClose}
              >
                ✕
              </Button>
            </div>

            <div className="overflow-y-auto p-4 sm:p-5">
              {!edition && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 sm:gap-4">
                  {EDITIONS.map((entry) => {
                    const progress = getEditionProgress(collection, entry.id)
                    return (
                      <EditionCard
                        key={entry.id}
                        edition={entry}
                        owned={progress.owned}
                        total={progress.total}
                        isPreferred={
                          collection.preferredEditionId === entry.id
                        }
                        isComplete={isEditionComplete(collection, entry.id)}
                        onOpen={() => onOpenEdition(entry.id)}
                      />
                    )
                  })}
                </div>
              )}

              {edition && (
                <EditionDetail
                  editionId={edition.id}
                  collection={collection}
                  hiddenStickerId={hiddenStickerId}
                  celebrating={celebratingEditionId === edition.id}
                  onSetPreferred={onSetPreferred}
                  onPin={onPin}
                  registerSlotRef={registerSlotRef}
                />
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function EditionDetail({
  editionId,
  collection,
  hiddenStickerId,
  celebrating,
  onSetPreferred,
  onPin,
  registerSlotRef,
}: {
  editionId: string
  collection: CollectionState
  hiddenStickerId: string | null
  celebrating: boolean
  onSetPreferred: (editionId: string | null) => void
  onPin: (stickerId: string | null) => void
  registerSlotRef?: (stickerId: string, el: HTMLDivElement | null) => void
}) {
  const stickers = getStickersForEdition(editionId)
  const progress = getEditionProgress(collection, editionId)
  const complete = isEditionComplete(collection, editionId)
  const isPreferred = collection.preferredEditionId === editionId
  const remaining = progress.total - progress.owned

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-black/25 px-4 py-3">
        <div>
          <div className="text-lg font-bold text-arcade-yellow">
            {progress.owned}/{progress.total}
          </div>
          <div className="text-sm text-white/70">
            {complete
              ? 'Edice dokončena! ⭐'
              : remaining === 1
                ? 'Zbývá 1 samolepka'
                : `Zbývá ${remaining} samolepek`}
          </div>
        </div>
        <Button
          size="sm"
          variant={isPreferred ? 'secondary' : 'primary'}
          disabled={complete}
          onClick={() =>
            onSetPreferred(isPreferred ? null : editionId)
          }
        >
          {complete
            ? 'Dokončeno'
            : isPreferred
              ? 'Zrušit hledání'
              : '🔍 Hledat tuto edici'}
        </Button>
      </div>

      {celebrating && (
        <div className="rounded-2xl bg-arcade-yellow/20 px-4 py-3 text-center text-lg font-bold text-arcade-yellow">
          🎉 EDICE DOKONČENA!
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 sm:gap-3">
        {stickers.map((sticker, index) => (
          <StickerSlot
            key={sticker.id}
            ref={(el) => registerSlotRef?.(sticker.id, el)}
            sticker={sticker}
            index={index}
            owned={ownsSticker(collection, sticker.id)}
            pinned={collection.pinnedStickerId === sticker.id}
            forceHidden={hiddenStickerId === sticker.id}
            onPin={() => onPin(sticker.id)}
            onUnpin={() => onPin(null)}
          />
        ))}
      </div>
    </div>
  )
}
