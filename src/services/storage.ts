import { gameConfig } from '../config/gameConfig'
import { getBoss, isBossId } from '../game/boss/bossConfig'
import type {
  AnswerMode,
  BossState,
  ChestReward,
  CollectionState,
  GameState,
  MathTask,
  InventoryItemId,
  RunCheckpoint,
  ShopDiscount,
  StickerReveal,
  TaskType,
} from '../game/engine/gameTypes'
import { getSticker } from '../game/stickers/stickerCatalog'
import {
  createEmptyCollection,
  sanitizeCollection,
} from '../game/stickers/collection'

function getStorage(): Storage | null {
  try {
    const scope = globalThis as typeof globalThis & { localStorage?: Storage }
    return scope.localStorage ?? null
  } catch {
    return null
  }
}

export function loadBestLevel(): number {
  const storage = getStorage()
  if (!storage) return 0
  try {
    const raw = storage.getItem(gameConfig.storageKeys.bestLevel)
    if (raw === null) return 0
    const value = Number(raw)
    if (!Number.isInteger(value) || value < 0) return 0
    return value
  } catch {
    return 0
  }
}

export function saveBestLevel(level: number): void {
  const storage = getStorage()
  if (!storage) return
  if (!Number.isInteger(level) || level < 0) return
  try {
    const current = loadBestLevel()
    if (level > current) {
      storage.setItem(gameConfig.storageKeys.bestLevel, String(level))
    }
  } catch {
    // Ignore quota / access errors
  }
}

export function loadSoundEnabled(): boolean {
  const storage = getStorage()
  if (!storage) return true
  try {
    const raw = storage.getItem(gameConfig.storageKeys.soundEnabled)
    if (raw === null) return true
    return raw === 'true'
  } catch {
    return true
  }
}

export function saveSoundEnabled(enabled: boolean): void {
  const storage = getStorage()
  if (!storage) return
  try {
    storage.setItem(gameConfig.storageKeys.soundEnabled, String(enabled))
  } catch {
    // Ignore
  }
}

interface StoredCollection {
  version: number
  ownedStickerIds: string[]
  pinnedStickerId: string | null
  preferredEditionId: string | null
  celebratedEditionIds: string[]
}

export function loadCollection(): CollectionState {
  const storage = getStorage()
  if (!storage) return createEmptyCollection()
  try {
    const raw = storage.getItem(gameConfig.storageKeys.collection)
    if (raw === null) return createEmptyCollection()
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return createEmptyCollection()
    const data = parsed as Record<string, unknown>
    if (data.version !== gameConfig.stickers.collectionVersion) {
      return createEmptyCollection()
    }
    return sanitizeCollection(data)
  } catch {
    return createEmptyCollection()
  }
}

export function saveCollection(collection: CollectionState): void {
  const storage = getStorage()
  if (!storage) return
  const payload: StoredCollection = {
    version: gameConfig.stickers.collectionVersion,
    ownedStickerIds: collection.ownedStickerIds,
    pinnedStickerId: collection.pinnedStickerId,
    preferredEditionId: collection.preferredEditionId,
    celebratedEditionIds: collection.celebratedEditionIds,
  }
  try {
    storage.setItem(
      gameConfig.storageKeys.collection,
      JSON.stringify(payload),
    )
  } catch {
    // Ignore quota / access errors
  }
}

export function loadAlbumPage(pageCount: number): number {
  const storage = getStorage()
  if (!storage) return 0
  try {
    const raw = storage.getItem(gameConfig.storageKeys.albumPage)
    if (raw === null) return 0
    const value = Number(raw)
    if (!Number.isInteger(value) || value < 0 || value >= pageCount) return 0
    return value
  } catch {
    return 0
  }
}

export function saveAlbumPage(pageIndex: number): void {
  const storage = getStorage()
  if (!storage) return
  if (!Number.isInteger(pageIndex) || pageIndex < 0) return
  try {
    storage.setItem(gameConfig.storageKeys.albumPage, String(pageIndex))
  } catch {
    // Ignore quota / access errors
  }
}

// ---- Run checkpoint (save & continue) ----

const TASK_TYPES = ['calculation', 'missing-number', 'comparison', 'multi-step']
const ANSWER_MODES = ['choice', 'numpad', 'comparison']

function isNonNegInt(v: unknown): v is number {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0
}

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === 'string')
}

function isValidTask(v: unknown): v is MathTask {
  if (!v || typeof v !== 'object') return false
  const t = v as Record<string, unknown>
  return (
    typeof t.id === 'string' &&
    typeof t.type === 'string' &&
    TASK_TYPES.includes(t.type) &&
    typeof t.question === 'string' &&
    Array.isArray(t.parts) &&
    (typeof t.answer === 'number' || typeof t.answer === 'string') &&
    typeof t.answerMode === 'string' &&
    ANSWER_MODES.includes(t.answerMode) &&
    typeof t.reward === 'number' &&
    Array.isArray(t.operands) &&
    typeof t.hint === 'string' &&
    typeof t.fingerprint === 'string'
  )
}

function sanitizeBoss(raw: unknown): BossState | null {
  if (!raw || typeof raw !== 'object') return null
  const b = raw as Record<string, unknown>
  if (!isBossId(b.id) || !isNonNegInt(b.hp)) return null
  const maxHp = getBoss(b.id).hp
  return { id: b.id, hp: Math.min(b.hp, maxHp), maxHp }
}

function sanitizeChest(raw: unknown): ChestReward | null {
  if (!raw || typeof raw !== 'object') return null
  const c = raw as Record<string, unknown>
  if (c.kind === 'coins' && isNonNegInt(c.coins)) {
    return { kind: 'coins', coins: c.coins }
  }
  if (
    c.kind === 'coinsAndItem' &&
    isNonNegInt(c.coins) &&
    typeof c.itemId === 'string' &&
    c.itemId in gameConfig.shop.prices &&
    isNonNegInt(c.itemCount)
  ) {
    return {
      kind: 'coinsAndItem',
      coins: c.coins,
      itemId: c.itemId as InventoryItemId,
      itemCount: c.itemCount,
    }
  }
  if (c.kind === 'sticker' && typeof c.stickerId === 'string' && getSticker(c.stickerId)) {
    return { kind: 'sticker', stickerId: c.stickerId }
  }
  return null
}

export function serializeRunFromState(state: GameState): RunCheckpoint | null {
  if (state.phase === 'start' || state.phase === 'gameOver') return null
  if (state.hearts <= 0) return null
  const phase = state.phase === 'feedback' ? 'playing' : state.phase
  if (phase === 'playing' && !state.task) return null
  if (phase === 'bossReward' && (!state.chest || !state.boss)) return null
  return {
    phase,
    level: state.level,
    hearts: state.hearts,
    coins: state.coins,
    inventory: state.inventory,
    task: phase === 'playing' ? state.task : null,
    hintUsedOnTask: phase === 'playing' ? state.hintUsedOnTask : false,
    shopOffer: phase === 'shop' ? state.shopOffer : [],
    shopDiscount: phase === 'shop' ? state.shopDiscount : null,
    stickerReveal: phase === 'shop' ? state.stickerReveal : null,
    stats: state.stats,
    recentFingerprints: state.recentFingerprints,
    recentTypes: state.recentTypes,
    recentAnswerModes: state.recentAnswerModes,
    boss: phase === 'playing' || phase === 'bossReward' ? state.boss : null,
    chest: phase === 'bossReward' ? state.chest : null,
    lastBossId: state.lastBossId,
  }
}

export function sanitizeRunCheckpoint(raw: unknown): RunCheckpoint | null {
  if (!raw || typeof raw !== 'object') return null
  const d = raw as Record<string, unknown>
  if (d.version !== gameConfig.runCheckpointVersion) return null
  if (
    d.phase !== 'playing' &&
    d.phase !== 'shop' &&
    d.phase !== 'bossChoice' &&
    d.phase !== 'bossReward'
  ) {
    return null
  }
  if (!isNonNegInt(d.level) || d.level < 1) return null
  if (!isNonNegInt(d.hearts) || d.hearts < 1) return null
  if (d.hearts > gameConfig.hearts.max) return null
  if (!isNonNegInt(d.coins)) return null
  const inv = d.inventory as Record<string, unknown> | undefined
  if (
    !inv ||
    !isNonNegInt(inv.hint) ||
    !isNonNegInt(inv.skip) ||
    !isNonNegInt(inv.potion)
  ) {
    return null
  }
  const boost = isNonNegInt(inv.boost) ? inv.boost : 0

  let task: MathTask | null = null
  let shopOffer: string[] = []
  if (d.phase === 'playing') {
    if (!isValidTask(d.task)) return null
    task = d.task
  } else if (d.phase === 'shop') {
    if (!isStringArray(d.shopOffer)) return null
    shopOffer = d.shopOffer.filter((id) => getSticker(id) !== undefined)
  }

  const boss =
    d.phase === 'playing' || d.phase === 'bossReward' ? sanitizeBoss(d.boss) : null
  const chest = d.phase === 'bossReward' ? sanitizeChest(d.chest) : null
  if (d.phase === 'bossReward' && (!chest || !boss)) return null

  const st = d.stats as Record<string, unknown> | undefined
  const stats =
    st && isNonNegInt(st.correct) && isNonNegInt(st.wrong) && isNonNegInt(st.coinsEarned)
      ? { correct: st.correct, wrong: st.wrong, coinsEarned: st.coinsEarned }
      : { correct: 0, wrong: 0, coinsEarned: 0 }

  let shopDiscount: ShopDiscount | null = null
  const sd = d.shopDiscount as Record<string, unknown> | null | undefined
  if (
    d.phase === 'shop' &&
    sd &&
    typeof sd.itemId === 'string' &&
    sd.itemId in gameConfig.shop.prices &&
    isNonNegInt(sd.usesLeft) &&
    sd.usesLeft > 0
  ) {
    shopDiscount = {
      itemId: sd.itemId as InventoryItemId,
      usesLeft: Math.min(sd.usesLeft, gameConfig.shop.discount.maxUses),
    }
  }

  let reveal: StickerReveal | null = null
  const r = d.stickerReveal as Record<string, unknown> | null | undefined
  if (d.phase === 'shop' && r && typeof r.stickerId === 'string' && typeof r.editionId === 'string') {
    reveal = {
      stickerId: r.stickerId,
      editionId: r.editionId,
      completedEditionId:
        typeof r.completedEditionId === 'string' ? r.completedEditionId : null,
    }
  }

  return {
    phase: d.phase,
    level: d.level,
    hearts: d.hearts,
    coins: d.coins,
    inventory: { hint: inv.hint, skip: inv.skip, potion: inv.potion, boost },
    task,
    hintUsedOnTask: d.phase === 'playing' && d.hintUsedOnTask === true,
    shopOffer,
    ...(shopDiscount ? { shopDiscount } : {}),
    stickerReveal: reveal,
    stats,
    recentFingerprints: isStringArray(d.recentFingerprints)
      ? d.recentFingerprints
      : [],
    recentTypes: (Array.isArray(d.recentTypes)
      ? d.recentTypes.filter((x) => TASK_TYPES.includes(x as string))
      : []) as TaskType[],
    recentAnswerModes: (Array.isArray(d.recentAnswerModes)
      ? d.recentAnswerModes.filter((x) => ANSWER_MODES.includes(x as string))
      : []) as AnswerMode[],
    ...(boss ? { boss } : {}),
    ...(chest ? { chest } : {}),
    ...(isBossId(d.lastBossId) ? { lastBossId: d.lastBossId } : {}),
  }
}

export function saveRunCheckpoint(checkpoint: RunCheckpoint): void {
  const storage = getStorage()
  if (!storage) return
  try {
    storage.setItem(
      gameConfig.storageKeys.runCheckpoint,
      JSON.stringify({
        version: gameConfig.runCheckpointVersion,
        ...checkpoint,
      }),
    )
  } catch {
    // Ignore quota / access errors
  }
}

export function loadRunCheckpoint(): RunCheckpoint | null {
  const storage = getStorage()
  if (!storage) return null
  try {
    const raw = storage.getItem(gameConfig.storageKeys.runCheckpoint)
    if (raw === null) return null
    return sanitizeRunCheckpoint(JSON.parse(raw))
  } catch {
    return null
  }
}

export function clearRunCheckpoint(): void {
  const storage = getStorage()
  if (!storage) return
  try {
    storage.removeItem(gameConfig.storageKeys.runCheckpoint)
  } catch {
    // Ignore
  }
}
