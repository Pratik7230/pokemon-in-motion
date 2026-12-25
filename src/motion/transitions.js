import { gsap } from 'gsap'

/**
 * Entrance, exit, colour sweep, reveal and reset. Every function receives the
 * collected nodes and returns a timeline; none of them keeps state.
 * Times are seconds. `k` scales offsets authored for the 644px illustration.
 */

/** A hair past 1, so a round cap can never peek out of a hidden stroke. */
const HIDDEN = 1.01

/** Group every animated node in the gallery by its data-m role. */
export function collect(root) {
  const nodes = {}
  root.querySelectorAll('[data-m]').forEach((element) => {
    ;(nodes[element.dataset.m] ??= []).push(element)
  })
  nodes.echo ??= []
  return nodes
}

const REST = { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 }

/** Six small shapes, thrown out from the field to where they rest. */
function throwMarks(tl, n, { at, duration, from }) {
  const origin = { svgOrigin: '0 0' }
  tl.fromTo(
    n.mark,
    { ...origin, x: from, scale: 0 },
    { ...origin, x: 0, scale: 1, duration, stagger: 0.02 },
    at,
  )
}

function drawEmblem(tl, n, at, duration) {
  tl.fromTo(
    n['emblem-line'],
    { strokeDashoffset: HIDDEN },
    { strokeDashoffset: 0, duration, ease: 'power2.out' },
    at,
  ).fromTo(
    n['emblem-fill'],
    { opacity: 0 },
    { opacity: 1, duration: duration * 0.5, ease: 'sine.out' },
    at + duration * 0.5,
  )
}

/** First load. `onSpark` fires when the spark should leave the cheek. */
export function buildIntro(n, { k, burst, onSpark }) {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
  // The opening spark draws the emblem, so it starts hidden.
  gsap.set(n['emblem-line'], { strokeDashoffset: HIDDEN })
  gsap.set(n['emblem-fill'], { opacity: 0 })

  tl.fromTo(
    n.field,
    { scale: 0.14, rotation: -16 },
    { scale: 1, rotation: 0, duration: 0.56, ease: 'back.out(1.25)' },
    0,
  )
    .fromTo(n.orbit, { rotation: -38 }, { rotation: 0, duration: 0.72 }, 0.04)
    .fromTo(n.rear, { strokeDashoffset: HIDDEN }, { strokeDashoffset: 0, duration: 0.72 }, 0.04)
    .fromTo(n.dots, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'sine.out' }, 0.04)
    .fromTo(n.ticks, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.4)
    .fromTo(
      [...n.id, ...n.rule, ...n.types],
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.32, ease: 'power2.out' },
      0.08,
    )
    .fromTo(
      n.letter,
      { yPercent: 114, rotation: 7 },
      { yPercent: 0, rotation: 0, duration: 0.55, ease: 'power4.out', stagger: 0.032 },
      0.1,
    )
    .fromTo(
      n.art,
      { x: 42 * k, y: 52 * k, scale: 0.72, rotation: 6, opacity: 0 },
      { ...REST, duration: 0.7, ease: 'back.out(1.45)' },
      0.14,
    )
    .fromTo(
      n.shadow,
      { scaleX: 0.36, opacity: 0 },
      { scaleX: 1, opacity: 1, duration: 0.55, ease: 'power2.out' },
      0.18,
    )

  throwMarks(tl, n, { at: 0.28, duration: 0.42, from: -46 })
  tl.add(burst.paused(false), 0.28)
    .fromTo(
      [...n.note, ...n.facts, ...n.actions],
      { y: 16, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.38, stagger: 0.055 },
      0.32,
    )
    .fromTo(
      n.front,
      { strokeDashoffset: HIDDEN },
      { strokeDashoffset: 0, duration: 0.46, ease: 'power2.out' },
      0.42,
    )
    .call(onSpark, null, 0.58)
    .fromTo(
      n.ring,
      { scale: 0.88, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.32, ease: 'back.out(1.7)' },
      0.64,
    )
  return tl
}

/** Gather the outgoing poster. `onCommit` swaps the content once it is gone. */
export function buildExit(n, { k, direction, onCommit }) {
  const tl = gsap.timeline()
  return tl
    .to([...n.note, ...n.facts], { y: -10, opacity: 0, duration: 0.17, ease: 'power2.in' }, 0)
    .to([...n.id, ...n.rule, ...n.types], { opacity: 0, duration: 0.2, ease: 'power2.in' }, 0)
    .to(
      [...n.rear, ...n.front, ...n['emblem-line']],
      { strokeDashoffset: HIDDEN, duration: 0.25, ease: 'power2.in' },
      0,
    )
    .to(
      n.mark,
      { x: -60, scale: 0, svgOrigin: '0 0', duration: 0.25, ease: 'power2.in' },
      0,
    )
    .to([...n['emblem-fill'], ...n.ticks], { opacity: 0, duration: 0.18, ease: 'power2.in' }, 0)
    .to(
      n.letter,
      { yPercent: -114, rotation: -4, duration: 0.23, ease: 'power3.in', stagger: { amount: 0.075 } },
      0.02,
    )
    .to(
      n.art,
      {
        x: -46 * direction * k,
        y: 12 * k,
        scale: 0.81,
        rotation: -7 * direction,
        opacity: 0,
        duration: 0.3,
        ease: 'power3.in',
      },
      0.04,
    )
    .to(n.shadow, { scaleX: 0.54, opacity: 0, duration: 0.24, ease: 'power2.in' }, 0.06)
    .to(
      n.field,
      { scale: 0.78, rotation: 18 * direction, duration: 0.24, ease: 'power2.inOut' },
      0.1,
    )
    .call(onCommit, null, 0.35)
}

/**
 * Sweep the new palette out from the field. The clip is measured once from a
 * stationary anchor, so nothing the timelines move can disturb it.
 */
export function buildSweep(n, { palette, onDone }) {
  const [wave] = n.wave
  const anchor = n.anchor[0].getBoundingClientRect()
  const bounds = wave.getBoundingClientRect()
  const cx = anchor.left - bounds.left
  const cy = anchor.top - bounds.top
  const reach =
    Math.hypot(Math.max(cx, bounds.width - cx), Math.max(cy, bounds.height - cy)) + 32
  const circle = { radius: 0 }
  const clip = () => {
    wave.style.clipPath = `circle(${circle.radius}px at ${cx}px ${cy}px)`
  }

  return gsap
    .timeline()
    .call(
      () => {
        clip()
        paintGradient(wave, palette)
        wave.style.visibility = 'visible'
      },
      null,
      0.22,
    )
    .to(
      circle,
      { radius: reach, duration: 0.64, ease: 'power2.inOut', onUpdate: clip },
      0.22,
    )
    .call(onDone, null, 0.86)
}

export function paintGradient(layer, palette) {
  layer.style.setProperty('--light', palette.light)
  layer.style.setProperty('--base', palette.base)
}

/** Make a palette the resting background, then stand the sweep layer down. */
export function settleBackground(n, palette) {
  const [base] = n.backdrop
  const [wave] = n.wave
  paintGradient(base, palette)
  document.documentElement.style.backgroundColor = palette.base
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', palette.base)
  wave.style.visibility = ''
  wave.style.clipPath = ''
}

/** Release the incoming poster. Runs right after React commits the new entry. */
export function buildReveal(n, { k, direction, burst, single }) {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

  tl.fromTo(
    n.field,
    { scale: 0.78, rotation: -18 * direction },
    { scale: 1, rotation: 0, duration: 0.48, ease: 'back.out(1.45)' },
    0,
  )
    .fromTo(n.rear, { strokeDashoffset: HIDDEN }, { strokeDashoffset: 0, duration: 0.52 }, 0.03)
    .fromTo(n.ticks, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.2)
    .fromTo(
      n.art,
      {
        x: 56 * direction * k,
        y: 26 * k,
        scale: 0.76,
        rotation: 8 * direction,
        opacity: 0,
      },
      { ...REST, duration: 0.58, ease: 'back.out(1.35)' },
      0.05,
    )
    .fromTo(
      n.letter,
      { yPercent: 112, rotation: 6 },
      { yPercent: 0, rotation: 0, duration: 0.43, ease: 'power4.out', stagger: 0.024 },
      0.08,
    )
    .fromTo(
      [...n.id, ...n.rule, ...n.types],
      { y: 8, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.28, ease: 'power2.out' },
      0.1,
    )

  throwMarks(tl, n, { at: 0.16, duration: 0.36, from: -30 })
  drawEmblem(tl, n, 0.16, 0.45)
  tl.add(burst.paused(false), 0.16)
    .fromTo(
      [...n.note, ...n.facts],
      { y: 14, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.32, stagger: 0.04 },
      0.2,
    )
    .fromTo(
      n.shadow,
      { scaleX: 0.54, opacity: 0 },
      { scaleX: 1, opacity: 1, duration: 0.38, ease: 'sine.out' },
      0.24,
    )
    .fromTo(
      n.front,
      { strokeDashoffset: HIDDEN },
      { strokeDashoffset: 0, duration: 0.38, ease: 'sine.out' },
      0.24,
    )
  moveStrip(tl, n, direction, single)
  return tl
}

/** A single step slides the portraits under the ring. A jump deals a new strip. */
function moveStrip(tl, n, direction, single) {
  if (single) {
    const pitch = n.slot[1].offsetLeft - n.slot[0].offsetLeft
    tl.fromTo(
      n.strip,
      { x: direction * pitch },
      { x: 0, duration: 0.32, ease: 'power3.inOut' },
      0,
    )
    return
  }
  tl.fromTo(
    n.strip,
    { x: direction * 18, opacity: 0 },
    { x: 0, opacity: 1, duration: 0.32, ease: 'power3.out' },
    0,
  ).fromTo(n.ring, { scale: 0.88 }, { scale: 1, duration: 0.32, ease: 'back.out(1.7)' }, 0)
}

/** An illustration that arrived after its poster was already on show. */
export const buildLateArt = (n) =>
  gsap.fromTo(
    n.art,
    { scale: 0.86, opacity: 0 },
    { scale: 1, opacity: 1, duration: 0.42, ease: 'back.out(1.4)' },
  )

/* ---------- Reset ----------
 * The stylesheet is the resting state, so resetting means removing whatever
 * GSAP wrote inline. Roles are split by owner: the opening spark can still be
 * drawing the emblem when the entrance around it has finished.
 */
const SCENE_ROLES = [
  'field', 'orbit', 'rear', 'front', 'ticks', 'mark', 'art', 'shadow', 'dots',
  'id', 'rule', 'types', 'letter', 'note', 'facts', 'actions', 'ring', 'strip',
]
const EFFECT_ROLES = [
  'art-fx', 'shadow-fx', 'orbit-fx', 'rear-tint', 'echo', 'glyph',
  'emblem', 'emblem-line', 'emblem-fill',
]

function clear(n, roles) {
  const elements = roles.flatMap((role) => n[role] ?? [])
  gsap.killTweensOf(elements)
  gsap.set(elements, { clearProps: 'all' })
}

export const resetScene = (n) => clear(n, SCENE_ROLES)
export const resetEffect = (n) => clear(n, EFFECT_ROLES)
