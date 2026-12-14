import { gameConfig } from '../../config/gameConfig'
import type { Rng } from '../random'
import { chance } from '../random'

export function getDifficulty(level: number): number {
  const safeLevel = Math.max(1, level)
  const { span, exp } = gameConfig.difficulty
  const t = (safeLevel - 1) / span
  return 100 * Math.pow(t, exp)
}

export function getMaxNumber(difficulty: number): number {
  const { points, lateGrowthPerPoint } = gameConfig.numberRange

  const first = points[0]
  if (difficulty <= first.at) return first.max

  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1]
    const next = points[i]
    if (difficulty < next.at) {
      const t = (difficulty - prev.at) / (next.at - prev.at)
      return Math.round(prev.max + t * (next.max - prev.max))
    }
  }

  const last = points[points.length - 1]
  return Math.round(last.max + (difficulty - last.at) * lateGrowthPerPoint)
}

export function applyDifficultyJitter(base: number, rng: Rng): number {
  const { easierChance, harderChance, easierDelta, harderDelta, smallDelta } =
    gameConfig.jitter
  let effective = base
  if (chance(rng, easierChance)) {
    effective -= easierDelta
  } else if (chance(rng, harderChance)) {
    effective += harderDelta
  } else {
    effective += Math.floor((rng() * 2 - 1) * smallDelta)
  }
  return Math.max(0, effective)
}

export function allowsCarryOver(difficulty: number): boolean {
  return difficulty >= gameConfig.thresholds.carryOver
}

export function allowsMultiply(difficulty: number): boolean {
  return difficulty >= gameConfig.thresholds.multiply
}

export function allowsDivide(difficulty: number): boolean {
  return difficulty >= gameConfig.thresholds.divide
}

export function allowsMultiStep(difficulty: number): boolean {
  return difficulty >= gameConfig.thresholds.multiStep
}
