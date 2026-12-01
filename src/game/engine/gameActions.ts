import type { ComparisonSign, InventoryItemId } from './gameTypes'

export type GameAction =
  | { type: 'HYDRATE_BEST_LEVEL'; bestLevel: number }
  | { type: 'SET_SOUND'; enabled: boolean }
  | { type: 'START'; seed: number }
  | { type: 'ANSWER'; value: number | ComparisonSign | string }
  | { type: 'ADVANCE'; seed: number }
  | { type: 'USE_HINT' }
  | { type: 'USE_SKIP'; seed: number }
  | { type: 'USE_POTION' }
  | { type: 'BUY'; itemId: InventoryItemId }
  | { type: 'LEAVE_SHOP'; seed: number }
  | { type: 'RESTART' }
