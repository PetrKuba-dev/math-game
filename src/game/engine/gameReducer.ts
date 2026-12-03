import { gameConfig } from '../../config/gameConfig'
import { applyHintPenalty } from '../economy/rewards'
import { isShopLevel } from '../economy/shopConfig'
import { generateTask } from '../generator/generateTask'
import {
  addItem,
  consumeItem,
  createEmptyInventory,
} from '../inventory/inventoryActions'
import { mulberry32 } from '../random'
import {
  createEmptyCollection,
  pinSticker,
  purchaseSticker,
  setPreferredEdition,
} from '../stickers/collection'
import { getSticker } from '../stickers/stickerCatalog'
import { createStickerOffer } from '../stickers/stickerOffer'
import type { GameAction } from './gameActions'
import type {
  AnswerMode,
  CollectionState,
  GameState,
  MathTask,
  TaskType,
} from './gameTypes'

function pushLimited<T>(list: T[], item: T, size: number): T[] {
  return [...list, item].slice(-size)
}

function rememberTask(state: GameState, task: MathTask): Pick<
  GameState,
  'recentFingerprints' | 'recentTypes' | 'recentAnswerModes'
> {
  return {
    recentFingerprints: pushLimited(
      state.recentFingerprints,
      task.fingerprint,
      gameConfig.history.size,
    ),
    recentTypes: pushLimited(state.recentTypes, task.type, gameConfig.history.size),
    recentAnswerModes: pushLimited(
      state.recentAnswerModes,
      task.answerMode,
      gameConfig.history.size,
    ),
  }
}

function createTaskForLevel(state: GameState, level: number, seed: number): MathTask {
  return generateTask({
    level,
    seed,
    recentFingerprints: state.recentFingerprints,
    recentTypes: state.recentTypes,
    recentAnswerModes: state.recentAnswerModes,
  })
}

function answersMatch(
  expected: MathTask['answer'],
  given: number | string,
): boolean {
  if (typeof expected === 'number') {
    const parsed = typeof given === 'number' ? given : Number(given)
    return Number.isFinite(parsed) && parsed === expected
  }
  return String(given) === expected
}

export function createInitialState(
  bestLevel = 0,
  soundEnabled = true,
  collection: CollectionState = createEmptyCollection(),
): GameState {
  return {
    phase: 'start',
    level: 1,
    hearts: gameConfig.hearts.initial,
    coins: gameConfig.coins.initial,
    inventory: createEmptyInventory(),
    task: null,
    hintUsedOnTask: false,
    shownHint: null,
    feedback: null,
    stats: { correct: 0, wrong: 0, coinsEarned: 0 },
    bestLevel,
    recentFingerprints: [],
    recentTypes: [] as TaskType[],
    recentAnswerModes: [] as AnswerMode[],
    soundEnabled,
    collection,
    shopOffer: [],
    stickerReveal: null,
  }
}

function goToNextAfterLevel(
  state: GameState,
  completedLevel: number,
  seed: number,
  options: { awardNothing: boolean } = { awardNothing: false },
): GameState {
  void options
  if (state.hearts <= 0) {
    return {
      ...state,
      phase: 'gameOver',
      task: null,
      feedback: null,
      shownHint: null,
      bestLevel: Math.max(state.bestLevel, completedLevel),
    }
  }

  if (isShopLevel(completedLevel)) {
    const shopOffer = createStickerOffer({
      owned: state.collection.ownedStickerIds,
      level: completedLevel,
      preferredEditionId: state.collection.preferredEditionId,
      rng: mulberry32(seed),
    })
    return {
      ...state,
      phase: 'shop',
      level: completedLevel,
      task: null,
      feedback: null,
      shownHint: null,
      hintUsedOnTask: false,
      shopOffer,
      stickerReveal: null,
    }
  }

  const nextLevel = completedLevel + 1
  const task = createTaskForLevel(state, nextLevel, seed)
  return {
    ...state,
    phase: 'playing',
    level: nextLevel,
    task,
    feedback: null,
    shownHint: null,
    hintUsedOnTask: false,
    ...rememberTask(state, task),
  }
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'HYDRATE_BEST_LEVEL':
      return { ...state, bestLevel: Math.max(0, action.bestLevel) }

    case 'SET_SOUND':
      return { ...state, soundEnabled: action.enabled }

    case 'START': {
      if (state.phase !== 'start' && state.phase !== 'gameOver') return state
      const fresh = createInitialState(
        state.bestLevel,
        state.soundEnabled,
        state.collection,
      )
      const task = createTaskForLevel(fresh, 1, action.seed)
      return {
        ...fresh,
        phase: 'playing',
        level: 1,
        task,
        ...rememberTask(fresh, task),
      }
    }

    case 'ANSWER': {
      if (state.phase !== 'playing' || !state.task) return state
      const correct = answersMatch(state.task.answer, action.value)
      if (correct) {
        const earned = state.hintUsedOnTask
          ? applyHintPenalty(state.task.reward)
          : state.task.reward
        return {
          ...state,
          phase: 'feedback',
          coins: state.coins + earned,
          feedback: {
            correct: true,
            givenAnswer: action.value,
            earnedCoins: earned,
            gameOver: false,
          },
          stats: {
            ...state.stats,
            correct: state.stats.correct + 1,
            coinsEarned: state.stats.coinsEarned + earned,
          },
        }
      }

      const hearts = Math.max(0, state.hearts - 1)
      return {
        ...state,
        phase: 'feedback',
        hearts,
        feedback: {
          correct: false,
          givenAnswer: action.value,
          earnedCoins: 0,
          gameOver: hearts <= 0,
        },
        stats: {
          ...state.stats,
          wrong: state.stats.wrong + 1,
        },
      }
    }

    case 'ADVANCE': {
      if (state.phase !== 'feedback') return state
      const completedLevel = state.level
      if (state.hearts <= 0) {
        return {
          ...state,
          phase: 'gameOver',
          task: null,
          feedback: null,
          shownHint: null,
          bestLevel: Math.max(state.bestLevel, completedLevel),
        }
      }
      if (state.feedback && !state.feedback.correct) {
        // Wrong answer: stay on the same level and let the player retry.
        return { ...state, phase: 'playing', feedback: null }
      }
      return goToNextAfterLevel(state, completedLevel, action.seed)
    }

    case 'USE_HINT': {
      if (state.phase !== 'playing' || !state.task || state.hintUsedOnTask) {
        return state
      }
      const nextInventory = consumeItem(state.inventory, 'hint')
      if (!nextInventory) return state
      return {
        ...state,
        inventory: nextInventory,
        hintUsedOnTask: true,
        shownHint: state.task.hint,
      }
    }

    case 'USE_SKIP': {
      if (state.phase !== 'playing' || !state.task) return state
      const nextInventory = consumeItem(state.inventory, 'skip')
      if (!nextInventory) return state
      const withInventory = { ...state, inventory: nextInventory, feedback: null }
      return goToNextAfterLevel(withInventory, state.level, action.seed, {
        awardNothing: true,
      })
    }

    case 'USE_POTION': {
      if (state.phase !== 'playing' && state.phase !== 'shop') return state
      if (state.hearts >= gameConfig.hearts.max) return state
      const nextInventory = consumeItem(state.inventory, 'potion')
      if (!nextInventory) return state
      return {
        ...state,
        inventory: nextInventory,
        hearts: Math.min(gameConfig.hearts.max, state.hearts + 1),
      }
    }

    case 'BUY': {
      if (state.phase !== 'shop') return state
      const price = gameConfig.shop.prices[action.itemId]
      if (state.coins < price) return state
      return {
        ...state,
        coins: state.coins - price,
        inventory: addItem(state.inventory, action.itemId, 1),
      }
    }

    case 'BUY_STICKER': {
      if (state.phase !== 'shop') return state
      if (state.stickerReveal !== null) return state
      if (!state.shopOffer.includes(action.stickerId)) return state

      const sticker = getSticker(action.stickerId)
      if (!sticker) return state
      if (state.coins < sticker.price) return state

      const purchased = purchaseSticker(state.collection, action.stickerId)
      if (!purchased) return state

      return {
        ...state,
        coins: state.coins - sticker.price,
        collection: purchased.collection,
        stickerReveal: {
          stickerId: sticker.id,
          editionId: sticker.editionId,
          completedEditionId: purchased.completedEditionId,
        },
      }
    }

    case 'DISMISS_STICKER_REVEAL':
      return { ...state, stickerReveal: null }

    case 'PIN_STICKER':
      return {
        ...state,
        collection: pinSticker(state.collection, action.stickerId),
      }

    case 'SET_PREFERRED_EDITION':
      return {
        ...state,
        collection: setPreferredEdition(state.collection, action.editionId),
      }

    case 'LEAVE_SHOP': {
      if (state.phase !== 'shop') return state
      const nextLevel = state.level + 1
      const task = createTaskForLevel(state, nextLevel, action.seed)
      return {
        ...state,
        phase: 'playing',
        level: nextLevel,
        task,
        feedback: null,
        shownHint: null,
        hintUsedOnTask: false,
        shopOffer: [],
        stickerReveal: null,
        ...rememberTask(state, task),
      }
    }

    case 'CONTINUE': {
      if (state.phase !== 'start') return state
      const cp = action.checkpoint
      return {
        ...createInitialState(
          state.bestLevel,
          state.soundEnabled,
          state.collection,
        ),
        phase: cp.phase,
        level: cp.level,
        hearts: cp.hearts,
        coins: cp.coins,
        inventory: cp.inventory,
        task: cp.task,
        hintUsedOnTask: cp.hintUsedOnTask,
        shownHint: cp.shownHint,
        shopOffer: cp.shopOffer,
        stickerReveal: cp.stickerReveal,
        stats: cp.stats,
        recentFingerprints: cp.recentFingerprints,
        recentTypes: cp.recentTypes,
        recentAnswerModes: cp.recentAnswerModes,
      }
    }

    case 'EXIT_TO_START': {
      if (
        state.phase !== 'playing' &&
        state.phase !== 'feedback' &&
        state.phase !== 'shop'
      ) {
        return state
      }
      return createInitialState(
        state.bestLevel,
        state.soundEnabled,
        state.collection,
      )
    }

    case 'RESTART':
      return createInitialState(
        state.bestLevel,
        state.soundEnabled,
        state.collection,
      )

    default:
      return state
  }
}
