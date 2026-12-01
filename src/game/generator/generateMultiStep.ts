import type { AnswerMode, MathTask, Operation } from '../engine/gameTypes'
import type { Rng } from '../random'
import { pick } from '../random'
import { classifyAndReward, crossesTenBoundary } from './classify'
import { buildMultiStepHint } from './hints'
import {
  applyOp,
  formatOp,
  generateOperands,
  makeChoices,
  makeId,
} from './ops'

function pickSimpleOp(rng: Rng): Operation {
  return pick(rng, ['+', '-'] as const)
}

export function generateMultiStep(
  difficulty: number,
  maxNumber: number,
  answerMode: AnswerMode,
  rng: Rng,
): MathTask {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    const innerOp = pickSimpleOp(rng)
    const outerOp = pickSimpleOp(rng)
    const inner = generateOperands(
      innerOp,
      Math.max(10, Math.floor(maxNumber * 0.7)),
      difficulty,
      rng,
    )

    let c: number
    let result: number
    if (outerOp === '+') {
      c = Math.max(
        1,
        Math.min(maxNumber, Math.floor(rng() * Math.min(20, maxNumber)) + 1),
      )
      result = applyOp(inner.result, c, '+')
    } else {
      if (inner.result <= 0) continue
      c = Math.max(1, Math.min(inner.result, Math.floor(rng() * Math.min(15, inner.result)) + 1))
      if (c >= inner.result) c = Math.max(1, inner.result - 1)
      result = applyOp(inner.result, c, '-')
    }

    if (result < 0 || !Number.isInteger(result)) continue

    const innerSymbol = formatOp(innerOp)
    const outerSymbol = formatOp(outerOp)
    const innerExpr = `${inner.a} ${innerSymbol} ${inner.b}`
    const question = `(${innerExpr}) ${outerSymbol} ${c} = ?`

    const { difficulty: taskDifficulty, reward } = classifyAndReward(
      {
        type: 'multi-step',
        operation: outerOp,
        operands: [inner.a, inner.b, c],
        result,
        crossesTen:
          crossesTenBoundary(inner.a, inner.b, innerOp) ||
          crossesTenBoundary(inner.result, c, outerOp),
        steps: 2,
      },
      rng,
    )

    const mode = answerMode === 'comparison' ? 'choice' : answerMode

    return {
      id: makeId(rng),
      type: 'multi-step',
      difficulty: taskDifficulty,
      question,
      parts: [
        { kind: 'paren', value: '(' },
        { kind: 'number', value: String(inner.a) },
        { kind: 'operator', value: innerSymbol },
        { kind: 'number', value: String(inner.b) },
        { kind: 'paren', value: ')' },
        { kind: 'operator', value: outerSymbol },
        { kind: 'number', value: String(c) },
        { kind: 'equals', value: '=' },
        { kind: 'blank', value: '?' },
      ],
      answer: result,
      answerMode: mode,
      choices: mode === 'numpad' ? undefined : makeChoices(result, rng),
      reward,
      operands: [inner.a, inner.b, c],
      operation: outerOp,
      hint: buildMultiStepHint(inner.result, innerExpr),
      fingerprint: `ms:(${inner.a}${innerOp}${inner.b})${outerOp}${c}`,
    }
  }

  // Extremely safe fallback
  return {
    id: makeId(rng),
    type: 'multi-step',
    difficulty: 'medium',
    question: '(2 + 3) − 1 = ?',
    parts: [
      { kind: 'paren', value: '(' },
      { kind: 'number', value: '2' },
      { kind: 'operator', value: '+' },
      { kind: 'number', value: '3' },
      { kind: 'paren', value: ')' },
      { kind: 'operator', value: '−' },
      { kind: 'number', value: '1' },
      { kind: 'equals', value: '=' },
      { kind: 'blank', value: '?' },
    ],
    answer: 4,
    answerMode: answerMode === 'comparison' ? 'choice' : answerMode,
    choices: answerMode === 'numpad' ? undefined : [4, 5, 3, 6],
    reward: 3,
    operands: [2, 3, 1],
    operation: '-',
    hint: buildMultiStepHint(5, '2 + 3'),
    fingerprint: 'ms:(2+3)-1',
  }
}
