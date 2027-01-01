var e=`import type { ReactNode } from 'react'
import { dieAt, HEXES, kindOf, landAt, tileName, type Land, type Tile } from './land'

export const CREAM = '#F4EAD3', PAPER = '#E6D6B4', CLARET = '#6B1F33', DEEP = '#2A0F18', GOLD = '#C9A24B', INK = '#33191F', VINE = '#5E7445'
export const LAND: Record<Land, { fill: string; pale: string; dark: string }> = {
  b: { fill: '#C98B57', pale: '#E9CBA6', dark: '#6F4220' }, g: { fill: '#8DAA4C', pale: '#CFDCA5', dark: '#42551C' }, r: { fill: '#5F9BB8', pale: '#B5D5E1', dark: '#214E63' },
  y: { fill: '#E3B53B', pale: '#F5DF9C', dark: '#6E5208' }, c: { fill: '#44664A', pale: '#A6BDA2', dark: '#1C3322' }, m: { fill: '#8E8C8B', pale: '#CFCCC8', dark: '#3D3B3B' },
}
export const GOOD = ['#8C2F52', '#7F97A8', '#4F6FB5', '#D0632F', '#8A6338', '#DDA52B'] as const
const R3 = Math.sqrt(3)
export const HEX = (s: number) => [0, 1, 2, 3, 4, 5].map((i) => \`\${(s * Math.sin((i * Math.PI) / 3)).toFixed(1)},\${(-s * Math.cos((i * Math.PI) / 3)).toFixed(1)}\`).join(' ')
export const spot = (at: number, s: number) => { const { q, r } = HEXES[at]!; return [R3 * s * (q + r / 2), 1.5 * s * r] as const }

/** Line drawings in a box of 60 x 60 around 0,0. */
const BUILDING: ReactNode[] = [
  <g key="0"><path d="M-22 22 V-8 L0 -24 L22 -8 V22Z" /><path d="M-10 22 V2 H10 V22 M-10 12 H10" fill="none" /></g>,
  <g key="1"><path d="M-24 -14 H8 L22 -4 L18 4 L4 -2 H-24Z" /><path d="M-6 -2 L-14 24 H-4 L4 -2" /></g>,
  <g key="2"><path d="M-20 24 V4 L-4 -8 V-16 L4 -24 L12 -16 V-8 L22 4 V24Z" /><path d="M4 -34 V-22 M-1 -29 H9 M-2 24 V12 Q3 4 8 12 V24" fill="none" /></g>,
  <g key="3"><path d="M-22 -4 V22 H22 V-4" /><path d="M-26 -4 L-20 -20 H20 L26 -4 Q19 6 13 -4 Q6 6 0 -4 Q-6 6 -13 -4 Q-19 6 -26 -4Z" /></g>,
  <g key="4"><path d="M-26 -14 V20 M-26 12 H26 M26 20 V2 Q26 -4 18 -4 H-26" fill="none" /><rect x="-22" y="-14" width="16" height="9" rx="4" /></g>,
  <g key="5"><circle r="22" /><circle r="15" fill="none" /><path d="M6 -7 Q-6 -12 -6 -4 Q-6 0 0 0 Q6 1 6 5 Q6 12 -6 7 M0 -12 V12" fill="none" /></g>,
  <g key="6"><path d="M-26 -8 L0 -24 L26 -8Z" /><path d="M-26 22 H26 M-18 -8 V22 M-6 -8 V22 M6 -8 V22 M18 -8 V22" fill="none" /></g>,
  <g key="7"><path d="M-12 24 L-9 -8 H9 L12 24Z" /><path d="M-15 -8 V-22 H-8 V-16 H-3 V-22 H3 V-16 H8 V-22 H15 V-8Z" /><path d="M0 0 V8" fill="none" /></g>,
]
const ANIMAL: ReactNode[] = [
  <g key="0"><path d="M-24 6 Q-14 24 6 22 Q24 20 22 4 Q14 8 8 2 Q14 -8 6 -16 Q-6 -22 -11 -11 L-24 -8 L-12 -4 Q-10 2 -24 6Z" /><circle cx="-2" cy="-10" r="1.6" /></g>,
  <g key="1"><path d="M-10 -10 Q-26 -30 -28 -8 Q-24 -16 -14 -4 M10 -10 Q26 -30 28 -8 Q24 -16 14 -4" fill="none" /><path d="M-13 -6 Q0 -16 13 -6 L8 14 Q0 22 -8 14Z" /><path d="M-3 18 L0 30 L3 18 M-6 0 v2 M6 0 v2" fill="none" /></g>,
  <g key="2"><path d="M-14 -14 Q-26 -16 -24 -26 M14 -14 Q26 -16 24 -26" fill="none" /><path d="M-14 -14 Q0 -20 14 -14 L26 -8 L14 -4 L11 10 Q12 22 0 22 Q-12 22 -11 10 L-14 -4 L-26 -8Z" /><path d="M-9 10 Q0 6 9 10 M-4 15 v1 M4 15 v1 M-6 -4 v2 M6 -4 v2" fill="none" /></g>,
  <g key="3"><path d="M-14 -10 L-20 -24 L-6 -16 Q0 -18 6 -16 L20 -24 L14 -10 Q20 4 10 12 Q8 20 0 20 Q-8 20 -10 12 Q-20 4 -14 -10Z" /><path d="M-10 14 Q-18 12 -16 4 M10 14 Q18 12 16 4 M-3 14 v1 M3 14 v1 M-6 -2 v2 M6 -2 v2" fill="none" /></g>,
]
export const Icon = ({ tile }: { tile: Tile }) => {
  const k = kindOf(tile), n = Number(tile.slice(1))
  return k === 'b' ? BUILDING[n] : k === 'g' ? ANIMAL[Number(tile[1])] : k === 'c' ? <g><path d="M-26 24 V-10 H-20 V-18 H-14 V-10 H-8 V-20 H8 V-10 H14 V-18 H20 V-10 H26 V24Z" /><path d="M-6 24 V12 Q0 4 6 12 V24 M0 -20 V-32 L11 -28 L0 -24" fill="none" /></g>
    : k === 'm' ? <g><path d="M-26 22 L-10 -12 L0 2 L8 -16 L26 22Z" /><path d="M-8 22 V8 H8 V22 M-8 8 L8 22" fill="none" /></g> : k === 'r' ? <g><path d="M-26 8 H26 L18 22 H-18Z" /><path d="M0 8 V-26 M2 -22 Q22 -14 18 2 H2Z M-3 -18 Q-16 -8 -16 2 H-3Z" /></g>
      : <g><path d="M0 -14 Q-12 -22 -26 -16 V16 Q-12 10 0 18 Q12 10 26 16 V-16 Q12 -22 0 -14Z" /></g>
}
/** A six-sided tile centred on 0,0. */
export const Hex = ({ tile, s = 30 }: { tile: Tile; s?: number }) => {
  const k = kindOf(tile), c = LAND[k]
  return (
    <g transform={\`scale(\${s / 30})\`}><title>{tileName(tile)}</title>
      <polygon points={HEX(29)} fill="#000" opacity=".3" transform="translate(1 2)" /><polygon points={HEX(29)} fill={c.fill} stroke={CREAM} strokeWidth="2" /><polygon points={HEX(24.5)} fill="none" stroke={c.dark} strokeWidth="1" opacity=".55" />
      <g transform={\`translate(0 \${k === 'g' ? -3 : 0}) scale(\${k === 'g' ? 0.5 : 0.58})\`} fill={CREAM} stroke={c.dark} strokeWidth="3.6" strokeLinejoin="round" strokeLinecap="round"><Icon tile={tile} /></g>
      {k === 'y' && <text y="5.5" textAnchor="middle" fontSize="15" fontWeight="800" fill={c.dark} fontFamily="var(--font-body)">{tile.slice(1)}</text>}
      {k === 'g' && <g transform="translate(11 13)"><circle r="7.5" fill={c.dark} /><text y="4" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#fff" fontFamily="var(--font-body)">{tile[2]}</text></g>}
    </g>
  )
}
const WARES: ReactNode[] = [
  <path key="0" d="M-3 -16 H3 V-7 Q8 -4 8 2 V15 H-8 V2 Q-8 -4 -3 -7Z" />, <path key="1" d="M-6 -12 H6 L3 -7 Q14 2 11 14 H-11 Q-14 2 -3 -7Z" />, <g key="2"><rect x="-13" y="-9" width="26" height="20" rx="3" /><path d="M-13 -2 H13 M-13 5 H13" fill="none" /></g>,
  <path key="3" d="M4 -14 Q-2 -12 0 -8 Q-12 -6 -12 6 Q-6 16 10 12 Q0 8 6 -4 Q6 -9 3 -9" />, <g key="4"><circle cx="-7" cy="7" r="7" /><circle cx="7" cy="7" r="7" /><circle cy="-5" r="7" /></g>, <path key="5" d="M0 -14 L12 -7 V7 L0 14 L-12 7 V-7Z" />,
]
/** A goods tile on 0,0. The number is the die that sells it. */
export const Ware = ({ good, s = 20, n }: { good: number; s?: number; n?: number }) => (
  <g transform={\`scale(\${s / 20})\`}><rect x="-19" y="-18" width="38" height="38" rx="7" fill="#000" opacity=".3" /><rect x="-20" y="-20" width="38" height="38" rx="7" fill={GOOD[good]} stroke={CREAM} strokeWidth="2" /><g transform="translate(-1 -1) scale(.85)" fill={CREAM} stroke="#0005" strokeWidth="2" strokeLinejoin="round">{WARES[good]}</g>
    <g transform="translate(12 12)"><circle r="8" fill={CREAM} stroke={INK} strokeWidth="1.2" /><text y="4.2" textAnchor="middle" fontSize="12" fontWeight="800" fill={INK} fontFamily="var(--font-body)">{good + 1}</text></g>
    {n !== undefined && n > 1 && <g transform="translate(-14 -14)"><circle r="9" fill={CLARET} stroke={CREAM} strokeWidth="1.5" /><text y="4.5" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff" fontFamily="var(--font-body)">{n}</text></g>}
  </g>
)
export const Worker = () => <g stroke={INK} strokeWidth="1.6" strokeLinejoin="round"><path d="M-11 13 Q-11 -1 0 -2 Q11 -1 11 13Z" fill="#E7C08A" /><circle cy="-6" r="6" fill="#E7C08A" /><path d="M-10 -8 Q0 -13 10 -8 M-6 -9 Q-5 -16 0 -16 Q5 -16 6 -9" fill={VINE} /></g>
export const Silver = () => <g><circle r="12" fill="#C9CDD2" stroke="#6b7078" strokeWidth="1.8" /><path d="M0 -7 L2 -2 L7 -2 L3 1.5 L4.5 7 L0 4 L-4.5 7 L-3 1.5 L-7 -2 L-2 -2Z" fill="#6b7078" /></g>
export const Star = () => <path d="M0 -12 L3.5 -4 L12 -3.5 L5.5 2 L7.6 10 L0 5.6 L-7.6 10 L-5.5 2 L-12 -3.5 L-3.5 -4Z" fill={GOLD} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />

/** An estate of 37 spaces around 0,0. */
export function Estate({ estate, land, s, fresh, children }: { estate: number; land: readonly (Tile | null)[]; s: number; fresh?: number | null; children?: ReactNode }) {
  return (
    <g>
      {HEXES.map((_, at) => {
        const [x, y] = spot(at, s), t = land[at]
        if (t) return <g key={at} transform={\`translate(\${x} \${y})\`}><g className={fresh === at ? 'pop' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><Hex tile={t} s={s} /></g></g>
        const c = LAND[landAt(estate, at)]
        return <g key={at} transform={\`translate(\${x} \${y})\`}><polygon points={HEX(s * 0.965)} fill={c.pale} stroke={c.fill} strokeWidth={s * 0.09} /><text y={s * 0.3} textAnchor="middle" fontSize={s * 0.82} fontWeight="800" fill={c.dark} opacity=".8" fontFamily="var(--font-body)">{dieAt(estate, at)}</text></g>
      })}
      {children}
    </g>
  )
}
/** A vine with grapes, used as an ornament. */
export const Vine = ({ flip }: { flip?: boolean }) => <g transform={flip ? 'scale(-1 1)' : undefined} fill="none" stroke={VINE} strokeWidth="3" strokeLinecap="round"><path d="M0 0 Q30 -20 60 -4 T120 -8" /><path d="M34 -10 Q38 -28 54 -26 Q52 -10 34 -10Z M78 -4 Q86 12 102 6 Q96 -8 78 -4Z" fill={VINE} />{[[64, 8], [72, 8], [60, 15], [68, 15], [76, 15], [64, 22], [72, 22], [68, 29]].map(([x, y]) => <circle key={\`\${x}\${y}\`} cx={x} cy={y} r="4.6" fill={CLARET} stroke="none" />)}</g>
`;export{e as default};