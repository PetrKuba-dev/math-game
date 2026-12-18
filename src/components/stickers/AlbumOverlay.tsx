import { AnimatePresence, motion } from 'framer-motion'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from 'react'
import type { CollectionState } from '../../game/engine/gameTypes'
import {
  getNextPage,
  getPrevPage,
  getVisiblePages,
  type AlbumMode,
} from '../../game/stickers/albumNavigation'
import { getTotalProgress } from '../../game/stickers/collection'
import { EDITIONS, getStickersForEdition } from '../../game/stickers/stickerCatalog'
import { preloadImagesWhenIdle } from '../../services/imagePreload'
import { loadAlbumPage, saveAlbumPage } from '../../services/storage'
import { Button } from '../ui/Button'
import { AlbumBook } from './AlbumBook'
import { AlbumPage, type AlbumPageSide } from './AlbumPage'
import { EditionTabs } from './EditionTabs'

interface AlbumOverlayProps {
  open: boolean
  initialEditionId: string | null
  collection: CollectionState
  hiddenStickerId?: string | null
  celebratingEditionId?: string | null
  onClose: () => void
  onSetPreferred: (editionId: string | null) => void
  onPin: (stickerId: string | null) => void
  registerSlotRef?: (stickerId: string, el: HTMLDivElement | null) => void
}

const SPREAD_QUERY = '(min-width: 768px)'
const PAGE_COUNT = EDITIONS.length

// Page width also has to fit the height: one page is roughly 1.4x taller than wide.
const PAGE_WIDTH: Record<AlbumMode, string> = {
  spread: 'min(calc((100vw - 11rem) / 2), calc((100dvh - 8.5rem) / 1.2), 30rem)',
  single: 'min(calc(100vw - 5.5rem), calc((100dvh - 11rem) / 1.42), 30rem)',
}

function subscribeSpread(onChange: () => void) {
  const query = window.matchMedia(SPREAD_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function useAlbumMode(): AlbumMode {
  const wide = useSyncExternalStore(
    subscribeSpread,
    () => window.matchMedia(SPREAD_QUERY).matches,
    () => true,
  )
  return wide ? 'spread' : 'single'
}

function getInitialPage(initialEditionId: string | null): number {
  if (initialEditionId) {
    const index = EDITIONS.findIndex((e) => e.id === initialEditionId)
    if (index >= 0) return index
  }
  return loadAlbumPage(PAGE_COUNT)
}

export function AlbumOverlay({
  open,
  initialEditionId,
  ...props
}: AlbumOverlayProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-110 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button
            type="button"
            aria-label="Zavřít album"
            className="absolute inset-0 bg-black/80"
            onClick={props.onClose}
          />
          <AlbumContent
            key={initialEditionId ?? 'last'}
            initialEditionId={initialEditionId}
            {...props}
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function AlbumContent({
  initialEditionId,
  collection,
  hiddenStickerId = null,
  celebratingEditionId = null,
  onClose,
  onSetPreferred,
  onPin,
  registerSlotRef,
}: Omit<AlbumOverlayProps, 'open'>) {
  const mode = useAlbumMode()
  const [pageIndex, setPageIndex] = useState(() =>
    getInitialPage(initialEditionId),
  )
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(
    null,
  )
  // Only read inside the swipe handler, so it does not need to trigger renders.
  const flippingRef = useRef(false)
  const handleFlippingChange = useCallback((flipping: boolean) => {
    flippingRef.current = flipping
  }, [])
  const total = getTotalProgress(collection)
  const visiblePages = getVisiblePages(pageIndex, mode, PAGE_COUNT)
  const prevPage = getPrevPage(pageIndex, mode)
  const nextPage = getNextPage(pageIndex, mode, PAGE_COUNT)

  useEffect(() => {
    saveAlbumPage(pageIndex)
  }, [pageIndex])

  // Pre-decode the thumbnails of the neighbouring spreads so the flip does not decode them.
  useEffect(() => {
    const srcs = [prevPage, nextPage].flatMap((page) =>
      page === null
        ? []
        : getVisiblePages(page, mode, PAGE_COUNT).flatMap((index) =>
            getStickersForEdition(EDITIONS[index]!.id).map((s) => s.thumbnail),
          ),
    )
    return preloadImagesWhenIdle(srcs)
  }, [prevPage, nextPage, mode])

  const goTo = useCallback((page: number | null) => {
    if (page === null) return
    setSelectedStickerId(null)
    setPageIndex(page)
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (selectedStickerId) setSelectedStickerId(null)
        else onClose()
      } else if (event.key === 'ArrowLeft') {
        goTo(prevPage)
      } else if (event.key === 'ArrowRight') {
        goTo(nextPage)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedStickerId, prevPage, nextPage, goTo, onClose])

  const renderPage = (
    page: number,
    side: AlbumPageSide,
    interactive: boolean,
  ) => {
    const edition = EDITIONS[page]
    if (!edition) return null
    return (
      <AlbumPage
        key={edition.id}
        editionId={edition.id}
        side={side}
        collection={collection}
        hiddenStickerId={hiddenStickerId}
        celebrating={celebratingEditionId === edition.id}
        selectedStickerId={selectedStickerId}
        interactive={interactive}
        onSelectSticker={setSelectedStickerId}
        onSetPreferred={onSetPreferred}
        onPin={onPin}
        registerSlotRef={registerSlotRef}
      />
    )
  }

  const pageLabel =
    visiblePages.length === 2
      ? `${visiblePages[0]! + 1}–${visiblePages[1]! + 1} / ${PAGE_COUNT}`
      : `${visiblePages[0]! + 1} / ${PAGE_COUNT}`

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Album samolepek"
      initial={{ y: 40, opacity: 0, scale: 0.96 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      exit={{ y: 24, opacity: 0, scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 360, damping: 28, duration: 0.2 }}
      className="relative z-10 flex max-h-dvh flex-col items-center gap-2 px-2 py-3 sm:gap-3"
      style={{ '--page-w': PAGE_WIDTH[mode] } as CSSProperties}
      onClick={() => setSelectedStickerId(null)}
    >
      <div className="flex w-full items-center justify-between gap-3 px-1">
        <div className="min-w-0">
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
        <Button size="sm" variant="ghost" aria-label="Zavřít" onClick={onClose}>
        ❌
        </Button>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {mode === 'spread' && (
          <ArrowButton
            direction="prev"
            disabled={prevPage === null}
            onClick={() => goTo(prevPage)}
          />
        )}

        <div className="flex items-stretch">
          <motion.div
            className="touch-pan-y"
            onPanEnd={(_, info) => {
              if (flippingRef.current) return
              if (info.offset.x < -60) goTo(nextPage)
              else if (info.offset.x > 60) goTo(prevPage)
            }}
          >
            <AlbumBook
              pageIndex={pageIndex}
              pageCount={PAGE_COUNT}
              mode={mode}
              renderPage={renderPage}
              onFlippingChange={handleFlippingChange}
            />
          </motion.div>
          <EditionTabs
            visiblePages={visiblePages}
            collection={collection}
            onSelect={goTo}
          />
        </div>

        {mode === 'spread' && (
          <ArrowButton
            direction="next"
            disabled={nextPage === null}
            onClick={() => goTo(nextPage)}
          />
        )}
      </div>

      {mode === 'single' ? (
        <div className="flex items-center gap-4">
          <ArrowButton
            direction="prev"
            disabled={prevPage === null}
            onClick={() => goTo(prevPage)}
          />
          <span className="min-w-14 text-center text-sm font-semibold text-white/70 tabular-nums">
            {pageLabel}
          </span>
          <ArrowButton
            direction="next"
            disabled={nextPage === null}
            onClick={() => goTo(nextPage)}
          />
        </div>
      ) : (
        <span className="text-sm font-semibold text-white/60 tabular-nums">
          {pageLabel}
        </span>
      )}
    </motion.div>
  )
}

function ArrowButton({
  direction,
  disabled,
  onClick,
}: {
  direction: 'prev' | 'next'
  disabled: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-label={direction === 'prev' ? 'Předchozí stránka' : 'Další stránka'}
      disabled={disabled}
      onClick={(event) => {
        event.stopPropagation()
        onClick()
      }}
      className="cursor-pointer flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-3xl font-bold text-white shadow-lg transition hover:bg-white/20 active:scale-95 disabled:pointer-events-none disabled:opacity-25 sm:size-12"
    >
      {direction === 'prev' ? '⬅️' : '➡️'}
    </button>
  )
}
