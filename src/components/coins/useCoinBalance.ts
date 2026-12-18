import { useReducedMotion } from 'framer-motion'
import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  COINS_PER_BAG,
  bagsGained,
  planFlights,
} from '../../game/economy/coinWallet'
import { playSound } from '../../services/sound'
import {
  consumeSkipAnimation,
  defaultEarnOrigin,
  defaultSpendTarget,
  getLastShownCoins,
  nextFlightId,
  queryCoinSource,
  queryCoinTarget,
  rectCenter,
  setLastShownCoins,
  takeCoinAnchor,
} from './coinFx'

export interface FlightCoin {
  id: number
  direction: 'in' | 'out'
  from: { x: number; y: number }
  mid: { x: number; y: number }
  to: { x: number; y: number }
  delay: number
  amount: number
}

export type PileMotion = 'idle' | 'packing' | 'unpacking' | 'bounce'

interface UseCoinBalanceResult {
  shownCoins: number
  flights: FlightCoin[]
  pileMotion: PileMotion
  pileRef: React.RefObject<HTMLDivElement | null>
  onFlightComplete: (id: number) => void
}

function distributeAmounts(total: number, count: number): number[] {
  if (count <= 0) return []
  const base = Math.floor(total / count)
  const remainder = total - base * count
  return Array.from({ length: count }, (_, i) => base + (i < remainder ? 1 : 0))
}

function pointFromRect(
  rect: DOMRect | null,
  fallback: () => { x: number; y: number },
): { x: number; y: number } {
  return rect ? rectCenter(rect) : fallback()
}

export function useCoinBalance(coins: number): UseCoinBalanceResult {
  const reducedMotion = useReducedMotion() ?? false
  const pileRef = useRef<HTMLDivElement | null>(null)
  // Start from the balance the previous wallet showed so the first render
  // already has the pile filled; otherwise coins pop in from 0 on every remount.
  const [initialShown] = useState(() =>
    Math.max(0, Math.floor(getLastShownCoins() ?? coins)),
  )
  const shownRef = useRef(initialShown)
  /** Coins currently flying in (not yet counted in shown). */
  const pendingInRef = useRef(0)
  const mountedRef = useRef(false)
  const packTimer = useRef<number | null>(null)
  const settledFlights = useRef(new Set<number>())

  const [shownCoins, setShownCoins] = useState(initialShown)
  const [flights, setFlights] = useState<FlightCoin[]>([])
  const flightsRef = useRef<FlightCoin[]>([])
  flightsRef.current = flights
  const [pileMotion, setPileMotion] = useState<PileMotion>('idle')

  const syncShown = useCallback((value: number) => {
    const next = Math.max(0, Math.floor(value))
    shownRef.current = next
    setShownCoins(next)
    setLastShownCoins(next)
  }, [])

  const pileCenter = useCallback((): { x: number; y: number } => {
    const el = pileRef.current
    if (!el) {
      return {
        x: window.innerWidth * 0.82,
        y: window.innerHeight * 0.55,
      }
    }
    return rectCenter(el.getBoundingClientRect())
  }, [])

  const setMotionBriefly = useCallback((motion: PileMotion, ms: number) => {
    // A bounce never restarts or interrupts a running pile motion.
    if (motion === 'bounce' && packTimer.current !== null) return
    if (packTimer.current !== null) window.clearTimeout(packTimer.current)
    setPileMotion(motion)
    packTimer.current = window.setTimeout(() => {
      setPileMotion('idle')
      packTimer.current = null
    }, ms)
  }, [])

  const landAmount = useCallback(
    (amount: number) => {
      const before = shownRef.current
      const after = before + amount
      const crossed = bagsGained(before, after)
      syncShown(after)
      playSound('coinClink')

      if (crossed > 0) {
        setMotionBriefly('packing', 560)
        playSound('coinBag')
      } else if (pendingInRef.current === 0) {
        // Bounce once, on the last coin of the batch (coins still pop in one by one).
        setMotionBriefly('bounce', 280)
      }
    },
    [setMotionBriefly, syncShown],
  )

  const detachAmount = useCallback(
    (amount: number) => {
      const before = shownRef.current
      const after = Math.max(0, before - amount)
      const lostBags = bagsGained(after, before)
      syncShown(after)
      playSound('coinSpend')
      if (lostBags > 0 || before % COINS_PER_BAG === 0) {
        setMotionBriefly('unpacking', 520)
        playSound('coinBag')
      } else {
        setMotionBriefly('bounce', 240)
      }
    },
    [setMotionBriefly, syncShown],
  )

  const buildFlights = useCallback(
    (delta: number): FlightCoin[] => {
      const plan = planFlights(delta)
      if (plan.count === 0) return []
      const amounts = distributeAmounts(plan.amount, plan.count)
      const pile = pileCenter()
      const direction: 'in' | 'out' = delta > 0 ? 'in' : 'out'

      let from: { x: number; y: number }
      let to: { x: number; y: number }
      if (direction === 'in') {
        from = pointFromRect(takeCoinAnchor() ?? queryCoinSource(), defaultEarnOrigin)
        to = pile
      } else {
        from = pile
        to = pointFromRect(
          takeCoinAnchor() ?? queryCoinTarget('boss'),
          defaultSpendTarget,
        )
      }

      return amounts.map((amount, index) => {
        const sway = ((index % 5) - 2) * 30
        const arc = 48 + (index % 3) * 16
        return {
          id: nextFlightId(),
          direction,
          from,
          mid: {
            x: (from.x + to.x) / 2 + (direction === 'in' ? sway : -sway),
            y: Math.min(from.y, to.y) - arc,
          },
          to,
          delay: index * 0.07,
          amount,
        }
      })
    },
    [pileCenter],
  )

  const applyDelta = useCallback(
    (delta: number) => {
      if (delta === 0) return

      if (reducedMotion) {
        pendingInRef.current = 0
        setFlights([])
        syncShown(coins)
        return
      }

      if (delta > 0) {
        pendingInRef.current += delta
        setFlights((prev) => [...prev, ...buildFlights(delta)])
        return
      }

      // Spending: detach from the pile immediately, then fly out.
      detachAmount(-delta)
      setFlights((prev) => [...prev, ...buildFlights(delta)])
    },
    [buildFlights, coins, detachAmount, reducedMotion, syncShown],
  )

  const onFlightComplete = useCallback(
    (id: number) => {
      if (settledFlights.current.has(id)) return
      settledFlights.current.add(id)

      // Read from a ref: state updaters may run lazily, so reading the flight
      // inside setFlights could miss it and drop the landed coins.
      const completed = flightsRef.current.find((f) => f.id === id)
      setFlights((prev) => prev.filter((f) => f.id !== id))
      if (completed?.direction === 'in') {
        pendingInRef.current = Math.max(
          0,
          pendingInRef.current - completed.amount,
        )
        landAmount(completed.amount)
      }
    },
    [landAmount],
  )

  useLayoutEffect(() => {
    const skip = consumeSkipAnimation()
    const remembered = getLastShownCoins()

    if (!mountedRef.current) {
      mountedRef.current = true
      // Animate only if the balance differs from what the previous wallet
      // last showed (e.g. chest reward); otherwise just show it.
      if (skip || remembered === null || reducedMotion || remembered === coins) {
        syncShown(coins)
        return
      }
      syncShown(remembered)
      applyDelta(coins - remembered)
      return
    }

    const visual = shownRef.current + pendingInRef.current
    const delta = coins - visual
    if (delta === 0) return

    if (reducedMotion || skip) {
      pendingInRef.current = 0
      setFlights([])
      syncShown(coins)
      return
    }

    applyDelta(delta)
  }, [applyDelta, coins, reducedMotion, syncShown])

  // If unmounted mid-flight, remember the full balance so coins still flying
  // in are not lost / re-animated later as a lump sum.
  useLayoutEffect(
    () => () => {
      if (pendingInRef.current > 0) {
        setLastShownCoins(shownRef.current + pendingInRef.current)
      }
    },
    [],
  )

  return {
    shownCoins,
    flights,
    pileMotion,
    pileRef,
    onFlightComplete,
  }
}
