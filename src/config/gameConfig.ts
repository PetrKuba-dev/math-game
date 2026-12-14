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
      hint: 4,
      skip: 8,
      boost: 10,
      potion: 16,
    } as const,
    everyLevels: 10,
    discount: {
      /** Multiplier applied to the price of the discounted item. */
      multiplier: 0.5,
      /** How many times the discount can be used per shop visit. */
      maxUses: 3,
    },
  },
  boost: {
    durationMs: 30000,
    multiplier: 2,
    tickMs: 100,
  },
  difficulty: {
    span: 100,
    exp: 1.2,
  },
  thresholds: {
    carryOver: 10,
    missingNumber: 15,
    comparison: 25,
    multiply: 35,
    multiStep: 40,
    divide: 50,
    multiStepHard: 80,
  },
  numberRange: {
    /** Anchor points (difficulty -> max number), sorted by `at`; linear interpolation between them. */
    points: [
      { at: 0, max: 10 },
      { at: 5, max: 10 },
      { at: 30, max: 15 },
      { at: 50, max: 25 },
      { at: 90, max: 50 },
      { at: 140, max: 80 },
    ],
    /** Growth of max number per difficulty point after the last anchor. */
    lateGrowthPerPoint: 1.5,
  },
  jitter: {
    easierChance: 0.15,
    harderChance: 0.1,
    easierDelta: 4,
    harderDelta: 3,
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
