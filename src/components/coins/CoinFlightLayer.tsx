import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { FlightCoin } from './useCoinBalance'

const COIN_SRC = '/coins/coin.webp'
const PATH_STEPS = 8

interface CoinFlightLayerProps {
  flights: FlightCoin[]
  onComplete: (id: number) => void
}

function sampleQuad(
  t: number,
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
): { x: number; y: number } {
  const u = 1 - t
  return {
    x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
  }
}

/** Piecewise-linear value over evenly spaced keyframes at progress t (0–1). */
function lerpKeys(keys: readonly number[], t: number): number {
  const pos = t * (keys.length - 1)
  const i = Math.min(Math.floor(pos), keys.length - 2)
  return keys[i]! + (keys[i + 1]! - keys[i]!) * (pos - i)
}

function buildKeyframes(flight: FlightCoin): Keyframe[] {
  const outbound = flight.direction === 'out'
  const scale = outbound ? [1, 1.05, 0.7] : [0.45, 1.15, 0.95]
  const opacity = outbound ? [1, 1, 0] : [0, 1, 1]
  const rotate = outbound ? [0, -160, -280] : [0, 200, 360]

  return Array.from({ length: PATH_STEPS + 1 }, (_, i) => {
    const t = i / PATH_STEPS
    const p = sampleQuad(t, flight.from, flight.mid, flight.to)
    return {
      offset: t,
      opacity: lerpKeys(opacity, t),
      transform: `translate3d(${p.x}px, ${p.y}px, 0) rotate(${lerpKeys(rotate, t)}deg) scale(${lerpKeys(scale, t)})`,
    }
  })
}

/**
 * One flying coin driven by the Web Animations API (transform + opacity only),
 * so it keeps running on the compositor even when the main thread is busy.
 */
function FlyingCoin({
  flight,
  onComplete,
}: {
  flight: FlightCoin
  onComplete: (id: number) => void
}) {
  const ref = useRef<HTMLImageElement>(null)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const animation = el.animate(buildKeyframes(flight), {
      duration: (flight.direction === 'out' ? 0.55 : 0.7) * 1000,
      delay: flight.delay * 1000,
      easing: 'ease-in-out',
      fill: 'both',
    })
    animation.onfinish = () => onCompleteRef.current(flight.id)
    return () => animation.cancel()
  }, [flight])

  return (
    <img
      ref={ref}
      src={COIN_SRC}
      alt=""
      draggable={false}
      className="absolute top-0 left-0 -mt-2.5 -ml-2.5 size-5 opacity-0 sm:-mt-3 sm:-ml-3 sm:size-6"
    />
  )
}

export function CoinFlightLayer({ flights, onComplete }: CoinFlightLayerProps) {
  if (typeof document === 'undefined') return null

  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[200]" aria-hidden>
      {flights.map((flight) => (
        <FlyingCoin key={flight.id} flight={flight} onComplete={onComplete} />
      ))}
    </div>,
    document.body,
  )
}
