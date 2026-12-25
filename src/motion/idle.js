import { gsap } from 'gsap'
import { GROUND } from './fit.js'
import { polar } from './shapes.js'

/** Parallax depths, in design pixels per half-viewport of pointer travel. */
const DEPTHS = { name: -4, dots: 4, disc: 7, orbit: 10, art: 16, front: 25 }

const TAU = Math.PI * 2
const pulse = (p) => Math.sin(Math.PI * p)

/**
 * One quiet detail per entry, as a pure function of time. `kit` hands out pool
 * handles; `level` fades the detail in and out with the rest of the idle.
 */
const ambient = {
  rimSpark({ pool, palette }) {
    const glint = pool.sprite('ringRear', 'spark', { color: palette.core, size: 0 })
    const cycle = 6.5
    return (t, level) => {
      const p = ((t + 3.4) % cycle) / 0.9
      if (p > 1) {
        glint.size = 0
        return
      }
      Object.assign(glint, polar(150 + 96 * p), { size: 0.95 * pulse(p) * level, turn: 120 * p })
    }
  },

  embers({ pool, palette, piece, anchors }) {
    const [x, y] = anchors.tip ?? [352, 150]
    const flakes = [0, 0.5].map((offset, index) => ({
      offset,
      sway: index ? -9 : 11,
      node: pool.sprite('artRear', piece, {
        color: index ? palette.core : palette.accent,
        size: 0,
      }),
    }))
    return (t, level) =>
      flakes.forEach(({ offset, sway, node }) => {
        const p = (t / 3.1 + offset) % 1
        node.x = x + sway * Math.sin(p * 3.4) + sway * p
        node.y = y + 6 - 66 * p
        node.turn = sway * p * 1.4
        node.size = 0.52 * (1 - p * 0.55)
        node.opacity = pulse(p) * 0.9 * level
      })
  },

  ripple({ pool, palette }) {
    const [x, y] = GROUND
    const ring = pool.ripple('artRear', { color: palette.core, width: 2, x, y: y + 6 })
    return (t, level) => {
      const p = (t / 4.8) % 1
      ring.rx = 60 + 132 * p
      ring.ry = 9 + 19 * p
      ring.opacity = pulse(Math.min(1, p * 1.05)) * 0.42 * level
    }
  },

  leaf({ pool, palette, piece }) {
    const blade = pool.sprite('ringRear', piece, {
      color: palette.core,
      rib: palette.accent,
      size: 0,
    })
    return (t, level) => {
      const p = (t / 11) % 1
      const angle = -168 + 118 * p
      Object.assign(blade, polar(angle, 297 + 5 * Math.sin(p * 9)), {
        turn: angle + 80 + 26 * Math.sin(p * 7),
        flat: 0.84 + 0.16 * Math.cos(p * 11),
        size: 0.85 * Math.min(1, pulse(p) * 3),
        opacity: Math.min(1, pulse(p) * 3) * level,
      })
    }
  },

  none: () => () => {},
}

/**
 * Everything continuous: pointer parallax, drift and ambient details. A single
 * ticker callback writes them to wrappers that no timeline ever touches.
 */
export function createIdle(root, pool) {
  const layers = [...root.querySelectorAll('[data-plx]')].map((element) => ({
    element,
    depth: DEPTHS[element.dataset.plx],
  }))
  const print = root.querySelector('[data-m="art-idle"]')
  const ground = root.querySelector('[data-m="shadow-idle"]')
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')

  const pointer = { tx: 0, ty: 0, x: 0, y: 0 }
  const level = { value: 0 }
  let running = false
  let last = 0
  let time = 0
  let scale = 1
  let calm = 1
  let entry = null
  let detail = null

  const aim = (event) => {
    if (event.pointerType === 'touch' || !finePointer.matches) return
    pointer.tx = event.clientX / window.innerWidth - 0.5
    pointer.ty = event.clientY / window.innerHeight - 0.5
  }
  const release = () => {
    pointer.tx = 0
    pointer.ty = 0
  }

  function write() {
    layers.forEach(({ element, depth }) => {
      const x = -2 * pointer.x * depth * scale
      const y = -1.35 * pointer.y * depth * scale
      element.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`
    })
    const { amplitude, period, tilt, shadow } = entry.idle
    const wave = Math.sin((TAU * time) / period)
    const drift = amplitude * calm * wave * level.value
    const turn = tilt * calm * Math.sin((TAU * time) / period + 0.8) * level.value
    print.style.transform = `translate3d(0, ${drift.toFixed(2)}px, 0) rotate(${turn.toFixed(3)}deg)`
    // The print lifts when drift is negative, and its shadow draws in.
    const pinch = 1 - shadow * (0.5 - wave / 2) * level.value
    ground.style.transform = `scaleX(${pinch.toFixed(3)})`
    detail(time, level.value)
    pool.render()
  }

  function tick() {
    const now = performance.now()
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    time += dt
    const ease = 1 - Math.exp(-7 * dt)
    pointer.x += (pointer.tx - pointer.x) * ease
    pointer.y += (pointer.ty - pointer.y) * ease
    write()
  }

  function clear() {
    layers.forEach(({ element }) => (element.style.transform = ''))
    print.style.transform = ''
    ground.style.transform = ''
  }

  window.addEventListener('pointermove', aim, { passive: true })
  document.documentElement.addEventListener('pointerleave', release)

  return {
    /** Swap to an entry's rhythm. Called while the level is at zero. */
    use(next, anchors) {
      const { palette, effect } = next
      pool.release()
      entry = next
      time = 0
      detail = ambient[next.idle.ambient]({ pool, palette, piece: effect.piece, anchors })
      if (!running) pool.render()
    },
    fit(layout) {
      scale = layout.k
      calm = layout.mode === 'desktop' ? 1 : 0.6
    },
    fade(value, duration) {
      gsap.to(level, { value, duration, ease: 'sine.inOut', overwrite: true })
    },
    run(on) {
      if (on === running) return
      running = on
      last = performance.now()
      if (on) gsap.ticker.add(tick)
      else gsap.ticker.remove(tick)
    },
    /** Motion off: everything returns to its resting place at once. */
    still() {
      gsap.killTweensOf(level)
      level.value = 0
      release()
      pointer.x = 0
      pointer.y = 0
      pool.release()
      clear()
    },
    destroy() {
      this.run(false)
      this.still()
      window.removeEventListener('pointermove', aim)
      document.documentElement.removeEventListener('pointerleave', release)
    },
  }
}
