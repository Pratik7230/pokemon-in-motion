import { copy } from '../data/copy.js'
import { formatHeight, formatId, formatWeight } from '../data/pokemon.js'
import { types as typeThemes } from '../data/types.js'
import { BookmarkIcon, SparkIcon, TypeSymbol } from './Icons.jsx'

/**
 * One mask per letter. The outer span clips, the middle span is moved by the
 * entrance and exit timelines, and the inner span belongs to hover alone.
 * The hidden row that measures the name is the same, without the roles.
 */
export function NameRow({ name, measuring = false }) {
  const role = (value) => (measuring ? undefined : value)
  return (
    <span className="name-row" aria-hidden="true">
      {[...name].map((letter, position) => (
        <span className="letter" key={position}>
          <span data-m={role('letter')}>
            <span className="glyph" data-m={role('glyph')}>
              {letter}
            </span>
          </span>
        </span>
      ))}
    </span>
  )
}

export function TypeList({ types }) {
  return (
    <ul className="types">
      {types.map((type) => (
        <li className="type" key={type}>
          <TypeSymbol type={type} />
          {typeThemes[type].label}
        </li>
      ))}
    </ul>
  )
}

export function Facts({ entry }) {
  const facts = [
    [copy.height, formatHeight(entry)],
    [copy.weight, formatWeight(entry)],
    [copy.ability, entry.ability],
  ]
  return (
    <dl className="facts">
      {facts.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd data-long={value.length > 13 || undefined}>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function SaveToggle({ entry, saved, onToggle }) {
  return (
    <button
      type="button"
      className="btn btn--save"
      aria-pressed={saved}
      aria-label={saved ? copy.unsave(entry.name) : copy.save(entry.name)}
      onClick={() => onToggle(entry.id)}
    >
      <BookmarkIcon filled={saved} />
    </button>
  )
}

export function Poster({ entry, motion, effectShown, saved, onPlay, onStats, onToggleSaved }) {
  return (
    <div className="poster">
      <div className="meta" data-box="meta">
        <p className="dex" data-m="id">
          {formatId(entry.id)}
        </p>
        <span className="meta-rule" data-m="rule" aria-hidden="true" />
        <div data-m="types">
          <TypeList types={entry.types} />
        </div>
      </div>

      <div data-box="name">
        <div className="name-drift" data-plx="name">
          <h1 className="name" aria-label={entry.name}>
            <NameRow key={entry.id} name={entry.name} />
          </h1>
        </div>
      </div>

      <div data-box="note">
        <p className="note" data-m="note">
          {entry.note}
        </p>
      </div>

      <div data-box="facts">
        <div data-m="facts">
          <Facts entry={entry} />
        </div>
      </div>

      <div data-box="actions">
        <div className="actions" data-m="actions">
          <button
            type="button"
            className="btn btn--play"
            aria-pressed={motion ? undefined : effectShown}
            onClick={onPlay}
          >
            <SparkIcon />
            <span className="label-full">{motion ? copy.play : copy.show}</span>
            <span className="label-short">{motion ? copy.playShort : copy.showShort}</span>
          </button>
          <button
            type="button"
            className="btn btn--stats"
            aria-haspopup="dialog"
            onClick={onStats}
          >
            <span className="label-full">{copy.stats}</span>
            <span className="label-short">{copy.statsShort}</span>
          </button>
          <SaveToggle entry={entry} saved={saved} onToggle={onToggleSaved} />
        </div>
      </div>
    </div>
  )
}
