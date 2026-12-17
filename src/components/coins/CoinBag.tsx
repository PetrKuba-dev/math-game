import { motion } from 'framer-motion'
import { COINS_PER_BAG } from '../../game/economy/coinWallet'
import type { BagSlot } from '../../game/economy/coinWallet'

const BAG_SRC = '/coins/bag.svg'

interface CoinBagProps {
  slot: BagSlot
  index: number
  size?: number
  popping?: boolean
}

export function CoinBag({ slot, index, size = 52, popping = false }: CoinBagProps) {
  return (
    <motion.div
      layout
      initial={{ scale: 0, opacity: 0, rotate: slot.rotate - 12 }}
      animate={{
        scale: popping ? [0, 1.18, slot.scale] : slot.scale,
        opacity: 1,
        rotate: slot.rotate,
        y: popping ? [10, -8, 0] : 0,
      }}
      exit={{ scale: 0.4, opacity: 0, y: -12 }}
      transition={{ type: 'spring', stiffness: 360, damping: 16, delay: index * 0.03 }}
      className="coin-bag absolute"
      style={{
        left: `${slot.x}%`,
        bottom: `${slot.y}%`,
        zIndex: slot.z,
        width: size,
        height: size * 1.1,
        marginLeft: -size / 2,
        marginTop: -(size * 1.1) / 2,
      }}
    >
      <img
        src={BAG_SRC}
        alt=""
        draggable={false}
        className="size-full object-contain drop-shadow-[2px_2px_0_rgba(85,46,28,1)]"
      />
      <span className="coin-bag-badge" aria-hidden>
        {COINS_PER_BAG}
      </span>
    </motion.div>
  )
}
