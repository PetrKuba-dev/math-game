import { AnimatePresence, motion } from 'framer-motion'
import { PILE_SLOTS } from '../../game/economy/coinWallet'
import type { PileMotion } from './useCoinBalance'

const COIN_SRC = '/coins/coin.svg'

interface CoinPileProps {
  loose: number
  pileMotion: PileMotion
  coinSize?: number
  className?: string
}

export function CoinPile({
  loose,
  pileMotion,
  coinSize = 28,
  className = '',
}: CoinPileProps) {
  const packing = pileMotion === 'packing'
  const unpacking = pileMotion === 'unpacking'
  const bounce = pileMotion === 'bounce'

  return (
    <motion.div
      className={`coin-pile relative ${className}`}
      animate={
        bounce
          ? { y: [0, -6, 0], scale: [1, 1.06, 1] }
          : packing
            ? { y: [0, -4, 2, 0], rotate: [0, -3, 3, 0], scale: [1, 0.92, 0.55] }
            : unpacking
              ? { scale: [0.7, 1.08, 1], y: [8, -4, 0] }
              : { y: 0, scale: 1, rotate: 0 }
      }
      transition={{ duration: packing || unpacking ? 0.5 : 0.28, ease: 'easeOut' }}
    >
      {loose > 0 && <div className="coin-pile-shadow" aria-hidden />}
      <AnimatePresence initial={false}>
        {Array.from({ length: loose }, (_, index) => {
          const slot = PILE_SLOTS[index]!
          return (
            <motion.img
              key={`slot-${index}`}
              src={COIN_SRC}
              alt=""
              draggable={false}
              initial={unpacking ? { scale: 0, opacity: 0 } : { scale: 0.5, opacity: 0 }}
              animate={{
                scale: packing ? 0.35 : 1,
                opacity: packing ? 0.35 : 1,
                x: packing ? `${(50 - slot.x) * 0.35}%` : 0,
                y: packing ? `${(55 - slot.y) * 0.35}%` : 0,
                rotate: slot.rotate,
                skewX: slot.skew,
                filter: `brightness(${0.75 + slot.tilt * 0.35})`,
              }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 22 }}
              className="coin-pile-coin absolute"
              style={{
                width: coinSize,
                height: coinSize * 0.92,
                left: `${slot.x}%`,
                top: `${slot.y}%`,
                zIndex: slot.z,
                marginLeft: -coinSize / 2,
                marginTop: -coinSize * 0.46,
              }}
            />
          )
        })}
      </AnimatePresence>
      {loose > 0 && (
        <span
          className="coin-shine pointer-events-none absolute"
          style={{
            left: `${PILE_SLOTS[Math.min(loose - 1, PILE_SLOTS.length - 1)]!.x}%`,
            top: `${PILE_SLOTS[Math.min(loose - 1, PILE_SLOTS.length - 1)]!.y}%`,
          }}
          aria-hidden
        />
      )}
    </motion.div>
  )
}
