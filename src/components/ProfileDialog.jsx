import { useRef } from 'react'
import { copy } from '../data/copy.js'
import {
  STAT_SCALE,
  formatId,
  pokemon,
  positionOf,
  statLabels,
  statTotal,
} from '../data/pokemon.js'
import { BookmarkIcon } from './Icons.jsx'
import { Facts, TypeList } from './Poster.jsx'
import { Sheet } from './Sheet.jsx'
import { Thumbnail } from './Thumbnail.jsx'

export function StatsDialog({ entry, saved, opener, onToggleSaved, onClose }) {
  return (
    <Sheet title={entry.name} opener={opener} onClose={onClose}>
      <div className="sheet-meta">
        <p className="dex">{formatId(entry.id)}</p>
        <p>{entry.category}</p>
      </div>
      <TypeList types={entry.types} />
      <p className="sheet-note">{entry.note}</p>
      <Facts entry={entry} />

      <h3 className="sheet-heading">{copy.baseStats}</h3>
      <dl className="stats" style={{ '--bar': entry.statBar }}>
        {entry.stats.map((value, order) => (
          <div key={statLabels[order]}>
            <dt>{statLabels[order]}</dt>
            <dd>
              <span className="stat-value">{value}</span>
              <span className="stat-track" aria-hidden="true">
                <span
                  className="stat-bar"
                  style={{ '--value': value / STAT_SCALE, '--order': order }}
                />
              </span>
            </dd>
          </div>
        ))}
        <div className="stat-total">
          <dt>{copy.total}</dt>
          <dd>
            <span className="stat-value">{statTotal(entry)}</span>
          </dd>
        </div>
      </dl>

      <button
        type="button"
        className="btn btn--sheet"
        aria-pressed={saved}
        onClick={() => onToggleSaved(entry.id)}
      >
        <BookmarkIcon filled={saved} />
        {saved ? copy.unsave(entry.name) : copy.save(entry.name)}
      </button>
    </Sheet>
  )
}

export function SavedDialog({ saved, opener, onOpenEntry, onToggleSaved, onClose }) {
  const listRef = useRef(null)
  const entries = saved.map((id) => pokemon[positionOf(id)])

  // The pressed button is about to disappear, so hand focus to a neighbour.
  const remove = (id, order) => {
    const buttons = [...listRef.current.querySelectorAll('.saved-remove')]
    const neighbour = buttons[order + 1] ?? buttons[order - 1]
    const close = listRef.current.closest('dialog').querySelector('.sheet-close')
    ;(neighbour ?? close).focus()
    onToggleSaved(id)
  }

  return (
    <Sheet title={copy.savedTitle} opener={opener} onClose={onClose}>
      {entries.length === 0 ? (
        <p className="sheet-note">{copy.savedEmpty}</p>
      ) : (
        <ul className="saved-list" ref={listRef}>
          {entries.map((entry, order) => (
            <li key={entry.id}>
              <button type="button" className="saved-row" onClick={() => onOpenEntry(entry.id)}>
                <Thumbnail entry={entry} />
                <span>
                  <span className="saved-name">{entry.name}</span>
                  <span className="saved-id">{formatId(entry.id)}</span>
                </span>
              </button>
              <button
                type="button"
                className="saved-remove"
                aria-pressed="true"
                aria-label={copy.unsave(entry.name)}
                onClick={() => remove(entry.id, order)}
              >
                <BookmarkIcon filled />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  )
}
