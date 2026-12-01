import type { MathTask } from '../engine/gameTypes'
import type { Rng } from '../random'
import { chance } from '../random'
import { classifyAndReward, crossesTenBoundary } from './classify'
import { buildComparisonHint } from './hints'
import {
  compareValues,
  formatOp,
  generateOperands,
  makeId,
  pickOperation,
} from './ops'

export function generateComparison(
  difficulty: number,
  maxNumber: number,
  rng: Rng,
): MathTask {
  const leftOp = pickOperation(difficulty, rng)
  const rightOp = pickOperation(difficulty, rng)
  const left = generateOperands(leftOp, maxNumber, difficulty, rng)
  let right = generateOperands(rightOp, maxNumber, difficulty, rng)

  // Occasionally force equality for variety
  if (chance(rng, 0.2)) {
    right = { ...left }
  }

  const answer = compareValues(left.result, right.result)
  const leftSymbol = formatOp(leftOp)
  const rightSymbol = formatOp(rightOp)
  const leftExpr = `${left.a} ${leftSymbol} ${left.b}`
  const rightExpr = `${right.a} ${rightSymbol} ${right.b}`
  const question = `${leftExpr} ? ${rightExpr}`

  const { difficulty: taskDifficulty, reward } = classifyAndReward(
    {
      type: 'comparison',
      operation: leftOp,
      operands: [left.a, left.b, right.a, right.b],
      result: Math.max(left.result, right.result),
      crossesTen:
        crossesTenBoundary(left.a, left.b, leftOp) ||
        crossesTenBoundary(right.a, right.b, rightOp),
      steps: 2,
    },
    rng,
  )

  return {
    id: makeId(rng),
    type: 'comparison',
    difficulty: taskDifficulty,
    question,
    parts: [
      { kind: 'number', value: String(left.a) },
      { kind: 'operator', value: leftSymbol },
      { kind: 'number', value: String(left.b) },
      { kind: 'blank', value: '?' },
      { kind: 'number', value: String(right.a) },
      { kind: 'operator', value: rightSymbol },
      { kind: 'number', value: String(right.b) },
    ],
    answer,
    answerMode: 'comparison',
    reward,
    operands: [left.a, left.b, right.a, right.b],
    operation: leftOp,
    hint: buildComparisonHint(left.result, rightExpr),
    fingerprint: `cmp:${leftExpr}?${rightExpr}`,
  }
}
