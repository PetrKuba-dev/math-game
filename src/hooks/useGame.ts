import { useCallback, useEffect, useReducer, useRef } from 'react'
import { gameConfig } from '../config/gameConfig'
import type { GameAction } from '../game/engine/gameActions'
import { createInitialState, gameReducer } from '../game/engine/gameReducer'
import type { ComparisonSign, InventoryItemId } from '../game/engine/gameTypes'
import { getSticker } from '../game/stickers/stickerCatalog'
import {
  loadBestLevel,
  loadCollection,
  loadSoundEnabled,
  saveBestLevel,
  saveCollection,
  saveSoundEnabled,
} from '../services/storage'
import {
  playSound,
  setSoundEnabled,
  unlockAudio,
} from '../services/sound'

function nextSeed(): number {
  return Math.floor(Math.random() * 1e9) + 1
}

export function useGame() {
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

  useEffect(() => {
    setSoundEnabled(state.soundEnabled)
  }, [state.soundEnabled])

  useEffect(() => {
    saveCollection(state.collection)
  }, [state.collection])

  useEffect(() => {
    if (state.phase === 'gameOver') {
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

  const safeDispatch = useCallback((action: GameAction) => {
    unlockAudio()
    dispatch(action)
  }, [])

  const startGame = useCallback(() => {
    safeDispatch({ type: 'START', seed: nextSeed() })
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
    safeDispatch({ type: 'USE_HINT' })
    playSound('item')
  }, [safeDispatch])

  const useSkip = useCallback(() => {
    safeDispatch({ type: 'USE_SKIP', seed: nextSeed() })
    playSound('item')
  }, [safeDispatch])

  const usePotion = useCallback(() => {
    safeDispatch({ type: 'USE_POTION' })
    playSound('item')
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
      playSound('sticker')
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
    answer,
    useHint,
    useSkip,
    usePotion,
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
