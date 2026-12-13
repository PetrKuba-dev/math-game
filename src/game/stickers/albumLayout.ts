import { mulberry32 } from '../random'
import { getEdition, getSticker } from './stickerCatalog'

export interface StickerPlacement {
  /** Center X in % of the sticker field width. */
  x: number
  /** Center Y in % of the sticker field height. */
  y: number
  /** Rotation in degrees. */
  rotate: number
  scale: number
}

/** Sticker width in % of the field width (before `scale`). */
export const ALBUM_STICKER_SIZE = 22

/** Height / width of the sticker field; the page CSS must keep this ratio. */
export const ALBUM_FIELD_ASPECT = 0.95

// Staggered 3-2-3-2 rows: looks scattered, but the stickers never cover each other.
const BASE_SLOTS: readonly { x: number; y: number }[] = [
  { x: 18, y: 13 },
  { x: 50, y: 11 },
  { x: 82, y: 14 },
  { x: 33, y: 37 },
  { x: 68, y: 38 },
  { x: 17, y: 62 },
  { x: 50, y: 63 },
  { x: 83, y: 61 },
  { x: 33, y: 87 },
  { x: 67, y: 86 },
]

const JITTER_X = 3
const JITTER_Y = 3
const MAX_ROTATE = 14
const MIN_SCALE = 0.92
const MAX_SCALE = 1.16

function hashString(value: string): number {
  let hash = 0x811c9dc5
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

function spread(rng: () => number, amount: number): number {
  return (rng() * 2 - 1) * amount
}

const layoutCache = new Map<string, StickerPlacement[]>()

export function getEditionLayout(editionId: string): StickerPlacement[] {
  const cached = layoutCache.get(editionId)
  if (cached) return cached

  const stickerIds = getEdition(editionId)?.stickerIds ?? []
  // const slots = shuffle(mulberry32(hashString(editionId)), BASE_SLOTS)
  const slots = BASE_SLOTS
  const mirrored = hashString(`${editionId}:mirror`) % 2 === 1

  const layout = stickerIds.map((stickerId, index) => {
    const slot = slots[index % slots.length]!
    const rng = mulberry32(hashString(stickerId))
    const baseX = mirrored ? 100 - slot.x : slot.x
    const baseScale = getSticker(stickerId)?.scale ?? 1
    return {
      x: baseX + spread(rng, JITTER_X),
      y: slot.y + spread(rng, JITTER_Y),
      rotate: spread(rng, MAX_ROTATE),
      scale: baseScale * (MIN_SCALE + rng() * (MAX_SCALE - MIN_SCALE)),
    }
  })

  layoutCache.set(editionId, layout)
  return layout
}

export function getStickerPlacement(
  editionId: string,
  index: number,
): StickerPlacement {
  return (
    getEditionLayout(editionId)[index] ?? { x: 50, y: 50, rotate: 0, scale: 1 }
  )
}
