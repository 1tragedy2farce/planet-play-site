var e=`import type { ReactNode } from 'react'
import type { Plot, Weather } from './engine'
import { COLOURS, POND, SHAPES, xy, type Colour, type Improvement, type Key, type Objective } from './garden'

export const INDIGO = '#1F3354', RED = '#C8452F', RICE = '#F3E7CC', CELADON = '#7FA8A3', INK = '#16202E', GOLD = '#D9A441'
export const SOIL: Record<Colour, string> = { green: '#8DB35C', yellow: '#EBC352', pink: '#EBA9A6' }
export const CANE: Record<Colour, string> = { green: '#3E7D45', yellow: '#B97F18', pink: '#B9476B' }
const ln = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
/** From the middle of a plot to a corner. */
export const R = 60
const DX = R * Math.sqrt(3), DY = R * 1.5
export const spot = (k: Key) => { const [q, r] = xy(k); return { x: DX * (q + r / 2), y: DY * r } }
export const hexagon = (r: number) => \`M\${[0, 1, 2, 3, 4, 5].map((i) => \`\${(r * Math.sin((i * Math.PI) / 3)).toFixed(1)} \${(-r * Math.cos((i * Math.PI) / 3)).toFixed(1)}\`).join(' L')}Z\`
/** Both ends of the edge between two neighbors. */
export function ends(e: string) { const [a, b] = e.split('|').map((k) => spot(k)) as [{ x: number; y: number }, { x: number; y: number }], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, px = (-(b.y - a.y) / DX) * (R / 2), py = ((b.x - a.x) / DX) * (R / 2); return { x1: mx - px, y1: my - py, x2: mx + px, y2: my + py, mx, my } }
/** The space the garden takes up, with a ring of free places around it. */
export function frame(keys: Key[], ring: number) {
  const l = [POND, ...keys].map(spot), xs = l.map((p) => p.x), ys = l.map((p) => p.y), mx = DX * (ring + 0.55), my = DY * ring + R + 6
  const x = Math.min(...xs) - mx, y = Math.min(...ys) - my
  return { x, y, w: Math.max(...xs) + mx - x, h: Math.max(...ys) + my - y }
}
const Print = ({ c }: { c: Colour }) => c === 'green' ? <path d="M-34 -14 l4 -9 l4 9 M20 -28 l4 -9 l4 9 M30 14 l4 -9 l4 9 M-36 22 l4 -9 l4 9 M2 40 l4 -9 l4 9" fill="none" stroke="#5E8A3B" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /> : c === 'yellow' ? <path d="M-38 -10 q8 -6 16 0 M18 -30 q8 -6 16 0 M24 12 q8 -6 16 0 M-38 24 q8 -6 16 0 M-2 42 q8 -6 16 0" fill="none" stroke="#C2932A" strokeWidth="3.6" strokeLinecap="round" /> : <g fill="#D0697A">{[[-34, -14], [24, -30], [34, 12], [-34, 24], [4, 42]].map(([x, y]) => <g key={\`\${x}\`} transform={\`translate(\${x} \${y})\`}>{[0, 72, 144, 216, 288].map((t) => <circle key={t} transform={\`rotate(\${t})\`} cy="-3.600" r="2.600" />)}</g>)}</g>
/** A cane of bamboo, one joint for each section, growing up from 0,0. */
export const Cane = ({ c, n, h = 21 }: { c: Colour; n: number; h?: number }) => <g {...ln} strokeWidth="2.600">{Array.from({ length: n }, (_, i) => <g key={i} transform={\`translate(0 \${-i * h})\`}><rect x="-6.500" y={-h} width="13" height={h} rx="3.500" fill={CANE[c]} /><path d={\`M-2.500 \${-h + 5} V-5\`} stroke="#fff" strokeWidth="2.200" opacity=".5" />{i % 2 === 0 ? <path d={\`M7 \${-h + 7} q13 -11 20 -3 q-10 6 -20 3Z\`} fill={CANE[c]} strokeWidth="2" /> : <path d={\`M-7 \${-h + 9} q-13 -11 -19 -2 q10 6 19 2Z\`} fill={CANE[c]} strokeWidth="2" />}</g>)}</g>
/** An Improvement chip, r 15, centred. */
export const Chip = ({ kind }: { kind: Improvement }) => <g {...ln} strokeWidth="2.600"><circle r="16" fill={RICE} />{kind === 'enclosure' ? <path d="M-9 8 V-6 M0 8 V-6 M9 8 V-6 M-12 -2 H12 M-12 4 H12" stroke={RED} strokeWidth="3.200" /> : kind === 'fertilizer' ? <><path d="M-9 9 Q-12 -1 -5 -4 H5 Q12 -1 9 9Z" fill="#9A6A3A" /><path d="M0 -4 V-11 M0 -8 q5 -5 8 -3 M0 -7 q-5 -5 -8 -3" stroke="#3E7D45" /></> : <><path d="M0 -11 Q10 2 0 10 Q-10 2 0 -11Z" fill="#3F7FA8" /></>}</g>
/** One plot with everything that grows and stands on it, except the panda and the gardener. */
export function Field({ plot, dry, fresh }: { plot: Plot; dry?: boolean; fresh?: boolean }) {
  return (
    <g>
      <path d={hexagon(R - 3)} fill={SOIL[plot.colour]} stroke={INK} strokeWidth="4" strokeLinejoin="round" /><Print c={plot.colour} />
      {dry && <path d={hexagon(R - 6)} fill="#CDB48A" opacity=".62" />}{dry && <path d="M-20 34 l8 -10 l-4 -9 M22 -12 l9 6 l-3 10" fill="none" stroke="#8a6d43" strokeWidth="2.600" />}
      {plot.built && <g transform="translate(-28 -20)"><Chip kind={plot.built} /></g>}
      <g key={plot.height} className={fresh ? 'pop' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'bottom' }}><g transform="translate(2 38)"><Cane c={plot.colour} n={plot.height} /></g></g>
    </g>
  )
}
export const Pond = () => <g><path d={hexagon(R - 3)} fill="#3F7FA8" stroke={INK} strokeWidth="4" strokeLinejoin="round" /><path d="M-38 -10 q9 -9 19 0 t19 0 t19 0 t19 0 M-26 -30 q9 -9 18 0 t18 0 t18 0 M-30 28 q9 -9 18 0 t18 0 t18 0" fill="none" stroke="#BFE0E4" strokeWidth="3.600" strokeLinecap="round" /><path d="M-24 8 q12 -11 26 0 q-14 11 -26 0 l-9 -7 v14Z" fill={RED} {...ln} strokeWidth="2.200" /><ellipse cx="22" cy="12" rx="13" ry="7" fill="#5E8A3B" {...ln} strokeWidth="2.200" /></g>
/** Water in its wooden channel. */
export const Channel = ({ e, glow }: { e: string; glow?: boolean }) => { const p = ends(e), d = \`M\${p.x1} \${p.y1} L\${p.x2} \${p.y2}\`; return <g strokeLinecap="round"><path d={d} stroke={INK} strokeWidth="17" /><path d={d} stroke={glow ? '#fff' : '#3F7FA8'} strokeWidth="10.500" /><path d={d} stroke="#BFE0E4" strokeWidth="2.600" strokeDasharray="8 9" /></g> }
/** The panda, sitting on 0,0, about 60 high. */
export const Panda = () => <g {...ln}><path d="M-22 0 Q-28 -26 0 -28 Q28 -26 22 0Z" fill="#fff" /><path d="M-24 -20 Q-34 -6 -22 0 H-10 Q-10 -14 -20 -22Z M24 -20 Q34 -6 22 0 H10 Q10 -14 20 -22Z" fill={INK} /><circle cx="-16" cy="-56" r="7" fill={INK} /><circle cx="16" cy="-56" r="7" fill={INK} /><path d="M0 -60 Q23 -60 23 -41 Q21 -24 0 -24 Q-21 -24 -23 -41 Q-23 -60 0 -60Z" fill="#fff" /><ellipse cx="-9" cy="-42" rx="5" ry="6.500" transform="rotate(20 -9 -42)" fill={INK} /><ellipse cx="9" cy="-42" rx="5" ry="6.500" transform="rotate(-20 9 -42)" fill={INK} /><circle cx="-8.500" cy="-43" r="1.600" fill="#fff" stroke="none" /><circle cx="8.500" cy="-43" r="1.600" fill="#fff" stroke="none" /><path d="M-3 -35 H3 L0 -32Z M0 -32 q-3 5 -7 2 M0 -32 q3 5 7 2" fill={INK} strokeWidth="2" /></g>
/** The gardener with his straw hat, standing on 0,0, about 70 high. */
export const Gardener = () => <g {...ln}><path d="M24 2 V-54 M17 -54 h14 M17 -54 v-8 M24 -54 v-8 M31 -54 v-8" fill="none" strokeWidth="3.400" /><path d="M-17 0 L-12 -34 Q0 -42 12 -34 L17 0Z" fill={INDIGO} /><path d="M-12 -34 L4 -14 M12 -34 L-2 -20 M-14 -14 H15" stroke={RICE} strokeWidth="3" /><path d="M10 -30 L23 -24" strokeWidth="6" stroke={INDIGO} /><circle cy="-46" r="10" fill="#F0CDA4" /><path d="M-24 -48 L0 -70 L24 -48 Q0 -42 -24 -48Z" fill={GOLD} /><path d="M-3 -43 h6" strokeWidth="2" /></g>
export const Sky = ({ w }: { w: Weather | null }) => {
  const cloud = <path d="M-30 14 Q-42 12 -38 0 Q-34 -10 -24 -8 Q-20 -24 -2 -22 Q12 -22 16 -10 Q34 -12 34 2 Q34 14 22 14Z" fill={RICE} />
  return <g {...ln}>{w === 'sun' ? <><circle r="18" fill={RED} />{Array.from({ length: 12 }, (_, i) => <path key={i} transform={\`rotate(\${i * 30})\`} d="M0 -25 V-36" stroke={RED} strokeWidth="5" />)}</> : w === 'rain' ? <><g transform="translate(0 -10)">{cloud}</g><path d="M-22 12 l-6 17 M-6 12 l-6 17 M10 12 l-6 17 M26 12 l-6 17" stroke="#3F7FA8" strokeWidth="5" /></> : w === 'wind' ? <path d="M-36 -12 H14 q16 0 14 -13 q-3 -11 -14 -6 M-36 4 H28 M-36 20 H6 q15 0 13 12 q-3 9 -12 5" fill="none" strokeWidth="6" stroke={INDIGO} /> : w === 'storm' ? <><g transform="translate(0 -10)">{cloud}</g><path d="M4 2 L-12 18 H0 L-8 36 L16 12 H4 L12 2Z" fill={GOLD} /></> : w === 'clouds' ? <><g transform="translate(6 -10) scale(.8)">{cloud}</g><g transform="translate(-5 8)">{cloud}</g></> : <text y="18" textAnchor="middle" fontSize="52" fontWeight="800" fill={RED} stroke="none">?</text>}</g>
}
/** The five actions as woodblock signs, 80 across. */
export const Sign = ({ d }: { d: 'plots' | 'irrigation' | 'gardener' | 'panda' | 'objective' }): ReactNode => {
  switch (d) {
    case 'plots': return <g {...ln}>{([['green', -17, 10], ['yellow', 17, 10], ['pink', 0, -19]] as const).map(([c, x, y]) => <path key={c} transform={\`translate(\${x} \${y})\`} d={hexagon(19)} fill={SOIL[c]} />)}</g>
    case 'irrigation': return <g strokeLinecap="round"><path d="M-26 14 L0 -2 L26 14" fill="none" stroke={INK} strokeWidth="18" strokeLinejoin="round" /><path d="M-26 14 L0 -2 L26 14" fill="none" stroke="#5FA5CB" strokeWidth="10.500" strokeLinejoin="round" /><path d="M0 -34 Q9 -22 0 -16 Q-9 -22 0 -34Z" fill="#5FA5CB" {...ln} /></g>
    case 'gardener': return <g transform="translate(-4 34)"><Gardener /></g>
    case 'panda': return <g transform="translate(0 32)"><Panda /></g>
    case 'objective': return <g {...ln}><rect x="-27" y="-28" width="38" height="54" rx="5" fill={CELADON} transform="rotate(-10)" /><rect x="-10" y="-28" width="38" height="54" rx="5" fill={RICE} transform="rotate(7)" /><path d="M3 2 l6 8 l14 -18" fill="none" stroke={RED} strokeWidth="5" /></g>
  }
}
/** What an objective asks for, as a picture 100 by 100. */
export function Goal({ o }: { o: Objective }) {
  if (o.kind === 'plot') {
    const l = SHAPES[o.shape].map(([q, r]) => ({ x: Math.sqrt(3) * (q + r / 2), y: 1.5 * r })), x0 = (Math.min(...l.map((p) => p.x)) + Math.max(...l.map((p) => p.x))) / 2, y0 = (Math.min(...l.map((p) => p.y)) + Math.max(...l.map((p) => p.y))) / 2, s = o.shape === 'line' ? 17 : 18.5
    return <g {...ln}>{l.map((p, i) => <path key={i} d={hexagon(s)} transform={\`translate(\${(p.x - x0) * s} \${(p.y - y0) * s})\`} fill={SOIL[o.colours[i < l.length / 2 ? 0 : o.colours.length - 1]!]} />)}</g>
  }
  if (o.kind === 'panda') { const eat = COLOURS.flatMap((c) => Array.from({ length: o.eat[c] }, () => c)); return <g><g transform="translate(-20 34)"><Panda /></g>{eat.map((c, i) => <g key={i} transform={\`translate(\${20 + i * (eat.length > 2 ? 13 : 18)} \${22 - i * 3})\`}><Cane c={c} n={1} h={30} /></g>)}</g> }
  if ('group' in o) return <g>{Array.from({ length: o.group }, (_, i) => <g key={i} transform={\`translate(\${(i - (o.group - 1) / 2) * 21} 34)\`}><Cane c={o.colour} n={3} h={21} /></g>)}</g>
  return <g><g transform="translate(-16 42)"><Cane c={o.colour} n={4} h={21} /></g><g transform="translate(24 14) scale(1.100)">{o.on === 'none' ? <g><circle r="16" fill={RICE} {...ln} /><path d="M-8 8 L8 -8" {...ln} stroke={RED} strokeWidth="4.500" /></g> : <Chip kind={o.on} />}</g></g>
}
/** Waves like fish scales, for borders and the background. */
export const Scales = ({ k, a, b }: { k: string; a: string; b: string }) => <defs><pattern id={k} width="48" height="24" patternUnits="userSpaceOnUse"><rect width="48" height="24" fill={a} />{[[0, 24], [48, 24], [24, 12], [24, 36], [0, 0], [48, 0]].map(([x, y]) => <g key={\`\${x}.\${y}\`} fill={a} stroke={b} strokeWidth="1.800"><circle cx={x} cy={y} r="23" /><circle cx={x} cy={y} r="16" /><circle cx={x} cy={y} r="9" /></g>)}</pattern></defs>
`;export{e as default};