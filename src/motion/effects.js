import { gsap } from 'gsap'
import { paper } from '../data/pokemon.js'
import { GROUND } from './fit.js'
import { arc, polar } from './shapes.js'

/**
 * Six independent effects. Each factory takes the stage and a mode, and
 * returns a paused timeline:
 *   full    the Play effect sequence
 *   entry   only the central graphic, compressed to .45s, for arrivals
 *   still   the full drawing without moving the print, for motion off
 *
 * Local units are the picture's 475-unit square; `u` converts them to pixels
 * for the print's own wrapper. Orbit points use the 596-unit square.
 *
 * Large strokes run behind the print, so they suit any silhouette. Details
 * that touch the Pokémon itself, such as the glints on Pikachu's cheeks, only
 * appear where the record has an anchor for them.
 */

const PIVOT = '50% 76%'
const ENTRY = 0.55

const timeline = (stage) => gsap.timeline({ paused: true, onUpdate: stage.pool.render })
const draw = (tl, strokes, at, duration, ease = 'power2.out') =>
  tl.to(strokes, { head: 1, duration, ease }, at)
/** Drain a stroke from its root, thinning as it goes so no blunt end is left. */
const retract = (tl, strokes, at, duration, ease = 'power2.in') =>
  tl
    .to(strokes, { tail: 1, duration, ease }, at)
    .to(
      strokes,
      { width: (_, stroke) => stroke.width * 0.2, duration: duration * 0.5, ease: 'power1.in' },
      at + duration * 0.5,
    )
/** Move a path drawn around (0, 0) to a point on the print. */
const placed = ([x, y], d) =>
  d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, dx, dy) => `${x + Number(dx)} ${y + Number(dy)}`)
const towards = (deg, distance) => ({
  x: Math.cos((deg * Math.PI) / 180) * distance,
  y: Math.sin((deg * Math.PI) / 180) * distance,
})

/** The printed emblem answers the peak of every effect with one small beat. */
const beat = (tl, stage, at) =>
  tl
    .to(stage.emblem, { scale: 1.12, svgOrigin: '0 0', duration: 0.1, ease: 'power2.out' }, at)
    .to(stage.emblem, { scale: 1, duration: 0.3, ease: 'back.out(2)' }, at + 0.1)

/** A printed flame or sprig gives way to the live one, then grows back. */
const yieldEmblem = (tl, stage, back) =>
  tl
    .to(stage.emblem, { scale: 0.5, opacity: 0, svgOrigin: '0 0', duration: 0.16, ease: 'power2.in' }, 0.04)
    .to(stage.emblem, { scale: 1, opacity: 1, duration: 0.24, ease: 'back.out(1.8)' }, back)

/* ------------------------------------------------------------------ *
 * Static spark — Electric
 * ------------------------------------------------------------------ */
function spark(stage, mode) {
  const { pool, palette, outer, entry, anchors, print, ground, orbit, u } = stage
  const tl = timeline(stage)
  // Up from behind the head to the printed mark.
  const zigzag = 'M244 190L302 126L290 160L352 104L340 132L382 86'
  const sharp = { join: 'miter', cap: 'butt' }
  const small = mode === 'entry'

  const bolt = [
    pool.stroke('artRear', zigzag, { ...sharp, color: outer, width: small ? 8 : 12 }),
    pool.stroke('artRear', zigzag, { ...sharp, color: palette.core, width: small ? 2.6 : 4 }),
  ]
  if (small) {
    draw(tl, bolt, 0, 0.2)
    retract(tl, bolt, 0.22, 0.23)
    return tl
  }

  if (anchors.cheeks) {
    // Anticipation: ring and print draw in, a glint wakes on each cheek.
    const cheeks = anchors.cheeks.map(([x, y], index) =>
      pool.sprite('artFront', 'spark', { x, y, size: 0, color: paper, turn: index * 30 }),
    )
    tl.to(cheeks, { size: (index) => [1.15, 0.7][index], duration: 0.14, ease: 'back.out(2)' }, 0)
      .to(cheeks, { turn: '+=45', duration: 0.5, ease: 'sine.out' }, 0)
      .to(cheeks, { size: 0, duration: 0.2, ease: 'power2.in' }, 0.36)

    // The first crackle leaves the cheek, away from the eyes.
    const crackle = placed(anchors.cheeks[0], 'M16 -4L34 -16L33 -3L53 -15')
    const branch = placed(anchors.cheeks[0], 'M33 -3L40 2L38 7L48 9')
    const twigs = [
      pool.stroke('artFront', crackle, { ...sharp, color: outer, width: 6.5 }),
      pool.stroke('artFront', crackle, { ...sharp, color: paper, width: 3 }),
      pool.stroke('artFront', branch, { ...sharp, color: paper, width: 1.7 }),
    ]
    draw(tl, twigs.slice(0, 2), 0.12, 0.13)
    draw(tl, twigs[2], 0.19, 0.11)
    retract(tl, twigs, 0.32, 0.14)
  }

  // The large bolt, behind the head and ear.
  draw(tl, bolt, 0.22, 0.26, 'power2.inOut')
  retract(tl, bolt, 0.48, 0.44, 'power2.inOut')

  // The spark races along the rim and throws shards from its leading edge.
  const glow = pool.stroke('ringRear', arc(305, 405), { color: palette.core, width: 7 })
  const lead = pool.sprite('ringRear', 'spark', { size: 0, color: paper })
  const race = { p: 0 }
  tl.to(lead, { size: 1.5, duration: 0.06 }, 0.33)
    .to(
      race,
      {
        p: 1,
        duration: 0.33,
        ease: 'sine.out',
        onUpdate() {
          Object.assign(lead, polar(305 + 100 * race.p))
          glow.head = race.p
          glow.tail = Math.max(0, race.p - 0.3)
        },
      },
      0.33,
    )
    .to(glow, { tail: 1, duration: 0.14, ease: 'power1.in' }, 0.66)
    .to(lead, { size: 0, duration: 0.12, ease: 'power2.in' }, 0.64)

  const shards = [
    [-85, 48],
    [-58, 65],
    [-31, 52],
    [12, 60],
    [38, 42],
    [68, 30],
  ]
  shards.forEach(([direction, travel], index) => {
    const at = 0.33 + index * 0.026
    const edge = 305 + 100 * Math.sin(((index * 0.026) / 0.33) * (Math.PI / 2))
    const from = polar(edge)
    const to = towards(direction, travel)
    const shard = pool.sprite('ringFront', 'shard', {
      ...from,
      turn: direction,
      size: 0,
      color: index % 3 === 1 ? palette.core : palette.accent,
    })
    tl.to(shard, { size: 0.95, duration: 0.07 }, at)
      .to(shard, { x: from.x + to.x, y: from.y + to.y, duration: 0.34, ease: 'power3.out' }, at)
      .to(shard, { size: 0, duration: 0.36, ease: 'power2.in' }, 0.5 + index * 0.012)
  })

  // One red diamond stays on the rim and closes to a point.
  const last = pool.sprite('ringFront', 'diamond', {
    ...polar(405),
    turn: 45,
    size: 0,
    color: palette.accent,
  })
  tl.to(last, { size: 1.15, duration: 0.12, ease: 'back.out(2)' }, 0.66)
    .to(last, { size: 0, turn: 135, duration: 0.26, ease: 'power2.in' }, 0.9)
  beat(tl, stage, 0.46)

  if (mode === 'full') {
    // Pikachu's I, or the first letter of any other name.
    const letter = stage.glyphs[Math.max(0, entry.name.toUpperCase().indexOf('I'))]
    tl.to(orbit, { scale: 0.94, duration: 0.14, ease: 'power2.out' }, 0)
      .to(orbit, { scale: 1, duration: 0.33, ease: 'back.out(1.6)' }, 0.33)
      .to(print, { y: 5 * u, rotation: -2, transformOrigin: PIVOT, duration: 0.14, ease: 'power2.out' }, 0)
      .to(print, { y: -15 * u, rotation: 2.5, duration: 0.26, ease: 'power2.out' }, 0.22)
      .to(print, { y: 0, rotation: 0, duration: 0.44, ease: 'back.out(1.25)' }, 0.48)
      .to(ground, { scaleX: 1.08, duration: 0.14, ease: 'power2.out' }, 0)
      .to(ground, { scaleX: 0.84, duration: 0.26, ease: 'power2.out' }, 0.22)
      .to(ground, { scaleX: 1, duration: 0.44, ease: 'back.out(1.25)' }, 0.48)
      .to(letter, { y: -4, duration: 0.1, ease: 'sine.out' }, 0.92)
      .to(letter, { y: 0, duration: 0.14, ease: 'sine.inOut' }, 1.02)
  }
  return tl
}

/* ------------------------------------------------------------------ *
 * Rising embers — Fire, Poison, Dragon
 * ------------------------------------------------------------------ */
const EMBERS = [
  { x: -8, drift: -26, lift: 74, size: 0.8, turn: -16 },
  { x: 5, drift: 24, lift: 58, size: 1.05, turn: 12 },
  { x: -3, drift: -9, lift: 105, size: 0.62, turn: -6 },
  { x: 11, drift: 38, lift: 82, size: 0.78, turn: 22 },
  { x: -12, drift: -42, lift: 52, size: 0.55, turn: -24 },
  { x: 2, drift: 14, lift: 96, size: 0.9, turn: 8 },
  { x: 8, drift: 30, lift: 45, size: 0.5, turn: 18 },
  { x: -6, drift: -18, lift: 88, size: 0.7, turn: -12 },
]

function ember(stage, mode) {
  const { pool, palette, outer, piece, anchors, print, ground, rim, u } = stage
  const tl = timeline(stage)
  // A tail that burns is the source. Anyone else is lit from behind, and the
  // embers rise on both sides.
  const { tip, flame } = anchors
  const [flameX, flameY] = flame ?? [GROUND[0], 236]
  const [tipX, tipY] = tip ?? [334, 158]
  const small = mode === 'entry'
  const weight = small ? 0.75 : 1

  // The arriving flame keeps its curls below the emblem that is being printed.
  const paths = small
    ? ['M0 0C32 -29 -26 -56 -52 -34', 'M-3 10C22 -13 20 -38 3 -52']
    : ['M0 0C59 -53 -47 -102 -94 -61', 'M-7 23C49 -28 44 -85 6 -116']
  const curls = paths
    .map((d) => placed([tipX, tipY], d))
    .map((d) => [
      pool.stroke('artRear', d, { color: outer, width: 14 * weight }),
      pool.stroke('artRear', d, { color: palette.core, width: 4.6 * weight }),
    ])
  if (small) {
    draw(tl, curls[0], 0, 0.2)
    draw(tl, curls[1], 0.04, 0.2)
    retract(tl, curls.flat(), 0.24, 0.21)
    return tl
  }

  const halo = pool.sprite('artRear', 'halo', {
    x: flameX,
    y: flameY,
    size: 0.35,
    opacity: 0,
    color: 'url(#halo)',
  })
  const glow = flame ? 1 : 2.5
  tl.to(halo, { size: 1.18 * glow, opacity: 1, duration: 0.16, ease: 'power2.out' }, 0)
    .to(halo, { size: 1.32 * glow, duration: 0.5, ease: 'sine.inOut' }, 0.16)
    .to(halo, { size: 0.9 * glow, opacity: 0, duration: 0.42, ease: 'sine.in' }, 0.66)

  draw(tl, curls[0], 0.12, 0.38, 'power2.inOut')
  draw(tl, curls[1], 0.21, 0.36, 'power2.inOut')
  retract(tl, curls[0], 0.6, 0.36, 'power2.inOut')
  retract(tl, curls[1], 0.67, 0.34, 'power2.inOut')

  EMBERS.forEach((seed, index) => {
    const at = 0.22 + (index * 0.3) / 7
    // From the tip, or from beside the feet and up past the shoulders.
    const from = tip
      ? { x: tipX + seed.x, y: tipY - 4, lift: seed.lift - 4 }
      : { x: GROUND[0] + (index % 2 ? 1 : -1) * (128 + 9 * index), y: 372, lift: seed.lift * 2.7 }
    const flake = pool.sprite(tip ? 'artFront' : 'artRear', piece, {
      x: from.x,
      y: from.y,
      size: 0,
      turn: -seed.turn,
      color: [palette.accent, palette.core, outer][index % 3],
      rib: piece === 'bubble' ? palette.core : undefined,
    })
    const fade = 0.64 + index * 0.02
    tl.to(flake, { size: seed.size * (tip ? 0.85 : 1.25), duration: 0.1, ease: 'power2.out' }, at)
      .to(flake, { y: from.y - from.lift, duration: 1.06 - at, ease: 'power2.out' }, at)
      .to(flake, { x: from.x + seed.drift, duration: 1.06 - at, ease: 'sine.inOut' }, at)
      .to(flake, { turn: seed.turn, duration: 1.06 - at, ease: 'sine.inOut' }, at)
      .to(flake, { size: 0, opacity: 0, duration: 1.06 - fade, ease: 'power1.in' }, fade)
  })
  if (tip) yieldEmblem(tl, stage, 0.98)
  else beat(tl, stage, 0.5)

  if (mode === 'full') {
    tl.to(rim, { fill: palette.accent, duration: 0.26, ease: 'sine.out' }, 0.2)
      .to(rim, { fill: paper, duration: 0.4, ease: 'sine.inOut' }, 0.82)
      .to(print, { y: -7 * u, rotation: -3, transformOrigin: PIVOT, duration: 0.36, ease: 'power2.out' }, 0.12)
      .to(print, { y: 0, rotation: 0, duration: 0.5, ease: 'back.out(1.25)' }, 0.62)
      .to(ground, { scaleX: 0.92, duration: 0.36, ease: 'power2.out' }, 0.12)
      .to(ground, { scaleX: 1, duration: 0.5, ease: 'back.out(1.25)' }, 0.62)
  }
  return tl
}

/* ------------------------------------------------------------------ *
 * Ripple rush — Water
 * ------------------------------------------------------------------ */
/** Drops thrown up beside the feet: from and to are measured from mid-ground. */
const SPLASH = [
  { from: -118, to: -176, peak: 74, size: 0.72 },
  { from: -100, to: -140, peak: 118, size: 0.95 },
  { from: -84, to: -98, peak: 62, size: 0.55 },
  { from: 96, to: 116, peak: 96, size: 0.62 },
  { from: 108, to: 154, peak: 136, size: 0.9 },
  { from: 122, to: 190, peak: 82, size: 0.7 },
]

/** A flat ring on the ground: its far half behind the feet, its near half in front. */
function groundRings({ pool, palette }) {
  const rings = [
    pool.ripple('artRear', { color: palette.core, width: 0 }),
    pool.ripple('artFront', { color: palette.core, width: 0, clip: 'url(#ground-front)' }),
  ]
  rings.forEach((ring) => Object.assign(ring, { x: GROUND[0], y: GROUND[1], rx: 12, ry: 3 }))
  return rings
}

function ripple(stage, mode) {
  const { pool, palette, outer, anchors, print, ground, u } = stage
  const tl = timeline(stage)
  const small = mode === 'entry'
  const weight = small ? 0.62 : 1
  const [midX, midY] = GROUND
  // One broad wave around the edge of the disc, behind everything.
  const wave = 'M78 376C-18 262 34 40 226 36C330 34 382 92 422 142C492 232 474 344 390 392'

  const ribbon = pool.stroke('artRear', wave, { color: outer, width: 24 * weight })
  const fold = 'M85 370C-4 260 46 52 227 47C322 45 373 98 412 148C478 234 462 338 383 383'
  const shade = pool.stroke('artRear', fold, { color: palette.accent, width: 5 * weight })
  const crest = pool.stroke('artRear', wave, {
    color: palette.core,
    width: 4.5 * weight,
    head: 0.67,
    tail: 0.67,
  })
  if (small) {
    draw(tl, [ribbon, shade], 0, 0.24)
    draw(tl, crest, 0.12, 0.12)
    retract(tl, [ribbon, shade, crest], 0.24, 0.21)
    return tl
  }

  if (anchors.paw) {
    // One drop falls from the forward paw and rings the water where it lands.
    const [pawX, pawY] = anchors.paw
    const drop = pool.sprite('artFront', 'drop', { x: pawX, y: pawY, size: 0, color: palette.core })
    tl.to(drop, { size: 0.95, duration: 0.08, ease: 'back.out(2)' }, 0)
      .to(drop, { y: midY - 4, duration: 0.28, ease: 'power2.in' }, 0)
      .to(drop, { flat: 0.72, duration: 0.2, ease: 'power1.in' }, 0.06)
      .to(drop, { size: 0, duration: 0.05 }, 0.28)
    const plip = pool.ripple('artFront', { color: palette.core, width: 0, x: pawX, y: midY })
    Object.assign(plip, { rx: 5, ry: 1 })
    tl.set(plip, { width: 3.4 }, 0.28)
      .to(plip, { rx: 48, ry: 8, duration: 0.42, ease: 'power2.out' }, 0.28)
      .to(plip, { width: 0.5, opacity: 0, duration: 0.24, ease: 'sine.in' }, 0.46)
  }

  // Two rings spread. The near half of each passes in front of the feet.
  ;[0.28, 0.39].forEach((at, index) => {
    const rings = groundRings(stage)
    tl.set(rings, { width: index ? 3 : 4.5 }, at)
      .to(rings, { rx: 180, ry: 29, duration: 0.72, ease: 'power2.out' }, at)
      .to(rings, { width: 0.6, opacity: 0, duration: 0.46, ease: 'sine.in' }, at + 0.28)
  })

  draw(tl, ribbon, 0.28, 0.4, 'power2.inOut')
  draw(tl, shade, 0.32, 0.4, 'power2.inOut')
  draw(tl, crest, 0.56, 0.18, 'sine.out')
  retract(tl, [ribbon, shade], 0.8, 0.4, 'power2.inOut')
  tl.to(crest, { tail: 1, duration: 0.18, ease: 'sine.in' }, 1.02)

  // Six drops, each on its own short arc.
  SPLASH.forEach((seed, index) => {
    const at = 0.29 + index * 0.02
    const rise = 0.24 + seed.peak * 0.0008
    const fall = 0.98 - at - rise + index * 0.012
    const bead = pool.sprite('artFront', 'drop', {
      x: midX + seed.from,
      y: midY - 5,
      size: 0,
      turn: (seed.to - seed.from) * 0.3,
      color: index % 2 ? outer : palette.core,
    })
    tl.to(bead, { size: seed.size, duration: 0.08 }, at)
      .to(bead, { x: midX + seed.to, duration: rise + fall, ease: 'none' }, at)
      .to(bead, { y: midY - 5 - seed.peak, duration: rise, ease: 'power2.out' }, at)
      .to(bead, { y: midY - 13, duration: fall, ease: 'power2.in' }, at + rise)
      .to(bead, { turn: seed.from < 0 ? -140 : 140, duration: fall, ease: 'sine.in' }, at + rise)
      .to(bead, { opacity: 0, duration: 0.12, ease: 'none' }, at + rise + fall - 0.14)
  })
  beat(tl, stage, 0.6)

  if (mode === 'full') {
    tl.to(print, { y: -9 * u, transformOrigin: PIVOT, duration: 0.26, ease: 'power2.out' }, 0.28)
      .to(print, { y: 0, duration: 0.56, ease: 'back.out(1.2)' }, 0.6)
      .to(ground, { scaleX: 0.9, duration: 0.26, ease: 'power2.out' }, 0.28)
      .to(ground, { scaleX: 1, duration: 0.56, ease: 'sine.inOut' }, 0.6)
  }
  return tl
}

/* ------------------------------------------------------------------ *
 * Drift around the ring — Grass, Bug, Flying, Ice, Fairy
 * ------------------------------------------------------------------ */
const LEAVES = [
  { layer: 'ringRear', to: -152, reach: 292, bow: -12, size: 1.75, turn: -250 },
  { layer: 'ringFront', to: -24, reach: 322, bow: 14, size: 1.95, turn: 60 },
  { layer: 'ringRear', to: -128, reach: 298, bow: -10, size: 1.45, turn: -215 },
  { layer: 'ringRear', to: -105, reach: 286, bow: -10, size: 1.8, turn: -196 },
  { layer: 'ringFront', to: -3, reach: 326, bow: 16, size: 1.6, turn: 96 },
  { layer: 'ringRear', to: -84, reach: 292, bow: -6, size: 1.3, turn: -168 },
  { layer: 'ringFront', to: 21, reach: 296, bow: 22, size: 2, turn: 112 },
]

function leaf(stage, mode) {
  const { pool, palette, outer, piece, anchors, print, ground, toOrbit, u } = stage
  const tl = timeline(stage)
  const small = mode === 'entry'
  const weight = small ? 0.7 : 1
  const source = anchors.sprout ?? [GROUND[0], 92]

  if (anchors.sprout) {
    const sprouts = ['M0 0C-24 -38 -70 -46 -113 -28', 'M0 0C34 -14 70 8 78 46']
      .map((d) => placed(source, d))
      .flatMap((d) => [
        pool.stroke('artRear', d, { color: palette.accent, width: 11 * weight }),
        pool.stroke('artRear', d, { color: outer, width: 5 * weight }),
      ])
    draw(tl, sprouts, 0, small ? 0.2 : 0.32, 'sine.inOut')
    retract(tl, sprouts, small ? 0.23 : 0.72, small ? 0.22 : 0.42, 'sine.inOut')
  }

  // Leaves leave the moving print and join the fixed orbit, in front or behind.
  const flock = small ? [LEAVES[1], LEAVES[3], LEAVES[4]] : LEAVES
  const tones = [outer, palette.core, palette.accent]

  flock.forEach((seed, index) => {
    const at = small ? index * 0.03 : 0.16 + index * 0.045
    const time = small ? 0.36 : 0.84
    const last = !small && index === flock.length - 1
    const color = tones[index % 3]
    const from = toOrbit(source, seed.layer)
    const startAngle = (Math.atan2(from.y - 298, from.x - 298) * 180) / Math.PI
    const startReach = Math.hypot(from.x - 298, from.y - 298)
    const blade = pool.sprite(seed.layer, piece, {
      x: from.x,
      y: from.y,
      size: 0,
      turn: startAngle,
      color,
      rib: palette.field,
    })
    const flight = { p: 0 }
    const reach = seed.to - startAngle
    tl.to(blade, { size: seed.size * (small ? ENTRY : 1), duration: time * 0.24, ease: 'sine.out' }, at)
      .to(
        flight,
        {
          p: 1,
          duration: time,
          ease: 'sine.out',
          onUpdate() {
            const { p } = flight
            const swell = Math.sin(Math.PI * p) * seed.bow
            Object.assign(
              blade,
              polar(startAngle + reach * p, startReach + (seed.reach - startReach) * p + swell),
            )
          },
        },
        at,
      )
      .to(blade, { turn: seed.turn + (last ? 360 : 0), duration: time, ease: 'sine.inOut' }, at)
      .to(blade, { flat: 0.24, duration: time * 0.3, ease: 'sine.inOut' }, at + time * 0.16)
      .to(blade, { flat: 1, duration: time * 0.34, ease: 'sine.inOut' }, at + time * 0.46)
      .to(blade, { size: 0, duration: time * 0.28, ease: 'sine.in' }, at + time * (last ? 0.84 : 0.76))
  })
  if (small) return tl

  if (anchors.sprout) yieldEmblem(tl, stage, 1.1)
  else beat(tl, stage, 0.5)
  if (mode === 'full') {
    tl.to(print, { y: -3 * u, rotation: 1.5, transformOrigin: PIVOT, duration: 0.42, ease: 'sine.out' }, 0.1)
      .to(print, { y: 0, rotation: 0, duration: 0.7, ease: 'sine.inOut' }, 0.6)
      .to(ground, { scaleX: 0.95, duration: 0.42, ease: 'sine.out' }, 0.1)
      .to(ground, { scaleX: 1, duration: 0.7, ease: 'sine.inOut' }, 0.6)
  }
  return tl
}

/* ------------------------------------------------------------------ *
 * Echo — Ghost, Dark, Psychic
 * ------------------------------------------------------------------ */
function shadow(stage, mode) {
  const { pool, palette, outer, print, ground, echoes, u } = stage
  const tl = timeline(stage)
  const small = mode === 'entry'

  // Counterclockwise, just outside the disc and behind the ears.
  const sweep = pool.stroke('ringRear', arc(-6, -178, 271), {
    color: palette.accent,
    width: small ? 4 : 6.5,
  })
  if (small) {
    draw(tl, sweep, 0, 0.24, 'power2.inOut')
    retract(tl, sweep, 0.22, 0.23)
    if (echoes.length) {
      tl.fromTo(
        echoes,
        { x: (index) => [-14, 22][index] * ENTRY * u, opacity: 0.4 },
        { x: 0, opacity: 0, duration: 0.45, ease: 'power2.inOut' },
        0,
      )
    }
    return tl
  }

  // The crescent grows out of the ground shadow, behind the print.
  const crescent = pool.sprite('artRear', 'crescent', {
    x: GROUND[0],
    y: GROUND[1] - 26,
    size: 0,
    flat: 0.7,
    color: outer,
  })
  tl.to(crescent, { size: 1, flat: 1, duration: 0.34, ease: 'back.out(1.3)' }, 0.08)
    .to(crescent, { size: 0.2, opacity: 0, duration: 0.4, ease: 'power2.in' }, 0.56)

  // Two flat echoes slide apart, then close exactly on the print.
  if (echoes.length) {
    tl.to(echoes, { opacity: (index) => [0.62, 0.5][index], duration: 0.12 }, 0.12)
      .to(echoes, { x: (index) => [-14, 22][index] * u, duration: 0.34, ease: 'power3.out' }, 0.12)
      .to(echoes, { x: 0, duration: 0.38, ease: 'power2.inOut' }, 0.48)
      .to(echoes, { opacity: 0, duration: 0.16, ease: 'sine.in' }, 0.7)
  } else {
    const veils = ['M58 330C-6 190 60 60 190 40', 'M330 60C470 90 486 250 400 356'].map((d, index) =>
      pool.stroke('artRear', d, { color: [outer, palette.accent][index], width: 22, opacity: 0.5 }),
    )
    draw(tl, veils, 0.12, 0.34, 'power3.out')
    retract(tl, veils, 0.48, 0.38, 'power2.inOut')
  }

  draw(tl, sweep, 0.16, 0.42, 'power2.inOut')
  retract(tl, sweep, 0.56, 0.36, 'power2.inOut')

  const marks = [
    [-78, 316, 1.2],
    [-8, 296, 0.9],
    [172, 318, 1.05],
  ].map(([deg, reach, size], index) => {
    const mark = pool.sprite('ringFront', 'diamond', {
      ...polar(deg, reach),
      size: 0,
      turn: -30,
      color: palette.accent,
    })
    tl.to(mark, { size, turn: 0, duration: 0.18, ease: 'back.out(2.2)' }, 0.82 + index * 0.06)
      .to(mark, { size: 0, duration: 0.2, ease: 'power2.in' }, 1.12)
    return mark
  })
  beat(tl, stage, 0.44)

  if (mode === 'still') {
    // The still drawing shows the finishing marks beside the open echoes.
    tl.set(marks, { size: 0.8, turn: 0 }, 0.44)
    return tl
  }
  return tl
    .to(ground, { scaleX: 1.34, duration: 0.22, ease: 'power2.out' }, 0)
    .to(ground, { scaleX: 1, duration: 0.6, ease: 'sine.inOut' }, 0.52)
    .to(print, { y: -12 * u, transformOrigin: PIVOT, duration: 0.36, ease: 'power2.out' }, 0.1)
    .to(print, { y: 0, duration: 0.6, ease: 'sine.inOut' }, 0.56)
}

/* ------------------------------------------------------------------ *
 * Impact — Normal, Fighting, Ground, Rock, Steel
 * ------------------------------------------------------------------ */
const RAYS = [-172, -152, -131, -108, -86, -62, -38, -14, 10, 32]
const DEBRIS = [
  { from: -150, to: -224, peak: 96, size: 1.1, spin: -190 },
  { from: -128, to: -176, peak: 168, size: 0.85, spin: 150 },
  { from: -104, to: -132, peak: 74, size: 0.7, spin: -120 },
  { from: 106, to: 136, peak: 88, size: 0.75, spin: 130 },
  { from: 130, to: 186, peak: 182, size: 0.95, spin: -160 },
  { from: 152, to: 236, peak: 112, size: 1.15, spin: 200 },
]

function burst(stage, mode) {
  const { pool, palette, outer, piece, print, ground, orbit, u } = stage
  const tl = timeline(stage)
  const small = mode === 'entry'

  // Short rays from behind the print, long and short in turn.
  const rays = RAYS.map((deg, index) => {
    const near = polar(deg, 196)
    const far = polar(deg, index % 2 ? 262 : 286)
    return pool.stroke('ringRear', `M${near.x} ${near.y}L${far.x} ${far.y}`, {
      color: index % 2 ? outer : palette.core,
      width: (index % 2 ? 6 : 9) * (small ? 0.7 : 1),
    })
  })
  if (small) {
    draw(tl, rays, 0, 0.2, 'power3.out')
    retract(tl, rays, 0.2, 0.25)
    return tl
  }

  // The print dips, jumps, and lands at .52.
  const landing = 0.52
  draw(tl, rays, landing - 0.02, 0.2, 'power3.out')
  retract(tl, rays, landing + 0.24, 0.34)

  ;[landing, landing + 0.09].forEach((at, index) => {
    const rings = groundRings(stage)
    tl.set(rings, { width: index ? 3 : 5 }, at)
      .to(rings, { rx: 200, ry: 30, duration: 0.5, ease: 'power3.out' }, at)
      .to(rings, { width: 0.6, opacity: 0, duration: 0.34, ease: 'sine.in' }, at + 0.18)
  })

  DEBRIS.forEach((seed, index) => {
    const at = landing + index * 0.012
    const rise = 0.2 + seed.peak * 0.0006
    const fall = 1.16 - at - rise
    // High pieces fly behind the print, so none crosses a face.
    const chip = pool.sprite(seed.peak > 100 ? 'artRear' : 'artFront', piece, {
      x: GROUND[0] + seed.from,
      y: GROUND[1] - 6,
      size: 0,
      turn: piece === 'shard' ? (seed.from < 0 ? 215 : -35) : 0,
      color: [palette.accent, palette.core, outer][index % 3],
    })
    tl.to(chip, { size: seed.size, duration: 0.07 }, at)
      .to(chip, { x: GROUND[0] + seed.to, duration: rise + fall, ease: 'none' }, at)
      .to(chip, { y: GROUND[1] - 6 - seed.peak, duration: rise, ease: 'power2.out' }, at)
      .to(chip, { y: GROUND[1] - 20, duration: fall, ease: 'power2.in' }, at + rise)
      .to(chip, { turn: `+=${seed.spin}`, duration: rise + fall, ease: 'none' }, at)
      .to(chip, { size: 0, duration: 0.16, ease: 'power1.in' }, at + rise + fall - 0.16)
  })
  beat(tl, stage, landing)

  if (mode === 'full') {
    tl.to(print, { y: 7 * u, transformOrigin: PIVOT, duration: 0.14, ease: 'power2.out' }, 0)
      .to(print, { y: -26 * u, duration: 0.2, ease: 'power2.out' }, 0.14)
      .to(print, { y: 0, duration: 0.18, ease: 'power2.in' }, 0.34)
      .to(print, { y: 4 * u, duration: 0.07, ease: 'power2.out' }, landing)
      .to(print, { y: 0, duration: 0.3, ease: 'back.out(2)' }, landing + 0.07)
      .to(orbit, { scale: 1.035, duration: 0.09, ease: 'power2.out' }, landing)
      .to(orbit, { scale: 1, duration: 0.36, ease: 'back.out(1.6)' }, landing + 0.09)
      .to(ground, { scaleX: 1.08, duration: 0.14, ease: 'power2.out' }, 0)
      .to(ground, { scaleX: 0.74, duration: 0.2, ease: 'power2.out' }, 0.14)
      .to(ground, { scaleX: 1.12, duration: 0.2, ease: 'power2.in' }, 0.34)
      .to(ground, { scaleX: 1, duration: 0.34, ease: 'sine.out' }, 0.56)
  }
  return tl
}

const factories = { spark, ember, ripple, leaf, shadow, burst }

/** When each timeline is at its fullest, for the motion-off drawing. */
const FULLEST = { spark: 0.5, ember: 0.6, ripple: 0.74, leaf: 0.74, shadow: 0.47, burst: 0.74 }

export function createEffect(stage, mode = 'full') {
  const { kind } = stage.entry.effect
  const tl = factories[kind](stage, mode)
  if (mode === 'still') tl.seek(FULLEST[kind], false)
  return tl
}

/**
 * The opening flourish: one spark hops from the cheek to the rim, races
 * clockwise along it and draws the printed bolt above the tail.
 */
export function createOpeningSpark(stage) {
  const { pool, palette, anchors, toOrbit, emblemLine, emblemFill } = stage
  const tl = timeline(stage)
  const from = toOrbit(anchors.cheeks[0])
  const land = polar(-97)
  const end = polar(-46)
  const route =
    `M${from.x} ${from.y}Q${from.x + 74} ${from.y - 128} ${land.x} ${land.y}` +
    `A295 295 0 0 1 ${end.x} ${end.y}`

  const trail = pool.stroke('ringFront', route, { color: palette.core, width: 5 })
  const length = trail.node.getTotalLength()
  const steps = 48
  const points = Array.from({ length: steps + 1 }, (_, index) =>
    trail.node.getPointAtLength((length * index) / steps),
  )
  const head = pool.sprite('ringFront', 'spark', { x: from.x, y: from.y, size: 0, color: paper })
  const run = { p: 0 }
  const follow = () => {
    const position = run.p * steps
    const index = Math.min(Math.floor(position), steps - 1)
    const mix = position - index
    head.x = points[index].x + (points[index + 1].x - points[index].x) * mix
    head.y = points[index].y + (points[index + 1].y - points[index].y) * mix
    trail.head = run.p
    trail.tail = Math.max(0, run.p - 0.16)
  }
  // Fraction of the route spent reaching the rim.
  const rim = 1 - (295 * ((51 * Math.PI) / 180)) / length

  return tl
    .to(head, { size: 1.5, duration: 0.08, ease: 'back.out(2)' }, 0)
    .to(run, { p: rim, duration: 0.38, ease: 'power1.in', onUpdate: follow }, 0)
    .to(run, { p: 1, duration: 0.22, ease: 'none', onUpdate: follow }, 0.38)
    .to(trail, { tail: 1, duration: 0.1, ease: 'none' }, 0.6)
    .to(head, { size: 0, duration: 0.1, ease: 'power2.in' }, 0.6)
    .to(emblemLine, { strokeDashoffset: 0, duration: 0.24, ease: 'power2.out' }, 0.58)
    .to(emblemFill, { opacity: 1, duration: 0.16, ease: 'sine.out' }, 0.72)
}
