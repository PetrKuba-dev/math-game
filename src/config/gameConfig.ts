export const gameConfig = {
  hearts: {
    initial: 5,
    max: 5,
  },
  coins: {
    initial: 0,
  },
  rewards: {
    easy: 2,
    medium: 3,
    hardMin: 4,
    hardMax: 5,
    hintPenaltyFactor: 0.5,
    hintMinReward: 1,
  },
  shop: {
    prices: {
      hint: 5,
      skip: 8,
      potion: 12,
    } as const,
    everyLevels: 10,
  },
  difficulty: {
    span: 60,
    exp: 1.4,
  },
  thresholds: {
    carryOver: 5,
    missingNumber: 7,
    multiplyDivide: 15,
    comparison: 20,
    multiStep: 36,
  },
  numberRange: {
    startMax: 10,
    earlyMax: 20,
    midDifficulty: 55,
    midMax: 100,
    lateGrowthPerPoint: 1.5,
  },
  jitter: {
    easierChance: 0.15,
    harderChance: 0.1,
    easierDelta: 8,
    harderDelta: 6,
    smallDelta: 3,
  },
  history: {
    size: 5,
    maxAttempts: 20,
    maxSameTypeInRow: 2,
  },
  timing: {
    feedbackCorrectMs: 1100,
    feedbackWrongMs: 2000,
  },
  stickers: {
    offerSize: 3,
    collectionVersion: 1,
  },
  storageKeys: {
    bestLevel: 'math-survival-best-level',
    soundEnabled: 'math-survival-sound',
    collection: 'math-survival-collection',
    runCheckpoint: 'math-survival-run',
    albumPage: 'math-survival-album-page',
  },
  runCheckpointVersion: 1,
} as const

export type ShopItemId = keyof typeof gameConfig.shop.prices
