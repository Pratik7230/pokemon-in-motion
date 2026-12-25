import { useState, useSyncExternalStore } from 'react'
import { pokemon } from '../data/pokemon.js'

const SAVED_KEY = 'pokemon-in-motion:saved:v1'
const MOTION_KEY = 'pokemon-in-motion:motion:v1'

/** Storage may be blocked, full or hold nonsense. State then lives in memory. */
function read(key) {
  try {
    return JSON.parse(window.localStorage.getItem(key))
  } catch {
    return null
  }
}

function write(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Nothing to do: the in-memory value is already correct.
  }
}

/* ---------- Saved entries ---------- */

const knownIds = new Set(pokemon.map((entry) => entry.id))

function readSaved() {
  const stored = read(SAVED_KEY)
  if (!Array.isArray(stored)) return []
  return [...new Set(stored)].filter((id) => knownIds.has(id))
}

export function useSaved() {
  const [saved, setSaved] = useState(readSaved)
  const toggle = (id) => {
    const next = saved.includes(id) ? saved.filter((other) => other !== id) : [...saved, id]
    setSaved(next)
    write(SAVED_KEY, next)
  }
  return [saved, toggle]
}

/* ---------- Motion ---------- */

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const subscribe = (listener) => {
  reducedMotion.addEventListener('change', listener)
  return () => reducedMotion.removeEventListener('change', listener)
}

function readChoice() {
  const stored = read(MOTION_KEY)
  const valid = typeof stored?.on === 'boolean' && typeof stored?.reduced === 'boolean'
  return valid ? stored : null
}

/**
 * The operating system decides until the visitor uses the toggle. A choice is
 * remembered along with the system setting it was made under, so changing the
 * system setting later always takes effect.
 */
export function useMotionPreference() {
  const reduced = useSyncExternalStore(subscribe, () => reducedMotion.matches)
  const [choice, setChoice] = useState(readChoice)

  const motion = choice?.reduced === reduced ? choice.on : !reduced
  const setMotion = (on) => {
    const next = { on, reduced }
    setChoice(next)
    write(MOTION_KEY, next)
  }
  return [motion, setMotion]
}
