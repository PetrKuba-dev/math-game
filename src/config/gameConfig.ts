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
    /** Refresh interval of the BoostBar only (not of the game state). */
    tickMs: 250,
  },
  boss: {
    /** Coins the thief takes when the player has no items. */
    thiefCoinPenalty: 4,
    /** Added to the level difficulty for the mad scientist's tasks. */
    scientistDifficultyBonus: 30,
    chest: {
      /** Relative weights of the chest reward kinds. */
      kindWeights: { coins: 55, coinsAndItem: 40, sticker: 5 },
      /** Coin range of the "big coins" reward at level 10. */
      coins: { min: 5, max: 20 },
      /** Coin range of the "coins + item" reward at level 10. */
      coinsWithItem: { min: 6, max: 10 },
      /** Coin ranges grow by this fraction with every further boss (level 20 = +25 %, level 50 = +100 %). */
      coinGrowthPerBoss: 0.10,
      itemWeights: { hint: 35, skip: 25, boost: 25, potion: 15 },
      itemCount: { min: 1, max: 2 },
    },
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
    /** Feedback time after the final boss hit, long enough for the defeat animation. */
    bossDefeatMs: 1900,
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
