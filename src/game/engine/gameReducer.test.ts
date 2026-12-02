import { describe, expect, it } from 'vitest'
import { applyHintPenalty } from '../economy/rewards'
import { createInitialState, gameReducer } from './gameReducer'
import type { GameState, MathTask } from './gameTypes'

function task(overrides: Partial<MathTask> = {}): MathTask {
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

function playing(overrides: Partial<GameState> = {}): GameState {
  return {
    ...createInitialState(0, true),
    phase: 'playing',
    level: 1,
    task: task(),
    ...overrides,
  }
}

describe('gameReducer', () => {
  it('adds coins on correct answer', () => {
    const next = gameReducer(playing(), { type: 'ANSWER', value: 2 })
    expect(next.phase).toBe('feedback')
    expect(next.coins).toBe(2)
    expect(next.feedback?.correct).toBe(true)
    expect(next.stats.correct).toBe(1)
    expect(next.stats.coinsEarned).toBe(2)
  })

  it('removes exactly one heart on wrong answer', () => {
    const next = gameReducer(playing({ hearts: 5 }), { type: 'ANSWER', value: 9 })
    expect(next.hearts).toBe(4)
    expect(next.feedback?.correct).toBe(false)
    expect(next.coins).toBe(0)
  })

  it('never drops hearts below zero', () => {
    const next = gameReducer(playing({ hearts: 1 }), { type: 'ANSWER', value: 9 })
    expect(next.hearts).toBe(0)
    const over = gameReducer(next, { type: 'ADVANCE', seed: 1 })
    expect(over.phase).toBe('gameOver')
    expect(over.hearts).toBe(0)
  })

  it('stays on the same level and task after a wrong answer', () => {
    const answered = gameReducer(playing({ hearts: 3 }), { type: 'ANSWER', value: 9 })
    const next = gameReducer(answered, { type: 'ADVANCE', seed: 5 })
    expect(next.phase).toBe('playing')
    expect(next.level).toBe(1)
    expect(next.task).toEqual(answered.task)
    expect(next.feedback).toBeNull()
    expect(next.hearts).toBe(2)
  })

  it('goes to game over at zero hearts', () => {
    const answered = gameReducer(playing({ hearts: 1 }), { type: 'ANSWER', value: 0 })
    const next = gameReducer(answered, { type: 'ADVANCE', seed: 42 })
    expect(next.phase).toBe('gameOver')
    expect(next.bestLevel).toBe(1)
  })

  it('skip consumes item and awards no coins', () => {
    const state = playing({
      inventory: { hint: 0, skip: 1, potion: 0 },
      coins: 3,
      level: 3,
    })
    const next = gameReducer(state, { type: 'USE_SKIP', seed: 99 })
    expect(next.inventory.skip).toBe(0)
    expect(next.coins).toBe(3)
    expect(next.phase).toBe('playing')
    expect(next.level).toBe(4)
  })

  it('consumes hint and shows hint text', () => {
    const state = playing({ inventory: { hint: 2, skip: 0, potion: 0 } })
    const next = gameReducer(state, { type: 'USE_HINT' })
    expect(next.inventory.hint).toBe(1)
    expect(next.hintUsedOnTask).toBe(true)
    expect(next.shownHint).toBe('Sečti')
  })

  it('applies hint reward penalty on correct answer', () => {
    const state = playing({
      inventory: { hint: 1, skip: 0, potion: 0 },
      task: task({ reward: 5 }),
    })
    const hinted = gameReducer(state, { type: 'USE_HINT' })
    const answered = gameReducer(hinted, { type: 'ANSWER', value: 2 })
    expect(answered.feedback?.earnedCoins).toBe(applyHintPenalty(5))
  })

  it('potion restores one heart up to max', () => {
    const state = playing({
      hearts: 3,
      inventory: { hint: 0, skip: 0, potion: 2 },
    })
    const next = gameReducer(state, { type: 'USE_POTION' })
    expect(next.hearts).toBe(4)
    expect(next.inventory.potion).toBe(1)

    const full = gameReducer(
      playing({ hearts: 5, inventory: { hint: 0, skip: 0, potion: 1 } }),
      { type: 'USE_POTION' },
    )
    expect(full.hearts).toBe(5)
    expect(full.inventory.potion).toBe(1)
  })

  it('opens shop after levels 10, 20, 30', () => {
    for (const level of [10, 20, 30]) {
      const state = playing({
        level,
        task: task(),
        hearts: 5,
      })
      const feedback = gameReducer(state, { type: 'ANSWER', value: 2 })
      const next = gameReducer(feedback, { type: 'ADVANCE', seed: level })
      expect(next.phase).toBe('shop')
      expect(next.level).toBe(level)
    }
  })

  it('blocks purchase without enough coins', () => {
    const state: GameState = {
      ...createInitialState(),
      phase: 'shop',
      level: 10,
      coins: 4,
    }
    const next = gameReducer(state, { type: 'BUY', itemId: 'hint' })
    expect(next.coins).toBe(4)
    expect(next.inventory.hint).toBe(0)
  })

  it('buys item when affordable', () => {
    const state: GameState = {
      ...createInitialState(),
      phase: 'shop',
      level: 10,
      coins: 12,
    }
    const next = gameReducer(state, { type: 'BUY', itemId: 'hint' })
    expect(next.coins).toBe(7)
    expect(next.inventory.hint).toBe(1)
  })

  it('ignores answer outside playing phase', () => {
    const state = playing({ phase: 'feedback', feedback: { correct: true, givenAnswer: 2, earnedCoins: 2, gameOver: false } })
    const next = gameReducer(state, { type: 'ANSWER', value: 2 })
    expect(next).toEqual(state)
  })
})
