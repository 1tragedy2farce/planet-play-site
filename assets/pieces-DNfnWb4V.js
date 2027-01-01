var e=`import type { ReactNode } from 'react'
import { RIM, SPACES, TRACK_R, type Space } from './wheel'

/** Blueberry, cherry, lemon, lime, pumpkin and plum: every category is a pie of its own. */
export const FLAVOUR = ['#4A74C9', '#D43F56', '#F0BE2E', '#3FA36C', '#EC7F2F', '#8A54A8'] as const
export const DARK = ['#2C4A8C', '#8E2136', '#A67A0C', '#22663F', '#A24D10', '#553069'] as const
export const INK = '#3A1420', CREAM = '#FFF4DF', CRUST = '#D99A4E', BAKED = '#A9652B', CHERRY = '#8C1F38', TEAL = '#5CC2B6', CHROME = '#D9E4E6', GOLD = '#FFD166'

/** One picture a category, in a box of 40 centred on 0,0. */
export function Icon({ cat, fill = CREAM }: { cat: number; fill?: string }) {
  const line = { fill: 'none', stroke: fill, strokeWidth: 3.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  return [
    <g key="0"><circle r="15" {...line} /><path d="M-15 0 H15 M0 -15 Q-13 0 0 15 M0 -15 Q13 0 0 15" {...line} strokeWidth="2.8" /></g>,
    <g key="1"><path d="M-15 -13 Q0 -8 15 -13 Q17 14 0 17 Q-17 14 -15 -13Z" {...line} /><path d="M-8 -2 h4 M4 -2 h4 M-7 6 Q0 12 7 6" {...line} strokeWidth="3.2" /></g>,
    <g key="2"><path d="M-17 -8 L0 -17 L17 -8Z M-16 16 H16" {...line} /><path d="M-10 -6 V14 M0 -6 V14 M10 -6 V14" {...line} strokeWidth="4.4" /></g>,
    <g key="3"><path d="M-5 -16 H5 M-4 -16 V-5 L-14 13 Q-15 17 -11 17 H11 Q15 17 14 13 L4 -5 V-16" {...line} /><path d="M-9 7 H9" {...line} /><circle cx="2" cy="12" r="1.8" fill={fill} /></g>,
    <g key="4"><circle r="15.5" {...line} /><path d="M-15 -4 Q0 4 15 -4 M0 -15 Q-4 0 0 15" {...line} strokeWidth="2.8" /></g>,
    <path key="5" d="M0 -17 L5 -6 L17 -5 L8 3 L11 15 L0 9 L-11 15 L-8 3 L-17 -5 L-5 -6Z" {...line} />,
  ][cat]!
}

const at = (a: number, r: number) => { const t = (a * Math.PI) / 180; return \`\${(r * Math.sin(t)).toFixed(1)} \${(-r * Math.cos(t)).toFixed(1)}\` }
/** A piece of a ring, from angle a to b. */
const ring = (a: number, b: number, inner: number, outer: number) => \`M\${at(a, inner)}L\${at(a, outer)}A\${outer} \${outer} 0 \${b - a > 180 ? 1 : 0} 1 \${at(b, outer)}L\${at(b, inner)}A\${inner} \${inner} 0 \${b - a > 180 ? 1 : 0} 0 \${at(a, inner)}Z\`
const slice = (i: number, r: number) => \`M0 0L\${at(i * 60 + 2, r)}A\${r} \${r} 0 0 1 \${at(i * 60 + 58, r)}Z\`

/** A pie tin with the slices that were won. */
export function Pie({ wedges, r = 60, children }: { wedges: readonly number[]; r?: number; children?: ReactNode }) {
  return (
    <g transform={\`scale(\${r / 60})\`}>
      <circle r="60" cy="3" fill="#00000040" />
      {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={56 * Math.sin((i * Math.PI) / 12)} cy={56 * Math.cos((i * Math.PI) / 12)} r="6.5" fill={i % 2 ? CRUST : '#E5AC63'} />)}
      <circle r="54" fill={CRUST} /><circle r="48" fill="#5E3220" />
      {wedges.map((c) => <g key={c} className="pop" style={{ transformOrigin: '0 0' }}><path d={slice(c, 47)} fill={FLAVOUR[c]} /><path d={slice(c, 47)} fill="none" stroke={CREAM} strokeWidth="2.5" /><circle r="4" cx={35 * Math.sin(((c * 60 + 18) * Math.PI) / 180)} cy={-35 * Math.cos(((c * 60 + 18) * Math.PI) / 180)} fill="#ffffff66" /><circle r="3" cx={22 * Math.sin(((c * 60 + 40) * Math.PI) / 180)} cy={-22 * Math.cos(((c * 60 + 40) * Math.PI) / 180)} fill="#ffffff66" /></g>)}
      {[0, 1, 2].map((i) => <path key={i} d={\`M\${at(i * 60, 47)}L\${at(i * 60 + 180, 47)}\`} stroke="#E5AC6355" strokeWidth="2" />)}
      {children}
    </g>
  )
}
/** The crust of a whole pie, with a lattice. */
export const Lattice = ({ r = 60, id }: { r?: number; id: string }) => <g transform={\`scale(\${r / 60})\`}><clipPath id={id}><circle r="50" /></clipPath>{Array.from({ length: 24 }, (_, i) => <circle key={i} cx={56 * Math.sin((i * Math.PI) / 12)} cy={56 * Math.cos((i * Math.PI) / 12)} r="7" fill={i % 2 ? CRUST : '#E5AC63'} />)}<circle r="53" fill="#B22B41" /><g clipPath={\`url(#\${id})\`}>{[-36, -12, 12, 36].map((x) => <g key={x}><path d={\`M\${x - 40} -60 L\${x + 40} 60\`} stroke={BAKED} strokeWidth="12" /><path d={\`M\${x - 40} -61 L\${x + 40} 59\`} stroke="#E8B26C" strokeWidth="9" /></g>)}{[-36, -12, 12, 36].map((x) => <g key={x}><path d={\`M\${x + 40} -60 L\${x - 40} 60\`} stroke={BAKED} strokeWidth="12" /><path d={\`M\${x + 40} -61 L\${x - 40} 59\`} stroke="#E8B26C" strokeWidth="9" /></g>)}</g><circle r="52" fill="none" stroke="#E5AC63" strokeWidth="5" /></g>
/** A slice seen from the side. */
export const Slice = ({ cat }: { cat: number }) => <g><path d="M-46 4 L40 -18 L48 22 L-44 26Z" fill={FLAVOUR[cat]} /><path d="M-44 20 L48 16 L50 30 L-42 34Z" fill={CRUST} /><path d="M-50 6 Q-10 -26 38 -32 Q56 -28 48 -12 L-46 12Z" fill="#E8B26C" stroke={BAKED} strokeWidth="2.5" /><path d="M-22 -7 L-10 -4 M0 -15 L12 -11 M20 -22 L30 -18" stroke={BAKED} strokeWidth="3" strokeLinecap="round" /><path d="M40 -18 Q54 -18 50 30" fill="none" stroke={CRUST} strokeWidth="9" strokeLinecap="round" />{[-20, 4, 26].map((x) => <circle key={x} cx={x} cy={13 - x * 0.12} r="5" fill={DARK[cat]} />)}</g>

const HALF = 180 / RIM, IN = TRACK_R - 46, OUT = TRACK_R + 46
const Tile = ({ s }: { s: Space }) => {
  const hq = s.kind === 'headquarters'
  if (s.far < 1) return <g transform={\`translate(\${s.x} \${s.y}) rotate(\${s.angle})\`}><rect x="-38" y="-26" width="76" height="52" rx="7" fill={FLAVOUR[s.cat]} stroke={CREAM} strokeWidth="4" /><g transform={\`rotate(\${-s.angle}) scale(.8)\`}><Icon cat={s.cat} /></g></g>
  const d = hq ? ring(s.angle - HALF, s.angle + HALF, IN - 14, OUT + 12) : ring(s.angle - HALF, s.angle + HALF, IN, OUT)
  return <g><path d={d} transform="translate(500 500)" fill={s.cat < 0 ? CREAM : FLAVOUR[s.cat]} stroke={hq ? GOLD : CREAM} strokeWidth={hq ? 6 : 4} strokeLinejoin="round" /><g transform={\`translate(\${s.x} \${s.y})\`}>{s.cat < 0 ? <g stroke={CHERRY} fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M-12 8 A15 15 0 1 1 4 14" strokeWidth="5" /><path d="M-19 0 L-12 10 L-3 2" strokeWidth="5" /><circle r="3" fill={CHERRY} /></g> : <g transform={\`scale(\${hq ? 1.25 : 0.95})\`}><Icon cat={s.cat} /></g>}</g></g>
}
/** The whole wheel, 1000 by 1000. Nothing on it ever changes. */
export function Wheel() {
  return (
    <g>
      <circle cx="500" cy="506" r="492" fill="#00000055" /><circle cx="500" cy="500" r="490" fill={CHROME} /><circle cx="500" cy="500" r="482" fill="#9FB3B8" /><circle cx="500" cy="500" r="476" fill={CHROME} />
      <circle cx="500" cy="500" r={IN} fill={CREAM} />
      {[0, 1, 2, 3, 4, 5].map((i) => <g key={i} transform={\`translate(500 500) rotate(\${i * 60})\`}><path d={\`M\${at(9, 150)}L\${at(7.5, 358)}A358 358 0 0 1 \${at(52.5, 358)}L\${at(51, 150)}A150 150 0 0 0 \${at(9, 150)}Z\`} fill={FLAVOUR[i]} opacity=".16" /><g transform={\`rotate(30) translate(0 -268) rotate(\${-i * 60 - 30}) scale(1.45)\`} opacity=".95"><Slice cat={i} /></g></g>)}
      {SPACES.filter((s) => s.kind !== 'hub').sort((a, b) => Number(a.kind === 'headquarters') - Number(b.kind === 'headquarters')).map((s) => <Tile key={s.id} s={s} />)}
      <g transform="translate(500 500)"><circle r="86" fill={CREAM} /><Lattice r={82} id="sp-hub" /></g>
    </g>
  )
}
`;export{e as default};