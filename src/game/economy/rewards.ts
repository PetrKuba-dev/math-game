import { gameConfig } from '../../config/gameConfig'
import type { TaskDifficulty } from '../engine/gameTypes'
import type { Rng } from '../random'
import { randInt } from '../random'

export function getRewardForDifficulty(
  difficulty: TaskDifficulty,
  rng: Rng,
): number {
  if (difficulty === 'easy') return gameConfig.rewards.easy
  if (difficulty === 'medium') return gameConfig.rewards.medium
  return randInt(rng, gameConfig.rewards.hardMin, gameConfig.rewards.hardMax)
}

export function applyHintPenalty(reward: number): number {
  const reduced = Math.ceil(reward * gameConfig.rewards.hintPenaltyFactor)
  return Math.max(gameConfig.rewards.hintMinReward, reduced)
}
