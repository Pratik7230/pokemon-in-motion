const TITLE_FONT = '400 100px Anton'
const TILT = (4 * Math.PI) / 180

/** Resolves when the title font can be measured, or when it clearly won't come. */
export async function titleFontReady() {
  const link = document.getElementById('gallery-fonts')
  if (link && !link.dataset.state) {
    await new Promise((resolve) => {
      link.addEventListener('load', resolve, { once: true })
      link.addEventListener('error', resolve, { once: true })
    })
  }
  try {
    await document.fonts.load(TITLE_FONT, 'PIKACHU')
  } catch {
    // The fallback stack is measured instead.
  }
}

let context = null

/** Cap height above the line's centre, as a fraction of the font size. */
function capRise(row) {
  context ??= document.createElement('canvas').getContext('2d')
  context.font = `400 100px ${getComputedStyle(row).fontFamily}`
  const { fontBoundingBoxAscent, fontBoundingBoxDescent, actualBoundingBoxAscent } =
    context.measureText('H')
  const baseline = (fontBoundingBoxAscent - fontBoundingBoxDescent) / 2
  return (actualBoundingBoxAscent - baseline) / 100
}

/**
 * Size the name from a hidden row that uses the same letters, tracking and
 * font at 100px. Runs on font readiness, entry change and resize only.
 */
export function fitName(root, nodes, layout) {
  const [row] = nodes.measure
  const size = layout.fit(row.getBoundingClientRect().width)
  root.style.setProperty('--name-size', `${size.toFixed(2)}px`)

  let nudge = 0
  if (layout.mode === 'desktop') {
    // Does the tilted cap line crowd the badges? Anton clears them; a taller
    // fallback may not, so the name can move down by up to 8px.
    const { meta, name } = layout.boxes
    const [types] = nodes.types
    const badgeEnd = meta[0] + types.offsetLeft + types.offsetWidth
    const centre = name[1] + name[3] / 2
    const top =
      centre - Math.sin(TILT) * (badgeEnd - name[0]) - Math.cos(TILT) * capRise(row) * size
    const clearance = top - (meta[1] + meta[3])
    nudge = Math.max(0, Math.min(8, 10 - clearance))
  }
  root.style.setProperty('--name-nudge', `${nudge.toFixed(1)}px`)
}
