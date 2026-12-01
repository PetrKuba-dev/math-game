import type { AnswerMode, MathTask } from '../engine/gameTypes'
import type { Rng } from '../random'
import { classifyAndReward, crossesTenBoundary } from './classify'
import { buildCalculationHint } from './hints'
import {
  formatOp,
  generateOperands,
  makeChoices,
  makeId,
  pickOperation,
} from './ops'

export function generateCalculation(
  difficulty: number,
  maxNumber: number,
  answerMode: AnswerMode,
  rng: Rng,
): MathTask {
  const operation = pickOperation(difficulty, rng)
  const { a, b, result } = generateOperands(operation, maxNumber, difficulty, rng)
  const { difficulty: taskDifficulty, reward } = classifyAndReward(
    {
      type: 'calculation',
      operation,
      operands: [a, b],
      result,
      crossesTen: crossesTenBoundary(a, b, operation),
      steps: 1,
    },
    rng,
  )

  const opSymbol = formatOp(operation)
  const question = `${a} ${opSymbol} ${b} = ?`

  return {
    id: makeId(rng),
    type: 'calculation',
    difficulty: taskDifficulty,
    question,
    parts: [
      { kind: 'number', value: String(a) },
      { kind: 'operator', value: opSymbol },
      { kind: 'number', value: String(b) },
      { kind: 'equals', value: '=' },
      { kind: 'blank', value: '?' },
    ],
    answer: result,
    answerMode: answerMode === 'comparison' ? 'choice' : answerMode,
    choices: answerMode === 'numpad' ? undefined : makeChoices(result, rng),
    reward,
    operands: [a, b],
    operation,
    hint: buildCalculationHint(a, b, operation),
    fingerprint: `${a}${operation}${b}`,
  }
}
