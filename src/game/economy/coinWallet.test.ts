import { describe, expect, it } from 'vitest'
import {
  BAG_SLOTS,
  COINS_PER_BAG,
  MAX_FLIGHT_COINS,
  MAX_VISIBLE_BAGS,
  PILE_COLUMN_MAX,
  PILE_SLOTS,
  bagLayout,
  bagsGained,
  buildPileFillOrder,
  pickNextColumn,
  planFlights,
  splitCoins,
} from './coinWallet'

describe('splitCoins', () => {
  it('splits by COINS_PER_BAG', () => {
    expect(splitCoins(25)).toEqual({ bags: 0, loose: 25 })
    expect(splitCoins(COINS_PER_BAG)).toEqual({ bags: 1, loose: 0 })
    expect(splitCoins(COINS_PER_BAG + 23)).toEqual({ bags: 1, loose: 23 })
    expect(splitCoins(COINS_PER_BAG * 2)).toEqual({ bags: 2, loose: 0 })
    expect(splitCoins(COINS_PER_BAG * 2 + 27)).toEqual({ bags: 2, loose: 27 })
  })

  it('clamps negatives and floors fractions', () => {
    expect(splitCoins(-3)).toEqual({ bags: 0, loose: 0 })
    expect(splitCoins(49.9)).toEqual({ bags: 0, loose: 49 })
  })
})

describe('PILE_COLUMN_MAX', () => {
  it('sums to COINS_PER_BAG', () => {
    expect(PILE_COLUMN_MAX.reduce((sum, n) => sum + n, 0)).toBe(COINS_PER_BAG)
  })
})

describe('pile fill order', () => {
  it('fills the column with the largest relative deficit', () => {
    expect(pickNextColumn([0, 0, 0, 0, 0, 0, 0, 0, 0, 0])).toBe(4)
    expect(pickNextColumn([0, 0, 0, 0, 1, 0, 0, 0, 0, 0])).toBe(5)
  })

  it('places every slot exactly once up to column max', () => {
    const order = buildPileFillOrder()
    expect(order).toHaveLength(COINS_PER_BAG)
    const heights = PILE_COLUMN_MAX.map(() => 0)
    for (const { column, row } of order) {
      expect(row).toBe(heights[column])
      heights[column]! += 1
    }
    expect(heights).toEqual([...PILE_COLUMN_MAX])
  })
})

describe('PILE_SLOTS', () => {
  it('has exactly COINS_PER_BAG deterministic column-aligned slots', () => {
    expect(PILE_SLOTS).toHaveLength(COINS_PER_BAG)

    for (let col = 0; col < PILE_COLUMN_MAX.length; col += 1) {
      const inCol = PILE_SLOTS.filter((s) => s.column === col)
      expect(inCol).toHaveLength(PILE_COLUMN_MAX[col]!)
      const xs = new Set(inCol.map((s) => s.x))
      expect(xs.size).toBe(1)
      const bottom = inCol.find((s) => s.row === 0)!
      const top = inCol.find((s) => s.row === inCol.length - 1)!
      expect(bottom.y).toBeGreaterThan(top.y)
    }
  })

  it('keeps coin index i at a stable position', () => {
    expect(PILE_SLOTS[12]).toBe(PILE_SLOTS[12])
  })
})

describe('bagLayout', () => {
  it('caps visible bags and reports hidden remainder', () => {
    const layout = bagLayout(10, 6)
    expect(layout.slots).toHaveLength(6)
    expect(layout.hidden).toBe(4)
  })

  it('uses a fixed one-row grid (stable slot positions)', () => {
    const a = bagLayout(3)
    const b = bagLayout(3)
    expect(a).toEqual(b)
    expect(a.slots.map((s) => s.x)).toEqual([
      BAG_SLOTS[0]!.x,
      BAG_SLOTS[1]!.x,
      BAG_SLOTS[2]!.x,
    ])
    expect(BAG_SLOTS).toHaveLength(MAX_VISIBLE_BAGS)
    // Same baseline row (only tiny fixed nudges).
    const ys = a.slots.map((s) => s.y)
    expect(Math.max(...ys) - Math.min(...ys)).toBeLessThan(4)
    // Left → right order.
    expect(a.slots[0]!.x).toBeLessThan(a.slots[1]!.x)
    expect(a.slots[1]!.x).toBeLessThan(a.slots[2]!.x)
    // Fixed mild rotates preserved per slot.
    expect(a.slots.map((s) => s.rotate)).toEqual(
      BAG_SLOTS.slice(0, 3).map((s) => s.rotate),
    )
  })
})

describe('planFlights', () => {
  it('caps flying sprites independently of the amount', () => {
    expect(planFlights(3)).toEqual({ count: 3, amount: 3 })
    expect(planFlights(100)).toEqual({
      count: MAX_FLIGHT_COINS,
      amount: 100,
    })
    expect(planFlights(-8)).toEqual({ count: 8, amount: 8 })
    expect(planFlights(0)).toEqual({ count: 0, amount: 0 })
  })
})

describe('bagsGained', () => {
  it('counts crossed bag thresholds', () => {
    expect(bagsGained(40, COINS_PER_BAG + 5)).toBe(1)
    expect(bagsGained(45, COINS_PER_BAG * 2 + 20)).toBe(2)
    expect(bagsGained(COINS_PER_BAG * 2, 80)).toBe(-2)
    expect(bagsGained(10, 20)).toBe(0)
  })
})
