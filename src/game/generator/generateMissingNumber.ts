import type { AnswerMode, MathTask } from '../engine/gameTypes'
import type { Rng } from '../random'
import { pick } from '../random'
import { classifyAndReward, crossesTenBoundary } from './classify'
import { buildMissingHintFromParts } from './hints'
import {
  formatOp,
  generateOperands,
  makeChoices,
  makeId,
  pickOperation,
} from './ops'

type BlankSlot = 'a' | 'b' | 'result'

export function generateMissingNumber(
  difficulty: number,
  maxNumber: number,
  answerMode: AnswerMode,
  rng: Rng,
): MathTask {
  const operation = pickOperation(difficulty, rng)
  const { a, b, result } = generateOperands(operation, maxNumber, difficulty, rng)

  // For division/multiplication prefer blank on result or second operand for clarity
  const blank: BlankSlot =
    operation === '/' || operation === '*'
      ? pick(rng, ['b', 'result'] as const)
      : pick(rng, ['a', 'b', 'result'] as const)

  const answer = blank === 'a' ? a : blank === 'b' ? b : result
  const opSymbol = formatOp(operation)

  const left = blank === 'a' ? '?' : String(a)
  const right = blank === 'b' ? '?' : String(b)
  const end = blank === 'result' ? '?' : String(result)
  const question = `${left} ${opSymbol} ${right} = ${end}`

  const { difficulty: taskDifficulty, reward } = classifyAndReward(
    {
      type: 'missing-number',
      operation,
      operands: [a, b],
      result,
      crossesTen: crossesTenBoundary(a, b, operation),
      steps: 1,
    },
    rng,
  )

  const mode = answerMode === 'comparison' ? 'choice' : answerMode

  return {
    id: makeId(rng),
    type: 'missing-number',
    difficulty: taskDifficulty,
    question,
    parts: [
      { kind: blank === 'a' ? 'blank' : 'number', value: left },
      { kind: 'operator', value: opSymbol },
      { kind: blank === 'b' ? 'blank' : 'number', value: right },
      { kind: 'equals', value: '=' },
      { kind: blank === 'result' ? 'blank' : 'number', value: end },
    ],
    answer,
    answerMode: mode,
    choices: mode === 'numpad' ? undefined : makeChoices(answer, rng),
    reward,
    operands: [a, b],
    operation,
    hint: buildMissingHintFromParts(a, b, operation, blank),
    fingerprint: `miss:${a}${operation}${b}=${result}:${blank}`,
  }
}
