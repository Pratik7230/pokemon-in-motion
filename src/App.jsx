import { useEffect, useRef, useState } from 'react'
import { ArtStage } from './components/ArtStage.jsx'
import { Masthead } from './components/Masthead.jsx'
import { PokedexDialog } from './components/PokedexDialog.jsx'
import { PortraitRail } from './components/PortraitRail.jsx'
import { NameRow, Poster } from './components/Poster.jsx'
import { SavedDialog, StatsDialog } from './components/ProfileDialog.jsx'
import { copy, pageTitle } from './data/copy.js'
import { COUNT, START, ink, paper, pokemon, positionOf } from './data/pokemon.js'
import { useArtwork } from './hooks/useArtwork.js'
import { useGalleryInput } from './hooks/useGalleryInput.js'
import { useGalleryMotion } from './hooks/useGalleryMotion.js'
import { useMotionPreference, useSaved } from './hooks/usePreferences.js'

export default function App() {
  const rootRef = useRef(null)
  const [index, setIndex] = useState(START)
  const [sheet, setSheet] = useState(null)
  const [saved, toggleSaved] = useSaved()
  const [motion, setMotion] = useMotionPreference()
  const { statusOf, retry } = useArtwork(index)

  const entry = pokemon[index]
  const status = statusOf(entry.id)
  const isSaved = saved.includes(entry.id)

  const gallery = useGalleryMotion({
    rootRef,
    index,
    commit: setIndex,
    motion,
    paused: sheet !== null,
    artReady: status === 'ready',
  })
  useGalleryInput(rootRef, gallery, sheet === null)

  useEffect(() => {
    document.title = pageTitle(entry.name)
  }, [entry])

  const openSheet = (kind) => (event) => setSheet({ kind, opener: event.currentTarget })
  const closeSheet = () => setSheet(null)
  const openEntry = (id) => {
    closeSheet()
    gallery.goTo(positionOf(id))
  }

  const { field, accent, core } = entry.palette
  const colours = {
    '--ink': ink,
    '--paper': paper,
    '--field': field,
    '--accent': accent,
    '--core': core,
    '--second': entry.second,
    '--outer': entry.effect.outer,
  }

  return (
    // data-boot and data-phase are only seeded here. The motion hook writes
    // them from then on, and React leaves an unchanged attribute alone.
    <main
      ref={rootRef}
      className="gallery"
      data-boot="pending"
      data-phase="loading"
      data-motion={motion ? 'on' : 'off'}
      style={colours}
    >
      <div className="backdrop" data-m="backdrop" />
      <div className="backdrop backdrop--wave" data-m="wave" />
      <div className="grain" />

      <div className="board">
        <Masthead
          motion={motion}
          savedCount={saved.length}
          onHome={() => gallery.select(START)}
          onBrowse={openSheet('browse')}
          onMotion={() => setMotion(!motion)}
          onSaved={openSheet('saved')}
        />
        <section aria-roledescription="carousel" aria-label={copy.galleryLabel}>
          <div
            role="group"
            aria-roledescription="slide"
            aria-label={copy.position(index, COUNT)}
          >
            <Poster
              entry={entry}
              motion={motion}
              effectShown={gallery.effectShown}
              saved={isSaved}
              onPlay={gallery.playEffect}
              onStats={openSheet('stats')}
              onToggleSaved={toggleSaved}
            />
            <ArtStage
              entry={entry}
              status={status}
              motion={motion}
              effectShown={gallery.effectShown}
              onPlay={gallery.playEffect}
              onRetry={retry}
            />
          </div>
          <PortraitRail
            index={index}
            requested={gallery.requested}
            statusOf={statusOf}
            onSelect={gallery.select}
            onStep={gallery.step}
          />
        </section>
      </div>

      <div className="measure" data-m="measure" aria-hidden="true">
        <NameRow name={entry.name} measuring />
      </div>
      <div className="safe-probe" aria-hidden="true" />
      <p className="visually-hidden" role="status" aria-live="polite">
        {gallery.announcement}
      </p>

      {sheet?.kind === 'stats' && (
        <StatsDialog
          entry={entry}
          saved={isSaved}
          opener={sheet.opener}
          onToggleSaved={toggleSaved}
          onClose={closeSheet}
        />
      )}
      {sheet?.kind === 'browse' && (
        <PokedexDialog
          currentId={entry.id}
          opener={sheet.opener}
          onOpenEntry={openEntry}
          onClose={closeSheet}
        />
      )}
      {sheet?.kind === 'saved' && (
        <SavedDialog
          saved={saved}
          opener={sheet.opener}
          onOpenEntry={openEntry}
          onToggleSaved={toggleSaved}
          onClose={closeSheet}
        />
      )}
    </main>
  )
}
