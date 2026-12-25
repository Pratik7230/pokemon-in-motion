import { shapes } from './shapes.js'

const SVG_NS = 'http://www.w3.org/2000/svg'
const trim = (n) => Math.round(n * 1000) / 1000

/**
 * Reusable SVG nodes for effects and ambient details.
 *
 * Each call returns a handle of plain numbers for GSAP to tween. render()
 * writes every live handle once per frame and never reads the DOM. release()
 * detaches the nodes and keeps them for the next effect.
 */
export class SvgPool {
  constructor(layers) {
    this.layers = layers
    this.spare = { path: [], ellipse: [] }
    this.live = []
    this.render = () => this.live.forEach((handle) => handle.write())
  }

  take(layer, tag, attributes) {
    const node = this.spare[tag].pop() ?? document.createElementNS(SVG_NS, tag)
    Object.entries(attributes).forEach(([name, value]) => {
      if (value !== undefined) node.setAttribute(name, value)
    })
    this.layers[layer].appendChild(node)
    return node
  }

  track(handle, write) {
    handle.write = write
    write()
    this.live.push(handle)
    return handle
  }

  /** A small filled shape. `flat` squeezes it sideways, as if turning edge-on. */
  sprite(layer, shape, { color, rib, ...state }) {
    const { d, rib: ribPath = '' } = shapes[shape]
    const node = this.take(layer, 'path', {
      d: d + (rib ? ribPath : ''),
      fill: color,
      stroke: rib,
      'stroke-width': rib && 1.6,
      'stroke-linejoin': 'round',
    })
    const s = { node, x: 0, y: 0, turn: 0, size: 1, flat: 1, opacity: 1, ...state }
    return this.track(s, () => {
      const y = trim(s.size)
      const x = trim(s.size * s.flat)
      node.setAttribute('transform', `translate(${trim(s.x)} ${trim(s.y)}) rotate(${trim(s.turn)}) scale(${x} ${y})`)
      node.setAttribute('opacity', trim(s.opacity))
      node.setAttribute('visibility', x === 0 || y === 0 ? 'hidden' : 'visible')
    })
  }

  /** A line visible between `tail` and `head`, both fractions of its length. */
  stroke(layer, d, { color, join = 'round', cap = 'round', ...state }) {
    const node = this.take(layer, 'path', {
      d,
      fill: 'none',
      stroke: color,
      'stroke-linejoin': join,
      'stroke-miterlimit': 8,
      'stroke-linecap': cap,
      pathLength: 1,
    })
    const s = { node, head: 0, tail: 0, width: 1, opacity: 1, ...state }
    return this.track(s, () => {
      const length = s.head - s.tail
      node.setAttribute('stroke-width', trim(s.width))
      node.setAttribute('stroke-dasharray', `${trim(Math.max(length, 0))} 3`)
      node.setAttribute('stroke-dashoffset', trim(-s.tail))
      node.setAttribute('opacity', trim(s.opacity))
      node.setAttribute('visibility', length < 0.002 ? 'hidden' : 'visible')
    })
  }

  /** A flat ring on the ground. */
  ripple(layer, { color, width, clip, ...state }) {
    const node = this.take(layer, 'ellipse', { fill: 'none', stroke: color, 'clip-path': clip })
    const s = { node, x: 0, y: 0, rx: 0, ry: 0, width, opacity: 1, ...state }
    return this.track(s, () => {
      node.setAttribute('cx', trim(s.x))
      node.setAttribute('cy', trim(s.y))
      node.setAttribute('rx', trim(s.rx))
      node.setAttribute('ry', trim(s.ry))
      node.setAttribute('stroke-width', trim(s.width))
      node.setAttribute('opacity', trim(s.opacity))
    })
  }

  release() {
    this.live.forEach(({ node }) => {
      node.remove()
      node.getAttributeNames().forEach((name) => node.removeAttribute(name))
      this.spare[node.localName].push(node)
    })
    this.live = []
  }
}
