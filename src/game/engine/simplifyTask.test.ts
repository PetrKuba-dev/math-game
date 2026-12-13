import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../random'
import type { MathTask } from './gameTypes'
import { canSimplify, simplifyTask } from './simplifyTask'

function baseTask(overrides: Partial<MathTask> = {}): MathTask {
  return {
    id: 't1',
    type: 'calculation',
    difficulty: 'easy',
    question: '1 + 1 = ?',
    parts: [],
    answer: 2,
    answerMode: 'choice',
    choices: [1, 2, 3, 4],
    reward: 2,
    operands: [1, 1],
    operation: '+',
    hint: 'Sečti',
    fingerprint: '1+1',
    ...overrides,
  }
}

describe('simplifyTask', () => {
  it('reports when a task can be simplified', () => {
    expect(canSimplify(baseTask())).toBe(true)
    expect(canSimplify(baseTask({ answerMode: 'numpad', choices: undefined }))).toBe(
      true,
    )
    expect(
      canSimplify(
        baseTask({
          answerMode: 'comparison',
          answer: '<',
          choices: undefined,
        }),
      ),
    ).toBe(true)
    expect(canSimplify(baseTask({ choices: [2, 5] }))).toBe(false)
    expect(
      canSimplify(
        baseTask({
          answerMode: 'comparison',
          answer: '=',
          choices: undefined,
          signChoices: ['<', '='],
        }),
      ),
    ).toBe(false)
  })

  it('preserves relative order when reducing choices', () => {
    const task = baseTask({ choices: [1, 2, 3, 4], answer: 2 })
    const next = simplifyTask(task, mulberry32(42))
    expect(next?.choices).toHaveLength(2)
    expect(next?.choices).toContain(2)
    const [a, b] = next!.choices!
    expect(task.choices!.indexOf(a)).toBeLessThan(task.choices!.indexOf(b))
  })

  it('returns null when already simplified', () => {
    expect(
      simplifyTask(baseTask({ choices: [2, 4] }), mulberry32(1)),
    ).toBeNull()
  })
})
