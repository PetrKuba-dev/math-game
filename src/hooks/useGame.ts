import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { gameConfig } from '../config/gameConfig'
import type { GameAction } from '../game/engine/gameActions'
import { createInitialState, gameReducer } from '../game/engine/gameReducer'
import type { ComparisonSign, InventoryItemId } from '../game/engine/gameTypes'
import {
  canUseBoost,
  canUseHint,
  canUsePotion,
  canUseSkip,
} from '../game/engine/selectors'
import { getBoss } from '../game/boss/bossConfig'
import { getSticker } from '../game/stickers/stickerCatalog'
import {
  clearRunCheckpoint,
  loadBestLevel,
  loadCollection,
  loadRunCheckpoint,
  loadSoundEnabled,
  saveBestLevel,
  saveCollection,
  saveRunCheckpoint,
  saveSoundEnabled,
  serializeRunFromState,
} from '../services/storage'
import { resetCoinFx } from '../components/coins/coinFx'
import {
  playSound,
  setSoundEnabled,
  unlockAudio,
} from '../services/sound'

function nextSeed(): number {
  return Math.floor(Math.random() * 1e9) + 1
}

export function useGame(options: { paused?: boolean } = {}) {
  const paused = options.paused ?? false
  const [state, dispatch] = useReducer(
    gameReducer,
    undefined,
    () =>
      createInitialState(
        loadBestLevel(),
        loadSoundEnabled(),
        loadCollection(),
      ),
  )
  const advanceTimer = useRef<number | null>(null)
  const prevPhase = useRef(state.phase)
  const stateRef = useRef(state)
  stateRef.current = state
  const lastSavedKey = useRef('')
  const boostRemainingMs = useRef(0)
  const boostRunningSince = useRef<number | null>(null)
  const [savedLevel, setSavedLevel] = useState<number | null>(
    () => loadRunCheckpoint()?.level ?? null,
  )

  // Autosave on entering a new level, the boss choice, the chest or the shop.
  useEffect(() => {
    if (
      state.phase !== 'playing' &&
      state.phase !== 'shop' &&
      state.phase !== 'bossChoice' &&
      state.phase !== 'bossReward'
    ) {
      if (state.phase === 'start') lastSavedKey.current = ''
      return
    }
    const key = `${state.phase}-${state.level}`
    if (lastSavedKey.current === key) return
    lastSavedKey.current = key
    const checkpoint = serializeRunFromState(stateRef.current)
    if (checkpoint) {
      saveRunCheckpoint(checkpoint)
      setSavedLevel(checkpoint.level)
    }
  }, [state.phase, state.level])

  useEffect(() => {
    setSoundEnabled(state.soundEnabled)
  }, [state.soundEnabled])

  useEffect(() => {
    saveCollection(state.collection)
  }, [state.collection])

  useEffect(() => {
    if (state.phase === 'gameOver') {
      clearRunCheckpoint()
      setSavedLevel(null)
      saveBestLevel(state.bestLevel)
      if (prevPhase.current !== 'gameOver') {
        playSound('gameOver')
      }
    }
    prevPhase.current = state.phase
  }, [state.phase, state.bestLevel])

  // Boss defeat sound: play right when the boss loses its last heart.
  const prevBossHp = useRef<number | null>(state.boss?.hp ?? null)
  useEffect(() => {
    const hp = state.boss?.hp ?? null
    if (prevBossHp.current !== null && prevBossHp.current > 0 && hp === 0) {
      playSound('bossDefeat')
    }
    prevBossHp.current = hp
  }, [state.boss?.hp])

  useEffect(() => {
    return () => {
      if (advanceTimer.current !== null) {
        window.clearTimeout(advanceTimer.current)
      }
    }
  }, [])

  // Boost countdown lives outside React state, so it never re-renders the
  // game. The reducer only knows `boostActive`; a single timeout dispatches
  // BOOST_END. The countdown pauses while the album is open or outside the
  // `playing` phase (e.g. during feedback).
  const getBoostRemainingMs = useCallback(() => {
    const startedAt = boostRunningSince.current
    if (startedAt === null) return boostRemainingMs.current
    return Math.max(0, boostRemainingMs.current - (performance.now() - startedAt))
  }, [])

  useEffect(() => {
    if (!state.boostActive) {
      boostRemainingMs.current = 0
      boostRunningSince.current = null
      return
    }
    if (paused || state.phase !== 'playing') return

    const startedAt = performance.now()
    boostRunningSince.current = startedAt
    const id = window.setTimeout(() => {
      boostRemainingMs.current = 0
      boostRunningSince.current = null
      dispatch({ type: 'BOOST_END' })
    }, boostRemainingMs.current)

    return () => {
      window.clearTimeout(id)
      // Freeze the remaining time so a pause/resume continues from here.
      if (boostRunningSince.current === startedAt) {
        boostRemainingMs.current = Math.max(
          0,
          boostRemainingMs.current - (performance.now() - startedAt),
        )
        boostRunningSince.current = null
      }
    }
  }, [paused, state.phase, state.boostActive])

  // Sound when the boost runs out on its own.
  const prevBoostActive = useRef(state.boostActive)
  useEffect(() => {
    if (
      prevBoostActive.current &&
      !state.boostActive &&
      state.phase === 'playing'
    ) {
      playSound('boostEnd')
    }
    prevBoostActive.current = state.boostActive
  }, [state.boostActive, state.phase])

  const safeDispatch = useCallback((action: GameAction) => {
    unlockAudio()
    dispatch(action)
  }, [])

  const startGame = useCallback(() => {
    if (
      savedLevel !== null &&
      stateRef.current.phase === 'start' &&
      !window.confirm(
        'Uložená hra bude smazána. Opravdu chceš začít novou hru?',
      )
    ) {
      return
    }
    clearRunCheckpoint()
    setSavedLevel(null)
    lastSavedKey.current = ''
    resetCoinFx()
    safeDispatch({ type: 'START', seed: nextSeed() })
  }, [safeDispatch, savedLevel])

  const continueGame = useCallback(() => {
    const checkpoint = loadRunCheckpoint()
    if (!checkpoint) {
      setSavedLevel(null)
      return
    }
    lastSavedKey.current = `${checkpoint.phase}-${checkpoint.level}`
    resetCoinFx()
    safeDispatch({ type: 'CONTINUE', checkpoint })
  }, [safeDispatch])

  const exitGame = useCallback(() => {
    if (advanceTimer.current !== null) {
      window.clearTimeout(advanceTimer.current)
      advanceTimer.current = null
    }
    const checkpoint = serializeRunFromState(stateRef.current)
    if (checkpoint) {
      saveRunCheckpoint(checkpoint)
      setSavedLevel(checkpoint.level)
    } else {
      clearRunCheckpoint()
      setSavedLevel(null)
    }
    lastSavedKey.current = ''
    resetCoinFx()
    safeDispatch({ type: 'EXIT_TO_START' })
  }, [safeDispatch])

  const answer = useCallback(
    (value: number | ComparisonSign | string) => {
      if (state.phase !== 'playing') return
      const task = state.task
      if (!task) return

      const correct =
        typeof task.answer === 'number'
          ? Number(value) === task.answer
          : String(value) === task.answer

      safeDispatch({ type: 'ANSWER', value, seed: nextSeed() })
      const bossDef = state.boss ? getBoss(state.boss.id) : null
      if (correct) {
        playSound('correct')
        if (bossDef) playSound('bossHit')
      } else {
        playSound('wrong')
        if (!bossDef || bossDef.onWrong.playerHearts > 0) playSound('heart')
        if (bossDef && bossDef.onWrong.bossHp > 0) playSound('bossHeal')
        if (bossDef?.onWrong.steal) playSound('steal')
      }

      if (advanceTimer.current !== null) {
        window.clearTimeout(advanceTimer.current)
      }
      const finalBossHit = correct && state.boss !== null && state.boss.hp <= 1
      const delay = finalBossHit
        ? gameConfig.timing.bossDefeatMs
        : correct
          ? gameConfig.timing.feedbackCorrectMs
          : gameConfig.timing.feedbackWrongMs
      advanceTimer.current = window.setTimeout(() => {
        dispatch({ type: 'ADVANCE', seed: nextSeed() })
      }, delay)
    },
    [safeDispatch, state.phase, state.task, state.boss],
  )

  const useHint = useCallback(() => {
    const ok = canUseHint(stateRef.current)
    safeDispatch({ type: 'USE_HINT', seed: nextSeed() })
    if (ok) playSound('hint')
  }, [safeDispatch])

  const useSkip = useCallback(() => {
    const ok = canUseSkip(stateRef.current)
    const onBoss = stateRef.current.boss !== null
    safeDispatch({ type: 'USE_SKIP', seed: nextSeed() })
    if (ok) playSound('skip')
    if (ok && onBoss) playSound('bossHit')
  }, [safeDispatch])

  const usePotion = useCallback(() => {
    const ok = canUsePotion(stateRef.current)
    safeDispatch({ type: 'USE_POTION' })
    if (ok) playSound('potion')
  }, [safeDispatch])

  const useBoost = useCallback(() => {
    const ok = canUseBoost(stateRef.current)
    // Set before dispatch so BoostBar reads a full countdown on first render.
    if (ok) {
      boostRemainingMs.current = gameConfig.boost.durationMs
      boostRunningSince.current = null
    }
    safeDispatch({ type: 'USE_BOOST' })
    if (ok) playSound('boost')
  }, [safeDispatch])

  const buyItem = useCallback(
    (itemId: InventoryItemId) => {
      safeDispatch({ type: 'BUY', itemId })
      playSound('buy')
    },
    [safeDispatch],
  )

  const buySticker = useCallback(
    (stickerId: string) => {
      const sticker = getSticker(stickerId)
      if (!sticker) return
      if (state.phase !== 'shop') return
      if (state.stickerReveal !== null) return
      if (!state.shopOffer.includes(stickerId)) return
      if (state.collection.ownedStickerIds.includes(stickerId)) return
      if (state.coins < sticker.price) return
      safeDispatch({ type: 'BUY_STICKER', stickerId })
      playSound('buy')
    },
    [
      safeDispatch,
      state.phase,
      state.stickerReveal,
      state.shopOffer,
      state.collection.ownedStickerIds,
      state.coins,
    ],
  )

  const dismissStickerReveal = useCallback(() => {
    safeDispatch({ type: 'DISMISS_STICKER_REVEAL' })
  }, [safeDispatch])

  const pinSticker = useCallback(
    (stickerId: string | null) => {
      safeDispatch({ type: 'PIN_STICKER', stickerId })
    },
    [safeDispatch],
  )

  const setPreferredEdition = useCallback(
    (editionId: string | null) => {
      safeDispatch({ type: 'SET_PREFERRED_EDITION', editionId })
    },
    [safeDispatch],
  )

  const leaveShop = useCallback(() => {
    safeDispatch({ type: 'LEAVE_SHOP', seed: nextSeed() })
  }, [safeDispatch])

  const startBoss = useCallback(() => {
    if (stateRef.current.phase !== 'bossChoice') return
    safeDispatch({ type: 'START_BOSS', seed: nextSeed() })
    playSound('bossStart')
  }, [safeDispatch])

  const skipBoss = useCallback(() => {
    safeDispatch({ type: 'SKIP_BOSS', seed: nextSeed() })
  }, [safeDispatch])

  const claimChest = useCallback(() => {
    safeDispatch({ type: 'CLAIM_CHEST', seed: nextSeed() })
  }, [safeDispatch])

  const restart = useCallback(() => {
    if (advanceTimer.current !== null) {
      window.clearTimeout(advanceTimer.current)
      advanceTimer.current = null
    }
    safeDispatch({ type: 'RESTART' })
  }, [safeDispatch])

  const toggleSound = useCallback(() => {
    const next = !state.soundEnabled
    saveSoundEnabled(next)
    setSoundEnabled(next)
    safeDispatch({ type: 'SET_SOUND', enabled: next })
  }, [safeDispatch, state.soundEnabled])

  return {
    state,
    startGame,
    continueGame,
    exitGame,
    savedLevel,
    answer,
    useHint,
    useSkip,
    usePotion,
    useBoost,
    buyItem,
    buySticker,
    dismissStickerReveal,
    pinSticker,
    setPreferredEdition,
    leaveShop,
    startBoss,
    skipBoss,
    claimChest,
    restart,
    toggleSound,
    getBoostRemainingMs,
  }
}
