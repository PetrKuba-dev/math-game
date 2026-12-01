import type { ComparisonSign, MathTask, Operation } from '../engine/gameTypes'
import { applyOp, compareValues } from './ops'

function isComparisonSign(value: unknown): value is ComparisonSign {
  return value === '<' || value === '>' || value === '='
}

function recomputeCalculation(task: MathTask): number | null {
  if (!task.operation || task.operands.length < 2) return null
  const [a, b] = task.operands
  if (a === undefined || b === undefined) return null
  const result = applyOp(a, b, task.operation)
  if (!Number.isFinite(result) || !Number.isInteger(result) || result < 0) {
    return null
  }
  if (task.operation === '/' && a % b !== 0) return null
  return result
}

function validateMissing(task: MathTask): boolean {
  if (!task.operation || task.operands.length < 2) return false
  const [a, b] = task.operands
  if (a === undefined || b === undefined) return false
  const result = applyOp(a, b, task.operation)
  if (!Number.isInteger(result) || result < 0) return false
  if (task.operation === '/' && a % b !== 0) return false

  const answer = task.answer
  if (typeof answer !== 'number') return false
  return answer === a || answer === b || answer === result
}

function validateComparison(task: MathTask): boolean {
  if (task.operands.length < 4 || !isComparisonSign(task.answer)) return false
  // We don't store both operations separately; trust fingerprint rebuild via parts
  // Validate that answer is a valid sign and parts contain enough numbers
  const numbers = task.parts
    .filter((part) => part.kind === 'number')
    .map((part) => Number(part.value))
  if (numbers.length < 4 || numbers.some((n) => !Number.isFinite(n))) return false

  const ops = task.parts
    .filter((part) => part.kind === 'operator')
    .map((part) => part.value)

  const toOp = (symbol: string): Operation | null => {
    if (symbol === '+' || symbol === '−' || symbol === '-') return symbol === '+' ? '+' : '-'
    if (symbol === '×' || symbol === '*') return '*'
    if (symbol === '÷' || symbol === '/') return '/'
    return null
  }

  const leftOp = toOp(ops[0] ?? '')
  const rightOp = toOp(ops[1] ?? '')
  if (!leftOp || !rightOp) return false

  const left = applyOp(numbers[0]!, numbers[1]!, leftOp)
  const right = applyOp(numbers[2]!, numbers[3]!, rightOp)
  if (!Number.isInteger(left) || !Number.isInteger(right)) return false
  if (left < 0 || right < 0) return false
  return compareValues(left, right) === task.answer
}

function validateMultiStep(task: MathTask): boolean {
  if (task.operands.length < 3 || typeof task.answer !== 'number') return false
  const [a, b, c] = task.operands
  if (a === undefined || b === undefined || c === undefined) return false

  const ops = task.parts
    .filter((part) => part.kind === 'operator')
    .map((part) => part.value)

  const toOp = (symbol: string): Operation | null => {
    if (symbol === '+') return '+'
    if (symbol === '−' || symbol === '-') return '-'
    if (symbol === '×' || symbol === '*') return '*'
    if (symbol === '÷' || symbol === '/') return '/'
    return null
  }

  const innerOp = toOp(ops[0] ?? '')
  const outerOp = toOp(ops[1] ?? '')
  if (!innerOp || !outerOp) return false

  const inner = applyOp(a, b, innerOp)
  if (!Number.isInteger(inner) || inner < 0) return false
  const result = applyOp(inner, c, outerOp)
  if (!Number.isInteger(result) || result < 0) return false
  return result === task.answer
}

export function validateTask(task: MathTask): boolean {
  if (!task.id || !task.question || !task.hint) return false
  if (!task.parts.length) return false
  if (task.reward < 1) return false

  switch (task.type) {
    case 'calculation': {
      const result = recomputeCalculation(task)
      return result !== null && result === task.answer
    }
    case 'missing-number':
      return validateMissing(task)
    case 'comparison':
      return validateComparison(task)
    case 'multi-step':
      return validateMultiStep(task)
    default:
      return false
  }
}
