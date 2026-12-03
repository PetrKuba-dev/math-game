import type { Sticker, StickerEdition } from '../engine/gameTypes'

interface StickerDef {
  slug: string
  name: string
  emoji: string
}

interface EditionDef {
  id: string
  name: string
  description: string
  color: string
  accent: string
  icon: string
  prices: number[]
  unlockLevels: number[]
  stickers: StickerDef[]
}

const TIER_A_PRICES = [8, 8, 10, 12, 14, 16, 18, 20, 24, 28]
const TIER_B_PRICES = [10, 12, 14, 16, 18, 22, 26, 30, 34, 40]
const TIER_C_PRICES = [14, 16, 20, 24, 28, 34, 40, 46, 52, 60]
const TIER_D_PRICES = [20, 24, 28, 34, 40, 48, 56, 66, 76, 90]

function unlockLevelsFrom(base: number): number[] {
  return [
    base,
    base,
    base,
    base + 10,
    base + 10,
    base + 10,
    base + 20,
    base + 20,
    base + 30,
    base + 40,
  ]
}

const EDITION_DEFS: EditionDef[] = [
  {
    id: 'dragon-realm',
    name: 'Dračí říše',
    description: 'Ohniví draci a magické hory',
    color: '#c0392b',
    accent: '#f39c12',
    icon: '🐉',
    prices: TIER_A_PRICES,
    unlockLevels: unlockLevelsFrom(10),
    stickers: [
      { slug: 'ember-drake', name: 'Ohnivý dráček', emoji: '🔥' },
      { slug: 'crystal-egg', name: 'Křišťálové vejce', emoji: '🥚' },
      { slug: 'winged-guardian', name: 'Okřídlený strážce', emoji: '🪽' },
      { slug: 'lava-wyrm', name: 'Lávový had', emoji: '🌋' },
      { slug: 'golden-scale', name: 'Zlatá šupina', emoji: '✨' },
      { slug: 'storm-dragon', name: 'Bouřný drak', emoji: '⛈️' },
      { slug: 'dragon-knight', name: 'Dračí rytíř', emoji: '🛡️' },
      { slug: 'treasure-hoard', name: 'Pokladnice', emoji: '💎' },
      { slug: 'frost-wyvern', name: 'Mrazivý wyvern', emoji: '❄️' },
      { slug: 'ancient-emperor', name: 'Starověký císař', emoji: '👑' },
    ],
  },
  {
    id: 'magic-forest',
    name: 'Kouzelný les',
    description: 'Skřítci, stromy a tajemná světýlka',
    color: '#1e8449',
    accent: '#a3e635',
    icon: '🍄',
    prices: TIER_A_PRICES,
    unlockLevels: unlockLevelsFrom(10),
    stickers: [
      { slug: 'glow-mushroom', name: 'Zářící houba', emoji: '🍄' },
      { slug: 'forest-sprite', name: 'Lesní skřítek', emoji: '🧚' },
      { slug: 'owl-sage', name: 'Moudrá sova', emoji: '🦉' },
      { slug: 'talking-tree', name: 'Mluvící strom', emoji: '🌳' },
      { slug: 'firefly-jar', name: 'Sklenice světlušek', emoji: '🫙' },
      { slug: 'fox-trickster', name: 'Liščí šibal', emoji: '🦊' },
      { slug: 'enchanted-path', name: 'Začarovaná stezka', emoji: '🛤️' },
      { slug: 'moon-deer', name: 'Měsíční jelen', emoji: '🦌' },
      { slug: 'fairy-ring', name: 'Vílí kruh', emoji: '⭕' },
      { slug: 'forest-queen', name: 'Královna lesa', emoji: '👸' },
    ],
  },
  {
    id: 'undersea',
    name: 'Podmořský svět',
    description: 'Korály, ryby a mořské dobrodružství',
    color: '#1a5276',
    accent: '#5dade2',
    icon: '🐠',
    prices: TIER_A_PRICES,
    unlockLevels: unlockLevelsFrom(10),
    stickers: [
      { slug: 'bubble-fish', name: 'Bublinová ryba', emoji: '🐠' },
      { slug: 'coral-castle', name: 'Korálový hrad', emoji: '🏰' },
      { slug: 'friendly-octopus', name: 'Přátelská chobotnice', emoji: '🐙' },
      { slug: 'pearl-clam', name: 'Perlorodka', emoji: '🦪' },
      { slug: 'seahorse-rider', name: 'Jezdec na koníku', emoji: '🐴' },
      { slug: 'dolphin-duo', name: 'Delfíní duo', emoji: '🐬' },
      { slug: 'sunken-chest', name: 'Potopená truhla', emoji: '🧰' },
      { slug: 'jellyfish-lantern', name: 'Medúzí lucerna', emoji: '🪼' },
      { slug: 'shark-scout', name: 'Žraločí průzkumník', emoji: '🦈' },
      { slug: 'mermaid-queen', name: 'Mořská královna', emoji: '🧜' },
    ],
  },
  {
    id: 'space-adventurers',
    name: 'Vesmírní dobrodruzi',
    description: 'Rakety, planety a hvězdný prach',
    color: '#5b2c6f',
    accent: '#bb8fce',
    icon: '🚀',
    prices: TIER_B_PRICES,
    unlockLevels: unlockLevelsFrom(20),
    stickers: [
      { slug: 'rocket-pup', name: 'Raketový pejsek', emoji: '🐶' },
      { slug: 'planet-hop', name: 'Skákací planeta', emoji: '🪐' },
      { slug: 'astro-cat', name: 'Astro kočka', emoji: '🐱' },
      { slug: 'comet-trail', name: 'Kometa', emoji: '☄️' },
      { slug: 'moon-base', name: 'Měsíční základna', emoji: '🌕' },
      { slug: 'alien-buddy', name: 'Mimozemský kamarád', emoji: '👽' },
      { slug: 'starship', name: 'Hvězdná loď', emoji: '🚀' },
      { slug: 'black-hole-snack', name: 'Černá díra', emoji: '🕳️' },
      { slug: 'galaxy-map', name: 'Mapa galaxií', emoji: '🗺️' },
      { slug: 'cosmic-captain', name: 'Kosmický kapitán', emoji: '🧑‍🚀' },
    ],
  },
  {
    id: 'animal-friends',
    name: 'Zvířecí kamarádi',
    description: 'Roztomilá zvířátka ze všech koutů světa',
    color: '#b9770e',
    accent: '#f5b041',
    icon: '🐼',
    prices: TIER_B_PRICES,
    unlockLevels: unlockLevelsFrom(20),
    stickers: [
      { slug: 'sleepy-panda', name: 'Ospalá panda', emoji: '🐼' },
      { slug: 'bouncy-bunny', name: 'Skákající zajíček', emoji: '🐰' },
      { slug: 'curious-kitten', name: 'Zvědavé kotě', emoji: '🐈' },
      { slug: 'happy-puppy', name: 'Veselý pejsek', emoji: '🐕' },
      { slug: 'wise-turtle', name: 'Moudrá želva', emoji: '🐢' },
      { slug: 'silly-monkey', name: 'Zlobivá opička', emoji: '🐵' },
      { slug: 'rainbow-parrot', name: 'Duhový papoušek', emoji: '🦜' },
      { slug: 'gentle-elephant', name: 'Jemný slon', emoji: '🐘' },
      { slug: 'speedy-cheetah', name: 'Rychlý gepard', emoji: '🐆' },
      { slug: 'king-lion', name: 'Král lev', emoji: '🦁' },
    ],
  },
  {
    id: 'fairy-creatures',
    name: 'Pohádkové bytosti',
    description: 'Jednorožci, víly a kouzelné příběhy',
    color: '#9b59b6',
    accent: '#f8bbd0',
    icon: '🦄',
    prices: TIER_B_PRICES,
    unlockLevels: unlockLevelsFrom(20),
    stickers: [
      { slug: 'sparkle-unicorn', name: 'Jiskřivý jednorožec', emoji: '🦄' },
      { slug: 'tiny-fairy', name: 'Malá víla', emoji: '🧚‍♀️' },
      { slug: 'magic-wand', name: 'Kouzelná hůlka', emoji: '🪄' },
      { slug: 'gnome-baker', name: 'Skřítek pekař', emoji: '🧙' },
      { slug: 'phoenix-chick', name: 'Fénixové mládě', emoji: '🐣' },
      { slug: 'crystal-ball', name: 'Křišťálová koule', emoji: '🔮' },
      { slug: 'flying-carpet', name: 'Létající koberec', emoji: '🕌' },
      { slug: 'wish-star', name: 'Přáníčková hvězda', emoji: '⭐' },
      { slug: 'enchanted-mirror', name: 'Kouzelné zrcadlo', emoji: '🪞' },
      { slug: 'fairy-godmother', name: 'Kmotra víla', emoji: '👵' },
    ],
  },
  {
    id: 'dino-world',
    name: 'Dinosauří svět',
    description: 'Dinosauři, vejce a pravěké dobrodružství',
    color: '#196f3d',
    accent: '#58d68d',
    icon: '🦖',
    prices: TIER_C_PRICES,
    unlockLevels: unlockLevelsFrom(30),
    stickers: [
      { slug: 'tiny-raptor', name: 'Malý raptor', emoji: '🦖' },
      { slug: 'dino-egg', name: 'Dinosauří vejce', emoji: '🥚' },
      { slug: 'triceratops-pal', name: 'Triceratops', emoji: '🦕' },
      { slug: 'volcano-island', name: 'Sopka', emoji: '🌋' },
      { slug: 'pterodactyl', name: 'Pterodaktyl', emoji: '🦅' },
      { slug: 'stego-shield', name: 'Stegosaurus', emoji: '🦴' },
      { slug: 'swamp-splash', name: 'Bažinný splash', emoji: '🐊' },
      { slug: 'fossil-find', name: 'Fosilie', emoji: '🗿' },
      { slug: 't-rex-roar', name: 'T-Rex řev', emoji: '📢' },
      { slug: 'dino-king', name: 'Dinosauří král', emoji: '👑' },
    ],
  },
  {
    id: 'robot-planet',
    name: 'Robotí planeta',
    description: 'Roboti, převody a vesmírné dílny',
    color: '#2874a6',
    accent: '#85c1e9',
    icon: '🤖',
    prices: TIER_C_PRICES,
    unlockLevels: unlockLevelsFrom(30),
    stickers: [
      { slug: 'bolt-bot', name: 'Šroubovací bot', emoji: '🤖' },
      { slug: 'gear-heart', name: 'Převodové srdce', emoji: '⚙️' },
      { slug: 'laser-pup', name: 'Laserový pejsek', emoji: '🐕‍🦺' },
      { slug: 'circuit-city', name: 'Obvodové město', emoji: '🏙️' },
      { slug: 'repair-drone', name: 'Opravný dron', emoji: '🛸' },
      { slug: 'magnet-hand', name: 'Magnetická ruka', emoji: '🧲' },
      { slug: 'battery-buddy', name: 'Baterkový kamarád', emoji: '🔋' },
      { slug: 'code-crystal', name: 'Kódový krystal', emoji: '💠' },
      { slug: 'mech-suit', name: 'Mech oblek', emoji: '🦾' },
      { slug: 'master-cpu', name: 'Hlavní procesor', emoji: '🧠' },
    ],
  },
  {
    id: 'magic-garden',
    name: 'Kouzelná zahrada',
    description: 'Květiny, včelky a zahradní kouzla',
    color: '#148f77',
    accent: '#f7dc6f',
    icon: '🌻',
    prices: TIER_D_PRICES,
    unlockLevels: unlockLevelsFrom(40),
    stickers: [
      { slug: 'sunny-sunflower', name: 'Slunečnice', emoji: '🌻' },
      { slug: 'busy-bee', name: 'Pracovitá včelka', emoji: '🐝' },
      { slug: 'rainbow-rose', name: 'Duhová růže', emoji: '🌹' },
      { slug: 'water-can', name: 'Konev zázraků', emoji: '🪴' },
      { slug: 'butterfly-dance', name: 'Motýlí tanec', emoji: '🦋' },
      { slug: 'strawberry-patch', name: 'Jahodový záhon', emoji: '🍓' },
      { slug: 'garden-gnome', name: 'Zahradní trpaslík', emoji: '🏡' },
      { slug: 'moonflower', name: 'Měsíční květ', emoji: '🌙' },
      { slug: 'seed-of-wishes', name: 'Semínko přání', emoji: '🌱' },
      { slug: 'garden-guardian', name: 'Strážce zahrady', emoji: '🪴' },
    ],
  },
  {
    id: 'legendary-heroes',
    name: 'Legendární hrdinové',
    description: 'Odvážní hrdinové a jejich výpravy',
    color: '#922b21',
    accent: '#f4d03f',
    icon: '⚔️',
    prices: TIER_D_PRICES,
    unlockLevels: unlockLevelsFrom(40),
    stickers: [
      { slug: 'brave-knight', name: 'Odvážný rytíř', emoji: '⚔️' },
      { slug: 'archer-fox', name: 'Liščí lukostřelec', emoji: '🏹' },
      { slug: 'magic-mage', name: 'Mladý mág', emoji: '🧙‍♂️' },
      { slug: 'shield-bear', name: 'Medvědí štít', emoji: '🐻' },
      { slug: 'quest-map', name: 'Mapa výpravy', emoji: '🧭' },
      { slug: 'hero-cape', name: 'Hrdinský plášť', emoji: '🦸' },
      { slug: 'golden-sword', name: 'Zlatý meč', emoji: '🗡️' },
      { slug: 'loyal-griffin', name: 'Věrný gryf', emoji: '🦅' },
      { slug: 'victory-banner', name: 'Vítězný prapor', emoji: '🏳️' },
      { slug: 'legend-crown', name: 'Koruna legend', emoji: '👑' },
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
        image: `/stickers/${def.id}/${entry.slug}.svg`,
        price: def.prices[index]!,
        unlockAtLevel: def.unlockLevels[index]!,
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
