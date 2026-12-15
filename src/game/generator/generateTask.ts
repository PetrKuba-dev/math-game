import { gameConfig } from '../../config/gameConfig'
import type { AnswerMode, MathTask, TaskType } from '../engine/gameTypes'
import type { Rng } from '../random'
import { mulberry32, weightedPick } from '../random'
import {
  applyDifficultyJitter,
  getDifficulty,
  getMaxNumber,
} from './difficulty'
import { generateCalculation } from './generateCalculation'
import { generateComparison } from './generateComparison'
import { generateMissingNumber } from './generateMissingNumber'
import { generateMultiStep } from './generateMultiStep'
import { formatOp, generateAddends, makeChoices, makeId } from './ops'
import { validateTask } from './validation'
import { getTaskTypeWeights } from './weights'
import { buildCalculationHint } from './hints'
import { classifyAndReward } from './classify'

export interface GenerateTaskOptions {
  level: number
  seed: number
  recentFingerprints?: string[]
  recentTypes?: TaskType[]
  recentAnswerModes?: AnswerMode[]
  /** Added to the level difficulty (harder boss tasks). */
  difficultyBonus?: number
  rng?: Rng
}

function pickAnswerMode(
  type: TaskType,
  rng: Rng,
  recentModes: AnswerMode[],
): AnswerMode {
  if (type === 'comparison') return 'comparison'

  const lastTwo = recentModes.slice(-2)
  const preferNumpad =
    lastTwo.filter((mode) => mode === 'choice').length >= 2
  const preferChoice =
    lastTwo.filter((mode) => mode === 'numpad').length >= 2

  if (preferNumpad) return 'numpad'
  if (preferChoice) return 'choice'
  return rng() < 0.5 ? 'choice' : 'numpad'
}

function pickType(
  difficulty: number,
  rng: Rng,
  recentTypes: TaskType[],
): TaskType {
  const weights = getTaskTypeWeights(difficulty)
  const entries: { item: TaskType; weight: number }[] = [
    { item: 'calculation', weight: weights.calculation },
    { item: 'missing-number', weight: weights['missing-number'] },
    { item: 'comparison', weight: weights.comparison },
    { item: 'multi-step', weight: weights['multi-step'] },
  ]

  const lastTwo = recentTypes.slice(-gameConfig.history.maxSameTypeInRow)
  if (
    lastTwo.length >= gameConfig.history.maxSameTypeInRow &&
    lastTwo.every((type) => type === lastTwo[0])
  ) {
    const banned = lastTwo[0]!
    for (const entry of entries) {
      if (entry.item === banned) entry.weight *= 0.05
    }
  }

  return weightedPick(rng, entries)
}

function createFallbackTask(rng: Rng): MathTask {
  const { a, b, result } = generateAddends(10, 0, rng)
  const { difficulty, reward } = classifyAndReward(
    {
      type: 'calculation',
      operation: '+',
      operands: [a, b],
      result,
      crossesTen: false,
      steps: 1,
    },
    rng,
  )
  const opSymbol = formatOp('+')
  return {
    id: makeId(rng),
    type: 'calculation',
    difficulty,
    question: `${a} ${opSymbol} ${b} = ?`,
    parts: [
      { kind: 'number', value: String(a) },
      { kind: 'operator', value: opSymbol },
      { kind: 'number', value: String(b) },
      { kind: 'equals', value: '=' },
      { kind: 'blank', value: '?' },
    ],
    answer: result,
    answerMode: 'choice',
    choices: makeChoices(result, rng),
    reward,
    operands: [a, b],
    operation: '+',
    hint: buildCalculationHint(a, b, '+'),
    fingerprint: `${a}+${b}`,
  }
}

function buildOnce(
  difficulty: number,
  maxNumber: number,
  type: TaskType,
  answerMode: AnswerMode,
  rng: Rng,
): MathTask {
  switch (type) {
    case 'missing-number':
      return generateMissingNumber(difficulty, maxNumber, answerMode, rng)
    case 'comparison':
      return generateComparison(difficulty, maxNumber, rng)
    case 'multi-step':
      return generateMultiStep(difficulty, maxNumber, answerMode, rng)
    case 'calculation':
    default:
      return generateCalculation(difficulty, maxNumber, answerMode, rng)
  }
}

export function generateTask(options: GenerateTaskOptions): MathTask {
  const rng = options.rng ?? mulberry32(options.seed)
  const baseDifficulty =
    getDifficulty(options.level) + (options.difficultyBonus ?? 0)
  const recentFingerprints = options.recentFingerprints ?? []
  const recentTypes = options.recentTypes ?? []
  const recentAnswerModes = options.recentAnswerModes ?? []

  let best: MathTask | null = null

  for (let attempt = 0; attempt < gameConfig.history.maxAttempts; attempt += 1) {
    const effective = applyDifficultyJitter(baseDifficulty, rng)
    const maxNumber = getMaxNumber(effective)
    const type = pickType(effective, rng, recentTypes)
    const answerMode = pickAnswerMode(type, rng, recentAnswerModes)
    const task = buildOnce(effective, maxNumber, type, answerMode, rng)

    if (!validateTask(task)) continue
    if (recentFingerprints.includes(task.fingerprint)) {
      best = best ?? task
      continue
    }
    return task
  }

  if (best && validateTask(best)) return best
  return createFallbackTask(rng)
}

export { getDifficulty }
