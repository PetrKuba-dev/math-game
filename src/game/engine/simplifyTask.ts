import { makeChoices } from '../generator/ops'
import type { Rng } from '../random'
import { pick } from '../random'
import type { ComparisonSign, MathTask } from './gameTypes'

const DEFAULT_SIGNS: ComparisonSign[] = ['<', '=', '>']

export function canSimplify(task: MathTask): boolean {
  if (task.answerMode === 'numpad') {
    return typeof task.answer === 'number'
  }
  if (task.answerMode === 'choice') {
    return (task.choices?.length ?? 0) > 2
  }
  if (task.answerMode === 'comparison') {
    const options = task.signChoices ?? DEFAULT_SIGNS
    return options.length > 2
  }
  return false
}

export function simplifyTask(task: MathTask, rng: Rng): MathTask | null {
  if (!canSimplify(task)) return null

  if (task.answerMode === 'numpad' && typeof task.answer === 'number') {
    return {
      ...task,
      answerMode: 'choice',
      choices: makeChoices(task.answer, rng, 4),
    }
  }

  if (task.answerMode === 'choice' && task.choices && task.choices.length > 2) {
    const answer = task.answer as number
    const wrong = task.choices.filter((c) => c !== answer)
    if (wrong.length === 0) return null
    const keptWrong = pick(rng, wrong)
    return {
      ...task,
      choices: task.choices.filter((c) => c === answer || c === keptWrong),
    }
  }

  if (task.answerMode === 'comparison') {
    const options = task.signChoices ?? DEFAULT_SIGNS
    const answer = task.answer as ComparisonSign
    const wrong = options.filter((c) => c !== answer)
    if (wrong.length === 0) return null
    const keptWrong = pick(rng, wrong)
    return {
      ...task,
      signChoices: options.filter((c) => c === answer || c === keptWrong),
    }
  }

  return null
}
