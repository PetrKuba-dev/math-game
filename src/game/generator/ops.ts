import type { ComparisonSign, Operation } from '../engine/gameTypes'
import type { Rng } from '../random'
import { pick, randInt, shuffle, weightedPick } from '../random'
import { allowsCarryOver } from './difficulty'
import { getOperationWeights } from './weights'

export function formatOp(op: Operation): string {
  switch (op) {
    case '*':
      return '×'
    case '/':
      return '÷'
    case '-':
      return '−'
    default:
      return '+'
  }
}

export function applyOp(a: number, b: number, op: Operation): number {
  switch (op) {
    case '+':
      return a + b
    case '-':
      return a - b
    case '*':
      return a * b
    case '/':
      return a / b
  }
}

export function compareValues(left: number, right: number): ComparisonSign {
  if (left < right) return '<'
  if (left > right) return '>'
  return '='
}

export function pickOperation(difficulty: number, rng: Rng): Operation {
  const weights = getOperationWeights(difficulty)
  return weightedPick(rng, [
    { item: '+' as const, weight: weights['+'] },
    { item: '-' as const, weight: weights['-'] },
    { item: '*' as const, weight: weights['*'] },
    { item: '/' as const, weight: weights['/'] },
  ])
}

export function generateAddends(
  maxNumber: number,
  difficulty: number,
  rng: Rng,
): { a: number; b: number; result: number } {
  const allowCarry = allowsCarryOver(difficulty)
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const a = randInt(rng, 1, maxNumber)
    const b = randInt(rng, 1, maxNumber)
    if (!allowCarry && a % 10 + (b % 10) >= 10) continue
    return { a, b, result: a + b }
  }
  const a = randInt(rng, 1, Math.min(5, maxNumber))
  const b = randInt(rng, 1, Math.min(4, maxNumber))
  return { a, b, result: a + b }
}

export function generateSubtraction(
  maxNumber: number,
  difficulty: number,
  rng: Rng,
): { a: number; b: number; result: number } {
  const allowBorrow = allowsCarryOver(difficulty)
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const a = randInt(rng, 2, maxNumber)
    const b = randInt(rng, 1, a)
    if (!allowBorrow && a % 10 < b % 10) continue
    return { a, b, result: a - b }
  }
  const a = randInt(rng, 5, Math.min(10, maxNumber))
  const ones = a % 10 || 1
  const b = randInt(rng, 1, ones)
  return { a, b, result: a - b }
}

const MIN_FACTOR_CAP = 10
const MAX_FACTOR_CAP = 30

function factorCap(maxNumber: number): number {
  return Math.max(
    MIN_FACTOR_CAP,
    Math.min(MAX_FACTOR_CAP, Math.round(Math.sqrt(maxNumber))),
  )
}

export function generateMultiplication(
  maxNumber: number,
  rng: Rng,
): { a: number; b: number; result: number } {
  const cap = factorCap(maxNumber)
  const a = randInt(rng, 2, cap)
  const bMax = Math.max(2, Math.min(cap, Math.floor(maxNumber / a) || 2))
  const b = randInt(rng, 2, bMax)
  return { a, b, result: a * b }
}

export function generateDivision(
  maxNumber: number,
  rng: Rng,
): { a: number; b: number; result: number } {
  const cap = factorCap(maxNumber)
  const b = randInt(rng, 2, cap)
  const resultMax = Math.max(2, Math.min(cap, Math.floor(maxNumber / b) || 2))
  const result = randInt(rng, 2, resultMax)
  const a = b * result
  return { a, b, result }
}

export function generateOperands(
  op: Operation,
  maxNumber: number,
  difficulty: number,
  rng: Rng,
): { a: number; b: number; result: number } {
  switch (op) {
    case '+':
      return generateAddends(maxNumber, difficulty, rng)
    case '-':
      return generateSubtraction(maxNumber, difficulty, rng)
    case '*':
      return generateMultiplication(maxNumber, rng)
    case '/':
      return generateDivision(maxNumber, rng)
  }
}

export function makeChoices(answer: number, rng: Rng, count = 4): number[] {
  const distractors = new Set<number>()
  const deltas = [1, -1, 2, -2, 10, -10, 3, -3]
  let guard = 0
  while (distractors.size < count - 1 && guard < 50) {
    guard += 1
    const delta = pick(rng, deltas)
    const candidate = answer + delta
    if (candidate === answer || candidate < 0) continue
    distractors.add(candidate)
  }
  while (distractors.size < count - 1) {
    const candidate = randInt(rng, 0, Math.max(answer + 12, 12))
    if (candidate !== answer) distractors.add(candidate)
  }
  return shuffle(rng, [answer, ...distractors]).slice(0, count)
}

export function makeId(rng: Rng): string {
  return `task-${Math.floor(rng() * 1e9).toString(36)}`
}
