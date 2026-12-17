import { AnimatePresence, motion } from 'framer-motion'
import { createPortal } from 'react-dom'
import type { FlightCoin } from './useCoinBalance'

const COIN_SRC = '/coins/coin.svg'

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

function buildPath(flight: FlightCoin): { x: number[]; y: number[] } {
  const steps = 8
  const xs: number[] = []
  const ys: number[] = []
  for (let i = 0; i <= steps; i += 1) {
    const p = sampleQuad(i / steps, flight.from, flight.mid, flight.to)
    xs.push(p.x)
    ys.push(p.y)
  }
  return { x: xs, y: ys }
}

export function CoinFlightLayer({ flights, onComplete }: CoinFlightLayerProps) {
  if (typeof document === 'undefined') return null

  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[200]" aria-hidden>
      <AnimatePresence>
        {flights.map((flight) => {
          const path = buildPath(flight)
          const outbound = flight.direction === 'out'
          return (
            <motion.img
              key={flight.id}
              src={COIN_SRC}
              alt=""
              draggable={false}
              initial={{
                x: flight.from.x - 14,
                y: flight.from.y - 14,
                scale: outbound ? 1 : 0.45,
                opacity: outbound ? 1 : 0,
                rotate: 0,
              }}
              animate={{
                x: path.x.map((v) => v - 14),
                y: path.y.map((v) => v - 14),
                scale: outbound ? [1, 1.05, 0.7] : [0.45, 1.15, 0.95],
                opacity: outbound ? [1, 1, 0] : [0, 1, 1],
                rotate: outbound ? [0, -160, -280] : [0, 200, 360],
              }}
              transition={{
                duration: outbound ? 0.55 : 0.7,
                delay: flight.delay,
                ease: 'easeInOut',
              }}
              onAnimationComplete={() => onComplete(flight.id)}
              className="absolute top-0 left-0 size-7 drop-shadow-md sm:size-8"
            />
          )
        })}
      </AnimatePresence>
    </div>,
    document.body,
  )
}
