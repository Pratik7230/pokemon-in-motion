import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { gsap } from 'gsap'
import { copy } from '../data/copy.js'
import { anchorsOf, artUrl } from '../data/artwork.js'
import { COUNT, START, around, paper, pokemon, typeNames } from '../data/pokemon.js'
import { createEffect, createOpeningSpark } from '../motion/effects.js'
import { fitName, titleFontReady } from '../motion/headline.js'
import { createIdle } from '../motion/idle.js'
import { applyLayout, computeLayout } from '../motion/layout.js'
import { SvgPool } from '../motion/svgPool.js'
import {
  buildExit,
  buildIntro,
  buildLateArt,
  buildReveal,
  buildSweep,
  collect,
  resetEffect,
  resetScene,
  settleBackground,
} from '../motion/transitions.js'
import { artworkStatus, loadArtwork } from './useArtwork.js'

/** Longest the first reveal waits for Pikachu and the title font. */
const REVEAL_LIMIT = 2600

// A long frame, such as the first paint of the stage, should delay the motion
// and not swallow it. GSAP's default only steps in after half a second.
gsap.ticker.lagSmoothing(100, 33)

const shortestWay = (from, to) => (around(to - from) <= COUNT / 2 ? 1 : -1)

/**
 * The gallery's state machine. Phases:
 *   loading → entering → idle ⇄ playingEffect
 *   idle → (loading) → exiting → revealing → idle
 *
 * `visible` is the entry on screen, `requested` the one being travelled to and
 * `pending` the single latest wish made while travelling. There is no queue.
 */
function createDirector(root, ui) {
  const layers = {}
  root.querySelectorAll('[data-pool]').forEach((group) => {
    layers[group.dataset.pool] = group
  })
  const probe = root.querySelector('.safe-probe')
  const pool = new SvgPool(layers)
  const idle = createIdle(root, new SvgPool(layers))

  let nodes = collect(root)
  let phase = 'loading'
  let alive = true
  let started = false
  let motion = true
  let paused = false

  let visible = START
  let requested = START
  let direction = 1
  let pending = null
  let effectWaiting = false
  let waitingForArt = false
  let ticket = 0
  let afterCommit = null
  let unannounced = false

  let layout = null
  let measuredSize = ''
  let queuedFrame = 0

  // One GSAP context per activity, so each can be ended without the others.
  let scene = null
  let sweep = null
  let effect = null
  const during = (build) => gsap.context(build, root)

  const setPhase = (next) => {
    phase = next
    root.dataset.phase = next
  }
  const isBusy = () => !started || ['entering', 'exiting', 'revealing'].includes(phase)
  const restingPhase = () => (waitingForArt ? 'loading' : 'idle')
  /** Once per change, when the poster has settled. */
  const announce = () => {
    if (!unannounced) return
    unannounced = false
    const entry = pokemon[visible]
    ui.setAnnouncement(copy.announce(entry, typeNames(entry), visible, COUNT))
  }

  /* ---------- Geometry ---------- */

  function measure() {
    cancelAnimationFrame(queuedFrame)
    queuedFrame = 0
    const inset = getComputedStyle(probe)
    const safe = {
      top: parseFloat(inset.paddingTop),
      right: parseFloat(inset.paddingRight),
      bottom: parseFloat(inset.paddingBottom),
      left: parseFloat(inset.paddingLeft),
    }
    layout = computeLayout({ width: root.clientWidth, height: root.clientHeight, safe })
    applyLayout(root, layout)
    idle.fit(layout)
    fitName(root, nodes, layout)
  }

  const queueMeasure = () => {
    queuedFrame ||= requestAnimationFrame(measure)
  }

  // Observers report before paint, so a rotation never shows stale geometry.
  const observer = new ResizeObserver(() => {
    const size = `${root.clientWidth}×${root.clientHeight}`
    if (size === measuredSize) return
    measuredSize = size
    measure()
    if (started && isBusy()) settle({ sync: true })
  })

  /* ---------- Effects ---------- */

  /** What an effect may touch. Anchors convert once, at the moment of launch. */
  function stage() {
    const entry = pokemon[visible]
    return {
      pool,
      entry,
      anchors: anchorsOf(entry),
      palette: entry.palette,
      outer: entry.effect.outer,
      piece: entry.effect.piece,
      print: nodes['art-fx'],
      ground: nodes['shadow-fx'],
      orbit: nodes['orbit-fx'],
      rim: nodes['rear-tint'],
      emblem: nodes.emblem,
      emblemLine: nodes['emblem-line'],
      emblemFill: nodes['emblem-fill'],
      echoes: nodes.echo,
      glyphs: nodes.glyph,
      u: layout.side / 475,
      toOrbit([x, y], layer = 'ringFront') {
        const toScreen = layers.artRear.getScreenCTM()
        const toLocal = layers[layer].getScreenCTM().inverse()
        return new DOMPoint(x, y).matrixTransform(toScreen).matrixTransform(toLocal)
      },
    }
  }

  function runEffect(build) {
    effect = during(() => {
      build(stage()).eventCallback('onComplete', clearEffect).play()
    })
  }

  /** Stop at once and put everything an effect can touch back in place. */
  function clearEffect() {
    effect?.kill()
    effect = null
    gsap.killTweensOf(pool.live)
    pool.release()
    resetEffect(nodes)
    ui.setEffectShown(false)
    if (phase === 'playingEffect') setPhase(restingPhase())
  }

  /** Leave an effect from wherever it is, without a jump. */
  function easeOutOfEffect() {
    if (!effect) return
    effect.kill()
    effect = null
    gsap.to([...nodes['art-fx'], ...nodes['shadow-fx'], ...nodes['orbit-fx'], ...nodes.emblem], {
      x: 0,
      y: 0,
      scale: 1,
      rotation: 0,
      duration: 0.22,
      ease: 'power2.out',
    })
    gsap.to(nodes['rear-tint'], { fill: paper, duration: 0.22 })
    if (nodes.echo.length) gsap.to(nodes.echo, { opacity: 0, duration: 0.14 })
    if (pool.live.length) {
      gsap.to(pool.live, {
        opacity: 0,
        duration: 0.16,
        ease: 'power2.in',
        onUpdate: pool.render,
        onComplete: () => pool.release(),
      })
    }
  }

  function playEffect() {
    if (!motion) return toggleStill()
    if (isBusy()) {
      effectWaiting = true
      return
    }
    if (phase === 'playingEffect') return
    clearEffect()
    setPhase('playingEffect')
    runEffect((kit) => createEffect(kit, 'full'))
  }

  /** Motion off: the same drawing, complete and still, on or off. */
  function toggleStill() {
    if (!started) return
    const shown = Boolean(effect)
    clearEffect()
    if (shown) return
    effect = during(() => createEffect(stage(), 'still'))
    ui.setEffectShown(true)
  }

  /* ---------- First reveal ---------- */

  function enter() {
    started = true
    nodes = collect(root)
    measure()
    settleBackground(nodes, pokemon[visible].palette)
    if (!motion) {
      root.removeAttribute('data-boot')
      setPhase('idle')
      drain()
      return
    }
    setPhase('entering')
    scene = during(() => {
      buildIntro(nodes, {
        k: layout.k,
        burst: createEffect(stage(), 'entry'),
        onSpark: () => visible === START && runEffect(createOpeningSpark),
      }).eventCallback('onComplete', arrive)
    })
    root.removeAttribute('data-boot')
    refreshIdle()
  }

  /* ---------- Changing entry ---------- */

  function go(target, way) {
    requested = target
    direction = way
    ui.setRequested(target)
    const url = artUrl(pokemon[target].id)
    const mine = ++ticket
    const proceed = () => {
      waitingForArt = false
      if (motion) leave()
      else swap()
    }
    if (artworkStatus(url) !== 'loading') {
      proceed()
      return
    }
    // Cold: keep the current poster until the new print can be shown.
    waitingForArt = true
    if (phase !== 'playingEffect') setPhase('loading')
    loadArtwork(url, 'high').then(() => {
      if (alive && mine === ticket) proceed()
    })
  }

  function leave() {
    const from = visible
    const target = requested
    const { palette } = pokemon[target]
    scene?.kill()
    setPhase('exiting')
    easeOutOfEffect()
    idle.fade(0, 0.22)
    scene = during(() => {
      buildExit(nodes, {
        k: layout.k,
        direction,
        onCommit: () => commit(target, () => reveal(from, target), true),
      })
    })
    sweep = during(() => {
      buildSweep(nodes, { palette, onDone: () => settleBackground(nodes, palette) })
    })
  }

  function commit(target, then, sync) {
    visible = target
    afterCommit = then
    unannounced = true
    const update = () => {
      ui.commit(target)
      ui.setAnnouncement('')
    }
    if (sync) flushSync(update)
    else update()
  }

  function reveal(from, to) {
    scene?.kill()
    setPhase('revealing')
    scene = during(() => {
      buildReveal(nodes, {
        k: layout.k,
        direction,
        burst: createEffect(stage(), 'entry'),
        single: around(from + direction) === to,
      }).eventCallback('onComplete', arrive)
    })
  }

  function arrive() {
    if (!effect) clearEffect()
    resetScene(nodes)
    setPhase('idle')
    idle.fade(1, 0.28)
    if (drain()) return
    announce()
    if (effectWaiting) {
      effectWaiting = false
      playEffect()
    }
  }

  /** Act on the latest wish made while travelling, if it still means anything. */
  function drain() {
    const wish = pending
    pending = null
    if (wish && wish.target !== visible) {
      effectWaiting = false
      go(wish.target, wish.direction)
      return true
    }
    requested = visible
    ui.setRequested(visible)
    return false
  }

  /** Motion off: change the whole poster in one frame. */
  function swap() {
    clearEffect()
    settleBackground(nodes, pokemon[requested].palette)
    commit(
      requested,
      () => {
        setPhase('idle')
        announce()
      },
      true,
    )
  }

  /** Land on the latest wish immediately, with nothing left in flight. */
  function settle({ sync }) {
    const wish = pending && artworkStatus(artUrl(pokemon[pending.target].id)) !== 'loading'
    const target = wish ? pending.target : requested
    if (wish) pending = null
    scene?.kill()
    sweep?.kill()
    scene = null
    sweep = null
    clearEffect()
    resetScene(nodes)
    settleBackground(nodes, pokemon[target].palette)
    const land = () => {
      setPhase(restingPhase())
      if (motion) idle.fade(1, 0.28)
      if (!drain()) announce()
    }
    if (target === visible) land()
    else commit(target, land, sync)
  }

  /* ---------- Requests ---------- */

  function request(target, way) {
    if (isBusy()) {
      pending = { target, direction: way }
      return
    }
    if (target !== visible) {
      go(target, way)
    } else if (waitingForArt) {
      // Changed their mind while a cold image was loading.
      ticket += 1
      waitingForArt = false
      requested = visible
      ui.setRequested(visible)
      if (phase === 'loading') setPhase('idle')
    }
  }

  const latest = () => pending?.target ?? requested

  /* ---------- Idle and pointer ---------- */

  const refreshIdle = () => idle.run(motion && started && !paused && !document.hidden)

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
  function squashLetter(event) {
    if (!motion || isBusy() || event.pointerType !== 'mouse' || !finePointer.matches) return
    const letter = event.target.closest?.('.letter')
    if (!letter || letter.contains(event.relatedTarget)) return
    gsap.fromTo(
      letter.querySelector('.glyph'),
      { scaleY: 0.87, scaleX: 1.06, transformOrigin: '50% 100%' },
      { scaleY: 1, scaleX: 1, duration: 0.55, ease: 'elastic.out(1,.45)', overwrite: true },
    )
  }

  root.addEventListener('pointerover', squashLetter)
  document.addEventListener('visibilitychange', refreshIdle)
  document.fonts.addEventListener('loadingdone', queueMeasure)

  return {
    isBusy: () => isBusy() || waitingForArt,

    begin() {
      const lead = loadArtwork(artUrl(pokemon[visible].id), 'high')
      const limit = new Promise((resolve) => setTimeout(resolve, REVEAL_LIMIT))
      Promise.race([Promise.all([lead, titleFontReady()]), limit]).then(() => {
        if (alive) enter()
      })
    },

    /** React has rendered an entry; its DOM is ready to measure and move. */
    committed(index) {
      nodes = collect(root)
      if (layout) {
        fitName(root, nodes, layout)
      } else {
        measuredSize = `${root.clientWidth}×${root.clientHeight}`
        measure()
        settleBackground(nodes, pokemon[index].palette)
        observer.observe(root)
      }
      const then = afterCommit
      afterCommit = null
      if (!then) visible = requested = index
      if (motion) idle.use(pokemon[index], anchorsOf(pokemon[index]))
      then?.()
    },

    /** The visible entry's print mounted, or gave way to a message. */
    artChanged(ready) {
      nodes = collect(root)
      if (ready && motion && !isBusy()) {
        scene?.kill()
        scene = during(() => {
          buildLateArt(nodes).eventCallback('onComplete', () => resetScene(nodes))
        })
      }
    },

    setMotion(on) {
      if (on === motion) return
      motion = on
      effectWaiting = false
      clearEffect()
      if (on) {
        idle.use(pokemon[visible], anchorsOf(pokemon[visible]))
        idle.fade(1, 0.28)
      } else {
        idle.still()
        if (started && isBusy()) settle({ sync: false })
      }
      refreshIdle()
    },

    setPaused(on) {
      paused = on
      refreshIdle()
    },

    playEffect,

    step(delta) {
      request(around(latest() + delta), delta)
    },

    goTo(index) {
      request(index, shortestWay(latest(), index))
    },

    /** Choosing the entry already on show plays its effect instead. */
    select(index) {
      const settled = !isBusy() && !waitingForArt
      if (settled && index === visible) {
        if (motion) playEffect()
        return
      }
      this.goTo(index)
    },

    destroy() {
      alive = false
      ticket += 1
      cancelAnimationFrame(queuedFrame)
      observer.disconnect()
      root.removeEventListener('pointerover', squashLetter)
      document.removeEventListener('visibilitychange', refreshIdle)
      document.fonts.removeEventListener('loadingdone', queueMeasure)
      scene?.kill()
      sweep?.kill()
      clearEffect()
      resetScene(nodes)
      idle.destroy()
      root.dataset.boot = 'pending'
      setPhase('loading')
    },
  }
}

export function useGalleryMotion({ rootRef, index, commit, motion, paused, artReady }) {
  const director = useRef(null)
  const [requested, setRequested] = useState(index)
  const [effectShown, setEffectShown] = useState(false)
  const [announcement, setAnnouncement] = useState('')

  // Declared first, so the director exists before the effects below use it.
  useLayoutEffect(() => {
    const instance = createDirector(rootRef.current, {
      commit,
      setRequested,
      setEffectShown,
      setAnnouncement,
    })
    director.current = instance
    return () => {
      director.current = null
      instance.destroy()
    }
  }, [rootRef, commit])

  useLayoutEffect(() => director.current.committed(index), [index])
  useLayoutEffect(() => director.current.artChanged(artReady), [artReady])
  useLayoutEffect(() => director.current.setMotion(motion), [motion])
  useLayoutEffect(() => director.current.setPaused(paused), [paused])
  useLayoutEffect(() => director.current.begin(), [])

  return {
    requested,
    effectShown,
    announcement,
    step: useCallback((delta) => director.current?.step(delta), []),
    select: useCallback((target) => director.current?.select(target), []),
    goTo: useCallback((target) => director.current?.goTo(target), []),
    playEffect: useCallback(() => director.current?.playEffect(), []),
    isBusy: useCallback(() => director.current?.isBusy() ?? true, []),
  }
}
