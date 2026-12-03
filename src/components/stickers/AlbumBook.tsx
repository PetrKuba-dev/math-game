import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'framer-motion'
import { useEffect, useState, type ReactNode } from 'react'
import {
  getFlipDirection,
  getVisiblePages,
  type AlbumMode,
} from '../../game/stickers/albumNavigation'
import type { AlbumPageSide } from './AlbumPage'

interface Flip {
  from: number
  to: number
  direction: 1 | -1
}

interface AlbumBookProps {
  pageIndex: number
  pageCount: number
  mode: AlbumMode
  renderPage: (
    page: number,
    side: AlbumPageSide,
    interactive: boolean,
  ) => ReactNode
  onFlippingChange?: (flipping: boolean) => void
}

const FLIP_EASE: [number, number, number, number] = [0.645, 0.045, 0.355, 1]

export function AlbumBook({
  pageIndex,
  pageCount,
  mode,
  renderPage,
  onFlippingChange,
}: AlbumBookProps) {
  const [shownPage, setShownPage] = useState(pageIndex)
  const [flip, setFlip] = useState<Flip | null>(null)
  const reduceMotion = useReducedMotion()
  const rotation = useMotionValue(0)
  const tilt = useTransform(rotation, (value) => Math.abs(value))
  const revealShade = useTransform(tilt, [0, 180], [0.35, 0])
  const frontShade = useTransform(tilt, [0, 90], [0, 0.35])
  const backShade = useTransform(tilt, [90, 180], [0.35, 0])
  const singleShade = useTransform(tilt, [0, 90], [0.3, 0])
  // Show exactly one side of the leaf, based on its angle. `backface-visibility`
  // alone leaks the front side through the back in Chrome (filters, nested transforms).
  const frontOpacity = useTransform(tilt, (value) => (value < 90 ? 1 : 0))
  const backOpacity = useTransform(tilt, (value) => (value < 90 ? 0 : 1))

  if (!flip && shownPage !== pageIndex) {
    const direction = getFlipDirection(shownPage, pageIndex, mode)
    if (direction === 0 || reduceMotion) setShownPage(pageIndex)
    else setFlip({ from: shownPage, to: pageIndex, direction })
  }

  useEffect(() => {
    onFlippingChange?.(flip !== null)
  }, [flip, onFlippingChange])

  useEffect(() => {
    if (!flip) return
    let start = 0
    let end = flip.direction === 1 ? -180 : 180
    if (mode === 'single') {
      start = flip.direction === 1 ? 0 : -90
      end = flip.direction === 1 ? -90 : 0
    }
    rotation.set(start)
    let cancelled = false
    const controls = animate(rotation, end, {
      duration: mode === 'single' ? 0.45 : 0.75,
      ease: mode === 'single' ? 'easeInOut' : FLIP_EASE,
    })
    controls.then(() => {
      if (cancelled) return
      setShownPage(flip.to)
      setFlip(null)
    })
    return () => {
      cancelled = true
      controls.stop()
    }
  }, [flip, mode, rotation])

  if (mode === 'single') {
    const current = flip ? flip.from : shownPage
    const staticPage = flip?.direction === 1 ? flip.to : current
    const leafPage = flip
      ? flip.direction === 1
        ? flip.from
        : flip.to
      : null

    return (
      <div className="album-cover relative rounded-2xl p-2 pl-3 sm:p-3 sm:pl-4">
        <div className="relative [perspective:1600px]">
          <div className="relative">
            {renderPage(staticPage, 'single', flip === null)}
            {flip && (
              <motion.div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-black"
                style={{ opacity: singleShade }}
              />
            )}
          </div>
          {leafPage !== null && (
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-20 origin-left"
              style={{ rotateY: rotation, transformStyle: 'preserve-3d' }}
            >
              {renderPage(leafPage, 'single', false)}
            </motion.div>
          )}
        </div>
      </div>
    )
  }

  const currentPages = getVisiblePages(flip ? flip.from : shownPage, mode, pageCount)
  const targetPages = flip ? getVisiblePages(flip.to, mode, pageCount) : currentPages

  const forward = flip?.direction === 1
  const staticLeft = flip && !forward ? targetPages[0] : currentPages[0]
  const staticRight = flip && forward ? targetPages[1] : currentPages[1]
  const leafFront = flip ? (forward ? currentPages[1] : currentPages[0]) : undefined
  const leafBack = flip ? (forward ? targetPages[0] : targetPages[1]) : undefined
  const interactive = flip === null

  return (
    <div className="album-cover relative rounded-2xl p-2 sm:p-3">
      <div className="relative flex [perspective:2200px]">
        <div className="relative">
          {staticLeft !== undefined ? (
            renderPage(staticLeft, 'left', interactive)
          ) : (
            <EmptyPage side="left" />
          )}
          {flip && !forward && (
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-black"
              style={{ opacity: revealShade }}
            />
          )}
        </div>
        <div className="relative">
          {staticRight !== undefined ? (
            renderPage(staticRight, 'right', interactive)
          ) : (
            <EmptyPage side="right" />
          )}
          {flip && forward && (
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-black"
              style={{ opacity: revealShade }}
            />
          )}
        </div>

        <div
          aria-hidden
          className="album-spine pointer-events-none absolute inset-y-0 left-1/2 z-10 w-10 -translate-x-1/2"
        />

        {flip && (
          <motion.div
            aria-hidden
            className={[
              'pointer-events-none absolute inset-y-0 z-20 w-1/2',
              forward ? 'left-1/2 origin-left' : 'left-0 origin-right',
            ].join(' ')}
            style={{ rotateY: rotation, transformStyle: 'preserve-3d' }}
          >
            <motion.div
              className="album-face absolute inset-0"
              style={{ opacity: frontOpacity }}
            >
              {leafFront !== undefined ? (
                renderPage(leafFront, forward ? 'right' : 'left', false)
              ) : (
                <EmptyPage side={forward ? 'right' : 'left'} />
              )}
              <motion.div
                className="absolute inset-0 bg-black"
                style={{ opacity: frontShade }}
              />
            </motion.div>
            <motion.div
              className="album-face absolute inset-0"
              style={{ rotateY: 180, opacity: backOpacity }}
            >
              {leafBack !== undefined ? (
                renderPage(leafBack, forward ? 'left' : 'right', false)
              ) : (
                <EmptyPage side={forward ? 'left' : 'right'} />
              )}
              <motion.div
                className="absolute inset-0 bg-black"
                style={{ opacity: backShade }}
              />
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  )
}

function EmptyPage({ side }: { side: 'left' | 'right' }) {
  return (
    <div
      className={[
        'album-paper h-full min-h-[calc(var(--page-w)*1.4)] w-(--page-w)',
        side === 'left' ? 'album-paper-left' : 'album-paper-right',
      ].join(' ')}
    />
  )
}
