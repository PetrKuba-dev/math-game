import type {
  ComparisonSign,
  InventoryItemId,
  RunCheckpoint,
} from './gameTypes'

export type GameAction =
  | { type: 'HYDRATE_BEST_LEVEL'; bestLevel: number }
  | { type: 'SET_SOUND'; enabled: boolean }
  | { type: 'START'; seed: number }
  | {
      type: 'ANSWER'
      value: number | ComparisonSign | string
      /** Randomness for boss effects (the thief's pick). */
      seed?: number
    }
  | { type: 'ADVANCE'; seed: number }
  | { type: 'START_BOSS'; seed: number }
  | { type: 'SKIP_BOSS'; seed: number }
  | { type: 'CLAIM_CHEST'; seed: number }
  | { type: 'USE_HINT'; seed: number }
  | { type: 'USE_SKIP'; seed: number }
  | { type: 'USE_POTION' }
  | { type: 'USE_BOOST' }
  | { type: 'TICK'; deltaMs: number }
  | { type: 'BUY'; itemId: InventoryItemId }
  | { type: 'BUY_STICKER'; stickerId: string }
  | { type: 'DISMISS_STICKER_REVEAL' }
  | { type: 'PIN_STICKER'; stickerId: string | null }
  | { type: 'SET_PREFERRED_EDITION'; editionId: string | null }
  | { type: 'LEAVE_SHOP'; seed: number }
  | { type: 'RESTART' }
  | { type: 'CONTINUE'; checkpoint: RunCheckpoint }
  | { type: 'EXIT_TO_START' }
