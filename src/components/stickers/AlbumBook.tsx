import { useReducedMotion } from 'framer-motion'
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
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

const SPREAD_EASE = 'cubic-bezier(0.645, 0.045, 0.355, 1)'
const SPREAD_DURATION_MS = 650
const SINGLE_EASE = 'ease-in-out'
const SINGLE_DURATION_MS = 450

const SPREAD_SHADE = 0.35
const SINGLE_SHADE = 0.3

/**
 * The flip runs entirely on the compositor (Web Animations on `transform` and
 * `opacity`), so there is no per-frame JavaScript. The effect easing is applied
 * to the progress before keyframe offsets are resolved, which means offset 0.5
 * is always exactly the moment the leaf is edge-on (90deg), whatever the easing.
 */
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

  const leafRef = useRef<HTMLDivElement>(null)
  const frontFaceRef = useRef<HTMLDivElement>(null)
  const backFaceRef = useRef<HTMLDivElement>(null)
  const frontShadeRef = useRef<HTMLDivElement>(null)
  const backShadeRef = useRef<HTMLDivElement>(null)
  const staticShadeRef = useRef<HTMLDivElement>(null)

  if (!flip && shownPage !== pageIndex) {
    const direction = getFlipDirection(shownPage, pageIndex, mode)
    if (direction === 0 || reduceMotion) setShownPage(pageIndex)
    else setFlip({ from: shownPage, to: pageIndex, direction })
  }

  useEffect(() => {
    onFlippingChange?.(flip !== null)
  }, [flip, onFlippingChange])

  // Layout effect: the animations must be attached before the first paint of the leaf.
  useLayoutEffect(() => {
    if (!flip) return
    const finish = () => {
      setShownPage(flip.to)
      setFlip(null)
    }

    const leaf = leafRef.current
    if (!leaf || typeof leaf.animate !== 'function') {
      finish()
      return
    }

    const single = mode === 'single'
    const timing: KeyframeAnimationOptions = {
      duration: single ? SINGLE_DURATION_MS : SPREAD_DURATION_MS,
      easing: single ? SINGLE_EASE : SPREAD_EASE,
      fill: 'both',
    }
    const animations: Animation[] = []
    const run = (el: HTMLElement | null, keyframes: Keyframe[]) => {
      if (el) animations.push(el.animate(keyframes, timing))
    }

    if (single) {
      const forward = flip.direction === 1
      run(leaf, [
        { transform: `rotateY(${forward ? 0 : -90}deg)` },
        { transform: `rotateY(${forward ? -90 : 0}deg)` },
      ])
      run(staticShadeRef.current, [
        { opacity: forward ? SINGLE_SHADE : 0 },
        { opacity: forward ? 0 : SINGLE_SHADE },
      ])
    } else {
      const end = flip.direction === 1 ? -180 : 180
      run(leaf, [
        { transform: 'rotateY(0deg)' },
        { transform: `rotateY(${end}deg)` },
      ])
      // Exactly one side of the leaf is visible, switched at 90deg.
      // `backface-visibility` alone leaks the front side in Chrome.
      run(frontFaceRef.current, [
        { opacity: 1, offset: 0 },
        { opacity: 1, offset: 0.4999 },
        { opacity: 0, offset: 0.5 },
        { opacity: 0, offset: 1 },
      ])
      run(backFaceRef.current, [
        { opacity: 0, offset: 0 },
        { opacity: 0, offset: 0.4999 },
        { opacity: 1, offset: 0.5 },
        { opacity: 1, offset: 1 },
      ])
      run(frontShadeRef.current, [
        { opacity: 0, offset: 0 },
        { opacity: SPREAD_SHADE, offset: 0.5 },
        { opacity: SPREAD_SHADE, offset: 1 },
      ])
      run(backShadeRef.current, [
        { opacity: SPREAD_SHADE, offset: 0 },
        { opacity: SPREAD_SHADE, offset: 0.5 },
        { opacity: 0, offset: 1 },
      ])
      run(staticShadeRef.current, [
        { opacity: SPREAD_SHADE },
        { opacity: 0 },
      ])
    }

    let cancelled = false
    animations[0]!.onfinish = () => {
      if (!cancelled) finish()
    }
    return () => {
      cancelled = true
      animations.forEach((animation) => animation.cancel())
    }
  }, [flip, mode])

  if (mode === 'single') {
    const current = flip ? flip.from : shownPage
    const staticPage = flip?.direction === 1 ? flip.to : current
    const leafPage = flip
      ? flip.direction === 1
        ? flip.from
        : flip.to
      : null
    // Initial values match the first keyframe, so there is no flash before the animation starts.
    const leafStart = flip?.direction === -1 ? -90 : 0
    const shadeStart = flip?.direction === 1 ? SINGLE_SHADE : 0

    return (
      <div
        className={[
          'album-cover relative rounded-2xl p-2 pl-3 sm:p-3 sm:pl-4',
          flip ? 'is-flipping' : '',
        ].join(' ')}
      >
        <div className="relative [perspective:1600px]">
          <div className="relative">
            {renderPage(staticPage, 'single', flip === null)}
            {flip && (
              <div
                ref={staticShadeRef}
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-black"
                style={{ opacity: shadeStart }}
              />
            )}
          </div>
          {leafPage !== null && (
            <div
              ref={leafRef}
              aria-hidden
              className="pointer-events-none absolute inset-0 z-20 origin-left"
              style={{
                transform: `rotateY(${leafStart}deg)`,
                transformStyle: 'preserve-3d',
              }}
            >
              {renderPage(leafPage, 'single', false)}
            </div>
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
    <div
      className={[
        'album-cover relative rounded-2xl p-2 sm:p-3',
        flip ? 'is-flipping' : '',
      ].join(' ')}
    >
      <div className="relative flex [perspective:2200px]">
        <div className="relative">
          {staticLeft !== undefined ? (
            renderPage(staticLeft, 'left', interactive)
          ) : (
            <EmptyPage side="left" />
          )}
          {flip && !forward && (
            <div
              ref={staticShadeRef}
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-black"
              style={{ opacity: SPREAD_SHADE }}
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
            <div
              ref={staticShadeRef}
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-black"
              style={{ opacity: SPREAD_SHADE }}
            />
          )}
        </div>

        <div
          aria-hidden
          className="album-spine pointer-events-none absolute inset-y-0 left-1/2 z-10 w-10 -translate-x-1/2"
        />

        {flip && (
          <div
            ref={leafRef}
            aria-hidden
            className={[
              'pointer-events-none absolute inset-y-0 z-20 w-1/2',
              forward ? 'left-1/2 origin-left' : 'left-0 origin-right',
            ].join(' ')}
            style={{ transform: 'rotateY(0deg)', transformStyle: 'preserve-3d' }}
          >
            <div
              ref={frontFaceRef}
              className="album-face absolute inset-0"
              style={{ opacity: 1 }}
            >
              {leafFront !== undefined ? (
                renderPage(leafFront, forward ? 'right' : 'left', false)
              ) : (
                <EmptyPage side={forward ? 'right' : 'left'} />
              )}
              <div
                ref={frontShadeRef}
                className="absolute inset-0 bg-black"
                style={{ opacity: 0 }}
              />
            </div>
            <div
              ref={backFaceRef}
              className="album-face absolute inset-0"
              style={{ transform: 'rotateY(180deg)', opacity: 0 }}
            >
              {leafBack !== undefined ? (
                renderPage(leafBack, forward ? 'left' : 'right', false)
              ) : (
                <EmptyPage side={forward ? 'left' : 'right'} />
              )}
              <div
                ref={backShadeRef}
                className="absolute inset-0 bg-black"
                style={{ opacity: SPREAD_SHADE }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function EmptyPage({ side }: { side: 'left' | 'right' }) {
  return (
    <div
      className={[
        'album-paper h-full min-h-[calc(var(--page-w)*1)] w-(--page-w)',
        side === 'left' ? 'album-paper-left' : 'album-paper-right',
      ].join(' ')}
    />
  )
}
