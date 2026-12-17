import { mulberry32 } from '../random'

export const COINS_PER_BAG = 100
export const MAX_FLIGHT_COINS = 12
export const MAX_VISIBLE_BAGS = 6
export const MAX_VISIBLE_BAGS_COMPACT = 4

/**
 * Full-pile silhouette: 10 front-facing columns.
 * Bottom is the widest base; center columns are tallest.
 * Sum must equal COINS_PER_BAG.
 */
export const PILE_COLUMN_MAX = [4, 8, 14, 11, 15, 13, 9, 12, 6, 8] as const

export interface CoinSplit {
  bags: number
  loose: number
}

export interface PileSlot {
  /** Horizontal center in % of pile width (0–100). */
  x: number
  /** Vertical center in % of pile height (0–100), higher = lower on screen. */
  y: number
  /** Degrees — small lean, still readable as a front-facing coin. */
  rotate: number
  /** Degrees — small lean, still readable as a front-facing coin. */
  skew: number
  /** Paint order; higher draws on top. */
  z: number
  /** Slight brightness tilt for depth (0–1). */
  tilt: number
  column: number
  row: number
}

export interface BagSlot {
  x: number
  y: number
  rotate: number
  z: number
  scale: number
}

export interface BagLayout {
  slots: BagSlot[]
  hidden: number
}

export interface FlightPlan {
  /** How many flying coin sprites to spawn. */
  count: number
  /** Total coins represented by the flights (may equal |delta|). */
  amount: number
}

export function splitCoins(total: number): CoinSplit {
  const safe = Math.max(0, Math.floor(total))
  return {
    bags: Math.floor(safe / COINS_PER_BAG),
    loose: safe % COINS_PER_BAG,
  }
}

/** Pick the column that is furthest from its max height (tie → closer to center). */
export function pickNextColumn(heights: readonly number[]): number {
  let best = 0
  let bestScore = -Infinity
  const center = (PILE_COLUMN_MAX.length - 1) / 2

  for (let col = 0; col < PILE_COLUMN_MAX.length; col += 1) {
    const max = PILE_COLUMN_MAX[col]!
    if (heights[col]! >= max) continue
    const deficit = 1 - heights[col]! / max
    const centrality = 1 - Math.abs(col - center) / center
    const score = deficit * 1000 + centrality
    if (score > bestScore) {
      bestScore = score
      best = col
    }
  }
  return best
}

/** Ordered (column, row) placements for coins 0..49. */
export function buildPileFillOrder(): { column: number; row: number }[] {
  const heights = PILE_COLUMN_MAX.map(() => 0)
  const order: { column: number; row: number }[] = []
  const total = PILE_COLUMN_MAX.reduce((sum, n) => sum + n, 0)

  for (let i = 0; i < total; i += 1) {
    const column = pickNextColumn(heights)
    const row = heights[column]!
    order.push({ column, row })
    heights[column] = row + 1
  }
  return order
}

function buildPileSlots(): PileSlot[] {
  const order = buildPileFillOrder()
  const colCount = PILE_COLUMN_MAX.length
  const xLeft = 0
  const xRight = 88
  const yBottom = 90
  const skew = 20
  /** Vertical step between stacked coins (% of pile). Heavy overlap = front view. */
  const yStep = 5
  const rng = mulberry32(0xc01_fa11)

  return order.map(({ column, row }) => {
    const t = column / (colCount - 1)
    const x = xLeft + t * (xRight - xLeft)
    const y = yBottom - row * yStep
    // Gentle column lean + tiny deterministic wobble (not a random scatter).
    const lean = (column - (colCount - 1) / 2) * 2.2
    const wobble = (rng() - 0.5) * 4 - skew *2
    return {
      x,
      y,
      rotate: lean + wobble,
      skew: skew,
      // Front columns/rows draw on top; bottom of a stack stays behind.
      z: row * colCount + column,
      tilt: 0.72 + row * 0.04 + (rng() - 0.5) * 0.06,
      column,
      row,
    }
  })
}

export const PILE_SLOTS: readonly PileSlot[] = buildPileSlots()

/** Mild fixed leans for bag slots 0..MAX_VISIBLE_BAGS-1 (one row). */
const BAG_ROTATES = [-7, 5, -6, 8, -5, 6] as const
const BAG_Y_NUDGE = [0, 1.5, -1, 1, -1.5, 0.5] as const

/**
 * Fixed one-row grid for bags. Slot i always maps to the same x/y/rotate
 * for a given maxVisible (bags slightly overlap left → right).
 */
export function buildBagSlots(maxVisible: number = MAX_VISIBLE_BAGS): BagSlot[] {
  const count = Math.max(1, Math.min(MAX_VISIBLE_BAGS, Math.floor(maxVisible)))
  const xLeft = 8
  const xRight = 60
  const yBase = -10

  return Array.from({ length: count }, (_, i) => {
    const t = count === 1 ? 0.5 : i / (count - 1)
    return {
      x: xLeft + t * (xRight - xLeft),
      y: yBase + (BAG_Y_NUDGE[i] ?? 0),
      rotate: BAG_ROTATES[i] ?? (i % 2 === 0 ? -6 : 6),
      z: i,
      scale: 1,
    }
  })
}

export const BAG_SLOTS: readonly BagSlot[] = buildBagSlots(MAX_VISIBLE_BAGS)
export const BAG_SLOTS_COMPACT: readonly BagSlot[] = buildBagSlots(
  MAX_VISIBLE_BAGS_COMPACT,
)

export function bagLayout(
  count: number,
  maxVisible: number = MAX_VISIBLE_BAGS,
): BagLayout {
  const safe = Math.max(0, Math.floor(count))
  const visible = Math.min(safe, maxVisible)
  const hidden = Math.max(0, safe - visible)
  const grid =
    maxVisible <= MAX_VISIBLE_BAGS_COMPACT ? BAG_SLOTS_COMPACT : BAG_SLOTS
  return {
    slots: grid.slice(0, visible).map((slot) => ({ ...slot })),
    hidden,
  }
}

/** Cap flying sprites while still representing the full amount. */
export function planFlights(delta: number): FlightPlan {
  const amount = Math.abs(Math.floor(delta))
  if (amount <= 0) return { count: 0, amount: 0 }
  return {
    count: Math.min(MAX_FLIGHT_COINS, amount),
    amount,
  }
}

/** How many bag thresholds are crossed when going from `from` to `to`. */
export function bagsGained(from: number, to: number): number {
  return (
    Math.floor(Math.max(0, to) / COINS_PER_BAG) -
    Math.floor(Math.max(0, from) / COINS_PER_BAG)
  )
}
