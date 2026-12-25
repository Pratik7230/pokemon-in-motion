/**
 * Geometry for the three compositions. `computeLayout` is pure: viewport in,
 * boxes out, as [left, top, width, height] in artboard pixels. A null box is
 * not shown in that composition.
 */

const BOARD = { width: 1440, height: 880 }

/** What a composition may drop or restyle, written to the root as data-<flag>. */
const FLAGS = [
  'narrow',
  'roomy',
  'dense',
  'snug',
  'no-wordmark',
  'no-types',
  'no-arrows',
  'no-save',
]
const only = (flags) => Object.keys(flags).filter((flag) => flags[flag])

/** Offsets and particle travel are authored for a 644px illustration. */
export const DESIGN_ART = 644

const DESKTOP = {
  brand: [64, 32, 230, 48],
  tools: [836, 32, 540, 48],
  meta: [64, 182, 650, 34],
  name: [64, 242, 658, 218],
  note: [68, 484, 486, 58],
  facts: [68, 567, 490, 58],
  actions: [64, 660, 494, 56],
  dots: [1100, 117, 320, 325],
  disc: [793, 157, 506, 506],
  orbit: [748, 112, 596, 596],
  art: [724, 88, 644, 644],
  shadow: [881, 691, 330, 31],
  rule: [64, 747, 1312, 1],
  collection: [64, 786, 245, 52],
  rail: [432, 769, 576, 86],
  next: [1120, 787, 256, 50],
}

/** Room for the three header buttons where they shrink to icons. */
const TOOLS = 178

const clamp = (low, value, high) => Math.max(low, Math.min(high, value))

/** Disc, orbit, shadow and dots all follow the illustration's square. */
function stageBoxes(x, y, side) {
  const centred = (size) => [x + (side - size) / 2, y + (side - size) / 2, size, size]
  return {
    art: [x, y, side, side],
    disc: centred(side * 0.79),
    orbit: centred(side * 0.93),
    shadow: [x + side * 0.244, y + side * 0.94 - side * 0.024, side * 0.512, side * 0.048],
    dots: [x + side * 0.584, y + side * 0.045, side * 0.497, side * 0.505],
  }
}

function desktop(W, H) {
  const scale = Math.min(W / BOARD.width, H / BOARD.height)
  return {
    mode: 'desktop',
    flags: [],
    board: { ...BOARD, x: (W - BOARD.width * scale) / 2, y: (H - BOARD.height * scale) / 2, scale },
    boxes: DESKTOP,
    portrait: { size: 74, gap: 14 },
    fit: (width) => Math.min(226, (100 * 650) / width),
  }
}

function portrait(W, H) {
  const D = Math.min(W, 620)
  const g = clamp(16, 0.051 * D, 28)
  const inner = D - 2 * g
  const tight = H < 580

  const T = clamp(76, 0.145 * H, 142)
  const group = tight ? 132 : 188
  let metaTop = tight ? 63 : 70
  let titleTop = metaTop + 26 + (tight ? 4 : 10)
  const areaTop = titleTop + T + 6
  const area = H - group - 8 - areaTop
  const side = Math.min(D - 12, area, 480)

  // Tall tablets have room to spare: the field note returns below the art and
  // what is left is shared out, so no single gap grows too large.
  const spare = area - side
  const withNote = spare >= 150
  const noteGap = 20
  const noteHeight = 54
  let artTop = areaTop + spare / 2
  let note = null
  if (withNote) {
    const rest = spare - noteGap - noteHeight
    const lift = rest * 0.36
    metaTop += lift
    titleTop += lift
    artTop = areaTop + lift + rest * 0.27
    note = [g + inner * 0.08, artTop + side + noteGap, inner * 0.84, noteHeight]
  }

  const size = Math.min(54, (inner - 32) / 5)
  return {
    mode: 'portrait',
    flags: only({
      narrow: D < 360,
      roomy: D >= 560,
      'no-wordmark': D < 356,
      'no-types': D < 300,
    }),
    side,
    board: { width: D, height: H, x: (W - D) / 2, y: 0, scale: 1 },
    boxes: {
      brand: [g, 10, Math.min(150, inner - TOOLS), 48],
      tools: [D - g - TOOLS, 10, TOOLS, 48],
      meta: [g, metaTop, inner, 26],
      name: [g, titleTop, inner, T],
      note,
      facts: tight ? null : [g, H - 188, inner, 44],
      actions: [g, H - 132, inner, 50],
      rail: [g, H - 68, inner, 56],
      rule: null,
      collection: null,
      next: null,
      ...stageBoxes((D - side) / 2, artTop, side),
    },
    portrait: { size, gap: 8 },
    fit: (width) => Math.min(T * 0.96, (100 * (inner - 8)) / width),
  }
}

function shortLandscape(W, H) {
  const edge = 16
  const header = 48
  const rail = 62
  const merged = H < 340
  const middle = H - header - rail
  const dense = middle < 130

  const column = Math.max(0.48 * W - edge, 120)
  const side = Math.max(Math.min(0.48 * W, H - header - rail), 40)
  const artLeft = 0.75 * W - edge / 2 - side / 2
  const artTop = header + (middle - side) / 2

  const showNote = middle >= 430 && column >= 330
  const showFacts = middle >= 340 && column >= 330
  const actionHeight = dense ? 40 : 46
  const metaHeight = merged ? 0 : 26
  const gaps = dense ? 4 : 10
  const below =
    actionHeight + gaps + (showFacts ? 46 + 16 : 0) + (showNote ? 52 + 14 : 0)
  const nameHeight = clamp(22, middle - metaHeight - below - gaps - (dense ? 0 : 14), 168)

  const stack = metaHeight + (merged ? 0 : gaps) + nameHeight + below
  let y = header + Math.max(0, (middle - stack) / 2)
  const take = (height, gap) => {
    const box = [edge, y, column, height]
    y += height + gap
    return box
  }

  const metaWidth = merged ? W - 2 * edge - 38 - TOOLS - 8 : column
  const meta = merged ? [edge + 38, 11, metaWidth, 26] : take(metaHeight, gaps)
  const name = take(nameHeight, gaps)
  const note = showNote ? take(52, 14) : null
  const facts = showFacts ? take(46, 16) : null
  const actions = take(actionHeight, 0)

  const sides = W >= 760
  const inner = W - 2 * edge
  return {
    mode: 'short',
    flags: only({
      narrow: merged || column < 250,
      dense,
      'no-wordmark': merged,
      'no-types': metaWidth < 256,
      'no-arrows': inner < 360,
      'no-save': column < 330,
    }),
    side,
    board: { width: W, height: H, x: 0, y: 0, scale: 1 },
    boxes: {
      brand: [edge, 0, merged ? 44 : 150, 48],
      tools: [W - edge - TOOLS, 0, TOOLS, 48],
      meta,
      name,
      note,
      facts,
      actions,
      rail: [sides ? W / 2 - 200 : edge, H - rail + 5, sides ? 400 : inner, 52],
      rule: null,
      collection: sides ? [edge, H - rail + 10, 160, 42] : null,
      next: sides ? [W - edge - 170, H - rail + 9, 170, 44] : null,
      ...stageBoxes(artLeft, artTop, side),
    },
    portrait: { size: Math.min(44, (inner - 32) / 5), gap: 8 },
    fit: (width) => Math.min(nameHeight * 0.96, (100 * (column - 8)) / width),
  }
}

/** The smallest illustration the portrait column is worth using for. */
const MIN_PORTRAIT_ART = 128

/** How far the small printed marks reach, in multiples of the orbit's radius. */
const MARK_REACH = 1.2

export function computeLayout({ width, height, safe }) {
  const W = Math.max(width - safe.left - safe.right, 1)
  const H = Math.max(height - safe.top - safe.bottom, 1)
  const aspect = W / H

  let layout = null
  if (aspect >= 1.2 && W >= 900 && H >= 620) {
    layout = desktop(W, H)
  } else if (H >= W || (aspect < 1.2 && H >= 620)) {
    const candidate = portrait(W, H)
    if (candidate.side >= MIN_PORTRAIT_ART) layout = candidate
  }
  layout ??= shortLandscape(W, H)

  layout.board.x += safe.left
  layout.board.y += safe.top
  layout.side ??= DESIGN_ART

  const [orbitLeft, , orbitSize] = layout.boxes.orbit
  const radius = (orbitSize / 2) * layout.board.scale
  const centre = layout.board.x + orbitLeft * layout.board.scale + radius
  if (width - centre < MARK_REACH * radius) layout.flags.push('snug')

  /** Multiplier for every offset authored against the 644px illustration. */
  layout.k = layout.side / DESIGN_ART
  return layout
}

/** Write a layout to the DOM. Reads nothing back, so it never forces a reflow. */
export function applyLayout(root, layout) {
  const { board, boxes, portrait: rail } = layout
  const style = root.style
  style.setProperty('--s', board.scale)
  style.setProperty('--board-x', `${board.x}px`)
  style.setProperty('--board-y', `${board.y}px`)
  style.setProperty('--board-w', `${board.width}px`)
  style.setProperty('--board-h', `${board.height}px`)
  style.setProperty('--portrait', `${rail.size}px`)
  style.setProperty('--portrait-gap', `${rail.gap}px`)
  style.setProperty('--k', layout.k)

  root.dataset.mode = layout.mode
  FLAGS.forEach((flag) => root.toggleAttribute(`data-${flag}`, layout.flags.includes(flag)))

  root.querySelectorAll('[data-box]').forEach((element) => {
    const box = boxes[element.dataset.box]
    element.toggleAttribute('data-off', !box)
    if (!box) return
    element.style.left = `${box[0]}px`
    element.style.top = `${box[1]}px`
    element.style.width = `${box[2]}px`
    element.style.height = `${box[3]}px`
  })
}
