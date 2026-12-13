import { describe, expect, it } from 'vitest'
import { gameConfig } from '../../config/gameConfig'
import { applyHintPenalty } from '../economy/rewards'
import { createEmptyCollection } from '../stickers/collection'
import { getStickersForEdition } from '../stickers/stickerCatalog'
import { createInitialState, gameReducer } from './gameReducer'
import type { GameState, MathTask } from './gameTypes'

const emptyInv = { hint: 0, skip: 0, potion: 0, boost: 0 }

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
      inventory: { ...emptyInv, skip: 1 },
      coins: 3,
      level: 3,
    })
    const next = gameReducer(state, { type: 'USE_SKIP', seed: 99 })
    expect(next.inventory.skip).toBe(0)
    expect(next.coins).toBe(3)
    expect(next.phase).toBe('playing')
    expect(next.level).toBe(4)
  })

  it('hint reduces 4 choices to 2 and keeps the correct answer', () => {
    const state = playing({
      inventory: { ...emptyInv, hint: 2 },
      task: task({ choices: [1, 2, 3, 4], answer: 2 }),
    })
    const next = gameReducer(state, { type: 'USE_HINT', seed: 7 })
    expect(next.inventory.hint).toBe(1)
    expect(next.hintUsedOnTask).toBe(true)
    expect(next.task?.answerMode).toBe('choice')
    expect(next.task?.choices).toHaveLength(2)
    expect(next.task?.choices).toContain(2)
    expect(next.task?.choices?.every((c) => [1, 2, 3, 4].includes(c))).toBe(
      true,
    )
  })

  it('hint converts numpad to 4 choices', () => {
    const state = playing({
      inventory: { ...emptyInv, hint: 1 },
      task: task({ answerMode: 'numpad', choices: undefined, answer: 2 }),
    })
    const next = gameReducer(state, { type: 'USE_HINT', seed: 11 })
    expect(next.inventory.hint).toBe(0)
    expect(next.task?.answerMode).toBe('choice')
    expect(next.task?.choices).toHaveLength(4)
    expect(next.task?.choices).toContain(2)
  })

  it('hint reduces comparison options from 3 to 2', () => {
    const state = playing({
      inventory: { ...emptyInv, hint: 1 },
      task: task({
        type: 'comparison',
        answerMode: 'comparison',
        answer: '>',
        choices: undefined,
        question: '3 ? 1',
      }),
    })
    const next = gameReducer(state, { type: 'USE_HINT', seed: 3 })
    expect(next.task?.signChoices).toHaveLength(2)
    expect(next.task?.signChoices).toContain('>')
  })

  it('blocks hint when already at 2 choices and does not consume', () => {
    const state = playing({
      inventory: { ...emptyInv, hint: 2 },
      task: task({ choices: [2, 4], answer: 2 }),
    })
    const next = gameReducer(state, { type: 'USE_HINT', seed: 1 })
    expect(next).toEqual(state)
    expect(next.inventory.hint).toBe(2)
  })

  it('allows a second hint after numpad becomes 4 choices', () => {
    const state = playing({
      inventory: { ...emptyInv, hint: 2 },
      task: task({ answerMode: 'numpad', choices: undefined, answer: 2 }),
    })
    const once = gameReducer(state, { type: 'USE_HINT', seed: 5 })
    expect(once.task?.choices).toHaveLength(4)
    const twice = gameReducer(once, { type: 'USE_HINT', seed: 9 })
    expect(twice.inventory.hint).toBe(0)
    expect(twice.task?.choices).toHaveLength(2)
    expect(twice.task?.choices).toContain(2)
    expect(twice.hintUsedOnTask).toBe(true)
  })

  it('applies hint reward penalty on correct answer', () => {
    const state = playing({
      inventory: { ...emptyInv, hint: 1 },
      task: task({ reward: 5 }),
    })
    const hinted = gameReducer(state, { type: 'USE_HINT', seed: 1 })
    const answered = gameReducer(hinted, { type: 'ANSWER', value: 2 })
    expect(answered.feedback?.earnedCoins).toBe(applyHintPenalty(5))
    expect(answered.feedback?.boosted).toBe(false)
  })

  it('potion restores one heart up to max', () => {
    const state = playing({
      hearts: 3,
      inventory: { ...emptyInv, potion: 2 },
    })
    const next = gameReducer(state, { type: 'USE_POTION' })
    expect(next.hearts).toBe(4)
    expect(next.inventory.potion).toBe(1)

    const full = gameReducer(
      playing({ hearts: 5, inventory: { ...emptyInv, potion: 1 } }),
      { type: 'USE_POTION' },
    )
    expect(full.hearts).toBe(5)
    expect(full.inventory.potion).toBe(1)
  })

  it('boost consumes item and starts timer', () => {
    const state = playing({ inventory: { ...emptyInv, boost: 2 } })
    const next = gameReducer(state, { type: 'USE_BOOST' })
    expect(next.inventory.boost).toBe(1)
    expect(next.boostRemainingMs).toBe(gameConfig.boost.durationMs)
  })

  it('blocks boost while already active or without stock', () => {
    const active = playing({
      inventory: { ...emptyInv, boost: 1 },
      boostRemainingMs: 5000,
    })
    expect(gameReducer(active, { type: 'USE_BOOST' })).toEqual(active)

    const empty = playing({ inventory: emptyInv })
    expect(gameReducer(empty, { type: 'USE_BOOST' })).toEqual(empty)
  })

  it('tick decreases boost time and clamps at zero', () => {
    const state = playing({ boostRemainingMs: 250 })
    const mid = gameReducer(state, { type: 'TICK', deltaMs: 100 })
    expect(mid.boostRemainingMs).toBe(150)
    const done = gameReducer(mid, { type: 'TICK', deltaMs: 500 })
    expect(done.boostRemainingMs).toBe(0)

    const outside = gameReducer(
      { ...state, phase: 'feedback' },
      { type: 'TICK', deltaMs: 100 },
    )
    expect(outside.boostRemainingMs).toBe(250)
  })

  it('doubles reward while boost is active', () => {
    const state = playing({
      boostRemainingMs: 10000,
      task: task({ reward: 3 }),
    })
    const next = gameReducer(state, { type: 'ANSWER', value: 2 })
    expect(next.coins).toBe(6)
    expect(next.feedback?.earnedCoins).toBe(6)
    expect(next.feedback?.boosted).toBe(true)
  })

  it('applies boost after hint penalty', () => {
    const state = playing({
      inventory: { ...emptyInv, hint: 1 },
      boostRemainingMs: 10000,
      task: task({ reward: 5 }),
    })
    const hinted = gameReducer(state, { type: 'USE_HINT', seed: 1 })
    const answered = gameReducer(hinted, { type: 'ANSWER', value: 2 })
    expect(answered.feedback?.earnedCoins).toBe(
      applyHintPenalty(5) * gameConfig.boost.multiplier,
    )
    expect(answered.feedback?.boosted).toBe(true)
  })

  it('clears boost on shop entry and restart', () => {
    const atShopLevel = playing({
      level: 10,
      boostRemainingMs: 12000,
      hearts: 5,
    })
    const feedback = gameReducer(atShopLevel, { type: 'ANSWER', value: 2 })
    const shop = gameReducer(feedback, { type: 'ADVANCE', seed: 1 })
    expect(shop.phase).toBe('shop')
    expect(shop.boostRemainingMs).toBe(0)

    const restarted = gameReducer(
      playing({ boostRemainingMs: 8000 }),
      { type: 'RESTART' },
    )
    expect(restarted.boostRemainingMs).toBe(0)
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
    const state = playing({
      phase: 'feedback',
      feedback: {
        correct: true,
        givenAnswer: 2,
        earnedCoins: 2,
        gameOver: false,
        boosted: false,
      },
    })
    const next = gameReducer(state, { type: 'ANSWER', value: 2 })
    expect(next).toEqual(state)
  })

  it('creates a sticker offer when entering the shop', () => {
    const state = playing({ level: 10, task: task(), hearts: 5 })
    const feedback = gameReducer(state, { type: 'ANSWER', value: 2 })
    const shop = gameReducer(feedback, { type: 'ADVANCE', seed: 123 })
    expect(shop.phase).toBe('shop')
    expect(shop.shopOffer.length).toBeGreaterThan(0)
    expect(shop.shopOffer.length).toBeLessThanOrEqual(3)
  })

  it('creates a sticker offer when skipping into the shop', () => {
    const state = playing({
      level: 10,
      task: task(),
      hearts: 5,
      inventory: { ...emptyInv, skip: 1 },
    })
    const shop = gameReducer(state, { type: 'USE_SKIP', seed: 55 })
    expect(shop.phase).toBe('shop')
    expect(shop.shopOffer.length).toBeGreaterThan(0)
    expect(shop.boostRemainingMs).toBe(0)
  })

  it('buys a sticker from the shop offer', () => {
    const sticker = getStickersForEdition('dragon-realm')[0]!
    const state: GameState = {
      ...createInitialState(),
      phase: 'shop',
      level: 10,
      coins: 100,
      shopOffer: [sticker.id],
    }
    const next = gameReducer(state, { type: 'BUY_STICKER', stickerId: sticker.id })
    expect(next.coins).toBe(100 - sticker.price)
    expect(next.collection.ownedStickerIds).toContain(sticker.id)
    expect(next.stickerReveal?.stickerId).toBe(sticker.id)
  })

  it('blocks sticker purchase without coins or when already owned', () => {
    const sticker = getStickersForEdition('dragon-realm')[0]!
    const poor: GameState = {
      ...createInitialState(),
      phase: 'shop',
      level: 10,
      coins: 1,
      shopOffer: [sticker.id],
    }
    expect(gameReducer(poor, { type: 'BUY_STICKER', stickerId: sticker.id })).toEqual(poor)

    const owned: GameState = {
      ...createInitialState(),
      phase: 'shop',
      level: 10,
      coins: 100,
      shopOffer: [sticker.id],
      collection: {
        ...createEmptyCollection(),
        ownedStickerIds: [sticker.id],
      },
    }
    expect(gameReducer(owned, { type: 'BUY_STICKER', stickerId: sticker.id })).toEqual(owned)
  })

  it('blocks a second sticker purchase while reveal is active', () => {
    const [first, second] = getStickersForEdition('dragon-realm')
    const state: GameState = {
      ...createInitialState(),
      phase: 'shop',
      level: 10,
      coins: 100,
      shopOffer: [first!.id, second!.id],
    }
    const afterFirst = gameReducer(state, {
      type: 'BUY_STICKER',
      stickerId: first!.id,
    })
    const afterSecond = gameReducer(afterFirst, {
      type: 'BUY_STICKER',
      stickerId: second!.id,
    })
    expect(afterSecond.collection.ownedStickerIds).toEqual([first!.id])
    expect(afterSecond.coins).toBe(afterFirst.coins)
  })

  it('clears preferred edition and celebrates completion once', () => {
    const stickers = getStickersForEdition('dragon-realm')
    const owned = stickers.slice(0, 9).map((sticker) => sticker.id)
    const last = stickers[9]!
    const state: GameState = {
      ...createInitialState(),
      phase: 'shop',
      level: 50,
      coins: 100,
      shopOffer: [last.id],
      collection: {
        ...createEmptyCollection(),
        ownedStickerIds: owned,
        preferredEditionId: 'dragon-realm',
      },
    }
    const next = gameReducer(state, { type: 'BUY_STICKER', stickerId: last.id })
    expect(next.stickerReveal?.completedEditionId).toBe('dragon-realm')
    expect(next.collection.preferredEditionId).toBeNull()
    expect(next.collection.celebratedEditionIds).toContain('dragon-realm')
  })

  it('preserves collection on start and restart', () => {
    const sticker = getStickersForEdition('dragon-realm')[0]!
    const collection = {
      ...createEmptyCollection(),
      ownedStickerIds: [sticker.id],
      pinnedStickerId: sticker.id,
      preferredEditionId: 'magic-forest',
    }
    const started = gameReducer(
      { ...createInitialState(3, true, collection), phase: 'start' },
      { type: 'START', seed: 1 },
    )
    expect(started.collection).toEqual(collection)

    const restarted = gameReducer(
      { ...started, phase: 'gameOver' },
      { type: 'RESTART' },
    )
    expect(restarted.collection).toEqual(collection)
    expect(restarted.phase).toBe('start')
  })

  it('clears shop offer on leave shop', () => {
    const state: GameState = {
      ...createInitialState(),
      phase: 'shop',
      level: 10,
      shopOffer: ['dragon-realm-ember-drake'],
    }
    const next = gameReducer(state, { type: 'LEAVE_SHOP', seed: 9 })
    expect(next.phase).toBe('playing')
    expect(next.shopOffer).toEqual([])
  })

  it('pins only owned stickers and rejects completed preferred editions', () => {
    const stickers = getStickersForEdition('dragon-realm')
    const ownedAll = {
      ...createEmptyCollection(),
      ownedStickerIds: stickers.map((sticker) => sticker.id),
      celebratedEditionIds: ['dragon-realm'],
    }
    const base = createInitialState(0, true, ownedAll)
    const pinned = gameReducer(base, {
      type: 'PIN_STICKER',
      stickerId: stickers[0]!.id,
    })
    expect(pinned.collection.pinnedStickerId).toBe(stickers[0]!.id)

    const rejected = gameReducer(base, {
      type: 'SET_PREFERRED_EDITION',
      editionId: 'dragon-realm',
    })
    expect(rejected.collection.preferredEditionId).toBeNull()

    const unowned = gameReducer(createInitialState(), {
      type: 'PIN_STICKER',
      stickerId: stickers[0]!.id,
    })
    expect(unowned.collection.pinnedStickerId).toBeNull()
  })
})
