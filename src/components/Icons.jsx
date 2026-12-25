import { types } from '../data/types.js'
import { emblems } from '../motion/shapes.js'

/** Original line icons and type symbols. All decorative: labels live on buttons. */

const line = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

function Icon({ size = 20, children }) {
  return (
    <svg className="icon" viewBox="0 0 20 20" width={size} height={size} aria-hidden="true">
      {children}
    </svg>
  )
}

export function IndexMark() {
  return (
    <svg className="mark" viewBox="0 0 38 38" aria-hidden="true">
      <path fill="currentColor" d="M1.500 18.200A17.500 17.500 0 0 1 36.500 18.200Z" />
      <path fill="currentColor" d="M5.500 22.200A12.300 12.300 0 0 0 30.100 22.200Z" />
      <path className="mark-accent" d="M32.200 22.200h4.700v4.700h-4.700z" />
    </svg>
  )
}

export function SparkIcon() {
  return (
    <Icon>
      <path
        fill="currentColor"
        d="M8.600 2.200C9.400 7.500 10.900 9 16.200 9.800 10.900 10.600 9.400 12.100 8.600 17.400 7.800 12.100 6.300 10.600 1 9.800 6.300 9 7.800 7.500 8.600 2.200Z"
      />
      <path
        fill="currentColor"
        d="M16.300 1.600C16.600 3.700 17.200 4.300 19.300 4.600 17.200 4.900 16.600 5.500 16.300 7.600 16 5.500 15.400 4.900 13.300 4.600 15.400 4.300 16 3.700 16.300 1.600Z"
      />
    </Icon>
  )
}

export function BookmarkIcon({ filled }) {
  return (
    <Icon>
      <path {...line} fill={filled ? 'currentColor' : 'none'} d="M5 2.900h10v14.200l-5-3.700-5 3.700z" />
    </Icon>
  )
}

export function MotionIcon({ on }) {
  return (
    <Icon>
      <circle {...line} cx="13" cy="10" r="4.600" />
      {on ? (
        <path {...line} d="M1.800 6.300h5M1.200 10h4M1.800 13.700h5" />
      ) : (
        <path {...line} d="M3.200 16.800 16.800 3.200" />
      )}
    </Icon>
  )
}

export function ArrowIcon({ back }) {
  return (
    <Icon>
      <path {...line} d={back ? 'M16.500 10h-13M8.700 4.800 3.500 10l5.200 5.200' : 'M3.500 10h13M11.300 4.800l5.200 5.200-5.200 5.200'} />
    </Icon>
  )
}

export function SearchIcon() {
  return (
    <Icon>
      <circle {...line} cx="8.800" cy="8.800" r="5.900" />
      <path {...line} d="M13.200 13.200 17.600 17.600" />
    </Icon>
  )
}

export function CloseIcon() {
  return (
    <Icon>
      <path {...line} d="M4.800 4.800 15.200 15.200M15.200 4.800 4.800 15.200" />
    </Icon>
  )
}

export function RetryIcon() {
  return (
    <Icon>
      <path {...line} d="M16.200 11.200A6.400 6.400 0 1 1 14.700 5.600M15.300 2.400v3.700h-3.700" />
    </Icon>
  )
}

const symbols = {
  electric: <path d="M9.300.900 2.900 8.600l3.900.200-1.300 5.500 6.800-8-4-.200Z" />,
  fire: (
    <path d="M8.200.700c.300 2.700 4.500 3.900 4.500 8.100 0 3.200-2.200 5.500-5.100 5.500-3 0-5.300-2.200-5.300-5.200 0-2 1-3.200 2.200-4.300.1 1.200.6 1.900 1.300 2.300C5.600 4.700 6.400 2.200 8.200.700Z" />
  ),
  water: <path d="M7.600.700c1.500 2.900 4.900 5 4.900 8.700 0 2.900-2.100 4.900-4.900 4.900S2.500 12.300 2.500 9.500C2.500 5.800 6 3.700 7.600.700Z" />,
  grass: (
    <>
      <path d="M14 1.200c.900 6.700-1.700 10.700-6.300 10.700-2.900 0-4.700-1.800-4.700-4.300C3 3.700 7.200 1.500 14 1.200Z" />
      <path className="symbol-cut" d="M1.200 14.300C3.300 10.500 6 8 9.800 5.500" />
    </>
  ),
  poison: (
    <>
      <path d="M6.600.700c1.300 2.800 4.300 4.800 4.300 8.400 0 2.900-1.900 5.200-4.700 5.200S1.500 12.200 1.500 9.300C1.500 5.700 5.200 3.600 6.600.700Z" />
      <circle cx="12.700" cy="3.400" r="1.700" />
      <circle className="symbol-hole" cx="6.300" cy="9.600" r="1.900" />
    </>
  ),
  ghost: <path d="M9.700.900C5 .500 1.200 3.500 1.200 7.800c0 3.900 3 6.600 6.600 6.600 2.800 0 5-1.300 6.200-3.700-5.300 1.100-8.500-4-4.300-9.800Z" />,
}

/** Types without a drawing of their own here wear their printed emblem, small. */
function SmallEmblem({ type }) {
  const { line: outline, detail } = emblems[types[type].emblem]
  return (
    <g className="symbol-emblem" transform="translate(7.5 7.5) scale(.126)">
      <path d={outline} />
      <path className="symbol-cut" d={detail} />
    </g>
  )
}

export function TypeSymbol({ type }) {
  return (
    <svg className="symbol" viewBox="0 0 15 15" aria-hidden="true">
      {symbols[type] ?? <SmallEmblem type={type} />}
    </svg>
  )
}
