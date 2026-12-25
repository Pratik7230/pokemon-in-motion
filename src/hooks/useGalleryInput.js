import { useEffect } from 'react'
import { COUNT } from '../data/pokemon.js'

const KEYS = {
  ArrowLeft: (gallery) => gallery.step(-1),
  ArrowUp: (gallery) => gallery.step(-1),
  ArrowRight: (gallery) => gallery.step(1),
  ArrowDown: (gallery) => gallery.step(1),
  Home: (gallery) => gallery.goTo(0),
  End: (gallery) => gallery.goTo(COUNT - 1),
}

const SWIPE = 48
const DRAG = 10
const WHEEL = 70
const WHEEL_SILENCE = 240
const LINE = 16

const isEditable = (target) =>
  target instanceof Element && target.closest('input, textarea, select, [contenteditable]')
/** Swipes may start on the poster or the illustration, not on other controls. */
const isControl = (target) => target.closest('button:not(.stage-button), a, dialog')
/** Zoomed in, one finger pans the page and should not turn it as well. */
const isZoomed = () => (window.visualViewport?.scale ?? 1) > 1.01

/** Keyboard, touch and wheel. Inactive while a dialog is open. */
export function useGalleryInput(rootRef, { step, goTo, isBusy }, active) {
  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return undefined
    const root = rootRef.current
    const onZoom = () => root.toggleAttribute('data-zoomed', isZoomed())
    viewport.addEventListener('resize', onZoom)
    return () => viewport.removeEventListener('resize', onZoom)
  }, [rootRef])

  useEffect(() => {
    if (!active) return undefined
    const root = rootRef.current
    const gallery = { step, goTo }

    /* ---------- Keyboard ---------- */

    const onKey = (event) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
      const action = KEYS[event.key]
      if (!action || isEditable(event.target)) return
      event.preventDefault()
      action(gallery)
    }

    /* ---------- Swipe ---------- */

    const fingers = new Set()
    let gesture = null
    let dragged = false

    const onDown = (event) => {
      if (event.isPrimary) {
        dragged = false
        fingers.clear()
      }
      fingers.add(event.pointerId)
      if (fingers.size > 1 || isControl(event.target)) {
        gesture = null
        return
      }
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY }
    }

    const onMove = (event) => {
      if (event.pointerId !== gesture?.id) return
      const travel = Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y)
      if (travel > DRAG) dragged = true
    }

    const onUp = (event) => {
      fingers.delete(event.pointerId)
      if (event.pointerId !== gesture?.id) return
      const dx = event.clientX - gesture.x
      const dy = event.clientY - gesture.y
      gesture = null
      if (event.pointerType === 'mouse' || isZoomed()) return
      if (Math.abs(dx) > SWIPE && Math.abs(dx) > 1.3 * Math.abs(dy)) step(dx < 0 ? 1 : -1)
    }

    const onCancel = (event) => {
      fingers.delete(event.pointerId)
      gesture = null
    }

    // Nothing here scrolls, but Chrome lets a sideways fling run on unseen and
    // swallows the next tap to stop it. Claiming the movement prevents both.
    const onTouchMove = (event) => {
      if (event.touches.length === 1 && event.cancelable && !isZoomed()) event.preventDefault()
    }

    // The click that ends a drag belongs to the drag, not to the button.
    // Keyboard clicks report no click count and always go through.
    const onClick = (event) => {
      if (!dragged || event.detail === 0) return
      dragged = false
      event.preventDefault()
      event.stopPropagation()
    }

    /* ---------- Wheel ---------- */

    // One push turns one poster. What follows is inertia, and stays spent
    // until the wheel falls silent or turns back.
    const wheel = { total: 0, way: 0, at: -Infinity, spent: false }

    const onWheel = (event) => {
      if (event.ctrlKey) return
      const unit = [1, LINE, window.innerHeight][event.deltaMode]
      const dominant = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
      const delta = dominant * unit
      if (!delta) return

      const now = performance.now()
      const way = Math.sign(delta)
      if (now - wheel.at > WHEEL_SILENCE || way !== wheel.way) {
        wheel.total = 0
        wheel.spent = false
      }
      wheel.at = now
      wheel.way = way
      if (isBusy()) wheel.spent = true
      if (wheel.spent) return

      wheel.total += delta
      if (Math.abs(wheel.total) > WHEEL) {
        wheel.spent = true
        step(Math.sign(wheel.total))
      }
    }

    window.addEventListener('keydown', onKey)
    root.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onCancel)
    root.addEventListener('touchmove', onTouchMove, { passive: false })
    root.addEventListener('click', onClick, true)
    root.addEventListener('wheel', onWheel, { passive: true })
    return () => {
      window.removeEventListener('keydown', onKey)
      root.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onCancel)
      root.removeEventListener('touchmove', onTouchMove)
      root.removeEventListener('click', onClick, true)
      root.removeEventListener('wheel', onWheel)
    }
  }, [rootRef, step, goTo, isBusy, active])
}
