import { gameConfig } from '../../config/gameConfig'
import type { Operation, TaskType } from '../engine/gameTypes'

interface WeightPoint {
  at: number
  weight: number
}

function interpolate(points: readonly WeightPoint[], difficulty: number): number {
  if (points.length === 0) return 0
  if (difficulty <= points[0]!.at) return points[0]!.weight
  const last = points[points.length - 1]!
  if (difficulty >= last.at) return last.weight

  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i]!
    const b = points[i + 1]!
    if (difficulty >= a.at && difficulty <= b.at) {
      const t = (difficulty - a.at) / (b.at - a.at || 1)
      return a.weight + t * (b.weight - a.weight)
    }
  }
  return last.weight
}

const multiply = gameConfig.thresholds.multiply
const divide = gameConfig.thresholds.divide
const missingNumber = gameConfig.thresholds.missingNumber
const comparison = gameConfig.thresholds.comparison
const multiStep = gameConfig.thresholds.multiStep

const TYPE_CURVES: Record<TaskType, WeightPoint[]> = {
  calculation: [
    { at: 0, weight: 100 },
    { at: 20, weight: 70 },
    { at: 40, weight: 45 },
    { at: 70, weight: 35 },
    { at: 100, weight: 30 },
  ],
  'missing-number': [
    { at: 0, weight: 0 },
    { at: missingNumber, weight: 0 },
    { at: 20, weight: 18 },
    { at: 45, weight: 25 },
    { at: 100, weight: 25 },
  ],
  comparison: [
    { at: 0, weight: 0 },
    { at: comparison, weight: 0 },
    { at: 25, weight: 12 },
    { at: 50, weight: 20 },
    { at: 100, weight: 20 },
  ],
  'multi-step': [
    { at: 0, weight: 0 },
    { at: multiStep, weight: 0 },
    { at: 50, weight: 10 },
    { at: 75, weight: 18 },
    { at: 100, weight: 25 },
  ],
}

const OP_CURVES: Record<Operation, WeightPoint[]> = {
  '+': [
    { at: 0, weight: 70 },
    { at: 30, weight: 40 },
    { at: 60, weight: 30 },
    { at: 100, weight: 25 },
  ],
  '-': [
    { at: 0, weight: 30 },
    { at: 20, weight: 40 },
    { at: 50, weight: 30 },
    { at: 100, weight: 25 },
  ],
  '*': [
    { at: 0, weight: 0 },
    { at: multiply, weight: 0 },
    { at: multiply + 10, weight: 15 },
    { at: multiply + 30, weight: 25 },
    { at: multiply + 60, weight: 35 },
  ],
  '/': [
    { at: 0, weight: 0 },
    { at: divide, weight: 0 },
    { at: divide + 20, weight: 10 },
    { at: divide + 40, weight: 16 },
    { at: divide + 70, weight: 25 },
  ],
}

export function getTaskTypeWeights(difficulty: number): Record<TaskType, number> {
  return {
    calculation: interpolate(TYPE_CURVES.calculation, difficulty),
    'missing-number': interpolate(TYPE_CURVES['missing-number'], difficulty),
    comparison: interpolate(TYPE_CURVES.comparison, difficulty),
    'multi-step': interpolate(TYPE_CURVES['multi-step'], difficulty),
  }
}

export function getOperationWeights(
  difficulty: number,
): Record<Operation, number> {
  return {
    '+': interpolate(OP_CURVES['+'], difficulty),
    '-': interpolate(OP_CURVES['-'], difficulty),
    '*': interpolate(OP_CURVES['*'], difficulty),
    '/': interpolate(OP_CURVES['/'], difficulty),
  }
}

/** Váha poolu preferované edice při výběru jedné samolepky do nabídky obchodu. */
/** at se porovnává s level */
const PREFERRED_EDITION_OFFER_CURVE: WeightPoint[] = [
  { at: 0, weight: 2 },
  { at: 25, weight: 4 },
  { at: 50, weight: 6 },
  { at: 100, weight: 8 },
]

const OFFER_OTHER_EDITION_WEIGHT = 10

export function getPreferredEditionOfferWeight(level: number): number {
  return interpolate(PREFERRED_EDITION_OFFER_CURVE, level)
}

export function getOtherEditionOfferWeight(): number {
  return OFFER_OTHER_EDITION_WEIGHT
}
