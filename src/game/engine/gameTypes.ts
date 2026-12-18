export type GamePhase =
  | 'start'
  | 'playing'
  | 'feedback'
  | 'bossChoice'
  | 'bossReward'
  | 'shop'
  | 'gameOver'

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
  signChoices?: ComparisonSign[]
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
  boost: number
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
  boosted: boolean
  heartLost: boolean
  /** Change of the boss hearts caused by this answer (0 outside a boss fight). */
  bossHpDelta: number
  stolen: StolenLoot | null
}

export type StolenLoot =
  | { kind: 'item'; itemId: InventoryItemId }
  | { kind: 'coins'; amount: number }

export type BossId = 'giant' | 'vampire' | 'goblin' | 'scientist' | 'thief'

export interface BossState {
  id: BossId
  hp: number
  maxHp: number
}

export type ChestReward =
  | { kind: 'coins'; coins: number }
  | {
      kind: 'coinsAndItem'
      coins: number
      itemId: InventoryItemId
      itemCount: number
    }
  | { kind: 'sticker'; stickerId: string }

export interface GameState {
  phase: GamePhase
  level: number
  hearts: number
  coins: number
  inventory: Inventory
  task: MathTask | null
  hintUsedOnTask: boolean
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
  /** Whether the golden boost is running. The countdown lives in `useGame`. */
  boostActive: boolean
  shopDiscount: ShopDiscount | null
  boss: BossState | null
  chest: ChestReward | null
  lastBossId: BossId | null
}

export interface ShopDiscount {
  itemId: InventoryItemId
  usesLeft: number
}

export interface RunCheckpoint {
  phase: 'playing' | 'shop' | 'bossChoice' | 'bossReward'
  level: number
  hearts: number
  coins: number
  inventory: Inventory
  task: MathTask | null
  hintUsedOnTask: boolean
  shopOffer: string[]
  shopDiscount?: ShopDiscount | null
  stickerReveal: StickerReveal | null
  stats: PlayerStats
  recentFingerprints: string[]
  recentTypes: TaskType[]
  recentAnswerModes: AnswerMode[]
  boss?: BossState | null
  chest?: ChestReward | null
  lastBossId?: BossId | null
}

export interface ShopItem {
  id: InventoryItemId
  name: string
  description: string
  price: number
  icon: string
}

export type StickerRating = 1 | 2 | 3

export interface Sticker {
  id: string
  editionId: string
  name: string
  image: string
  /** Small preview used in the album grid; `image` is the full-size version. */
  thumbnail: string
  price: number
  rating: StickerRating
  unlockAtLevel: number
  scale: number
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
  /** The reveal was already shown (e.g. in the chest); only play the album insert. */
  skipIntro?: boolean
}
