import type { ComparisonSign, MathTask, Operation } from '../engine/gameTypes'
import { applyOp, formatOp } from './ops'

export function buildCalculationHint(
  a: number,
  b: number,
  op: Operation,
): string {
  if (op === '+') {
    const toTen = 10 - (a % 10)
    if (toTen > 0 && toTen < b && a >= 5) {
      return `Nejdřív ${a} + ${toTen} = 10, pak přidej zbytek.`
    }
    return `Sčítej po částech: ${a} a ${b}.`
  }
  if (op === '-') {
    return `Zkus odpočítat ${b} od ${a}.`
  }
  if (op === '*') {
    return `Přemýšlej: ${a} skupin po ${b}.`
  }
  return `Kolikrát se ${b} vejde do ${a}?`
}

export function buildMissingHint(
  known: number,
  result: number,
  op: Operation,
  blankPosition: 'left' | 'right' | 'result',
): string {
  if (blankPosition === 'result') {
    return buildCalculationHint(
      known,
      result, // unused pattern - caller should pass both operands for result blank
      op,
    )
  }
  if (op === '+') {
    return `Zkus ${result} − ${known}.`
  }
  if (op === '-') {
    if (blankPosition === 'left') return `Zkus ${result} + ${known}.`
    return `Zkus ${known} − ${result}.`
  }
  if (op === '*') {
    return `Zkus ${result} ÷ ${known}.`
  }
  if (blankPosition === 'left') return `Zkus ${result} × ${known}.`
  return `Zkus ${known} ÷ ${result}.`
}

export function buildMissingHintFromParts(
  a: number,
  b: number,
  op: Operation,
  blank: 'a' | 'b' | 'result',
): string {
  const result = applyOp(a, b, op)
  if (blank === 'result') return buildCalculationHint(a, b, op)
  if (blank === 'a') return buildMissingHint(b, result, op, 'left')
  return buildMissingHint(a, result, op, 'right')
}

export function buildComparisonHint(
  leftValue: number,
  rightExpr: string,
): string {
  return `Levá strana je ${leftValue}. Porovnej s ${rightExpr}.`
}

export function buildMultiStepHint(innerResult: number, innerExpr: string): string {
  return `Nejdřív spočítej závorku: ${innerExpr} = ${innerResult}.`
}

export function formatAnswer(answer: number | ComparisonSign): string {
  return String(answer)
}

export function ensureTaskHint(task: MathTask): string {
  return task.hint || `Zkus přemýšlet o ${formatOp(task.operation ?? '+')}.`
}
