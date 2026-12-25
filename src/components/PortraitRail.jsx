import { artUrl } from '../data/artwork.js'
import { copy } from '../data/copy.js'
import { COUNT, around, artwork, formatId, pokemon } from '../data/pokemon.js'
import { fitOf } from '../hooks/useArtwork.js'
import { ArrowIcon, TypeSymbol } from './Icons.jsx'

/**
 * Five portraits with the current one in the middle. One more waits, clipped,
 * on each side, so a step can slide the strip without showing a gap.
 */
const OFFSETS = [-3, -2, -1, 0, 1, 2, 3]

/** The selector's small print. Shares its file, and its decode, with the hero. */
function PortraitImage({ entry, status }) {
  const src = artUrl(entry.id)
  return (
    <span className="portrait-art" style={{ '--tint': entry.palette.light }}>
      {status === 'ready' ? (
        <img
          src={src}
          alt=""
          crossOrigin={artwork.crossOrigin ?? undefined}
          width="475"
          height="475"
          draggable="false"
          style={{ transform: fitOf(src).portrait }}
        />
      ) : (
        <TypeSymbol type={entry.types[0]} />
      )}
    </span>
  )
}

export function PortraitRail({ index, requested, statusOf, onSelect, onStep }) {
  const entry = pokemon[index]
  const previous = pokemon[around(index - 1)]
  const next = pokemon[around(index + 1)]
  const strip = OFFSETS.map((offset) => around(index + offset))
  // A distant choice has no portrait here, so the ring itself shows the wait.
  const waitingFor = strip.includes(requested) ? requested : index

  return (
    <>
      <div className="rule" data-box="rule" />

      <div className="collection" data-box="collection">
        <p className="live">{entry.region}</p>
        <p className="progress live">
          {formatId(entry.id)} / {COUNT}
        </p>
      </div>

      <nav className="rail" data-box="rail" aria-label={copy.chooser}>
        <button
          type="button"
          className="arrow"
          aria-label={copy.previous(previous.name)}
          onClick={() => onStep(-1)}
        >
          <ArrowIcon back />
        </button>

        <div className="portraits">
          <span className="ring" data-m="ring" />
          <div className="portraits-view">
            <ul data-m="strip">
              {strip.map((position, order) => {
                const shown = pokemon[position]
                const spare = Math.abs(OFFSETS[order]) === 3
                return (
                  <li key={shown.id} data-m="slot" aria-hidden={spare || undefined}>
                    <button
                      type="button"
                      className="portrait"
                      tabIndex={spare ? -1 : undefined}
                      aria-label={`${shown.name}, ${copy.position(position, COUNT)}`}
                      aria-current={position === index ? 'true' : undefined}
                      data-waiting={
                        requested !== index && position === waitingFor ? '' : undefined
                      }
                      onClick={() => onSelect(position)}
                    >
                      <PortraitImage entry={shown} status={statusOf(shown.id)} />
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>

        <button
          type="button"
          className="arrow"
          aria-label={copy.next(next.name)}
          onClick={() => onStep(1)}
        >
          <ArrowIcon />
        </button>
      </nav>

      <div className="next" data-box="next">
        <button
          type="button"
          className="next-button"
          aria-label={copy.next(next.name)}
          onClick={() => onStep(1)}
        >
          <span className="next-caption live">{copy.nextCaption}</span>
          <span className="next-name live">{next.name}</span>
        </button>
      </div>
    </>
  )
}
