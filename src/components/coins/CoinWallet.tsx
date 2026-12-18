import { motion, useSpring, useTransform } from 'framer-motion'
import { memo, useEffect } from 'react'
import {
  COINS_PER_BAG,
  MAX_VISIBLE_BAGS,
  MAX_VISIBLE_BAGS_COMPACT,
  splitCoins,
} from '../../game/economy/coinWallet'
import { CoinBagRow } from './CoinBagRow'
import { CoinFlightLayer } from './CoinFlightLayer'
import { CoinPile } from './CoinPile'
import { useCoinBalance } from './useCoinBalance'

export type CoinWalletVariant = 'column' | 'floor' | 'compact'

interface CoinWalletProps {
  coins: number
  variant?: CoinWalletVariant
  className?: string
  /** When false, this instance only renders visuals and skips owning flights. */
  ownsFlights?: boolean
}

const VARIANT_CLASS: Record<CoinWalletVariant, string> = {
  column: 'coin-wallet-column',
  floor: 'coin-wallet-floor',
  compact: 'coin-wallet-compact',
}

function AnimatedTotal({ value }: { value: number }) {
  const spring = useSpring(value, { stiffness: 180, damping: 24, mass: 0.6 })
  const display = useTransform(spring, (v) => Math.round(v).toString())

  useEffect(() => {
    spring.set(value)
  }, [spring, value])

  return <motion.span>{display}</motion.span>
}

function CoinWalletBase({
  coins,
  variant = 'column',
  className = '',
  ownsFlights = true,
}: CoinWalletProps) {
  const { shownCoins, flights, pileMotion, pileRef, onFlightComplete } =
    useCoinBalance(coins)
  const split = splitCoins(shownCoins)

  // During pack: keep a full loose pile visible while the new bag pops in.
  // During unpack: keep the bag visible while the pile is still empty.
  const displayBags =
    pileMotion === 'unpacking' ? split.bags + 1 : split.bags
  const displayLoose =
    pileMotion === 'packing'
      ? COINS_PER_BAG
      : pileMotion === 'unpacking'
        ? 0
        : split.loose

  const maxVisible =
    variant === 'compact' ? MAX_VISIBLE_BAGS_COMPACT : MAX_VISIBLE_BAGS
  const newestBagIndex =
    pileMotion === 'packing' && split.bags > 0
      ? Math.min(split.bags, maxVisible) - 1
      : null

  const compact = variant === 'compact'
  const coinSize = compact ? 18 : variant === 'floor' ? 24 : 22

  return (
    <div
      className={`coin-wallet ${VARIANT_CLASS[variant]} ${className}`}
      aria-label={`Mince: ${shownCoins}`}
      role="status"
    >
      <div className="coin-wallet-stage" ref={pileRef}>
        <CoinBagRow
          bags={displayBags}
          compact={compact}
          newestBagIndex={newestBagIndex}
          className="coin-wallet-bags"
        />
        <CoinPile
          loose={displayLoose}
          pileMotion={pileMotion}
          coinSize={coinSize}
          className="coin-wallet-pile"
        />
      </div>
      <div className="coin-wallet-total">
        <img
          src="/coins/coin.webp"
          alt=""
          className="coin-wallet-total-icon"
          draggable={false}
        />
        <AnimatedTotal value={shownCoins} />
      </div>
      {ownsFlights && (
        <CoinFlightLayer flights={flights} onComplete={onFlightComplete} />
      )}
    </div>
  )
}

/** All props are primitives, so the wallet skips re-renders (e.g. boost ticks) unless coins change. */
export const CoinWallet = memo(CoinWalletBase)
