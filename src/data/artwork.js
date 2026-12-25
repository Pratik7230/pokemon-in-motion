import saved from 'virtual:local-art'
import { artwork } from './pokemon.js'

/**
 * Which file shows a Pokémon. A picture saved in public/art always wins over
 * the default set; vite.config.js lists that folder as `virtual:local-art`.
 */
const local = (id) => saved[id] && `${import.meta.env.BASE_URL}art/${encodeURIComponent(saved[id])}`

export const artUrl = (id) => local(id) ?? artwork.poster(id)
export const thumbnailUrl = (id) => local(id) ?? artwork.thumbnail(id)

/** The signature posters have anchors for both picture styles. */
export const anchorsOf = (entry) => (saved[entry.id] && entry.animeAnchors) || entry.anchors
