/** Vector vocabulary shared by the resting poster, the effects and idle details. */

/** The orbit's own square. Stroke centre sits just inside the edge. */
export const RING = { size: 596, c: 298, r: 295 }

const round = (n) => Math.round(n * 100) / 100

/** A point on the orbit. Angles run clockwise from the positive X axis. */
export function polar(deg, r = RING.r) {
  const a = (deg * Math.PI) / 180
  return { x: RING.c + r * Math.cos(a), y: RING.c + r * Math.sin(a) }
}

/** An open arc on the orbit. Counterclockwise when `to` is less than `from`. */
export function arc(from, to, r = RING.r) {
  const a = polar(from, r)
  const b = polar(to, r)
  const large = Math.abs(to - from) > 180 ? 1 : 0
  const sweep = to > from ? 1 : 0
  return `M${round(a.x)} ${round(a.y)}A${r} ${r} 0 ${large} ${sweep} ${round(b.x)} ${round(b.y)}`
}

/** A stroke that swells to `swell` in the middle and tapers to a point at each end. */
export function taperedArc(from, to, r, swell) {
  const a = polar(from, r)
  const b = polar(to, r)
  const half = ((to - from) * Math.PI) / 360
  const chord = r * Math.sin(half)
  const depth = r * (1 - Math.cos(half)) - swell
  const inner = (chord * chord + depth * depth) / (2 * depth)
  const large = to - from > 180 ? 1 : 0
  return (
    `M${round(a.x)} ${round(a.y)}A${r} ${r} 0 ${large} 1 ${round(b.x)} ${round(b.y)}` +
    `A${round(inner)} ${round(inner)} 0 ${large} 0 ${round(a.x)} ${round(a.y)}Z`
  )
}

/**
 * Small shapes, drawn around (0, 0). Shards, leaves and plumes point along +X;
 * the rest stand upright. `rib` is an optional second, stroked line.
 */
export const shapes = {
  shard: { d: 'M0 -4L34 0L0 4Q-4 0 0 -4Z' },
  ember: {
    d: 'M2 -15C3 -8 9 -4 9 4C9 10 5 14 0 14C-5 14 -9 10 -9 5C-9 -1 -3 -5 2 -15Z',
  },
  drop: {
    d: 'M0 -15C3 -8 9 -3 9 4A9 9 0 0 1 -9 4C-9 -3 -3 -8 0 -15Z',
  },
  leaf: { d: 'M-16 0Q0 -15 19 0Q0 15 -16 0Z', rib: 'M-12 0H13' },
  diamond: { d: 'M0 -11L7 0L0 11L-7 0Z' },
  star: { d: 'M0 -14L4 -5L13 -4L6 2L8 11L0 6L-8 11L-6 2L-13 -4L-4 -5Z' },
  flake: { d: 'M0 -15L3 -5L13 -8L6 0L13 8L3 5L0 15L-3 5L-13 8L-6 0L-13 -8L-3 -5Z' },
  pebble: { d: 'M-11 4L-8 -7L2 -11L11 -5L10 6L-1 11Z', rib: 'M-4 -4L3 -6' },
  bubble: { d: 'M-10 0A10 10 0 1 1 10 0A10 10 0 1 1 -10 0Z', rib: 'M-6 -1C-6 -4 -4 -6 -1 -6' },
  plume: { d: 'M-18 3C-9 -9 6 -10 19 -4C10 7 -5 9 -18 3Z', rib: 'M-22 5L12 -3' },
  heart: { d: 'M0 12C-12 3 -15 -4 -13 -9C-10 -14 -3 -13 0 -6C3 -13 10 -14 13 -9C15 -4 12 3 0 12Z' },
  scale: { d: 'M0 -13C4 -9 9 -8 12 -8C12 2 8 9 0 14C-8 9 -12 2 -12 -8C-9 -8 -4 -9 0 -13Z' },
  spark: {
    d: 'M0 -12C1.2 -3.4 3.4 -1.2 12 0C3.4 1.2 1.2 3.4 0 12C-1.2 3.4 -3.4 1.2 -12 0C-3.4 -1.2 -1.2 -3.4 0 -12Z',
  },
  halo: { d: 'M-70 0A70 70 0 1 0 70 0A70 70 0 1 0 -70 0Z' },
  crescent: { d: 'M-164 -62A186 186 0 0 0 164 -62A232 232 0 0 1 -164 -62Z' },
}

/**
 * One larger printed mark per type, in a box of about ±56. `line` is drawn on
 * and its fill follows. The newer types reuse theirs as the small type symbol.
 */
export const emblems = {
  bolt: {
    line: 'M-28 54L36 -9L6 -12L24 -50L-32 6L-3 9Z',
    detail: '',
  },
  flame: {
    line: 'M8 -58C10 -36 40 -20 38 14C37 38 20 52 -1 52C-24 52 -40 36 -38 12C-37 -3 -28 -10 -23 -24C-15 -19 -11 -12 -10 -4C3 -16 8 -34 8 -58Z',
    detail: 'M2 8C5 18 16 22 14 34C13 42 7 46 -1 46C-10 46 -16 40 -15 32C-14 25 -8 22 -6 15',
  },
  wave: {
    line: 'M-52 34C-40 30 -35 14 -28 -2C-18 -26 4 -40 26 -33C46 -26 50 -2 34 8C23 14 11 7 14 -4C4 -2 2 12 10 21C20 31 38 30 52 24C40 42 14 48 -8 44C-24 42 -38 40 -52 34Z',
    detail: 'M-20 26C-16 4 -4 -18 16 -20',
  },
  sprig: {
    line: 'M2 46C-4 26 -10 14 -24 2C-46 -2 -56 -20 -54 -44C-30 -46 -12 -32 -10 -10C-4 -4 0 4 3 12C4 -10 14 -30 46 -34C50 -8 34 10 10 14C8 26 8 36 10 46Z',
    detail: 'M-43 -34C-32 -22 -22 -12 -12 -2M37 -26C26 -16 16 -6 8 6',
  },
  crescent: {
    line: 'M16 -52C-22 -50 -46 -20 -40 14C-34 46 4 62 34 40C4 42 -16 24 -18 -2C-19 -22 -6 -42 16 -52Z',
    detail: 'M-28 -12C-30 8 -22 26 -8 36',
  },
  star: {
    line: 'M0 -54L15 -20L51 -17L24 8L32 44L0 25L-32 44L-24 8L-51 -17L-15 -20Z',
    detail: 'M-9 -11L-24 -9M-9 -11L-3 -26',
  },
  crystal: {
    line: 'M0 -56L20 -30V-4L34 -22L48 -6V26L30 46H-30L-48 26V-6L-34 -22L-20 -4V-30Z',
    detail: 'M-20 -4V44M20 -4V44M-20 -30L0 -19L20 -30M0 -19V6',
  },
  impact: {
    line: 'M0 -57L9 -28L28 -38L23 -17L54 -18L29 0L45 15L23 17L34 46L9 28L0 47L-9 28L-34 46L-23 17L-45 15L-29 0L-54 -18L-23 -17L-28 -38L-9 -28Z',
    detail: 'M-11 -2L-3 -14L2 -3L11 -8',
  },
  bubbles: {
    line: 'M-44 14A34 34 0 1 1 24 14A34 34 0 1 1 -44 14ZM14 -28A17 17 0 1 1 48 -28A17 17 0 1 1 14 -28ZM-20 -44A10 10 0 1 1 0 -44A10 10 0 1 1 -20 -44Z',
    detail: 'M-31 10C-30 0 -22 -7 -12 -7M23 -31C25 -36 29 -38 33 -38',
  },
  dune: {
    line: 'M-58 36C-44 6 -30 -24 -8 -26C6 -27 14 -11 22 -5C34 -15 46 8 58 36Z',
    detail: 'M-36 20C-26 6 -16 -1 -4 -1M4 22C12 13 24 10 36 15',
  },
  feather: {
    line: 'M40 -54C50 -20 34 14 4 32C-6 38 -18 40 -26 40L-44 56L-48 52L-34 34C-40 0 -10 -44 40 -54Z',
    detail: 'M-34 36C-12 16 10 -10 26 -36M-13 17L-18 2M5 -2L1 -18M5 -2L22 -1M-13 17L3 20',
  },
  eye: {
    line: 'M-58 0C-34 -40 34 -40 58 0C34 40 -34 40 -58 0Z',
    detail: 'M-20 0A20 20 0 1 1 20 0A20 20 0 1 1 -20 0ZM-5 -5C-2 -9 4 -9 7 -5',
  },
  beetle: {
    line: 'M-14 -34C-14 -52 14 -52 14 -34C34 -26 42 -4 40 14C38 38 20 54 0 54C-20 54 -38 38 -40 14C-42 -4 -34 -26 -14 -34Z',
    detail: 'M-14 -33C-6 -26 6 -26 14 -33M0 -27V52M-26 4H-17M-23 25H-14M17 4H26M14 25H23',
  },
  boulder: {
    line: 'M-52 30L-45 -8L-20 -42L18 -46L48 -18L55 22L28 44H-26Z',
    detail: 'M-20 -42L-4 -10L48 -18M-4 -10L-12 43M-45 -8L-4 -10',
  },
  crest: {
    line: 'M0 -56C16 -42 36 -36 50 -36C52 6 34 40 0 58C-34 40 -52 6 -50 -36C-36 -36 -16 -42 0 -56Z',
    detail: 'M-30 -14C-12 -3 12 -3 30 -14M-24 12C-9 23 9 23 24 12',
  },
  bat: {
    line: 'M0 -12L9 -30L17 -12C30 -28 46 -28 60 -18C50 -10 46 4 47 20C38 9 27 11 21 22C15 15 6 22 0 38C-6 22 -15 15 -21 22C-27 11 -38 9 -47 20C-46 4 -50 -10 -60 -18C-46 -28 -30 -28 -17 -12L-9 -30Z',
    detail: 'M-9 -2L-4 2M9 -2L4 2',
  },
  nut: {
    line: 'M-27 -47H27L54 0L27 47H-27L-54 0Z',
    detail: 'M-21 0A21 21 0 1 1 21 0A21 21 0 1 1 -21 0ZM-39 -8L-26 -31',
  },
  heart: {
    line: 'M0 50C-46 20 -60 -6 -52 -28C-43 -50 -12 -50 0 -22C12 -50 43 -50 52 -28C60 -6 46 20 0 50Z',
    detail: 'M-38 -13C-39 -26 -31 -33 -22 -33',
  },
}
