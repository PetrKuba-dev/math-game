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
  const boostTickAt = useRef<number | null>(null)
  const [savedLevel, setSavedLevel] = useState<number | null>(
    () => loadRunCheckpoint()?.level ?? null,
  )

  // Autosave on entering a new level or the shop.
  useEffect(() => {
    if (state.phase !== 'playing' && state.phase !== 'shop') {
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

  useEffect(() => {
    return () => {
      if (advanceTimer.current !== null) {
        window.clearTimeout(advanceTimer.current)
      }
    }
  }, [])

  useEffect(() => {
    const active =
      !paused && state.phase === 'playing' && state.boostRemainingMs > 0
    if (!active) {
      boostTickAt.current = null
      return
    }

    boostTickAt.current = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      const last = boostTickAt.current ?? now
      boostTickAt.current = now
      const deltaMs = Math.max(0, Math.round(now - last))
      if (deltaMs > 0) dispatch({ type: 'TICK', deltaMs })
    }, gameConfig.boost.tickMs)

    return () => {
      window.clearInterval(id)
      boostTickAt.current = null
    }
  }, [paused, state.phase, state.boostRemainingMs > 0])

  // Sound when the boost runs out on its own.
  const prevBoostMs = useRef(state.boostRemainingMs)
  useEffect(() => {
    if (
      prevBoostMs.current > 0 &&
      state.boostRemainingMs === 0 &&
      state.phase === 'playing'
    ) {
      playSound('boostEnd')
    }
    prevBoostMs.current = state.boostRemainingMs
  }, [state.boostRemainingMs, state.phase])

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
    safeDispatch({ type: 'START', seed: nextSeed() })
  }, [safeDispatch, savedLevel])

  const continueGame = useCallback(() => {
    const checkpoint = loadRunCheckpoint()
    if (!checkpoint) {
      setSavedLevel(null)
      return
    }
    lastSavedKey.current = `${checkpoint.phase}-${checkpoint.level}`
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

      safeDispatch({ type: 'ANSWER', value })
      if (correct) {
        playSound('correct')
        playSound('coin')
      } else {
        playSound('wrong')
        playSound('heart')
      }

      if (advanceTimer.current !== null) {
        window.clearTimeout(advanceTimer.current)
      }
      const delay = correct
        ? gameConfig.timing.feedbackCorrectMs
        : gameConfig.timing.feedbackWrongMs
      advanceTimer.current = window.setTimeout(() => {
        dispatch({ type: 'ADVANCE', seed: nextSeed() })
      }, delay)
    },
    [safeDispatch, state.phase, state.task],
  )

  const useHint = useCallback(() => {
    const ok = canUseHint(stateRef.current)
    safeDispatch({ type: 'USE_HINT', seed: nextSeed() })
    if (ok) playSound('hint')
  }, [safeDispatch])

  const useSkip = useCallback(() => {
    const ok = canUseSkip(stateRef.current)
    safeDispatch({ type: 'USE_SKIP', seed: nextSeed() })
    if (ok) playSound('skip')
  }, [safeDispatch])

  const usePotion = useCallback(() => {
    const ok = canUsePotion(stateRef.current)
    safeDispatch({ type: 'USE_POTION' })
    if (ok) playSound('potion')
  }, [safeDispatch])

  const useBoost = useCallback(() => {
    const ok = canUseBoost(stateRef.current)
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
    restart,
    toggleSound,
  }
}
