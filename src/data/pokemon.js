import rows from './pokedex.js'
import { motifOf, types } from './types.js'

/**
 * Every Pokémon in National Pokédex order, and the artwork manifest.
 *
 * Facts come from pokedex.js and looks from types.js. The five signature
 * posters further down also have their own words, colours and effect anchors.
 *
 * Coordinate systems used below
 *   anchors   the 475 × 475 square every picture is fitted into, as it appears
 *             on screen (see motion/fit.js)
 *   motif     the 596 × 596 square of the orbit, whose centre is (298, 298)
 *   angles    degrees, clockwise from the positive X axis
 *   snug      a mark's closer [r, size] for screens that end just past the
 *             orbit, as phones do
 */

/* ------------------------------------------------------------------ *
 * Artwork manifest
 *
 * To use your own picture, save it in public/art with a file name that starts
 * with the Pokédex number, such as 25.png or 025Pikachu.png. It is picked up
 * by itself, fitted to the poster and used everywhere for that Pokémon.
 * ------------------------------------------------------------------ */
const SPRITES = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon'

export const artwork = {
  // Lets a picture be measured, and used as a mask by the echo effects. Set to
  // null if your image host sends no CORS headers; both then have a fallback.
  crossOrigin: 'anonymous',
  // `other/official-artwork` is a second complete set, painted in watercolour.
  poster: (id) => `${SPRITES}/other/home/${id}.png`,
  // About 1 kB each, for lists.
  thumbnail: (id) => `${SPRITES}/${id}.png`,
}

/* ------------------------------------------------------------------ *
 * Shared colours, labels and scales
 * ------------------------------------------------------------------ */
export const ink = '#191923'
export const paper = '#FFF9ED'

export const statLabels = ['HP', 'Attack', 'Defense', 'Sp. Atk', 'Sp. Def', 'Speed']

/** Every stat bar shares this scale: 255 is the highest base stat there is. */
export const STAT_SCALE = 255

/** Region of first appearance, by the last National Pokédex number in it. */
export const regions = [
  ['Kanto', 151],
  ['Johto', 251],
  ['Hoenn', 386],
  ['Sinnoh', 493],
  ['Unova', 649],
  ['Kalos', 721],
  ['Alola', 809],
  ['Galar', 898],
  ['Hisui', 905],
  ['Paldea', Infinity],
]
const regionOf = (id) => regions.find(([, last]) => id <= last)[0]

/* ------------------------------------------------------------------ *
 * Signature posters
 * `anchors` suit the default pictures and `animeAnchors` the anime artwork
 * named in the README. `clear` marks eyes that no effect may cross.
 * ------------------------------------------------------------------ */
const signature = {
  25: {
    note: 'Watch those red cheeks. A little crackle means a big spark is on its way.',
    alt: 'Pikachu in mid-leap, arms out, both ears up and its lightning-bolt tail raised behind it.',
    anchors: {
      cheeks: [
        [215, 199],
        [82, 212],
      ],
      clear: [
        [180, 159],
        [93, 169],
      ],
    },
    animeAnchors: {
      cheeks: [
        [192, 206],
        [78, 219],
      ],
      clear: [
        [171, 168],
        [95, 182],
      ],
    },
    idle: { amplitude: 5, period: 3.6, tilt: 1, shadow: 0.05, ambient: 'rimSpark' },
    motif: {
      emblem: { shape: 'bolt', x: 517, y: 47, turn: 8, size: 1 },
      marks: [
        { shape: 'shard', at: -65, r: 316, size: 0.92, tone: 'ink' },
        { shape: 'shard', at: -30, r: 334, size: 0.74, tone: 'accent' },
        { shape: 'shard', at: -14, r: 325, size: 1.15, tone: 'accent', snug: [313, 0.65] },
        { shape: 'shard', at: 4, r: 318, size: 0.66, tone: 'ink', snug: [308, 0.5] },
        { shape: 'shard', at: 21, r: 318, size: 1, tone: 'accent', snug: [314, 1] },
        { shape: 'shard', at: 37, r: 316, size: 0.6, tone: 'core' },
      ],
    },
  },
  4: {
    note: 'The flame at the tip of its tail burns brighter when excitement takes over.',
    alt: 'Charmander standing with arms spread and a wide smile, a bright flame burning at the tip of its tail.',
    anchors: {
      flame: [388, 228],
      tip: [393, 130],
      clear: [
        [102, 120],
        [207, 115],
      ],
    },
    animeAnchors: {
      flame: [378, 232],
      tip: [380, 158],
      clear: [
        [98, 120],
        [203, 118],
      ],
    },
    idle: { amplitude: 3, period: 4.2, tilt: 0.7, shadow: 0.03, ambient: 'embers' },
    motif: {
      emblem: { shape: 'flame', x: 512, y: 58, turn: 10, size: 1 },
      marks: [
        { shape: 'ember', at: -67, r: 320, turn: 14, size: 0.8, tone: 'accent' },
        { shape: 'ember', at: -31, r: 330, turn: 26, size: 1.1, tone: 'accent' },
        { shape: 'ember', at: -17, r: 318, turn: 12, size: 0.62, tone: 'ink' },
        { shape: 'ember', at: -4, r: 324, turn: 30, size: 0.86, tone: 'accent', snug: [316, 0.86] },
        { shape: 'ember', at: 16, r: 318, turn: 18, size: 0.55, tone: 'core' },
        { shape: 'ember', at: 33, r: 322, turn: 34, size: 0.72, tone: 'accent' },
      ],
    },
  },
  7: {
    note: 'A smooth shell helps Squirtle glide through the water with barely a ripple.',
    alt: 'Squirtle striding forward with one arm raised, its brown shell and curled tail behind it.',
    anchors: {
      paw: [50, 256],
      clear: [
        [131, 100],
        [221, 102],
      ],
    },
    animeAnchors: {
      paw: [40, 266],
      clear: [
        [123, 98],
        [223, 102],
      ],
    },
    idle: { amplitude: 4, period: 4.8, tilt: 1.1, shadow: 0.04, ambient: 'ripple' },
    motif: {
      emblem: { shape: 'wave', x: 510, y: 66, turn: 0, size: 1 },
      marks: [
        { shape: 'drop', at: -66, r: 318, turn: 16, size: 0.7, tone: 'accent' },
        { shape: 'drop', at: -28, r: 326, turn: 34, size: 1.05, tone: 'accent' },
        { shape: 'drop', at: -14, r: 316, turn: 46, size: 0.58, tone: 'core' },
        { shape: 'drop', at: 1, r: 322, turn: 58, size: 0.8, tone: 'ink', snug: [313, 0.8] },
        { shape: 'drop', at: 20, r: 316, turn: 70, size: 0.9, tone: 'accent' },
        { shape: 'drop', at: 35, r: 318, turn: 84, size: 0.55, tone: 'core' },
      ],
    },
  },
  1: {
    note: 'The bulb on its back opens a little wider with every hour in the sun.',
    alt: 'Bulbasaur on all fours, looking up with a grin, a large green bulb on its back.',
    anchors: {
      sprout: [366, 62],
      clear: [
        [55, 222],
        [240, 243],
      ],
    },
    animeAnchors: {
      sprout: [365, 58],
      clear: [
        [62, 232],
        [228, 232],
      ],
    },
    idle: { amplitude: 2, period: 5.6, tilt: 0.45, shadow: 0.02, ambient: 'leaf' },
    motif: {
      emblem: { shape: 'sprig', x: 163, y: 50, turn: -10, size: 1 },
      marks: [
        { shape: 'leaf', at: -34, r: 326, turn: -66, size: 0.86, tone: 'accent' },
        { shape: 'leaf', at: -19, r: 318, turn: -30, size: 0.62, tone: 'core' },
        { shape: 'leaf', at: -4, r: 320, turn: -52, size: 0.98, tone: 'accent', snug: [312, 0.98] },
        { shape: 'leaf', at: 13, r: 316, turn: 14, size: 0.6, tone: 'ink' },
        { shape: 'leaf', at: 28, r: 320, turn: -8, size: 0.84, tone: 'accent' },
        { shape: 'leaf', at: 41, r: 314, turn: 40, size: 0.54, tone: 'core' },
      ],
    },
  },
  94: {
    note: 'If your shadow starts grinning before you do, take a second look.',
    alt: 'Gengar mid-stride with arms raised, spiked ears high, red eyes narrowed over a huge white grin.',
    statBar: '#E83E86',
    anchors: {
      clear: [
        [181, 226],
        [267, 243],
      ],
    },
    animeAnchors: {
      clear: [
        [160, 220],
        [258, 240],
      ],
    },
    idle: { amplitude: 10, period: 4, tilt: 1.4, shadow: 0.16, ambient: 'none' },
    motif: {
      emblem: { shape: 'crescent', x: 512, y: 52, turn: -14, size: 1 },
      marks: [
        { shape: 'diamond', at: -66, r: 322, turn: 8, size: 0.8, tone: 'accent' },
        { shape: 'diamond', at: -16, r: 330, turn: -10, size: 1.1, tone: 'accent' },
        { shape: 'diamond', at: -2, r: 318, turn: 14, size: 0.6, tone: 'ink' },
        { shape: 'diamond', at: 12, r: 326, turn: 0, size: 0.82, tone: 'core' },
        { shape: 'diamond', at: 27, r: 318, turn: 18, size: 0.95, tone: 'accent' },
        { shape: 'diamond', at: 40, r: 320, turn: -12, size: 0.55, tone: 'ink' },
      ],
    },
  },
}

/* ------------------------------------------------------------------ *
 * Everyone else, written from the facts
 * ------------------------------------------------------------------ */
const BEST = [
  'Staying power is its best asset.',
  'Its best work is done up close.',
  'Toughness is its best asset.',
  'Its special attacks are its best asset.',
  'It is at its best against special attacks.',
  'Speed is its best asset.',
]

const noteFor = (genus, region, stats) =>
  `The ${genus} Pokémon, first recorded in ${region}. ${BEST[stats.indexOf(Math.max(...stats))]}`

/** Light flyers and ghosts hover; anything very heavy barely moves. */
function idleFor(kinds, weight, ambient) {
  if (weight > 150) return { amplitude: 1.5, period: 6, tilt: 0.3, shadow: 0.02, ambient }
  const floats = ['flying', 'ghost', 'psychic'].some((type) => kinds.includes(type))
  return floats
    ? { amplitude: 9, period: 4.2, tilt: 1.2, shadow: 0.14, ambient }
    : { amplitude: 3.5, period: 4.6, tilt: 0.8, shadow: 0.03, ambient }
}

function record([id, name, typeNames, genus, height, weight, ability, stats]) {
  const kinds = typeNames.split(' ')
  const [first, second] = kinds.map((type) => types[type])
  const region = regionOf(id)
  return {
    id,
    name,
    region,
    types: kinds,
    category: `${genus} Pokémon`,
    height: height / 10,
    weight: weight / 10,
    ability,
    stats,
    note: noteFor(genus, region, stats),
    alt: `${name}, the ${genus} Pokémon.`,
    palette: first.palette,
    second: second?.lend ?? second?.palette.accent,
    statBar: first.statBar,
    anchors: {},
    idle: idleFor(kinds, weight / 10, first.ambient),
    effect: {
      kind: first.effect,
      title: first.title,
      outer: first.outer,
      piece: first.piece,
    },
    motif: motifOf(kinds),
    ...signature[id],
  }
}

export const pokemon = rows.map(record)
export const COUNT = pokemon.length

/** Positions wrap around, so the last Pokémon is next to the first. */
export const around = (position) => ((position % COUNT) + COUNT) % COUNT
export const positionOf = (id) => pokemon.findIndex((entry) => entry.id === id)

/** The gallery always opens on Pikachu. */
export const START = positionOf(25)

export const statTotal = (entry) => entry.stats.reduce((sum, value) => sum + value, 0)
export const formatId = (id) => `#${String(id).padStart(4, '0')}`
export const formatHeight = (entry) => `${entry.height.toFixed(1)} m`
export const formatWeight = (entry) => `${entry.weight.toFixed(1)} kg`
export const typeNames = (entry) => entry.types.map((type) => types[type].label).join(' and ')
