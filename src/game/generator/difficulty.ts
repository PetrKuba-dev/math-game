import { gameConfig } from '../../config/gameConfig'
import type { Rng } from '../random'
import { chance } from '../random'

export function getDifficulty(level: number): number {
  const safeLevel = Math.max(1, level)
  const { span, exp } = gameConfig.difficulty
  const t = (safeLevel - 1) / span
  return Math.min(100, 100 * Math.pow(t, exp))
}

export function getMaxNumber(difficulty: number): number {
  const { startMax, earlyMax, midDifficulty, midMax, lateGrowthPerPoint } =
    gameConfig.numberRange

  if (difficulty < 5) return startMax
  if (difficulty < 15) {
    const t = (difficulty - 5) / 10
    return Math.round(startMax + t * (earlyMax - startMax))
  }
  if (difficulty < midDifficulty) {
    const t = (difficulty - 15) / (midDifficulty - 15)
    return Math.round(earlyMax + t * (midMax - earlyMax))
  }
  return Math.round(
    midMax + (difficulty - midDifficulty) * lateGrowthPerPoint,
  )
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
  return Math.max(0, Math.min(100, effective))
}

export function allowsCarryOver(difficulty: number): boolean {
  return difficulty >= gameConfig.thresholds.carryOver
}

export function allowsMultiplyDivide(difficulty: number): boolean {
  return difficulty >= gameConfig.thresholds.multiplyDivide
}

export function allowsMultiStep(difficulty: number): boolean {
  return difficulty >= gameConfig.thresholds.multiStep
}
