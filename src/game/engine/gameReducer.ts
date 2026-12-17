import { gameConfig } from '../../config/gameConfig'
import {
  getBoss,
  isBossLevel,
  pickBoss,
  stealFromPlayer,
} from '../boss/bossConfig'
import { rollChest } from '../boss/chestRewards'
import { applyHintPenalty } from '../economy/rewards'
import { isShopLevel, SHOP_ITEMS } from '../economy/shopConfig'
import { getItemPrice, isItemDiscounted } from './selectors'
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
  BossState,
  CollectionState,
  ComparisonSign,
  GameState,
  MathTask,
  ShopDiscount,
  TaskType,
} from './gameTypes'
import { simplifyTask } from './simplifyTask'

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

function createTaskForLevel(
  state: GameState,
  level: number,
  seed: number,
  difficultyBonus = 0,
): MathTask {
  return generateTask({
    level,
    seed,
    recentFingerprints: state.recentFingerprints,
    recentTypes: state.recentTypes,
    recentAnswerModes: state.recentAnswerModes,
    difficultyBonus,
  })
}

function taskReward(state: GameState, task: MathTask): number {
  return state.hintUsedOnTask ? applyHintPenalty(task.reward) : task.reward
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
    feedback: null,
    stats: { correct: 0, wrong: 0, coinsEarned: 0 },
    bestLevel,
    recentFingerprints: [],
    recentTypes: [] as TaskType[],
    recentAnswerModes: [] as AnswerMode[],
    soundEnabled,
    collection,
    shopOffer: [],
    shopDiscount: null,
    stickerReveal: null,
    boostRemainingMs: 0,
    boss: null,
    chest: null,
    lastBossId: null,
  }
}

function pickShopDiscount(seed: number): ShopDiscount {
  const rng = mulberry32((seed ^ 0x9e3779b9) >>> 0)
  const index = Math.min(SHOP_ITEMS.length - 1, Math.floor(rng() * SHOP_ITEMS.length))
  return {
    itemId: SHOP_ITEMS[index].id,
    usesLeft: gameConfig.shop.discount.maxUses,
  }
}

function enterShop(state: GameState, level: number, seed: number): GameState {
  const shopOffer = createStickerOffer({
    owned: state.collection.ownedStickerIds,
    level,
    preferredEditionId: state.collection.preferredEditionId,
    rng: mulberry32(seed),
  })
  return {
    ...state,
    phase: 'shop',
    level,
    task: null,
    feedback: null,
    hintUsedOnTask: false,
    shopOffer,
    shopDiscount: pickShopDiscount(seed),
    stickerReveal: null,
    boostRemainingMs: 0,
    boss: null,
    chest: null,
  }
}

/** Next boss round on the same level, or the chest once the boss has no hearts left. */
function continueBossFight(state: GameState, boss: BossState, seed: number): GameState {
  if (boss.hp <= 0) {
    return {
      ...state,
      boss,
      phase: 'bossReward',
      task: null,
      feedback: null,
      hintUsedOnTask: false,
      chest: rollChest({
        level: state.level,
        ownedStickerIds: state.collection.ownedStickerIds,
        rng: mulberry32(seed),
      }),
    }
  }
  const withBoss = { ...state, boss }
  const task = createTaskForLevel(
    withBoss,
    state.level,
    seed,
    getBoss(boss.id).difficultyBonus,
  )
  return {
    ...withBoss,
    phase: 'playing',
    task,
    feedback: null,
    hintUsedOnTask: false,
    ...rememberTask(withBoss, task),
  }
}

function answerBoss(
  state: GameState,
  boss: BossState,
  task: MathTask,
  value: number | ComparisonSign | string,
  correct: boolean,
  seed: number,
): GameState {
  const def = getBoss(boss.id)

  if (correct) {
    const earned = def.correctGivesCoins ? taskReward(state, task) : 0
    const hp = Math.max(0, boss.hp - 1)
    return {
      ...state,
      phase: 'feedback',
      coins: state.coins + earned,
      boss: { ...boss, hp },
      feedback: {
        correct: true,
        givenAnswer: value,
        earnedCoins: earned,
        gameOver: false,
        boosted: false,
        heartLost: false,
        bossHpDelta: hp - boss.hp,
        stolen: null,
      },
      stats: {
        ...state.stats,
        correct: state.stats.correct + 1,
        coinsEarned: state.stats.coinsEarned + earned,
      },
    }
  }

  const hearts = Math.max(0, state.hearts - def.onWrong.playerHearts)
  const hp = Math.min(boss.maxHp, Math.max(0, boss.hp + def.onWrong.bossHp))
  const theft = def.onWrong.steal
    ? stealFromPlayer(state.inventory, state.coins, mulberry32(seed))
    : null
  return {
    ...state,
    phase: 'feedback',
    hearts,
    inventory: theft?.inventory ?? state.inventory,
    coins: theft?.coins ?? state.coins,
    boss: { ...boss, hp },
    feedback: {
      correct: false,
      givenAnswer: value,
      earnedCoins: 0,
      gameOver: hearts <= 0,
      boosted: false,
      heartLost: hearts < state.hearts,
      bossHpDelta: hp - boss.hp,
      stolen: theft?.stolen ?? null,
    },
    stats: { ...state.stats, wrong: state.stats.wrong + 1 },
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
      boostRemainingMs: 0,
      bestLevel: Math.max(state.bestLevel, completedLevel),
    }
  }

  if (isShopLevel(completedLevel)) return enterShop(state, completedLevel, seed)

  const nextLevel = completedLevel + 1
  if (isBossLevel(nextLevel)) {
    return {
      ...state,
      phase: 'bossChoice',
      level: completedLevel,
      task: null,
      feedback: null,
      hintUsedOnTask: false,
      boostRemainingMs: 0,
    }
  }

  const task = createTaskForLevel(state, nextLevel, seed)
  return {
    ...state,
    phase: 'playing',
    level: nextLevel,
    task,
    feedback: null,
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
      if (state.boss) {
        return answerBoss(
          state,
          state.boss,
          state.task,
          action.value,
          correct,
          action.seed ?? 0,
        )
      }
      if (correct) {
        const base = taskReward(state, state.task)
        const boosted = state.boostRemainingMs > 0
        const earned = boosted ? base * gameConfig.boost.multiplier : base
        return {
          ...state,
          phase: 'feedback',
          coins: state.coins + earned,
          feedback: {
            correct: true,
            givenAnswer: action.value,
            earnedCoins: earned,
            gameOver: false,
            boosted,
            heartLost: false,
            bossHpDelta: 0,
            stolen: null,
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
          boosted: false,
          heartLost: true,
          bossHpDelta: 0,
          stolen: null,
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
          boostRemainingMs: 0,
          bestLevel: Math.max(state.bestLevel, completedLevel),
        }
      }
      if (state.boss) return continueBossFight(state, state.boss, action.seed)
      if (state.feedback && !state.feedback.correct) {
        // Wrong answer: stay on the same level and let the player retry.
        return { ...state, phase: 'playing', feedback: null }
      }
      return goToNextAfterLevel(state, completedLevel, action.seed)
    }

    case 'USE_HINT': {
      if (state.phase !== 'playing' || !state.task) return state
      const simplified = simplifyTask(state.task, mulberry32(action.seed))
      if (!simplified) return state
      const nextInventory = consumeItem(state.inventory, 'hint')
      if (!nextInventory) return state
      return {
        ...state,
        inventory: nextInventory,
        task: simplified,
        hintUsedOnTask: true,
      }
    }

    case 'USE_SKIP': {
      if (state.phase !== 'playing' || !state.task) return state
      const nextInventory = consumeItem(state.inventory, 'skip')
      if (!nextInventory) return state
      const withInventory = { ...state, inventory: nextInventory, feedback: null }
      if (state.boss) {
        return continueBossFight(
          withInventory,
          { ...state.boss, hp: Math.max(0, state.boss.hp - 1) },
          action.seed,
        )
      }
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

    case 'USE_BOOST': {
      if (state.phase !== 'playing' || !state.task || state.boss) return state
      if (state.boostRemainingMs > 0) return state
      const nextInventory = consumeItem(state.inventory, 'boost')
      if (!nextInventory) return state
      return {
        ...state,
        inventory: nextInventory,
        boostRemainingMs: gameConfig.boost.durationMs,
      }
    }

    case 'TICK': {
      if (state.phase !== 'playing' || state.boostRemainingMs <= 0) return state
      if (action.deltaMs <= 0) return state
      return {
        ...state,
        boostRemainingMs: Math.max(0, state.boostRemainingMs - action.deltaMs),
      }
    }

    case 'BUY': {
      if (state.phase !== 'shop') return state
      const price = getItemPrice(state, action.itemId)
      if (state.coins < price) return state
      const discounted = isItemDiscounted(state, action.itemId)
      const shopDiscount =
        discounted && state.shopDiscount
          ? { ...state.shopDiscount, usesLeft: state.shopDiscount.usesLeft - 1 }
          : state.shopDiscount
      return {
        ...state,
        shopDiscount,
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
        hintUsedOnTask: false,
        shopOffer: [],
        shopDiscount: null,
        stickerReveal: null,
        ...rememberTask(state, task),
      }
    }

    case 'START_BOSS': {
      if (state.phase !== 'bossChoice') return state
      const boss = pickBoss(
        mulberry32((action.seed ^ 0x85ebca6b) >>> 0),
        state.lastBossId,
      )
      return continueBossFight(
        { ...state, level: state.level + 1, lastBossId: boss.id },
        boss,
        action.seed,
      )
    }

    case 'SKIP_BOSS': {
      if (state.phase !== 'bossChoice') return state
      return enterShop(state, state.level + 1, action.seed)
    }

    case 'CLAIM_CHEST': {
      if (state.phase !== 'bossReward' || !state.chest) return state
      const chest = state.chest
      const shop = enterShop(state, state.level, action.seed)

      if (chest.kind === 'sticker') {
        const sticker = getSticker(chest.stickerId)
        const purchased = purchaseSticker(state.collection, chest.stickerId)
        if (!sticker || !purchased) return shop
        return {
          ...shop,
          collection: purchased.collection,
          stickerReveal: {
            stickerId: sticker.id,
            editionId: sticker.editionId,
            completedEditionId: purchased.completedEditionId,
            skipIntro: true,
          },
        }
      }

      return {
        ...shop,
        coins: shop.coins + chest.coins,
        inventory:
          chest.kind === 'coinsAndItem'
            ? addItem(shop.inventory, chest.itemId, chest.itemCount)
            : shop.inventory,
        stats: {
          ...shop.stats,
          coinsEarned: shop.stats.coinsEarned + chest.coins,
        },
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
        shopOffer: cp.shopOffer,
        shopDiscount: cp.shopDiscount ?? null,
        stickerReveal: cp.stickerReveal,
        stats: cp.stats,
        recentFingerprints: cp.recentFingerprints,
        recentTypes: cp.recentTypes,
        recentAnswerModes: cp.recentAnswerModes,
        boss: cp.boss ?? null,
        chest: cp.chest ?? null,
        lastBossId: cp.lastBossId ?? null,
      }
    }

    case 'EXIT_TO_START': {
      if (state.phase === 'start' || state.phase === 'gameOver') return state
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
