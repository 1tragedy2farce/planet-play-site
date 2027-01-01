var e=`import { memo, type ReactNode } from 'react'
import { BUS, DOCKS, hasStop, PLACES, RIVER, TAXI, UNDERGROUND, type Way } from './city'
import type { Ticket } from './engine'

export const NIGHT = '#1C2A33'
export const SLATE = '#2C4452'
export const FOG = '#8FA3A8'
export const AMBER = '#E0AA45'
export const CREAM = '#F3ECD9'
export const GREEN = '#4FAE8A'
export const RED = '#D4513F'
export const SEA = '#6DB6D6'
export const TICKET: Record<Ticket, { name: string; fill: string; ink: string }> = { taxi: { name: 'Taxi', fill: AMBER, ink: NIGHT }, bus: { name: 'Bus', fill: GREEN, ink: NIGHT }, underground: { name: 'Underground', fill: RED, ink: '#fff' }, black: { name: 'Black', fill: '#0c1216', ink: '#fff' } }
export const spot = (at: number) => { const [x, y] = PLACES[at - 1]!; return { x, y } }
const line = (stops: readonly number[]) => \`M\${stops.map((s) => PLACES[s - 1]!.join(' ')).join('L')}\`
/** The path of one trip, for lighting it up. */
export const trail = (from: number, to: number, way: Way, past: readonly number[]) => {
  const u = way === 'underground' ? UNDERGROUND.find((l) => (l.from === from && l.to === to) || (l.from === to && l.to === from)) : undefined
  return u ? \`M\${PLACES[from - 1]!.join(' ')}Q\${u.bend.join(' ')} \${PLACES[to - 1]!.join(' ')}\` : line([from, ...past, to])
}
const STREETS = TAXI.map((e) => line(e)).join('')
const ROUTES_BUS = BUS.map((e) => line(e)).join('')
const TUBES = UNDERGROUND.map((u) => trail(u.from, u.to, 'underground', [])).join('')
const WATER = \`M\${RIVER.map((p) => p.join(' ')).join('L')}\`

/** One stop with its number: green when the bus stops, a red plate for the underground, blue for the landing stage. */
export function Stop({ at, r = 17 }: { at: number; r?: number }) {
  const [bus, tube, dock] = [hasStop(at, 'bus'), hasStop(at, 'underground'), DOCKS.includes(at)]
  const { x, y } = spot(at)
  return (
    <g transform={\`translate(\${x} \${y})\`}>
      {dock && <circle r={r + 6} fill="none" stroke={SEA} strokeWidth="4" strokeDasharray="6 4" />}
      <circle r={r} fill={tube ? RED : CREAM} stroke={bus ? GREEN : AMBER} strokeWidth="5" />{tube && <circle r={r - 2.500} fill="none" stroke={NIGHT} strokeWidth="1.500" />}
      <text y={r * 0.34} textAnchor="middle" fontSize={at > 99 ? r * 0.93 : r * 1.06} fontWeight="800" fill={tube ? '#fff' : NIGHT} style={{ fontFamily: 'var(--font-body)' }}>{at}</text>
    </g>
  )
}
/** The whole city, 1400 by 800. */
export const City = memo(function City({ fog = true, id }: { fog?: boolean; id: string }) {
  return (
    <g>
      <defs>
        <pattern id={\`\${id}-b\`} width="64" height="52" patternUnits="userSpaceOnUse" patternTransform="rotate(-9)"><rect width="64" height="52" fill="#263a45" /><path d="M5 5 H28 V22 H5Z M36 5 H58 V30 H36Z M5 30 H28 V46 H5Z M36 37 H58 V46 H36Z" fill="#2f4652" /></pattern>
        <radialGradient id={\`\${id}-f\`}><stop stopColor="#c9d6d8" stopOpacity=".34" /><stop offset="1" stopColor="#c9d6d8" stopOpacity="0" /></radialGradient>
      </defs>
      <rect x="-400" y="-400" width="2200" height="1600" fill={\`url(#\${id}-b)\`} />
      <path d={WATER} fill="none" stroke="#0f1a21" strokeWidth="54" strokeLinejoin="round" /><path d={WATER} fill="none" stroke="#35677a" strokeWidth="42" strokeLinejoin="round" /><path d={WATER} fill="none" stroke={SEA} strokeWidth="3.500" strokeDasharray="22 40 8 60" opacity=".7" transform="translate(0 -9)" /><path d={WATER} fill="none" stroke={SEA} strokeWidth="3" strokeDasharray="12 52 30 44" opacity=".5" transform="translate(0 9)" />
      {fog && [[180, 300, 330, 120], [620, 440, 420, 110], [1080, 250, 360, 130], [1180, 650, 330, 120], [430, 690, 380, 100], [820, 90, 340, 90]].map(([x, y, a, b]) => <ellipse key={x} cx={x} cy={y} rx={a} ry={b} fill={\`url(#\${id}-f)\`} />)}
      <path d={TUBES} fill="none" stroke={NIGHT} strokeWidth="10" /><path d={TUBES} fill="none" stroke={RED} strokeWidth="6" strokeDasharray="15 8" />
      <g strokeLinejoin="round" strokeLinecap="round" fill="none"><path d={STREETS} stroke={NIGHT} strokeWidth="11" /><path d={ROUTES_BUS} stroke={NIGHT} strokeWidth="11" /><path d={STREETS} stroke={AMBER} strokeWidth="7.500" /><path d={ROUTES_BUS} stroke={GREEN} strokeWidth="4" /></g>
      {PLACES.map((_, i) => <Stop key={i} at={i + 1} />)}
    </g>
  )
})
const S = { stroke: NIGHT, strokeWidth: 2.2, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
/** Hat, Pipe, Lamp, Whistle, Umbrella: about 26 units across. */
const TOOLS: ReactNode[] = [
  <g key="h" {...S}><path d="M-8 4 V-4 Q-8 -11 0 -11 Q8 -11 8 -4 V4Z" fill="#6b5138" /><path d="M-8 1 H8" strokeWidth="3.500" /><path d="M-14 4 Q0 11 14 4 Q12 1 8 2 L-8 2 Q-12 1 -14 4Z" fill="#6b5138" /></g>,
  <g key="p" {...S}><path d="M13 -8 Q3 -8 0 2 L-1 4" fill="none" strokeWidth="4.500" /><path d="M-12 -2 H0 V5 Q0 11 -6 11 Q-12 11 -12 5Z" fill="#8a4a2b" /><path d="M-8 -6 q-3 -3 0 -6 M-3 -7 q-3 -2 0 -5" fill="none" strokeWidth="1.800" /></g>,
  <g key="l" {...S}><path d="M-5 -8 Q-5 -13 0 -13 Q5 -13 5 -8" fill="none" /><path d="M-8 -8 H8 L10 10 H-10Z" fill="#ffd36b" /><path d="M-11 11 H11 M0 -4 Q5 2 0 7 Q-5 2 0 -4Z" fill="#e2762c" /></g>,
  <g key="w" {...S}><path d="M-2 -6 H13 V0 H8" fill="#b9c4c8" /><circle cx="-3" cy="3" r="9" fill="#b9c4c8" /><circle cx="-3" cy="3" r="3.200" fill={NIGHT} /><path d="M-12 -4 L-14 -10" /></g>,
  <g key="u" {...S}><path d="M0 -11 V9 Q0 13 4 13 Q7 13 7 9" fill="none" strokeWidth="2.800" /><path d="M-13 2 Q-12 -11 0 -11 Q12 -11 13 2 Q9 -2 6.500 2 Q3 -2 0 2 Q-3 -2 -6.500 2 Q-9 -2 -13 2Z" fill="#7b3f61" /></g>,
]
export const Tool = ({ pawn }: { pawn: number }) => <>{TOOLS[pawn]}</>
/** A round badge with the pawn's symbol, radius 20. */
export const Badge = ({ pawn, ring }: { pawn: number | 'x'; ring: string }) => <g><circle r="20" fill={pawn === 'x' ? '#0c1216' : CREAM} stroke={ring} strokeWidth="5" />{pawn === 'x' ? <path d="M-8 -9 L8 9 M8 -9 L-8 9" stroke="#fff" strokeWidth="5.500" strokeLinecap="round" /> : <Tool pawn={pawn} />}</g>
/** The badge on a pin, with its point on 0,0, so that the number of the stop stays visible. */
export const Pin = ({ pawn, ring }: { pawn: number | 'x'; ring: string }) => <g><path d="M0 -13 L-14 -29 H14Z" fill={ring} stroke={NIGHT} strokeWidth="2" /><g transform="translate(0 -40)"><circle r="23.500" fill={NIGHT} /><Badge pawn={pawn} ring={ring} /></g></g>
/** A ticket, 60 by 40, centred on 0,0. */
export const Slip = ({ ticket, children }: { ticket: Ticket; children?: ReactNode }) => {
  const t = TICKET[ticket]
  return <g><path d="M-28 -18 H28 V-6 a6 6 0 0 0 0 12 V18 H-28 V6 a6 6 0 0 0 0 -12Z" fill={t.fill} stroke={ticket === 'black' ? FOG : NIGHT} strokeWidth="2" /><text y="9" textAnchor="middle" fontSize="25" fontWeight="800" fill={t.ink} style={{ fontFamily: 'var(--font-body)' }}>{children ?? { taxi: 'T', bus: 'B', underground: 'U', black: '?' }[ticket]}</text></g>
}
`;export{e as default};