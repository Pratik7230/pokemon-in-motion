import { existsSync, readdirSync } from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { copy, pageTitle } from './src/data/copy.js'
import { START, artwork, pokemon } from './src/data/pokemon.js'

const ART_FOLDER = path.resolve(import.meta.dirname, 'public/art')
const PICTURE = /^0*([1-9]\d{0,3})(?!\d).*\.(?:png|svg|webp|avif|jpe?g)$/i

/** Your own pictures: any file in public/art whose name starts with a number. */
function savedPictures() {
  if (!existsSync(ART_FOLDER)) return {}
  const files = readdirSync(ART_FOLDER).map((file) => [file.match(PICTURE)?.[1], file])
  return Object.fromEntries(files.filter(([id]) => id))
}

/** Lets the app import that list, and reloads the page when the folder changes. */
function localArt() {
  const name = 'virtual:local-art'
  const resolved = `\0${name}`
  return {
    name: 'gallery-local-art',
    resolveId: (id) => (id === name ? resolved : undefined),
    load: (id) =>
      id === resolved ? `export default ${JSON.stringify(savedPictures())}` : undefined,
    configureServer(server) {
      const refresh = (file) => {
        if (!path.resolve(file).startsWith(ART_FOLDER)) return
        const module = server.moduleGraph.getModuleById(resolved)
        if (module) server.moduleGraph.invalidateModule(module)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.add(ART_FOLDER)
      server.watcher.on('add', refresh).on('unlink', refresh)
    },
  }
}

/**
 * index.html is parsed before any script runs, so the few values it needs are
 * filled in from the data files here: title, description, first-paint colours
 * and an early, high-priority request for the opening illustration.
 */
function htmlFromData() {
  let base = '/'
  const first = pokemon[START]
  const { light, base: ground } = first.palette
  return {
    name: 'gallery-html-from-data',
    configResolved: (config) => {
      base = config.base
    },
    transformIndexHtml: (html) => {
      const saved = savedPictures()[first.id]
      return {
        html: html
          .replace(/<title>.*<\/title>/, `<title>${pageTitle(first.name)}</title>`)
          .replace(/(name="description" content=")[^"]*/, `$1${copy.description}`)
          .replace(/(<noscript>).*(<\/noscript>)/, `$1${copy.noScript}$2`)
          .replaceAll('#FFCC27', ground)
          .replaceAll('#FFF39C', light),
        tags: [
          {
            tag: 'link',
            injectTo: 'head-prepend',
            attrs: {
              rel: 'preload',
              as: 'image',
              href: saved ? `${base}art/${encodeURIComponent(saved)}` : artwork.poster(first.id),
              fetchpriority: 'high',
              ...(artwork.crossOrigin && { crossorigin: artwork.crossOrigin }),
            },
          },
        ],
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localArt(), htmlFromData()],
})
