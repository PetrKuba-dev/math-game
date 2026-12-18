import { motion } from 'framer-motion'
import { memo, useMemo, useState, type CSSProperties } from 'react'
import { PILE_SLOTS } from '../../game/economy/coinWallet'
import type { PileMotion } from './useCoinBalance'

const COIN_SRC = '/coins/coin.webp'

interface CoinPileProps {
  loose: number
  pileMotion: PileMotion
  coinSize?: number
  className?: string
}

/**
 * Static per-coin styles (position + fixed lean), computed once per coin size.
 * Coins are plain <img> elements: no per-coin Framer instances and no
 * per-coin `filter`. Only the pile container is animated (one motion node).
 */
function buildCoinStyles(coinSize: number): CSSProperties[] {
  return PILE_SLOTS.map((slot) => ({
    width: coinSize,
    height: coinSize * 0.92,
    left: `${slot.x}%`,
    top: `${slot.y}%`,
    zIndex: slot.z,
    marginLeft: -coinSize / 2,
    marginTop: -coinSize * 0.46,
    transform: `rotate(${slot.rotate}deg) skewX(${slot.skew}deg)`,
  }))
}

// const LAST_SLOT = PILE_SLOTS.length - 1

function CoinPileBase({
  loose,
  pileMotion,
  coinSize = 20,
  className = '',
}: CoinPileProps) {
  const coinStyles = useMemo(() => buildCoinStyles(coinSize), [coinSize])

  // Index from which coins are "new" and play the CSS pop-in. Coins that are
  // already there (initial mount, or a shrinking pile) never re-animate.
  const [prevLoose, setPrevLoose] = useState(loose)
  const [popFrom, setPopFrom] = useState(loose)
  if (loose !== prevLoose) {
    setPrevLoose(loose)
    setPopFrom(loose > prevLoose ? prevLoose : loose)
  }

  const packing = pileMotion === 'packing'
  const unpacking = pileMotion === 'unpacking'
  const bounce = pileMotion === 'bounce'

  // const shineSlot = PILE_SLOTS[Math.min(loose - 1, LAST_SLOT)]

  return (
    <motion.div
      className={`coin-pile relative ${className}`}
      animate={
        bounce
          ? { y: [0, -6, 0], scale: [1, 1.06, 1], opacity: 1 }
          : packing
            ? {
                y: [0, -4, 2, 0],
                rotate: [0, -3, 3, 0],
                scale: [1, 0.92, 0.4],
                opacity: [1, 1, 0.35],
              }
            : unpacking
              ? { scale: [0.7, 1.08, 1], y: [8, -4, 0], opacity: 1 }
              : { y: 0, scale: 1, rotate: 0, opacity: 1 }
      }
      transition={{ duration: packing || unpacking ? 0.5 : 0.28, ease: 'easeOut' }}
    >
      {loose > 0 && <div className="coin-pile-shadow" aria-hidden />}
      {Array.from({ length: loose }, (_, index) => (
        <img
          key={index}
          src={COIN_SRC}
          alt=""
          draggable={false}
          decoding="async"
          className={
            index >= popFrom
              ? 'coin-pile-coin coin-pile-coin--pop absolute'
              : 'coin-pile-coin absolute'
          }
          style={coinStyles[index]}
        />
      ))}
      {/* {loose > 0 && shineSlot && (
        <span
          className="coin-shine pointer-events-none absolute"
          style={{
            left: `${shineSlot.x}%`,
            top: `${shineSlot.y}%`,
          }}
          aria-hidden
        />
      )} */}
    </motion.div>
  )
}

export const CoinPile = memo(CoinPileBase)
