import { memo, useDeferredValue, useMemo, useState } from 'react'
import { copy } from '../data/copy.js'
import { formatId, pokemon, regions } from '../data/pokemon.js'
import { types } from '../data/types.js'
import { SearchIcon } from './Icons.jsx'
import { Sheet } from './Sheet.jsx'
import { Thumbnail } from './Thumbnail.jsx'

/** Letters and digits only, so “flabebe” finds Flabébé and “mr mime” Mr. Mime. */
const plain = (text) =>
  text
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9♀♂]/g, '')

const names = pokemon.map((entry) => plain(entry.name))

function find(query, region, type) {
  const number = query.trim().match(/^#?0*(\d+)$/)?.[1]
  const words = plain(query)
  return pokemon.filter(
    (entry, position) =>
      (!region || entry.region === region) &&
      (!type || entry.types.includes(type)) &&
      (number ? String(entry.id).startsWith(number) : names[position].includes(words)),
  )
}

/** What Enter opens: the exact name, then one that starts with it, then any. */
function bestOf(found, query) {
  const words = plain(query)
  const named = (test) => found.find((entry) => test(plain(entry.name)))
  return named((name) => name === words) ?? named((name) => name.startsWith(words)) ?? found[0]
}

const Pick = memo(function Pick({ entry, current, onOpen }) {
  return (
    <li>
      <button
        type="button"
        className="pick"
        aria-current={current ? 'true' : undefined}
        onClick={() => onOpen(entry.id)}
      >
        <Thumbnail entry={entry} />
        <span className="pick-name">{entry.name}</span>
        <span className="pick-id">{formatId(entry.id)}</span>
      </button>
    </li>
  )
})

const Results = memo(function Results({ found, currentId, onOpen }) {
  return (
    <ul className="picks">
      {found.map((entry) => (
        <Pick key={entry.id} entry={entry} current={entry.id === currentId} onOpen={onOpen} />
      ))}
    </ul>
  )
})

/** Start at the Pokémon on show. Only focus the field where that opens no keyboard. */
function settle(dialog) {
  dialog.querySelector('.pick[aria-current]')?.scrollIntoView({ block: 'center' })
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    dialog.querySelector('.search-field').focus({ preventScroll: true })
  }
}

export function PokedexDialog({ currentId, opener, onOpenEntry, onClose }) {
  const [query, setQuery] = useState('')
  const [region, setRegion] = useState('')
  const [type, setType] = useState('')
  // Typing stays quick: the grid may lag a keystroke behind the field.
  const wanted = useDeferredValue(query)
  const found = useMemo(() => find(wanted, region, type), [wanted, region, type])

  const submit = (event) => {
    event.preventDefault()
    const best = bestOf(find(query, region, type), query)
    if (best) onOpenEntry(best.id)
  }

  return (
    <Sheet
      title={copy.browseTitle}
      className="sheet--pokedex"
      opener={opener}
      onClose={onClose}
      onShown={settle}
    >
      <form className="filters" role="search" onSubmit={submit}>
        <label className="search">
          <SearchIcon />
          <input
            className="search-field"
            type="search"
            value={query}
            placeholder={copy.search}
            aria-label={copy.search}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck="false"
            enterKeyHint="go"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <select
          className="filter"
          aria-label={copy.region}
          value={region}
          onChange={(event) => setRegion(event.target.value)}
        >
          <option value="">{copy.allRegions}</option>
          {regions.map(([name]) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <select
          className="filter"
          aria-label={copy.type}
          value={type}
          onChange={(event) => setType(event.target.value)}
        >
          <option value="">{copy.allTypes}</option>
          {Object.entries(types).map(([name, { label }]) => (
            <option key={name} value={name}>
              {label}
            </option>
          ))}
        </select>
        <p className="found" role="status">
          {copy.found(found.length)}
        </p>
      </form>

      {found.length ? (
        <Results found={found} currentId={currentId} onOpen={onOpenEntry} />
      ) : (
        <p className="sheet-note">{copy.notFound}</p>
      )}
    </Sheet>
  )
}
