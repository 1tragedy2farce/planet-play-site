var e=`import { memo, type ReactNode } from 'react'
import type { PlayerView } from '../../../shared/protocol'
import { Counter, Glide } from '../../kit/ui'
import type { EventCard } from './engine'
import { DISEASES, LINES, TOWNS, type Disease } from './islands'

export const INK = '#12302E', TILE = '#174743', PAPER = '#F8F1DE', FEVER = '#D9473C', MINT = '#BFE3D3', SEA = '#9CCBC8', LINE = '#2F6461', BRASS = '#C89A45'
export const PAINT: Record<Disease, string> = { teal: '#1E9C93', gold: '#F0B429', plum: '#8A56B8', rose: '#E0587E' }
const LAND: Record<Disease, string> = { teal: '#D3EBDD', gold: '#FBE9B5', plum: '#E6D8F0', rose: '#FBD9DC' }
const SIGN: Record<Disease, ReactNode> = { teal: <circle r="5" />, gold: <path d="M0 -6 L6 5 H-6Z" />, plum: <path d="M-6 -2.500 H6 V2.500 H-6Z" />, rose: <path d="M-5.500 -5.500 L5.500 5.500 M5.500 -5.500 L-5.500 5.500" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" /> }
/** A disease cube, 24 wide, centred on 0,0. Every colour has its own sign. */
export const Cube = ({ d, s = 1 }: { d: Disease; s?: number }) => <g transform={\`scale(\${s})\`}><rect x="-12" y="-12" width="24" height="24" rx="5" fill={PAINT[d]} stroke={INK} strokeWidth="2.500" /><g fill="#fff">{SIGN[d]}</g></g>
/** The research station: a small ward with a lit lamp over the door. */
export const Station = ({ s = 1 }: { s?: number }) => <g transform={\`scale(\${s})\`} stroke={INK} strokeWidth="2.500" strokeLinejoin="round"><path d="M-17 13 V-5 L0 -17 L17 -5 V13Z" fill="#fff" /><path d="M-21 -4 L0 -19 L21 -4" fill="none" stroke={FEVER} strokeWidth="5" strokeLinecap="round" /><path d="M-5 13 V3 H5 V13Z" fill={LINE} /><circle cy="-5" r="3.500" fill="#FFD25E" strokeWidth="1.500" /></g>
/** A flask for each cure: empty, full, or sealed with a ribbon once the disease is eradicated. */
export const Flask = ({ d, state }: { d: Disease; state: 'open' | 'cured' | 'gone' }) => (
  <g strokeLinejoin="round" strokeWidth="4" stroke={state === 'open' ? MINT : INK}>
    <path d="M-9 -34 H9 V-12 L26 20 Q30 32 18 32 H-18 Q-30 32 -26 20 L-9 -12Z" fill={state === 'open' ? 'none' : '#fff'} strokeDasharray={state === 'open' ? '6 6' : undefined} />
    {state !== 'open' && <path d="M-16 4 H16 L24 21 Q27 29 17 29 H-17 Q-27 29 -24 21Z" fill={PAINT[d]} stroke="none" />}
    <path d="M-13 -36 H13" strokeWidth="7" strokeLinecap="round" />
    <g transform="translate(0 17) scale(1.25)" fill="#fff" stroke="none" opacity={state === 'open' ? 0.75 : 1}>{SIGN[d]}</g>
    {state === 'gone' && <g transform="translate(20 -14)"><circle r="13" fill={FEVER} strokeWidth="3" /><path d="M-6 0 L-1 5 L7 -5" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></g>}
  </g>
)
const PIC: Record<EventCard, ReactNode> = {
  flight: <><path d="M-26 6 L20 -12 Q30 -14 28 -6 L-22 14Z" fill="#fff" /><path d="M-4 -3 L-14 -24 L-6 -24 L10 -8 M0 6 L-2 24 L6 22 L12 1" fill={FEVER} /></>,
  calm: <><circle r="22" fill="#28456B" /><path d="M6 -14 A15 15 0 1 0 14 8 A12 12 0 0 1 6 -14Z" fill="#FFE39A" /></>,
  hardy: <><circle cy="-8" r="11" fill="#F2C79A" /><path d="M-22 22 Q-22 4 0 4 Q22 4 22 22Z" fill={PAINT.teal} /><path d="M-11 -11 Q0 -26 11 -11Z" fill={BRASS} /></>,
  forecast: <><path d="M-5 -24 H5 V6 A11 11 0 1 1 -5 6Z" fill="#fff" /><path d="M-1.500 -8 H1.500 V8 H-1.500Z" fill={FEVER} stroke={FEVER} /><circle cy="14" r="6" fill={FEVER} stroke="none" /></>,
  grant: <Station s={1.15} />,
}
export const EventPicture = ({ e }: { e: EventCard }) => <g stroke={INK} strokeWidth="3" strokeLinejoin="round">{PIC[e]}</g>
const inside = LINES.filter(([a, b]) => TOWNS[a]!.colour === TOWNS[b]!.colour && Math.hypot(TOWNS[a]!.x - TOWNS[b]!.x, TOWNS[a]!.y - TOWNS[b]!.y) < 150)
/** The islands and the lines between them. They never change, so they are drawn only once. */
const Chart = memo(function Chart() {
  const shape = (w: number, paint: (d: Disease) => string) => <g strokeLinecap="round" strokeWidth={w}>{inside.map(([a, b]) => <path key={\`\${a}-\${b}\`} d={\`M\${TOWNS[a]!.x} \${TOWNS[a]!.y} L\${TOWNS[b]!.x} \${TOWNS[b]!.y}\`} stroke={paint(TOWNS[a]!.colour)} />)}{TOWNS.map((t, i) => <path key={i} d={\`M\${t.x} \${t.y} h.1\`} strokeWidth={w + 14 - (i % 3) * 8} stroke={paint(t.colour)} />)}</g>
  return (
    <g>
      <rect x="-40" y="-40" width="1180" height="910" fill={SEA} />
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={\`M-40 \${i * 84 - 6} \${'q22 -11 44 0 t44 0 '.repeat(14)}\`} fill="none" stroke="#fff" strokeWidth="2.500" opacity=".3" />)}
      {shape(92, () => '#C5E3DD')}{shape(76, () => LINE)}{shape(70, (d) => LAND[d])}
      <g fill="none" stroke={LINE} strokeWidth="4">{LINES.map(([a, b]) => <path key={\`\${a}-\${b}\`} d={\`M\${TOWNS[a]!.x} \${TOWNS[a]!.y} L\${TOWNS[b]!.x} \${TOWNS[b]!.y}\`} strokeDasharray={TOWNS[a]!.colour === TOWNS[b]!.colour ? undefined : '3 9'} strokeLinecap="round" />)}</g>
    </g>
  )
})
const PLACE = [[-29, -25], [29, -25], [-29, 3], [29, 3]] as const
interface MapProps { cubes: number[][]; stations: number[]; at: Record<string, number>; order: string[]; who: (id: string) => PlayerView; active?: string | null; news?: { town: number; outbreak: boolean; safe: boolean; cubes: number }[]; turn?: number; pick?: number | null; can?: Set<number> | null; names?: 'all' | 'none' }
/** The whole archipelago with everything on it, on 1160 x 890, seen from -30,-32. */
export function Isles({ cubes, stations, at, order, who, active, news = [], turn = 0, pick = null, can = null, names = 'all' }: MapProps) {
  const big = names === 'none'
  return (
    <g>
      <Chart />
      {TOWNS.map((t, i) => {
        const here = news.filter((n) => n.town === i), burst = here.some((n) => n.outbreak), sick = here.some((n) => n.cubes > 0)
        const piles = DISEASES.flatMap((d, k) => (cubes[i]![k] ? [{ d, n: cubes[i]![k]! }] : []))
        return (
          <g key={i} transform={\`translate(\${t.x} \${t.y})\`}>
            {burst && <g key={\`b\${turn}\`} className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><path d={Array.from({ length: 24 }, (_, k) => { const r = k % 2 ? 36 : 54, a = k * Math.PI / 12; return \`\${k ? 'L' : 'M'}\${(Math.cos(a) * r).toFixed(1)} \${(Math.sin(a) * r).toFixed(1)}\` }).join(' ') + 'Z'} fill={FEVER} opacity=".85" /></g>}
            {sick && !burst && <circle key={\`s\${turn}\`} className="glow" r="40" fill="none" stroke={FEVER} strokeWidth="6" />}
            {pick === i && <circle r={big ? 34 : 30} fill="#fff" stroke={FEVER} strokeWidth="9" />}
            {can?.has(i) && pick !== i && <circle r={big ? 26 : 23} fill="none" stroke={FEVER} strokeWidth="5" strokeDasharray="8 6" />}
            <circle r={big ? 16 : 13} fill={PAINT[t.colour]} stroke={INK} strokeWidth="3.500" /><circle r="4.500" fill="#fff" />
            {stations.includes(i) && <g transform={\`translate(0 \${big ? -20 : -17})\`}><Station s={big ? 1.25 : 1} /></g>}
            {piles.map(({ d, n }, k) => <g key={d} transform={\`translate(\${PLACE[k]![0]} \${PLACE[k]![1]})\`}>{Array.from({ length: n }, (_, j) => <g key={j} transform={\`translate(\${PLACE[k]![0] < 0 ? -j * 9 : j * 9} \${-j * 5})\`}><Cube d={d} s={big ? 1.2 : 1.04} /></g>)}</g>)}
            {names === 'all' && <text y="32" textAnchor="middle" fontSize="18.500" fontWeight="700" fill={INK} stroke={PAPER} strokeWidth="4.500" paintOrder="stroke" strokeLinejoin="round">{t.name}</text>}
          </g>
        )
      })}
      {order.map((id) => { const t = TOWNS[at[id]!]!, l = order.filter((o) => at[o] === at[id]), k = l.indexOf(id); return <Glide key={id} x={t.x + (k - (l.length - 1) / 2) * 34} y={t.y - (stations.includes(at[id]!) ? 54 : 38)}><g>{active === id && <circle className="glow" r="27" fill="none" stroke="#fff" strokeWidth="7" />}<Counter p={who(id)} r={big ? 26 : 20} fill={PAPER} /></g></Glide> })}
    </g>
  )
}
/** The signature of the game: every outbreak is one more point on the patient's fever curve. */
export function Curve({ n, w = 290, h = 128 }: { n: number; w?: number; h?: number }) {
  const y = [0, 0.1, 0.06, 0.24, 0.38, 0.33, 0.58, 0.78, 1], px = (i: number) => 34 + (i * (w - 52)) / 8, py = (i: number) => h - 26 - y[i]! * (h - 46)
  return (
    <g>
      <rect width={w} height={h} rx="8" fill={PAPER} stroke={INK} strokeWidth="3" />
      {Array.from({ length: 9 }, (_, i) => <g key={i}><path d={\`M\${px(i)} 12 V\${h - 24}\`} stroke={i === 8 ? FEVER : '#9DBDB5'} strokeWidth={i === 8 ? 3 : 1.500} /><text x={px(i)} y={h - 6} textAnchor="middle" fontSize="17" fontWeight="700" fill={i <= n ? FEVER : INK} opacity={i <= n ? 1 : 0.6}>{i}</text></g>)}
      {[0, 1, 2, 3].map((i) => <path key={i} d={\`M24 \${20 + i * ((h - 46) / 3)} H\${w - 10}\`} stroke="#9DBDB5" strokeWidth="1.500" />)}
      <path d={Array.from({ length: n + 1 }, (_, i) => \`\${i ? 'L' : 'M'}\${px(i)} \${py(i)}\`).join(' ')} fill="none" stroke={FEVER} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
      {Array.from({ length: n + 1 }, (_, i) => <circle key={i} cx={px(i)} cy={py(i)} r={i === n ? 8 : 5} fill={FEVER} stroke={PAPER} strokeWidth="2.500" />)}
    </g>
  )
}
`;export{e as default};