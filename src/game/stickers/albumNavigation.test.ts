import { describe, expect, it } from 'vitest'
import {
  clampPage,
  getFlipDirection,
  getNextPage,
  getPrevPage,
  getSpreadStart,
  getVisiblePages,
} from './albumNavigation'

describe('albumNavigation', () => {
  it('aligns spreads to even pages', () => {
    expect(getSpreadStart(0, 'spread')).toBe(0)
    expect(getSpreadStart(1, 'spread')).toBe(0)
    expect(getSpreadStart(7, 'spread')).toBe(6)
    expect(getSpreadStart(7, 'single')).toBe(7)
  })

  it('returns visible pages for both modes', () => {
    expect(getVisiblePages(3, 'spread', 10)).toEqual([2, 3])
    expect(getVisiblePages(3, 'single', 10)).toEqual([3])
    expect(getVisiblePages(8, 'spread', 9)).toEqual([8])
    expect(getVisiblePages(42, 'spread', 10)).toEqual([8, 9])
  })

  it('clamps invalid page indexes', () => {
    expect(clampPage(-1, 10)).toBe(0)
    expect(clampPage(12, 10)).toBe(9)
    expect(clampPage(1.5, 10)).toBe(0)
    expect(clampPage(3, 0)).toBe(0)
  })

  it('stops at the edges', () => {
    expect(getPrevPage(1, 'spread')).toBeNull()
    expect(getPrevPage(3, 'spread')).toBe(0)
    expect(getPrevPage(3, 'single')).toBe(2)
    expect(getNextPage(8, 'spread', 10)).toBeNull()
    expect(getNextPage(9, 'single', 10)).toBeNull()
    expect(getNextPage(5, 'spread', 10)).toBe(6)
    expect(getNextPage(5, 'single', 10)).toBe(6)
  })

  it('flips toward the target spread', () => {
    expect(getFlipDirection(0, 1, 'spread')).toBe(0)
    expect(getFlipDirection(0, 1, 'single')).toBe(1)
    expect(getFlipDirection(1, 9, 'spread')).toBe(1)
    expect(getFlipDirection(9, 2, 'spread')).toBe(-1)
  })
})
