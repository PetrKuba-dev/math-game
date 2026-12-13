import type { MathTask, Operation } from '../engine/gameTypes'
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

function isSameExpression(
  x: { op: Operation; a: number; b: number },
  y: { op: Operation; a: number; b: number },
): boolean {
  if (x.op !== y.op) return false
  if (x.a === y.a && x.b === y.b) return true
  const commutative = x.op === '+' || x.op === '*'
  return commutative && x.a === y.b && x.b === y.a
}

export function generateComparison(
  difficulty: number,
  maxNumber: number,
  rng: Rng,
): MathTask {
  type Side = { op: Operation; a: number; b: number; result: number }
  const makeSide = (): Side => {
    const op = pickOperation(difficulty, rng)
    return { op, ...generateOperands(op, maxNumber, difficulty, rng) }
  }

  // Higher difficulty -> results must be closer together.
  const t = Math.min(Math.max(difficulty, 0) / 60, 1)
  const maxRatio = 0.7 - 0.6 * t // 0.7 (easy) .. 0.1 (hard)
  const wantEqual = chance(rng, 0.2)

  let leftSide = makeSide()
  let rightSide = makeSide()
  let found = false
  for (let attempt = 0; attempt < 200; attempt += 1) {
    leftSide = makeSide()
    rightSide = makeSide()
    if (isSameExpression(leftSide, rightSide)) continue
    const diff = Math.abs(leftSide.result - rightSide.result)
    if (wantEqual) {
      if (diff !== 0) continue
    } else {
      const maxDiff = Math.max(
        1,
        Math.round(Math.max(leftSide.result, rightSide.result) * maxRatio),
      )
      if (diff > maxDiff) continue
    }
    found = true
    break
  }
  if (!found) {
    // Fallback: guarantee different expressions at least
    for (let attempt = 0; attempt < 200; attempt += 1) {
      leftSide = makeSide()
      rightSide = makeSide()
      if (!isSameExpression(leftSide, rightSide)) break
    }
  }

  const leftOp = leftSide.op
  const rightOp = rightSide.op
  const left = leftSide
  const right = rightSide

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
