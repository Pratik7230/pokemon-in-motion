import { copy } from '../data/copy.js'
import { COUNT } from '../data/pokemon.js'
import { BookmarkIcon, IndexMark, MotionIcon, SearchIcon } from './Icons.jsx'

/** Brand on the left; browse, motion and saved entries on the right. Never animated. */
export function Masthead({ motion, savedCount, onHome, onBrowse, onMotion, onSaved }) {
  const motionLabel = motion ? copy.motionOn : copy.motionOff
  return (
    <header>
      <div data-box="brand">
        <button type="button" className="brand" aria-label={copy.brandLabel} onClick={onHome}>
          <IndexMark />
          <span className="wordmark live">{copy.brand}</span>
        </button>
      </div>
      <div className="tools" data-box="tools">
        <button
          type="button"
          className="pill pill--browse"
          aria-haspopup="dialog"
          aria-label={copy.browseLabel(COUNT)}
          onClick={onBrowse}
        >
          <SearchIcon />
          <span className="pill-text live">{copy.browse}</span>
        </button>
        <button
          type="button"
          className="pill pill--motion"
          aria-label={motionLabel}
          aria-pressed={motion}
          onClick={onMotion}
        >
          <MotionIcon on={motion} />
          <span className="pill-text live">{motionLabel}</span>
        </button>
        <button
          type="button"
          className="pill pill--saved"
          aria-haspopup="dialog"
          aria-label={copy.savedLabel(savedCount)}
          onClick={onSaved}
        >
          <BookmarkIcon filled={savedCount > 0} />
          <span className="live">
            <span className="pill-text">{copy.saved} </span>
            <span className="pill-count">{savedCount}</span>
          </span>
        </button>
      </div>
    </header>
  )
}
