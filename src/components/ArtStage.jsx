import { useRef } from 'react'
import { copy } from '../data/copy.js'
import { anchorsOf, artUrl } from '../data/artwork.js'
import { artwork } from '../data/pokemon.js'
import { fitOf } from '../hooks/useArtwork.js'
import { GROUND } from '../motion/fit.js'
import { arc, emblems, polar, shapes, taperedArc } from '../motion/shapes.js'
import { RetryIcon, TypeSymbol } from './Icons.jsx'

/** Development only: open the page with ?guides to check anchor registration. */
const showGuides =
  import.meta.env.DEV && new URLSearchParams(window.location.search).has('guides')

/** The echo is the print's own alpha. Otherwise the effect draws two curves. */
const canEcho = Boolean(artwork.crossOrigin) && CSS.supports('mask-image', 'url("#")')

const REAR_RIM = [176, 338]
const FRONT_RIM = [54, 112]
const TICKS = [143, 149, 155]

/** A path that GSAP reveals: dash offset 1 hides it, 0 shows it. */
function Drawn({ role, className = '', ...rest }) {
  return <path className={`draw ${className}`} pathLength="1" data-m={role} {...rest} />
}

/** A tapered fill, revealed by a stroke that runs along it inside a mask. */
function BrushRim({ id, role, from, to, r, swell, className, children }) {
  return (
    <>
      <mask id={id} maskUnits="userSpaceOnUse" x="-20" y="-20" width="636" height="636">
        <Drawn role={role} d={arc(from, to, r - swell / 2)} stroke="#fff" strokeWidth="34" />
      </mask>
      <g mask={`url(#${id})`}>
        <path className={className} data-m={`${role}-tint`} d={taperedArc(from, to, r, swell)} />
        {children}
      </g>
    </>
  )
}

/** Where an emblem goes when its poster doesn't say: whichever corner is free. */
const CORNERS = {
  right: { x: 514, y: 52, turn: 7, size: 0.96 },
  left: { x: 82, y: 52, turn: -7, size: 0.96 },
}

/** The resting marks: one printed emblem and a few small shapes on the orbit. */
function Motif({ motif, corner }) {
  const { marks } = motif
  const emblem = { ...CORNERS[corner], ...motif.emblem }
  const art = emblems[emblem.shape]
  return (
    <g>
      {marks.map(({ shape, at, r, turn = at, size, tone, snug }, index) => {
        const { x, y } = polar(at, r)
        const { d, rib } = shapes[shape]
        const closer = snug && { '--pull': `${snug[0] - r}px`, '--shrink': snug[1] / size }
        return (
          <g key={index} transform={`translate(${x} ${y}) rotate(${at})`}>
            <g data-m="mark">
              <g className="mark-place" style={closer}>
                <g transform={`rotate(${turn - at}) scale(${size})`}>
                  <path className={`tone-${tone}`} d={d} />
                  {rib && <path className="leaf-rib" d={rib} />}
                </g>
              </g>
            </g>
          </g>
        )
      })}
      <g transform={`translate(${emblem.x} ${emblem.y}) rotate(${emblem.turn}) scale(${emblem.size})`}>
        <g data-m="emblem">
          <path className="emblem-fill" data-m="emblem-fill" d={art.line} />
          <Drawn role="emblem-line" className="emblem-line" d={art.line} />
          {art.detail && <Drawn role="emblem-line" className="emblem-detail" d={art.detail} />}
        </g>
      </g>
    </g>
  )
}

function RearOrbit({ entry, corner }) {
  return (
    <svg className="fx" viewBox="0 0 596 596" aria-hidden="true">
      <defs>
        <clipPath id="orbit-safe">
          <rect x="-24" y="-26" width="720" height="700" />
        </clipPath>
      </defs>
      <Drawn role="rear" className="hairline" d={arc(-34, 138)} />
      <Drawn role="rear" className="hairline" d={arc(160, 306)} />
      <g data-m="ticks">
        {TICKS.map((deg, index) => {
          const reach = index === 1 ? 11 : 6
          const a = polar(deg, 295 - reach)
          const b = polar(deg, 295 + reach)
          return <path key={deg} className="tick" d={`M${a.x} ${a.y}L${b.x} ${b.y}`} />
        })}
      </g>
      <BrushRim
        id="rear-rim"
        role="rear"
        from={REAR_RIM[0]}
        to={REAR_RIM[1]}
        r={298}
        swell={11}
        className="rim"
      />
      <g clipPath="url(#orbit-safe)">
        <Motif key={entry.id} motif={entry.motif} corner={corner} />
        <g data-pool="ringRear" />
      </g>
    </svg>
  )
}

function FrontOrbit() {
  const [from, to] = FRONT_RIM
  return (
    <svg className="fx" viewBox="0 0 596 596" aria-hidden="true">
      <Drawn role="front" className="front-rim" d={arc(from, to)} />
      <BrushRim
        id="front-rim"
        role="front"
        from={from + 7}
        to={to + 9}
        r={283}
        swell={5}
        className="rim"
      />
      <g clipPath="url(#orbit-safe)">
        <g data-pool="ringFront" />
      </g>
    </svg>
  )
}

/** Attached to the print, in the same 475-unit square as the anchors. */
function PrintEffects({ layer, children }) {
  return (
    <svg className="fx" viewBox="0 0 475 475" aria-hidden="true">
      {layer === 'artRear' && (
        <defs>
          <clipPath id="print-safe">
            <rect x="0" y="-6" width="545" height="505" />
            <rect x="-60" y="380" width="60" height="119" />
          </clipPath>
          <clipPath id="ground-front">
            <rect x="-60" y={GROUND[1]} width="600" height="90" />
          </clipPath>
          <radialGradient id="halo">
            <stop offset="0" stopColor="var(--accent)" stopOpacity=".95" />
            <stop offset=".45" stopColor="var(--accent)" stopOpacity=".42" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>
        </defs>
      )}
      <g clipPath="url(#print-safe)">
        <g data-pool={layer} />
      </g>
      {children}
    </svg>
  )
}

function Guides({ entry }) {
  const { cheeks = [], clear = [], ...points } = anchorsOf(entry)
  return (
    <g className="guides">
      {[GROUND, ...cheeks, ...Object.values(points)].map(([x, y]) => (
        <path key={`${x}-${y}`} d={`M${x - 11} ${y}h22M${x} ${y - 11}v22`} />
      ))}
      {clear.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="26" />
      ))}
    </g>
  )
}

/** Stands in for the print inside the field while it loads, or if it can't. */
function FieldMessage({ entry, status, onRetry }) {
  return (
    <div className="field-message">
      <span className="field-emblem">
        <TypeSymbol type={entry.types[0]} />
      </span>
      <p className="field-name">{entry.name}</p>
      <p className="field-status">{status === 'error' ? copy.failed : copy.loading}</p>
      {status === 'error' && (
        <button type="button" className="btn btn--retry" onClick={onRetry}>
          <RetryIcon />
          {copy.retry}
        </button>
      )}
    </div>
  )
}

/**
 * Back to front: dots, shadow, disc, rear orbit, rear effects, print, front
 * rim. Every nested wrapper has a single owner:
 *   data-plx   pointer parallax, written by the ticker
 *   data-m     the plain name belongs to entrance and exit timelines,
 *              "-idle" to the ticker and "-fx" to the Play effect timelines
 */
export function ArtStage({ entry, status, motion, effectShown, onPlay, onRetry }) {
  const src = artUrl(entry.id)
  const ready = status === 'ready'
  // The echo's mask is inherited from here: GSAP clears inline styles on the
  // echoes themselves, and an unmasked echo would be a plain rectangle.
  const print = { '--art': `url("${src}")` }
  const fit = fitOf(src)

  // Retry disappears once pressed, so its focus goes to whatever replaces it.
  const stageRef = useRef(null)
  const retry = async () => {
    await onRetry(entry.id)
    if (document.activeElement !== document.body) return
    stageRef.current?.querySelector('.stage-button, .btn--retry')?.focus({ preventScroll: true })
  }

  return (
    <div className="stage" ref={stageRef}>
      <div data-box="dots">
        <div data-m="dots">
          <div className="halftone" data-plx="dots" />
        </div>
      </div>

      <div data-box="shadow">
        <div data-m="shadow">
          <div data-m="shadow-idle">
            <div className="ground" data-m="shadow-fx" />
          </div>
        </div>
      </div>

      <div data-box="disc">
        <span className="field-anchor" data-m="anchor" />
        <div data-plx="disc">
          <div className="disc" data-m="field">
            <svg viewBox="45 45 506 506" aria-hidden="true">
              <path d={arc(192, 318, 237)} />
              <path d={arc(6, 98, 237)} />
              <path d={arc(122, 156, 229)} />
            </svg>
          </div>
        </div>
      </div>

      <div data-box="orbit">
        <div data-plx="orbit">
          <div data-m="orbit">
            <div data-m="orbit-fx">
              <RearOrbit entry={entry} corner={fit.corner} />
            </div>
          </div>
        </div>
      </div>

      <div data-box="art">
        <div data-plx="art">
          <div data-m="art">
            <div data-m="art-idle">
              <div data-m="art-fx">
                <div className="print" style={print}>
                  <PrintEffects layer="artRear" />
                  {ready ? (
                    <div className="figure" style={{ transform: fit.poster }}>
                      {entry.effect.kind === 'shadow' && canEcho && (
                        <>
                          <div className="echo" data-m="echo" />
                          <div className="echo echo--accent" data-m="echo" />
                        </>
                      )}
                      <img
                        className="art"
                        src={src}
                        alt={entry.alt}
                        crossOrigin={artwork.crossOrigin ?? undefined}
                        width="475"
                        height="475"
                        decoding="sync"
                        draggable="false"
                      />
                    </div>
                  ) : (
                    <FieldMessage entry={entry} status={status} onRetry={retry} />
                  )}
                  <PrintEffects layer="artFront">
                    {showGuides && <Guides entry={entry} />}
                  </PrintEffects>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div data-box="orbit">
        <div data-plx="front">
          <div data-m="front-orbit">
            <FrontOrbit />
          </div>
        </div>
      </div>

      {ready && (
        <div data-box="art" className="stage-hit">
          <button
            type="button"
            className="stage-button"
            aria-label={motion ? copy.playLabel(entry) : copy.showLabel(entry)}
            aria-pressed={motion ? undefined : effectShown}
            onClick={onPlay}
          />
        </div>
      )}
    </div>
  )
}
