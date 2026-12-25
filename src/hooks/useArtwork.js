import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { artUrl } from '../data/artwork.js'
import { around, artwork, pokemon } from '../data/pokemon.js'
import { UNMEASURED, describe } from '../motion/fit.js'

/** A request still open after this long is offered as a Retry instead. */
const LOAD_LIMIT = 12000
/** decode() can stall in a hidden tab, so a loaded image gets this long at most. */
const DECODE_GRACE = 500
/** The neighbours wait for the poster on show, but never longer than this. */
const LEAD_TIME = 1200

/** Loaded ahead of time: the portraits in view and the next one on each side. */
const NEARBY = [1, -1, 2, -2, 3, -3]
/** Decoded pictures take about 1 MB each, so older ones are let go. */
const KEEP = 32

const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value))

/**
 * Module-level cache keyed by URL. Each record keeps its decoded image alive,
 * so the hero, the selector portrait and the effect mask reuse one download.
 */
const cache = new Map()
const listeners = new Set()
let needed = new Set()
let snapshot = {}

function publish(url, status) {
  cache.get(url).status = status
  snapshot = { ...snapshot, [url]: status }
  listeners.forEach((listener) => listener())
}

/** Forget the oldest pictures that are neither on show nor nearby. */
function trim() {
  for (const [url, { status }] of cache) {
    if (cache.size <= KEEP) return
    if (status === 'loading' || needed.has(url)) continue
    cache.delete(url)
    snapshot = { ...snapshot }
    delete snapshot[url]
  }
}

function decodeImage(url, priority) {
  const image = new Image()
  if (artwork.crossOrigin) image.crossOrigin = artwork.crossOrigin
  image.fetchPriority = priority
  const loaded = new Promise((resolve, reject) => {
    image.onload = resolve
    image.onerror = reject
  })
  image.src = url
  // Some browsers refuse to decode() vector files that they show perfectly well.
  const decoded = () => image.decode().catch(() => {})
  const settled = loaded.then(() => Promise.race([decoded(), wait(DECODE_GRACE)]))
  return { image, settled }
}

/** Resolves with 'ready' or 'error'. Safe to call as often as you like. */
export function loadArtwork(url, priority = 'auto') {
  const known = cache.get(url)
  if (known && known.status !== 'error') {
    // Moved to the end, which is the part that is kept.
    cache.delete(url)
    cache.set(url, known)
    return known.promise
  }

  const { image, settled } = decodeImage(url, priority)
  const record = { image, status: 'loading', promise: null, fit: UNMEASURED }
  const isCurrent = () => cache.get(url) === record

  // A slow image that eventually arrives still replaces its Retry prompt.
  const outcome = settled.then(
    () => {
      record.fit = describe(image) ?? UNMEASURED
      return 'ready'
    },
    () => 'error',
  )
  outcome.then((status) => isCurrent() && record.status !== status && publish(url, status))

  record.promise = Promise.race([outcome, wait(LOAD_LIMIT, 'error')]).then((status) => {
    if (isCurrent() && record.status === 'loading') publish(url, status)
    return record.status
  })

  cache.set(url, record)
  publish(url, 'loading')
  trim()
  return record.promise
}

export const artworkStatus = (url) => cache.get(url)?.status ?? 'loading'

/** How to place a loaded picture. See motion/fit.js. */
export const fitOf = (url) => cache.get(url)?.fit ?? UNMEASURED

const urlAt = (position) => artUrl(pokemon[around(position)].id)

/** The poster on show first, then the portraits around it. */
function prepare(position) {
  const lead = urlAt(position)
  const nearby = NEARBY.map((offset) => urlAt(position + offset))
  needed = new Set([lead, ...nearby])
  const mine = needed
  Promise.race([loadArtwork(lead, 'high'), wait(LEAD_TIME)]).then(() => {
    if (needed === mine) nearby.forEach((url) => loadArtwork(url))
  })
}

const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
const getSnapshot = () => snapshot

export function useArtwork(position) {
  const statuses = useSyncExternalStore(subscribe, getSnapshot)
  useEffect(() => prepare(position), [position])

  const statusOf = (id) => statuses[artUrl(id)] ?? 'loading'
  const retry = useCallback((id) => loadArtwork(artUrl(id), 'high'), [])
  return { statusOf, retry }
}
