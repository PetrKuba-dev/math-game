export type Rng = () => number

/** Deterministic PRNG in [0, 1). */
export function mulberry32(seed: number): Rng {
  let t = seed >>> 0
  return () => {
    t = (t + 0x6d2b79f5) >>> 0
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

export function randInt(rng: Rng, min: number, max: number): number {
  if (max < min) return min
  return Math.floor(rng() * (max - min + 1)) + min
}

export function pick<T>(rng: Rng, items: readonly T[]): T {
  return items[randInt(rng, 0, items.length - 1)]!
}

export function chance(rng: Rng, probability: number): boolean {
  return rng() < probability
}

export function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = randInt(rng, 0, i)
    const tmp = result[i]!
    result[i] = result[j]!
    result[j] = tmp
  }
  return result
}

export function weightedPick<T>(
  rng: Rng,
  items: readonly { item: T; weight: number }[],
): T {
  const positive = items.filter((entry) => entry.weight > 0)
  if (positive.length === 0) {
    throw new Error('weightedPick: no positive weights')
  }
  const total = positive.reduce((sum, entry) => sum + entry.weight, 0)
  let roll = rng() * total
  for (const entry of positive) {
    roll -= entry.weight
    if (roll <= 0) return entry.item
  }
  return positive[positive.length - 1]!.item
}
