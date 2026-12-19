import type { Sticker, StickerEdition, StickerRating } from '../engine/gameTypes'

interface StickerDef {
  index?: number
  slug: string
  name: string
  scale?: number
}

interface EditionDef {
  id: string
  name: string
  description: string
  color: string
  accent: string
  icon: string
  prices: (number | null)[]
  ratings: number[]
  unlockLevels: number[] | null
  stickers: StickerDef[]
}

export const BOSS_EDITION_ID = 'multi'

const TIER_A_PRICES = [8, 8, 10, 12, 14, 16, 18, 20, 24, 28]
const TIER_B_PRICES = [10, 12, 14, 16, 18, 22, 26, 30, 34, 40]
const TIER_C_PRICES = [14, 16, 20, 24, 28, 34, 40, 46, 52, 60]
const TIER_D_PRICES = [20, 24, 28, 34, 40, 48, 56, 66, 76, 90]

// 1-3 stars rating
const TIER_A_RATINGS = [1, 1, 1, 1, 1, 2, 2, 2, 2, 3]
const TIER_B_RATINGS = [1, 1, 1, 2, 2, 2, 2, 2, 3, 3]
const TIER_C_RATINGS = [1, 1, 2, 2, 2, 2, 3, 3, 3, 3]
const TIER_D_RATINGS = [1, 2, 2, 2, 2, 3, 3, 3, 3, 3]

// const TIER_A_UNLOCK_BASE = 10
// const TIER_B_UNLOCK_BASE = 20
// const TIER_C_UNLOCK_BASE = 30
// const TIER_D_UNLOCK_BASE = 40

function unlockLevelsFrom(base: number): number[] {
  return [
    // base,
    // base,
    // base,
    // base + 10,
    // base + 10,
    // base + 10,
    // base + 20,
    // base + 20,
    // base + 30,
    // base + 40,
    base,
    base,
    base,
    base,
    base,
    base,
    base,
    base,
    base,
    base,
  ]
}

const EDITION_DEFS: EditionDef[] = [
  {
    id: 'fairytale',
    name: 'Pohádkové bytosti',
    description: 'Bytosti z pověstí a legend',
    color: '#F0D71F',
    accent: '#CF6B32',
    icon: '🏰',
    prices: TIER_A_PRICES,
    ratings: TIER_A_RATINGS,
    unlockLevels: unlockLevelsFrom(0),
    stickers: [
      { index: 8, slug: 'stromovec', name: 'Stromovec', scale: 1.5},
      { index: 5, slug: 'kmotricka', name: 'Kmotřička'},
      { index: 1, slug: 'rytir', name: 'Rytíř', scale: 1.3},
      { index: 2, slug: 'sasek', name: 'Šašek'},
      { index: 6, slug: 'jezibaba', name: 'Ježibab'},
      { index: 4, slug: 'vodnik', name: 'Vodník', scale: 1.2},
      { index: 3, slug: 'kral', name: 'Král'},
      { index: 7, slug: 'cert', name: 'Čert', scale: 1.3},
      { index: 0, slug: 'princezna', name: 'Princezna'},
      { index: 9, slug: 'drak', name: 'Drak', scale: 1.6},
    ],
  },
  {
    id: 'princess',
    name: 'Princeznovksé doplňky',
    description: 'Šaty, střevíce a kabelky',
    color: '#FC8DCE',
    accent: '#82C8FA',
    icon: '👠',
    prices: TIER_B_PRICES,
    ratings: TIER_B_RATINGS,
    unlockLevels: unlockLevelsFrom(0),
    stickers: [
      { index: 0, slug: 'diamantove_strevice', name: 'Diamantové střevíce', scale: 0.9},
      { index: 5, slug: 'perickove_saty', name: 'Peříčkové šaty', scale: 1.3},
      { index: 2, slug: 'kvetinova_kabelka', name: 'Květinová kabelka', scale: 0.9},
      { index: 3, slug: 'kvetinove_saty', name: 'Květinové šaty', scale: 1.1},
      { index: 9, slug: 'magicke_strevice', name: 'Magické střevíce', scale: 0.9},
      { index: 6, slug: 'nahrdelnik', name: 'Náhrdelník'},
      { index: 1, slug: 'korunka', name: 'Korunka'},
      { index: 4, slug: 'perlove_saty', name: 'Perlové šaty', scale: 1.2},
      { index: 7, slug: 'plesove_psanicko', name: 'Plesové psaníčko', scale: 0.9},
      { index: 8, slug: 'prsten', name: 'Prsten'},
    ],
  },
  {
    id: 'cats_dogs',
    name: 'Kočky a psi',
    description: 'Kočky, psi a tak dále',
    color: '#B3802D',
    accent: '#4D3A0A',
    icon: '🐶',
    prices: TIER_D_PRICES,
    ratings: TIER_D_RATINGS,
    unlockLevels: unlockLevelsFrom(0),
    stickers: [
      { index: 6, slug: 'spinky', name: 'Spinky'},
      { index: 2, slug: 'mopik', name: 'Mopík', scale: 1.2},
      { index: 7, slug: 'bubla', name: 'Bubla'},
      { index: 5, slug: 'flufypuf', name: 'Flufypuf'},
      { index: 4, slug: 'cernomina', name: 'Černomína'},
      { index: 0, slug: 'citrus', name: 'Citrus'},
      { index: 3, slug: 'lubos', name: 'Luboš'},
      { index: 9, slug: 'duhoborec', name: 'Duhoborec'},
      { index: 1, slug: 'fioula', name: 'Fioula'},
      { index: 8, slug: 'snykl', name: 'Šnykl'},
    ],
  },
  {
    id: 'christmas',
    name: 'Vánoce',
    description: 'Sníh, dárky a ozdoby',
    color: '#CC0C0C',
    accent: '#FFFFFF',
    icon: '🎄',
    prices: TIER_A_PRICES,
    ratings: TIER_A_RATINGS,
    unlockLevels: unlockLevelsFrom(0),
    stickers: [
      { index: 4, slug: 'kakao', name: 'Kakao'},
      { index: 6, slug: 'darky', name: 'Dárky'},
      { index: 8, slug: 'pernicek', name: 'Perníček'},
      { index: 1, slug: 'sanky', name: 'Sáňky'},
      { index: 2, slug: 'ozdoba', name: 'Ozdoba'},
      { index: 9, slug: 'skritek', name: 'Skřítek'},
      { index: 5, slug: 'vlocky', name: 'Vločky'},
      { index: 0, slug: 'svetylka', name: 'Světýlka'},
      { index: 7, slug: 'stromecek', name: 'Stromeček'},
      { index: 3, slug: 'snehulak', name: 'Sněhulák'},
    ],
  },
  {
    id: 'halloween',
    name: 'Halloween',
    description: 'Strašidelné věci',
    color: '#B54509',
    accent: '#FFE608',
    icon: '🎃',
    prices: TIER_C_PRICES,
    ratings: TIER_C_RATINGS,
    unlockLevels: unlockLevelsFrom(0),
    stickers: [
      { index: 5, slug: 'duch', name: 'Duch'},
      { index: 1, slug: 'lektvar', name: 'Lektvar', scale: 1.2},
      { index: 2, slug: 'kocka', name: 'Kočka'},
      { index: 3, slug: 'kotlik', name: 'Kotlík', scale: 1.2},
      { index: 4, slug: 'lebka', name: 'Lebka'},
      { index: 0, slug: 'dyne', name: 'Dýně'},
      { index: 6, slug: 'netopyr', name: 'Netopýr', scale: 1.2},
      { index: 7, slug: 'smrtak', name: 'Smrťák', scale: 1.2},
      { index: 8, slug: 'pavouk', name: 'Pavouk', scale: 1.2},
      { index: 9, slug: 'vestecka_koule', name: 'Věštecká koule'},
    ],
  },
  {
    id: 'ocean',
    name: 'Oceán',
    description: 'Oceán, moře a příroda',
    color: '#3147D6',
    accent: '#00C1E8',
    icon: '🐋',
    prices: TIER_A_PRICES,
    ratings: TIER_A_RATINGS,
    unlockLevels: unlockLevelsFrom(0),
    stickers: [
      { index: 6, slug: 'chobotnice', name: 'Chobotnice'},
      { index: 5, slug: 'zelva', name: 'Želva', scale: 1.2},
      { index: 2, slug: 'rybicky', name: 'Rybičky'},
      { index: 3, slug: 'klaun', name: 'Klaun'},
      { index: 7, slug: 'manta', name: 'Manta', scale: 1.4},
      { index: 4, slug: 'konik', name: 'Koník', scale: 1.2},
      { index: 9, slug: 'velryba', name: 'Velryba', scale: 1.6},
      { index: 1, slug: 'musle', name: 'Mušle', scale: 0.9},
      { index: 8, slug: 'zralok', name: 'Žralok', scale: 1.4},
      { index: 0, slug: 'koraly', name: 'Korály', scale: 0.9},
    ],
  },
  {
    id: 'dinosaurs',
    name: 'Dinosauři',
    description: 'Dinosauři, vejce a pravěké dobrodružství',
    color: '#326E20',
    accent: '#697517',
    icon: '🦖',
    prices: TIER_B_PRICES,
    ratings: TIER_B_RATINGS,
    unlockLevels: unlockLevelsFrom(0),
    stickers: [
      { index: 8, slug: 'rexik', name: 'Rexík'},
      { index: 5, slug: 'zobak', name: 'Zobák', scale: 1.4},
      { index: 2, slug: 'krcak', name: 'Krčák', scale: 1.2},
      { index: 3, slug: 'chochol', name: 'Chochol'},
      { index: 0, slug: 'bodak', name: 'Bodák', scale: 1.2},
      { index: 9, slug: 'rexor', name: 'Rexor'},
      { index: 4, slug: 'tricak', name: 'Tricák'},
      { index: 7, slug: 'raptak', name: 'Rapťák', scale: 1.1},
      { index: 1, slug: 'rohac', name: 'Roháč'},
      { index: 6, slug: 'ploutak', name: 'Plouťák'},
    ],
  },
  {
    id: 'monsters',
    name: 'Příšerky',
    description: 'Příšerky, příšerky a příšerky',
    color: '#5E0F0F',
    accent: '#5B6317',
    icon: '👹',
    prices: TIER_C_PRICES,
    ratings: TIER_C_RATINGS,
    unlockLevels: unlockLevelsFrom(0),
    stickers: [
      { index: 0, slug: 'houbik', name: 'Houbík'},
      { index: 1, slug: 'budros', name: 'Budroš'},
      { index: 2, slug: 'bobik', name: 'Bobík'},
      { index: 3, slug: 'meduzka', name: 'Medůzka', scale: 0.7},
      { index: 4, slug: 'bahnak', name: 'Bahňák'},
      { index: 5, slug: 'chrousta', name: 'Chrousta', scale: 0.9},
      { index: 6, slug: 'kytkozrout', name: 'Kytkožrout'},
      { index: 7, slug: 'rarach', name: 'Rarach', scale: 1.1},
      { index: 8, slug: 'skret', name: 'Skřet', scale: 1.1},
      { index: 9, slug: 'fantom', name: 'Fantom', scale: 1.3},
    ],
  },
  {
    id: 'space',
    name: 'Vesmírné dobrodružství',
    description: 'Rakety, planety a hvězdný prach',
    color: '#311061',
    accent: '#640980',
    icon: '🚀',
    prices: TIER_B_PRICES,
    ratings: TIER_B_RATINGS,
    unlockLevels: unlockLevelsFrom(0),
    stickers: [
      { index: 7, slug: 'galaxie', name: 'Galaxie'},
      { index: 1, slug: 'kosmik', name: 'Kosmík'},
      { index: 8, slug: 'vesmirna_prisera', name: 'Vesmírná příšera'},
      { index: 4, slug: 'vesmirna_lod', name: 'Vesmírná loď'},
      { index: 3, slug: 'kosmina', name: 'Kosmína'},
      { index: 9, slug: 'mimozemstan', name: 'Mimozemšťan', scale: 1.2},
      { index: 6, slug: 'vzdalena_mlhovina', name: 'Vzdálená mlhovina'},
      { index: 0, slug: 'zeme', name: 'Země'},
      { index: 2, slug: 'kosmos', name: 'Kosmoš'},
      { index: 5, slug: 'planety', name: 'Planety'},
    ],
  },
  {
    id: 'pirats',
    name: 'Piráti',
    description: 'Piráti, poklady a loupení',
    color: '#050505',
    accent: '#8C8C8C',
    icon: '☠️',
    prices: TIER_D_PRICES,
    ratings: TIER_D_RATINGS,
    unlockLevels: unlockLevelsFrom(0),
    stickers: [
      { index: 0, slug: 'mec', name: 'Meč', scale: 1.2},
      { index: 6, slug: 'papousek', name: 'Papoušek', scale: 1.2},
      { index: 2, slug: 'vlajka', name: 'Vlajka', scale: 1.2},
      { index: 3, slug: 'kompas', name: 'Kompas'},
      { index: 1, slug: 'mince', name: 'Mince', scale: 0.9},
      { index: 8, slug: 'truhla', name: 'Truhla', scale: 1.2},
      { index: 9, slug: 'kapitanka', name: 'Kapitánka', scale: 1.2},
      { index: 7, slug: 'lod', name: 'Loď', scale: 1.2},
      { index: 5, slug: 'mapa', name: 'Mapa'},
      { index: 4, slug: 'vzkaz_v_lahvi', name: 'Vzkaz v lahvi', scale: 1.2},
    ],
  },
  {
    // Only from boss chests, never offered in the shop.
    id: BOSS_EDITION_ID,
    name: '?',
    description: '',
    color: '#8B1E2D',
    accent: '#FFD166',
    icon: '❔',
    prices: [null, null, null, null, null, null, null, null, null, null],
    ratings: [3,3,3,3,3,3,3,3,3,3],
    unlockLevels: null,
    stickers: [
      { index: 2, slug: 'klorafa', name: 'Klorafa', scale: 1.2},
      { index: 7, slug: 'pejseduza', name: 'Pejsedůza', scale: 1.2},
      { index: 1, slug: 'jeledyl', name: 'Jeledýl', scale: 1.4},
      { index: 3, slug: 'kravlik', name: 'Krávlík', scale: 1.1},
      { index: 8, slug: 'slonocka', name: 'Slonočka'},
      { index: 5, slug: 'multiliska', name: 'Multiliška', scale: 1.2},
      { index: 0, slug: 'choala', name: 'Choala'},
      { index: 4, slug: 'levochod', name: 'Levochod', scale: 1.2},
      { index: 9, slug: 'zelvolecnik', name: 'Želvolečník', scale: 1.2},
      { index: 6, slug: 'nosozela', name: 'Nosozela', scale: 1.2},
    ],
  },
]

function buildCatalog(): { editions: StickerEdition[]; stickers: Sticker[] } {
  const stickers: Sticker[] = []
  const editions: StickerEdition[] = []

  for (const def of EDITION_DEFS) {
    const stickerIds: string[] = []
    def.stickers.forEach((entry, index) => {
      const id = `${def.id}-${entry.slug}`
      stickerIds.push(id)
      stickers.push({
        id,
        editionId: def.id,
        name: entry.name,
        image: `/stickers/${def.id}/${entry.slug}.webp`,
        thumbnail: `/sitckers_thumbnails/${def.id}/${entry.slug}.webp`,
        price: def.prices[entry.index ?? index]!,
        rating: def.ratings[entry.index ?? index]! as StickerRating,
        unlockAtLevel: def.unlockLevels?.[index] ?? 0,
        scale: entry.scale ?? 1,
      })
    })
    editions.push({
      id: def.id,
      name: def.name,
      description: def.description,
      color: def.color,
      accent: def.accent,
      icon: def.icon,
      image: `/stickers/${def.id}/cover.svg`,
      stickerIds,
    })
  }

  return { editions, stickers }
}

const built = buildCatalog()

export const EDITIONS: readonly StickerEdition[] = built.editions
export const STICKERS: readonly Sticker[] = built.stickers

const stickerById = new Map(STICKERS.map((sticker) => [sticker.id, sticker]))
const editionById = new Map(EDITIONS.map((edition) => [edition.id, edition]))

export function getSticker(id: string): Sticker | undefined {
  return stickerById.get(id)
}

export function getEdition(id: string): StickerEdition | undefined {
  return editionById.get(id)
}

export function getStickersForEdition(editionId: string): Sticker[] {
  const edition = editionById.get(editionId)
  if (!edition) return []
  return edition.stickerIds
    .map((id) => stickerById.get(id))
    .filter((sticker): sticker is Sticker => sticker !== undefined)
}
