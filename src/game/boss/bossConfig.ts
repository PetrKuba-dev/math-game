import { gameConfig } from '../../config/gameConfig'
import { isShopLevel, SHOP_ITEMS } from '../economy/shopConfig'
import type {
  BossId,
  BossState,
  Inventory,
  StolenLoot,
} from '../engine/gameTypes'
import { consumeItem } from '../inventory/inventoryActions'
import type { Rng } from '../random'
import { pick } from '../random'

export interface BossDef {
  id: BossId
  name: string
  /** Shown until the boss image is available. */
  icon: string
  image: string
  /** One short sentence for kids about what the boss does. */
  rule: string
  hp: number
  difficultyBonus: number
  /** A correct answer always takes one boss heart; this adds the normal task reward. */
  correctGivesCoins: boolean
  onWrong: {
    /** Hearts the player loses. */
    playerHearts: number
    /** Change of the boss hearts (+1 heals, -1 hurts). */
    bossHp: number
    steal: boolean
  }
}

export const BOSSES: readonly BossDef[] = [
  {
    id: 'giant',
    name: 'Obr',
    icon: '🧌',
    image: '/bosses/giant.webp',
    rule: 'Za chybu přijdeš o srdce.',
    hp: 5,
    difficultyBonus: 0,
    correctGivesCoins: false,
    onWrong: { playerHearts: 1, bossHp: 0, steal: false },
  },
  {
    id: 'vampire',
    name: 'Upír',
    icon: '🧛',
    image: '/bosses/vampire.webp',
    rule: 'Za chybu si vyléčí srdce.',
    hp: 4,
    difficultyBonus: 0,
    correctGivesCoins: false,
    onWrong: { playerHearts: 0, bossHp: 1, steal: false },
  },
  {
    id: 'goblin',
    name: 'Goblin',
    icon: '👺',
    image: '/bosses/goblin.webp',
    rule: 'Chce utéct! Za správnou odpověď dostaneš mince.',
    hp: 4,
    difficultyBonus: 0,
    correctGivesCoins: true,
    onWrong: { playerHearts: 0, bossHp: -1, steal: false },
  },
  {
    id: 'scientist',
    name: 'Šílený vědec',
    icon: '🧪',
    image: '/bosses/scientist.webp',
    rule: 'Dává těžší příklady.',
    hp: 3,
    difficultyBonus: gameConfig.boss.scientistDifficultyBonus,
    correctGivesCoins: false,
    onWrong: { playerHearts: 1, bossHp: 0, steal: false },
  },
  {
    id: 'thief',
    name: 'Zloděj',
    icon: '🦹',
    image: '/bosses/thief.webp',
    rule: 'Za chybu ti něco ukradne!',
    hp: 4,
    difficultyBonus: 0,
    correctGivesCoins: false,
    onWrong: { playerHearts: 0, bossHp: 0, steal: true },
  },
]

const bossById = new Map(BOSSES.map((boss) => [boss.id, boss]))

export function getBoss(id: BossId): BossDef {
  const boss = bossById.get(id)
  if (!boss) throw new Error(`Unknown boss: ${id}`)
  return boss
}

export function isBossId(value: unknown): value is BossId {
  return typeof value === 'string' && bossById.has(value as BossId)
}

/** The boss replaces the task of every shop level (10, 20, …). */
export function isBossLevel(level: number): boolean {
  return isShopLevel(level)
}

/** Random boss, never the same one twice in a row. */
export function pickBoss(rng: Rng, lastBossId: BossId | null): BossState {
  const pool = BOSSES.filter((boss) => boss.id !== lastBossId)
  const boss = pick(rng, pool)
  return { id: boss.id, hp: boss.hp, maxHp: boss.hp }
}

/** The thief takes a random item, or coins when the player has no items. */
export function stealFromPlayer(
  inventory: Inventory,
  coins: number,
  rng: Rng,
): { inventory: Inventory; coins: number; stolen: StolenLoot | null } {
  const owned = SHOP_ITEMS.map((item) => item.id).filter(
    (id) => inventory[id] > 0,
  )
  if (owned.length > 0) {
    const itemId = pick(rng, owned)
    return {
      inventory: consumeItem(inventory, itemId) ?? inventory,
      coins,
      stolen: { kind: 'item', itemId },
    }
  }
  const amount = Math.min(coins, gameConfig.boss.thiefCoinPenalty)
  return {
    inventory,
    coins: coins - amount,
    stolen: amount > 0 ? { kind: 'coins', amount } : null,
  }
}
