var e=`import { Mark } from '../../kit/ui'
import { colourOf, type PlayerView } from '../../../shared/protocol'
import { AREAS, CITIES } from './map'
import { plantOf, type Burns, type Fuel } from './plants'

export const MINT = '#CFE0CC', BOARD = '#1B2422', DEEP = '#0F1615', BRASS = '#D9A441', CREAM = '#F6EFDC', RED = '#D6402B', TEAL = '#2C4A44', GLOW = '#FFD873'
export const TINT = ['#CBDFCB', '#E3DDB4', '#B8D6D3', '#E8CFAF', '#C7CFE3', '#DFC2BB'] as const
export const FUEL: Record<Fuel, string> = { coal: '#7B5236', oil: '#3E4650', garbage: '#C9A31B', uranium: '#CF3F34' }
export const FUEL_NAME: Record<Fuel, string> = { coal: 'Coal', oil: 'Oil', garbage: 'Garbage', uranium: 'Uranium' }

/** One token of a resource, about 26 across, centred on 0,0. */
export function Token({ of, r = 13, empty }: { of: Fuel; r?: number; empty?: boolean }) {
  const k = r / 13
  if (empty) return <circle r={r * 0.42} fill="none" stroke={FUEL[of]} strokeWidth={1.6 * k} opacity=".55" />
  return <g transform={\`scale(\${k})\`} stroke={DEEP} strokeWidth="1.6" strokeLinejoin="round">{
    of === 'coal' ? <><path d="M-12 5 L-9 -7 L1 -12 L11 -5 L12 6 L3 12 L-7 11Z" fill={FUEL.coal} /><path d="M-9 -7 L0 -3 L11 -5 M0 -3 L-2 11" fill="none" stroke="#C79A74" /></>
    : of === 'oil' ? <><rect x="-9.5" y="-12" width="19" height="24" rx="4" fill={FUEL.oil} /><path d="M-9.5 -4 H9.5 M-9.5 4 H9.5" stroke="#AEB9C4" /><path d="M0 -3.4 Q4.4 2 0 4 Q-4.4 2 0 -3.4Z" fill="#AEB9C4" stroke="none" /></>
    : of === 'garbage' ? <><path d="M-10 11 Q-15 -3 -3 -6 L-6 -12 L0 -9 L6 -12 L3 -6 Q15 -3 10 11Z" fill={FUEL.garbage} /><path d="M-5 5 L0 -1 L5 5" fill="none" stroke="#6B5608" strokeWidth="2.2" /></>
    : <><circle r="12.5" fill={FUEL.uranium} />{[0, 120, 240].map((a) => <path key={a} d="M0 0 L-5.4 -9.4 A10.8 10.8 0 0 1 5.4 -9.4Z" fill={GLOW} stroke="none" transform={\`rotate(\${a})\`} />)}<circle r="2.6" fill={DEEP} stroke="none" /></>
  }</g>
}
const fuels = (b: Burns, n: number): Fuel[][] => (b === 'none' ? [] : Array.from({ length: n }, () => (b === 'hybrid' ? ['coal', 'oil'] : [b]) as Fuel[]))
export const House = ({ fill = BRASS, k = 1 }: { fill?: string; k?: number }) => <path transform={\`scale(\${k})\`} d="M-10 10 V-2 L0 -11 L10 -2 V10Z" fill={fill} stroke={DEEP} strokeWidth="1.8" strokeLinejoin="round" />

/** A small picture of the works behind a plant. */
function Works({ burns }: { burns: Burns }) {
  const wall = { coal: '#8A6248', oil: '#56616D', hybrid: '#6F6157', garbage: '#8F8038', uranium: '#9A5048', none: '#4F8A7C' }[burns]
  if (burns === 'none') return <g stroke={DEEP} strokeWidth="2"><path d="M-3 26 L-1.5 -6 H1.5 L3 26Z" fill={CREAM} />{[10, 130, 250].map((a) => <path key={a} d="M0 0 Q7 -12 2 -29 Q-5 -13 0 0Z" fill={CREAM} transform={\`translate(0 -7) rotate(\${a})\`} />)}<circle cy="-7" r="3.5" fill={BRASS} /><path d="M17 26 L18 6 H20 L21 26Z" fill={CREAM} />{[40, 160, 280].map((a) => <path key={a} d="M0 0 Q4 -8 1 -17 Q-3 -8 0 0Z" fill={CREAM} transform={\`translate(19 6) rotate(\${a})\`} strokeWidth="1.5" />)}</g>
  if (burns === 'uranium') return <g stroke={DEEP} strokeWidth="2"><path d="M-27 26 Q-18 4 -22 -18 H-2 Q-6 4 3 26Z" fill={CREAM} /><path d="M-21 -20 q5 -11 12 -4 q7 -8 9 4" fill="#FFFFFF" opacity=".9" strokeWidth="1.5" /><path d="M5 26 V8 A11 11 0 0 1 27 8 V26Z" fill={wall} /><circle cx="16" cy="10" r="4" fill={GLOW} strokeWidth="1.5" /></g>
  return <g stroke={DEEP} strokeWidth="2" strokeLinejoin="round"><path d="M-27 26 V2 L-15 -7 V2 L-3 -7 V2 L9 -7 V26Z" fill={wall} /><path d="M11 26 L13 -22 H21 L23 26Z" fill={burns === 'garbage' ? '#B8AE8E' : '#B6563E'} /><path d="M12.4 -10 H21.6" stroke={CREAM} strokeWidth="4" /><path d="M17 -24 q-6 -7 2 -10 q9 -2 8 -8" fill="none" stroke="#F0EBDD" strokeWidth="4" strokeLinecap="round" />{[-22, -12, -2].map((x) => <rect key={x} x={x} y="10" width="6" height="8" fill={GLOW} strokeWidth="1.2" />)}</g>
}
/** A power plant, 120 x 96, centred on 0,0. */
export function PlantCard({ no, on, dim }: { no: number; on?: boolean; dim?: boolean }) {
  const p = plantOf(no), need = fuels(p.burns, p.needs)
  return (
    <g opacity={dim ? 0.62 : 1}>
      <rect x="-60" y="-48" width="120" height="96" rx="9" fill={MINT} stroke={on ? GLOW : DEEP} strokeWidth={on ? 6 : 2.5} />
      <rect x="-60" y="18" width="120" height="30" rx="9" fill={TEAL} /><rect x="-60" y="18" width="120" height="12" fill={TEAL} />
      <text x="-53" y="-21" fontSize="28" fontWeight="800" fill={BOARD} fontFamily="var(--font-display)">{no}</text>
      <g transform="translate(26 -12) scale(1.02)"><Works burns={p.burns} /></g>
      {need.map((f, i) => <g key={i} transform={\`translate(\${-45 + i * 21} 33)\`}>{f.length > 1 ? <><g transform="translate(-4 0)"><Token of="coal" r={8} /></g><g transform="translate(4 0)"><Token of="oil" r={8} /></g></> : <Token of={f[0]!} r={10} />}</g>)}
      {!need.length && <text x="-52" y="39" fontSize="15" fontWeight="700" fill={CREAM} fontFamily="var(--font-body)">Wind</text>}
      <path d="M15 33 H24 M20 28 L25 33 L20 38" stroke={GLOW} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <g transform="translate(43 33)"><House k={1.25} /><text y="8" textAnchor="middle" fontSize="16" fontWeight="800" fill={BOARD} fontFamily="var(--font-body)">{p.cities}</text></g>
    </g>
  )
}
export const Step3Card = () => <g><rect x="-60" y="-48" width="120" height="96" rx="9" fill={RED} stroke={DEEP} strokeWidth="2.5" /><text y="-4" textAnchor="middle" fontSize="27" fontWeight="800" fill={CREAM} fontFamily="var(--font-display)">Step 3</text><path d="M-30 20 H30" stroke={GLOW} strokeWidth="6" strokeLinecap="round" strokeDasharray="1 14" /></g>
/** A player's house: a signal lamp in their colour, with their symbol. */
export const Lamp = ({ p, r = 15, lit }: { p: PlayerView; r?: number; lit?: boolean }) => { const { hex } = colourOf(p.colour); return <g>{lit && <circle r={r * 1.9} fill={hex} opacity=".45" className="glow" />}<circle r={r} fill={hex} stroke={lit ? GLOW : DEEP} strokeWidth={r * 0.17} /><Mark colour={p.colour} r={r * 0.62} fill={DEEP} /></g> }

interface Edge { x: number; y: number; next: number }
/** The plate of enamel round every city: all that is nearer to it than to any other. \`next\` says which city lies across each edge. */
export const PLATES: Edge[][] = CITIES.map(([, , cx, cy], i) => {
  let shape: Edge[] = [{ x: -60, y: -40, next: -1 }, { x: 930, y: -40, next: -1 }, { x: 930, y: 850, next: -1 }, { x: -60, y: 850, next: -1 }]
  CITIES.forEach(([, , ox, oy], j) => {
    if (i === j) return
    const side = (p: Edge) => (p.x - (cx + ox) / 2) * (ox - cx) + (p.y - (cy + oy) / 2) * (oy - cy)
    const out: Edge[] = []
    shape.forEach((a, k) => {
      const b = shape[(k + 1) % shape.length]!, da = side(a), db = side(b), t = da / (da - db), cut = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
      if (da <= 0) out.push(a)
      if (da <= 0 && db > 0) out.push({ ...cut, next: j })
      if (da > 0 && db <= 0) out.push({ ...cut, next: a.next })
    })
    shape = out
  })
  return shape
})
export const areaName = (a: number) => AREAS[a]!
`;export{e as default};