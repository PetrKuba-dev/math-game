export type GamePhase = 'start' | 'playing' | 'feedback' | 'shop' | 'gameOver'

export type TaskType =
  | 'calculation'
  | 'missing-number'
  | 'comparison'
  | 'multi-step'

export type TaskDifficulty = 'easy' | 'medium' | 'hard'

export type Operation = '+' | '-' | '*' | '/'

export type ComparisonSign = '<' | '>' | '='

export type AnswerMode = 'choice' | 'numpad' | 'comparison'

export type TaskPartKind = 'number' | 'operator' | 'blank' | 'paren' | 'equals'

export interface TaskPart {
  kind: TaskPartKind
  value: string
}

export interface MathTask {
  id: string
  type: TaskType
  difficulty: TaskDifficulty
  question: string
  parts: TaskPart[]
  answer: number | ComparisonSign
  answerMode: AnswerMode
  choices?: number[]
  reward: number
  operands: number[]
  operation?: Operation
  hint: string
  fingerprint: string
}

export interface Inventory {
  hint: number
  skip: number
  potion: number
}

export type InventoryItemId = keyof Inventory

export interface PlayerStats {
  correct: number
  wrong: number
  coinsEarned: number
}

export interface FeedbackState {
  correct: boolean
  givenAnswer: number | ComparisonSign | string
  earnedCoins: number
  gameOver: boolean
}

export interface GameState {
  phase: GamePhase
  level: number
  hearts: number
  coins: number
  inventory: Inventory
  task: MathTask | null
  hintUsedOnTask: boolean
  shownHint: string | null
  feedback: FeedbackState | null
  stats: PlayerStats
  bestLevel: number
  recentFingerprints: string[]
  recentTypes: TaskType[]
  recentAnswerModes: AnswerMode[]
  soundEnabled: boolean
  collection: CollectionState
  shopOffer: string[]
  stickerReveal: StickerReveal | null
}

export interface RunCheckpoint {
  phase: 'playing' | 'shop'
  level: number
  hearts: number
  coins: number
  inventory: Inventory
  task: MathTask | null
  hintUsedOnTask: boolean
  shownHint: string | null
  shopOffer: string[]
  stickerReveal: StickerReveal | null
  stats: PlayerStats
  recentFingerprints: string[]
  recentTypes: TaskType[]
  recentAnswerModes: AnswerMode[]
}

export interface ShopItem {
  id: InventoryItemId
  name: string
  description: string
  price: number
  icon: string
}

export interface Sticker {
  id: string
  editionId: string
  name: string
  image: string
  price: number
  unlockAtLevel: number
}

export interface StickerEdition {
  id: string
  name: string
  description: string
  color: string
  accent: string
  icon: string
  image?: string
  stickerIds: string[]
}

export interface CollectionState {
  ownedStickerIds: string[]
  pinnedStickerId: string | null
  preferredEditionId: string | null
  celebratedEditionIds: string[]
}

export interface StickerReveal {
  stickerId: string
  editionId: string
  completedEditionId: string | null
}
