/**
 * How each type looks and moves. A Pokémon takes the poster of its first type;
 * a second type adds its own shape and colour to the marks beside the orbit.
 *
 *   palette  light and base fill the page, field the disc, accent the small
 *            marks, core the brightest part of an effect
 *   lend     its colour as a second type, where the accent would be too pale
 *   outer    the second colour of the effect
 *   effect   spark, ember, ripple, leaf, shadow or burst, in motion/effects.js
 *   piece    the small shape it throws, and the marks beside the orbit
 *   emblem   the larger printed mark
 *   ambient  the quiet detail while the poster rests, in motion/idle.js
 */
export const types = {
  normal: {
    label: 'Normal',
    palette: { light: '#F7EEDC', base: '#DEC9A6', field: '#3B3029', accent: '#B4552D', core: '#FFFBF0' },
    outer: '#C98F4E',
    statBar: '#A8763E',
    effect: 'burst',
    title: 'Star burst',
    piece: 'star',
    emblem: 'star',
    ambient: 'none',
  },
  fire: {
    label: 'Fire',
    palette: { light: '#FFD5A2', base: '#FF8056', field: '#431E31', accent: '#FFB32B', core: '#FFF2AC' },
    lend: '#F0592F',
    outer: '#F0592F',
    statBar: '#F0592F',
    effect: 'ember',
    title: 'Ember spiral',
    piece: 'ember',
    emblem: 'flame',
    ambient: 'embers',
  },
  water: {
    label: 'Water',
    palette: { light: '#CBF8FF', base: '#66CAFC', field: '#123C61', accent: '#197CF7', core: '#F3FFFF' },
    outer: '#7ADCF5',
    statBar: '#197CF7',
    effect: 'ripple',
    title: 'Ripple rush',
    piece: 'drop',
    emblem: 'wave',
    ambient: 'ripple',
  },
  electric: {
    label: 'Electric',
    palette: { light: '#FFF39C', base: '#FFCC27', field: '#20202B', accent: '#ED4432', core: '#FFFDE2' },
    lend: '#F59E0B',
    outer: '#F59E0B',
    statBar: '#ED4432',
    effect: 'spark',
    title: 'Static spark',
    piece: 'shard',
    emblem: 'bolt',
    ambient: 'rimSpark',
  },
  grass: {
    label: 'Grass',
    palette: { light: '#E1F8AC', base: '#84DDA5', field: '#163D37', accent: '#397F4B', core: '#F5FFD0' },
    outer: '#CDEFA0',
    statBar: '#397F4B',
    effect: 'leaf',
    title: 'Leaf lift',
    piece: 'leaf',
    emblem: 'sprig',
    ambient: 'leaf',
  },
  ice: {
    label: 'Ice',
    palette: { light: '#EAFCFF', base: '#A6E4EE', field: '#17455A', accent: '#1F9FC0', core: '#F8FFFF' },
    outer: '#5CCBE0',
    statBar: '#1C8FAF',
    effect: 'leaf',
    title: 'Frost drift',
    piece: 'flake',
    emblem: 'crystal',
    ambient: 'leaf',
  },
  fighting: {
    label: 'Fighting',
    palette: { light: '#FFDCC2', base: '#F2936B', field: '#40171F', accent: '#C4282F', core: '#FFF1E2' },
    outer: '#FFB469',
    statBar: '#C4282F',
    effect: 'burst',
    title: 'Power burst',
    piece: 'shard',
    emblem: 'impact',
    ambient: 'none',
  },
  poison: {
    label: 'Poison',
    palette: { light: '#F4DCFF', base: '#CB98E8', field: '#34174A', accent: '#8B2DBD', core: '#FBF0FF' },
    outer: '#A04BD0',
    statBar: '#8B2DBD',
    effect: 'ember',
    title: 'Toxic bubbles',
    piece: 'bubble',
    emblem: 'bubbles',
    ambient: 'embers',
  },
  ground: {
    label: 'Ground',
    palette: { light: '#FBE9BE', base: '#E3B768', field: '#45301C', accent: '#A65A22', core: '#FFF7DF' },
    outer: '#C98A3C',
    statBar: '#A65A22',
    effect: 'burst',
    title: 'Dust kick',
    piece: 'pebble',
    emblem: 'dune',
    ambient: 'none',
  },
  flying: {
    label: 'Flying',
    palette: { light: '#E9F0FF', base: '#AFC3F7', field: '#22305F', accent: '#4763DB', core: '#F8FAFF' },
    outer: '#7E9BF2',
    statBar: '#4763DB',
    effect: 'leaf',
    title: 'Feather drift',
    piece: 'plume',
    emblem: 'feather',
    ambient: 'leaf',
  },
  psychic: {
    label: 'Psychic',
    palette: { light: '#FFDDE8', base: '#FF9FBC', field: '#4A1638', accent: '#DB2B72', core: '#FFF3F8' },
    outer: '#D9558F',
    statBar: '#DB2B72',
    effect: 'shadow',
    title: 'Mind echo',
    piece: 'diamond',
    emblem: 'eye',
    ambient: 'none',
  },
  bug: {
    label: 'Bug',
    palette: { light: '#F1F8B6', base: '#C0D654', field: '#2D3916', accent: '#6C860F', core: '#FCFFE3' },
    outer: '#9DB92C',
    statBar: '#6C860F',
    effect: 'leaf',
    title: 'Wing flutter',
    piece: 'leaf',
    emblem: 'beetle',
    ambient: 'leaf',
  },
  rock: {
    label: 'Rock',
    palette: { light: '#F0E7D3', base: '#CEBA91', field: '#3B342B', accent: '#8C5F34', core: '#FFFBF0' },
    outer: '#A98F5F',
    statBar: '#8C6B38',
    effect: 'burst',
    title: 'Rock burst',
    piece: 'pebble',
    emblem: 'boulder',
    ambient: 'none',
  },
  ghost: {
    label: 'Ghost',
    palette: { light: '#ECD8FF', base: '#B399FA', field: '#241938', accent: '#E83E86', core: '#FFF0FF' },
    lend: '#7B4FD0',
    outer: '#7B4FD0',
    statBar: '#7B4FD0',
    effect: 'shadow',
    title: 'Shadow echo',
    piece: 'diamond',
    emblem: 'crescent',
    ambient: 'none',
  },
  dragon: {
    label: 'Dragon',
    palette: { light: '#DDE3FF', base: '#98A4F7', field: '#1D1F5C', accent: '#E8622F', core: '#F4F5FF' },
    outer: '#5B63E6',
    statBar: '#4B53D6',
    effect: 'ember',
    title: 'Dragon breath',
    piece: 'scale',
    emblem: 'crest',
    ambient: 'embers',
  },
  dark: {
    label: 'Dark',
    palette: { light: '#DAD4E3', base: '#9D95AF', field: '#1E1A29', accent: '#C73554', core: '#F7F2FB' },
    lend: '#5E5478',
    outer: '#5E5478',
    statBar: '#5E5478',
    effect: 'shadow',
    title: 'Night echo',
    piece: 'diamond',
    emblem: 'bat',
    ambient: 'none',
  },
  steel: {
    label: 'Steel',
    palette: { light: '#EFF4F7', base: '#BCCBD6', field: '#263540', accent: '#3F7F9E', core: '#FCFEFF' },
    outer: '#7FA3B7',
    statBar: '#4C7D96',
    effect: 'burst',
    title: 'Steel flash',
    piece: 'shard',
    emblem: 'nut',
    ambient: 'none',
  },
  fairy: {
    label: 'Fairy',
    palette: { light: '#FFE6F4', base: '#FFB6DD', field: '#53204A', accent: '#DE4597', core: '#FFF6FB' },
    outer: '#FF8CC8',
    statBar: '#DE4597',
    effect: 'leaf',
    title: 'Fairy drift',
    piece: 'heart',
    emblem: 'heart',
    ambient: 'leaf',
  },
}

/* The six marks beside the orbit: angle, distance, size and colour. Long
 * shapes point outwards, round ones lean. `snug` is a closer [distance, size]
 * for screens that end just past the orbit, as phones do. */
const LONG = [
  { at: -66, r: 316, size: 0.8, tone: 'ink' },
  { at: -30, r: 332, size: 0.78, tone: 'accent' },
  { at: -14, r: 323, size: 1.08, tone: 'accent', snug: [310, 0.6] },
  { at: 4, r: 318, size: 0.62, tone: 'ink', snug: [307, 0.48] },
  { at: 21, r: 318, size: 0.94, tone: 'accent', snug: [312, 0.86] },
  { at: 37, r: 316, size: 0.58, tone: 'core' },
]
const ROUND = [
  { at: -66, r: 320, turn: 12, size: 0.8, tone: 'accent' },
  { at: -31, r: 330, turn: 24, size: 1.05, tone: 'accent' },
  { at: -16, r: 318, turn: -10, size: 0.62, tone: 'core', snug: [312, 0.62] },
  { at: -2, r: 322, turn: 20, size: 0.84, tone: 'ink', snug: [312, 0.8] },
  { at: 16, r: 318, turn: -6, size: 0.6, tone: 'core', snug: [314, 0.6] },
  { at: 33, r: 322, turn: 30, size: 0.76, tone: 'accent' },
]
const POINTED = new Set(['shard', 'leaf', 'plume'])
/** The two marks that belong to the second type, where there is one. */
const SECOND = new Set([1, 4])

function buildMotif(first, second) {
  const marks = LONG.map((_, index) => {
    const borrowed = second && SECOND.has(index)
    const { piece } = borrowed ? second : first
    const spot = (POINTED.has(piece) ? LONG : ROUND)[index]
    return { shape: piece, ...spot, ...(borrowed && { tone: 'second' }) }
  })
  return { emblem: { shape: first.emblem }, marks }
}

/** Shared by every Pokémon with the same types. The picture picks the corner. */
const motifs = new Map()
export function motifOf(kinds) {
  const key = kinds.join()
  if (!motifs.has(key)) motifs.set(key, buildMotif(...kinds.map((kind) => types[kind])))
  return motifs.get(key)
}
