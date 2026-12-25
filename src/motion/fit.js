/**
 * Fits any picture to the poster. Artwork sets leave different margins around
 * a Pokémon, so the visible part is measured once, when a picture has loaded,
 * and moved into one shared frame: feet on the ground line, centred on the
 * disc. Effects can then rely on the same 475-unit square for every set.
 */

export const SQUARE = 475
const MIDDLE = SQUARE / 2
const FRAME = { width: 430, height: 408, ground: 446 }

/** Where the feet of a fitted picture meet the ground, and its ripples spread. */
export const GROUND = [MIDDLE, 440]

const PROBE = 96
const CELL = SQUARE / PROBE
/** Pixels fainter than this are glow or anti-aliasing, not the picture. */
const VISIBLE = 60

/** The two places an emblem can be printed, as [left, top, right, bottom]. */
const CORNERS = {
  right: [345, 6, 450, 108],
  left: [25, 6, 130, 108],
}

function posterFit([left, top, right, bottom]) {
  const scale = Math.min(FRAME.width / (right - left), FRAME.height / (bottom - top))
  return {
    scale,
    x: (MIDDLE - (left + right) / 2) * scale,
    y: FRAME.ground - MIDDLE - (bottom - MIDDLE) * scale,
  }
}

const css = ({ scale, x, y }) => {
  const percent = (units) => `${((units / SQUARE) * 100).toFixed(3)}%`
  return `translate(${percent(x)}, ${percent(y)}) scale(${scale.toFixed(4)})`
}

/** Null when the picture's host sends no CORS headers, so it can't be read. */
export function describe(image) {
  const canvas = document.createElement('canvas')
  canvas.width = PROBE
  canvas.height = PROBE
  const context = canvas.getContext('2d', { willReadFrequently: true })
  const { naturalWidth: width, naturalHeight: height } = image
  const contain = PROBE / Math.max(width, height)
  const [w, h] = [width * contain, height * contain]
  let pixels
  try {
    context.drawImage(image, (PROBE - w) / 2, (PROBE - h) / 2, w, h)
    pixels = context.getImageData(0, 0, PROBE, PROBE).data
  } catch {
    return null
  }

  const cells = []
  for (let index = 3; index < pixels.length; index += 4) {
    if (pixels[index] > VISIBLE) {
      const cell = (index - 3) / 4
      cells.push([(cell % PROBE) * CELL, Math.floor(cell / PROBE) * CELL])
    }
  }
  if (!cells.length) return null

  const bounds = [Infinity, Infinity, -Infinity, -Infinity]
  cells.forEach(([x, y]) => {
    bounds[0] = Math.min(bounds[0], x)
    bounds[1] = Math.min(bounds[1], y)
    bounds[2] = Math.max(bounds[2], x + CELL)
    bounds[3] = Math.max(bounds[3], y + CELL)
  })
  const poster = posterFit(bounds)

  // The emblem goes to the right unless a wing, an ear or a tail is there
  // already and the left corner is clearly emptier.
  const covered = ([left, top, right, bottom]) => {
    const inside = cells.filter(([x, y]) => {
      const px = (x - MIDDLE) * poster.scale + MIDDLE + poster.x
      const py = (y - MIDDLE) * poster.scale + MIDDLE + poster.y
      return px > left && px < right && py > top && py < bottom
    })
    return (inside.length * (CELL * poster.scale) ** 2) / ((right - left) * (bottom - top))
  }
  const right = covered(CORNERS.right)
  const corner = right > 0.14 && covered(CORNERS.left) < right * 0.5 ? 'left' : 'right'

  const [left, top, end, bottom] = bounds
  const size = Math.max(end - left, bottom - top)
  const portrait = {
    scale: SQUARE / size,
    x: ((MIDDLE - (left + end) / 2) * SQUARE) / size,
    y: ((MIDDLE - (top + bottom) / 2) * SQUARE) / size,
  }
  return { poster: css(poster), portrait: css(portrait), corner }
}

/** Used while a picture can't be measured. */
export const UNMEASURED = {
  poster: css({ scale: 0.9, x: 0, y: 0 }),
  portrait: css({ scale: 1, x: 0, y: 0 }),
  corner: 'right',
}
