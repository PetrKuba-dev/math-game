import type { Operation, TaskDifficulty, TaskType } from '../engine/gameTypes'
import type { Rng } from '../random'
import { getRewardForDifficulty } from '../economy/rewards'

export interface ComplexityInput {
  type: TaskType
  operation?: Operation
  operands: number[]
  result: number
  crossesTen?: boolean
  steps?: number
}

export function crossesTenBoundary(a: number, b: number, op: Operation): boolean {
  if (op === '+') {
    return a % 10 + (b % 10) >= 10
  }
  if (op === '-') {
    return a % 10 < b % 10
  }
  return false
}

export function scoreComplexity(input: ComplexityInput): number {
  let score = 0
  const maxOperand = Math.max(...input.operands, 0)

  if (maxOperand <= 5) score += 0
  else if (maxOperand <= 10) score += 1
  else if (maxOperand <= 20) score += 2
  else if (maxOperand <= 50) score += 3
  else score += 4

  if (input.crossesTen) score += 2

  switch (input.operation) {
    case '-':
      score += 1
      break
    case '*':
      score += 3
      break
    case '/':
      score += 3
      break
    default:
      break
  }

  switch (input.type) {
    case 'missing-number':
      score += 2
      break
    case 'comparison':
      score += 2
      break
    case 'multi-step':
      score += 3
      break
    default:
      break
  }

  if ((input.steps ?? 1) > 1) score += 2

  if (input.result > 50) score += 1
  if (input.result > 100) score += 1

  return score
}

export function classifyDifficulty(score: number): TaskDifficulty {
  if (score <= 3) return 'easy'
  if (score <= 6) return 'medium'
  return 'hard'
}

export function classifyAndReward(
  input: ComplexityInput,
  rng: Rng,
): { difficulty: TaskDifficulty; reward: number; score: number } {
  const score = scoreComplexity(input)
  const difficulty = classifyDifficulty(score)
  return {
    score,
    difficulty,
    reward: getRewardForDifficulty(difficulty, rng),
  }
}
