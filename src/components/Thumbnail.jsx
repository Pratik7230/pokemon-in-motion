import { thumbnailUrl } from '../data/artwork.js'

/** The light picture used in lists. It only loads once it is scrolled to. */
export function Thumbnail({ entry }) {
  return (
    <span className="portrait-art thumbnail" style={{ '--tint': entry.palette.light }}>
      <img
        src={thumbnailUrl(entry.id)}
        alt=""
        width="96"
        height="96"
        loading="lazy"
        decoding="async"
        draggable="false"
        // An empty tinted circle reads better than a broken-image icon.
        onError={(event) => (event.currentTarget.style.visibility = 'hidden')}
      />
    </span>
  )
}
