import { AnimatePresence } from 'framer-motion'
import { memo } from 'react'
import {
  MAX_VISIBLE_BAGS,
  MAX_VISIBLE_BAGS_COMPACT,
  bagLayout,
} from '../../game/economy/coinWallet'
import { CoinBag } from './CoinBag'

interface CoinBagRowProps {
  bags: number
  compact?: boolean
  className?: string
  /** Bag index that just appeared (for pop animation). */
  newestBagIndex?: number | null
}

function CoinBagRowBase({
  bags,
  compact = false,
  className = '',
  newestBagIndex = null,
}: CoinBagRowProps) {
  const maxVisible = compact ? MAX_VISIBLE_BAGS_COMPACT : MAX_VISIBLE_BAGS
  const layout = bagLayout(bags, maxVisible)
  const bagSize = compact ? 36 : 52

  if (bags <= 0) return null

  return (
    <div className={`coin-bag-row relative ${className}`}>
      <AnimatePresence initial={false}>
        {layout.slots.map((slot, index) => (
          <CoinBag
            key={`bag-slot-${index}`}
            slot={slot}
            index={index}
            size={bagSize}
            popping={newestBagIndex === index}
          />
        ))}
      </AnimatePresence>
      {layout.hidden > 0 && (
        <span className="coin-bag-more" aria-label={`Dalších pytlíků: ${layout.hidden}`}>
          +{layout.hidden}
        </span>
      )}
    </div>
  )
}

export const CoinBagRow = memo(CoinBagRowBase)
