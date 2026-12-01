import { describe, expect, it } from 'vitest'
import { gameConfig } from '../../config/gameConfig'
import { mulberry32 } from '../random'
import { getDifficulty } from './difficulty'
import { generateTask } from './generateTask'
import { validateTask } from './validation'
import { getOperationWeights, getTaskTypeWeights } from './weights'

describe('getDifficulty', () => {
  it('increases gradually with level', () => {
    let previous = -1
    for (let level = 1; level <= 80; level += 1) {
      const value = getDifficulty(level)
      expect(value).toBeGreaterThanOrEqual(previous)
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThanOrEqual(100)
      previous = value
    }
  })

  it('matches medium pace checkpoints roughly', () => {
    expect(getDifficulty(1)).toBe(0)
    expect(getDifficulty(8)).toBeGreaterThan(3)
    expect(getDifficulty(8)).toBeLessThan(8)
    expect(getDifficulty(25)).toBeGreaterThan(20)
    expect(getDifficulty(25)).toBeLessThan(35)
  })
})

describe('generateTask', () => {
  it('creates valid tasks across many levels and seeds', () => {
    for (let level = 1; level <= 60; level += 1) {
      for (let seed = 1; seed <= 20; seed += 1) {
        const task = generateTask({ level, seed: level * 1000 + seed })
        expect(validateTask(task)).toBe(true)
        if (task.operation === '/') {
          const [a, b] = task.operands
          expect(a! % b!).toBe(0)
        }
      }
    }
  })

  it('does not introduce multiply/divide too early', () => {
    const threshold = gameConfig.thresholds.multiplyDivide
    for (let level = 1; level <= 20; level += 1) {
      const difficulty = getDifficulty(level)
      expect(difficulty).toBeLessThan(threshold)
      for (let seed = 1; seed <= 40; seed += 1) {
        const task = generateTask({ level, seed: level * 500 + seed })
        expect(task.operation === '*' || task.operation === '/').toBe(false)
        if (task.type === 'comparison') {
          expect(task.question.includes('×') || task.question.includes('÷')).toBe(
            false,
          )
        }
      }
    }
  })

  it('keeps division without remainder', () => {
    for (let level = 30; level <= 70; level += 1) {
      for (let seed = 1; seed <= 30; seed += 1) {
        const task = generateTask({ level, seed: level * 77 + seed })
        if (task.operation === '/') {
          const [a, b] = task.operands
          expect(b).toBeGreaterThan(0)
          expect(a! % b!).toBe(0)
        }
      }
    }
  })

  it('respects type weight trends', () => {
    const early = getTaskTypeWeights(0)
    const late = getTaskTypeWeights(80)
    expect(early.calculation).toBeGreaterThan(late.calculation)
    expect(late['multi-step']).toBeGreaterThan(early['multi-step'])
    expect(late.comparison).toBeGreaterThan(early.comparison)

    const earlyOps = getOperationWeights(0)
    const lateOps = getOperationWeights(80)
    expect(earlyOps['*']).toBe(0)
    expect(earlyOps['/']).toBe(0)
    expect(lateOps['*']).toBeGreaterThan(0)
    expect(lateOps['/']).toBeGreaterThan(0)
  })

  it('is deterministic for the same seed', () => {
    const a = generateTask({ level: 12, seed: 12345 })
    const b = generateTask({ level: 12, seed: 12345 })
    expect(a.fingerprint).toBe(b.fingerprint)
    expect(a.answer).toBe(b.answer)
  })

  it('accepts custom rng', () => {
    const rng = mulberry32(7)
    const task = generateTask({ level: 5, seed: 1, rng })
    expect(validateTask(task)).toBe(true)
  })
})
