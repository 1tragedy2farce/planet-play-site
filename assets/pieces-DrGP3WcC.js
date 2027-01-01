var e=`import { memo } from 'react'
import { colourOf, type ColourId } from '../../../shared/protocol'
import { Mark } from '../../kit/ui'
import { NAME, TILES, type Feature } from './tiles'

export const TEAL = '#2F7F74', TERRA = '#C75B39', CREAM = '#F0D9A0', NIGHT = '#0E2430', GOLD = '#E3B04B', WATER = '#2F6FA8', BLUE = '#16394A'
const wire = { stroke: GOLD, strokeWidth: 2.6, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const MID = [[0, -50], [50, 0], [0, 50], [-50, 0]] as const
const HALF = [[-25, -50], [25, -50], [50, -25], [50, 25], [25, 50], [-25, 50], [-50, 25], [-50, -25]] as const
const spin = ([x, y]: readonly [number, number], n: number): [number, number] => { let a = x, b = y; for (let i = 0; i < n; i++) [a, b] = [-b, a]; return [a, b] }

/** The four shapes of a city on a tile, each drawn once and then turned: outline, houses, and places for a knight and a coat of arms. */
const CITY = {
  one: { d: 'M-50 -50 C-10 -14 10 -14 50 -50Z', houses: [[-22, -41], [20, -42], [0, -33]], stand: [0, -37], arms: [0, -38] },
  corner: { d: 'M50 -50 Q5 5 -50 50 V-50Z', houses: [[-36, -36], [-12, -36], [14, -40], [-36, -10], [-38, 16], [-14, -13]], stand: [-15, -15], arms: [-36, -34] },
  band: { d: 'M-50 -50 Q0 -14 50 -50 V50 Q0 14 -50 50Z', houses: [[-36, -18], [-36, 14], [-13, 2], [13, -8], [36, 16], [36, -18]], stand: [4, 0], arms: [-32, 0] },
  three: { d: 'M-50 50 V-50 H50 V50 C10 14 -10 14 -50 50Z', houses: [[-36, -32], [-10, -36], [16, -34], [38, -20], [-36, 2], [36, 12], [-12, -8], [14, -6]], stand: [4, -14], arms: [-33, -28] },
  all: { d: 'M-50 -50 H50 V50 H-50Z', houses: [[-34, -34], [-8, -38], [20, -34], [38, -8], [-36, -4], [-34, 26], [-8, 36], [20, 30], [40, 20]], stand: [6, 2], arms: [-20, -14] },
} as const
function cityOf(at: number[]) {
  if (at.length === 4) return { ...CITY.all, n: 0 }
  if (at.length === 3) return { ...CITY.three, n: ([0, 1, 2, 3].find((i) => !at.includes(i))! + 2) % 4 }
  if (at.length === 1) return { ...CITY.one, n: at[0]! }
  if ((at[0]! + 2) % 4 === at[1]) return { ...CITY.band, n: at[0] === 1 ? 0 : 1 }
  return { ...CITY.corner, n: at.includes(0) && at.includes(3) ? 0 : (Math.min(...at) + 1) % 4 }
}
const curve = (a: number, b: number) => { const [p, q] = [MID[a]!, MID[b]!]; return (a + 2) % 4 === b ? \`M\${p[0]} \${p[1]} L\${q[0]} \${q[1]}\` : \`M\${p[0]} \${p[1]} Q0 0 \${q[0]} \${q[1]}\` }
/** Where a road with one open end stops: at a gate, a monastery or a crossing. */
const stop = (a: number, name: string): [number, number] => { const [x, y] = MID[a]!, k = name === 'S' || name === 'T' ? 0.42 : name === 'city and road' ? -0.42 : name === 'monastery and road' ? 0.5 : 0; return [x * k, y * k] }
const church = (name: string): [number, number] => (name === 'monastery and road' ? [-14, -2] : [0, -2])
const plant = (name: string): [number, number] => ({ E: [22, 22], H: [0, 30], I: [-30, -2], M: [30, 32], N: [30, 32], R: [0, 38], U: [30, 24], V: [28, -30] } as Record<string, [number, number]>)[name] ?? [0, 0]

/** Where a meeple stands on a feature, before the tile is turned. */
function spotOf(f: Feature, name: string): [number, number] {
  if (f.kind === 'monastery') { const [x, y] = church(name); return [x, y + 6] }
  if (f.kind === 'garden') return plant(name)
  if (f.kind === 'city') { const c = cityOf(f.at); return spin(c.stand, c.n) }
  if (f.kind === 'road') { if (f.at.length === 1) { const [x, y] = MID[f.at[0]!]!; return [x * 0.66, y * 0.66] } const [p, q] = f.at.map((a) => MID[a]!) as [[number, number], [number, number]]; return [(p[0] + q[0]) / 4, (p[1] + q[1]) / 4] }
  if (f.at.length === 8) return [32, -32]
  const flat = f.at.length === 2 && ![1, 7].includes(Math.abs(f.at[0]! - f.at[1]!))
  if (flat || f.at.length === 1) { const [x, y] = HALF[f.at[0]!]!; return f.at.length === 1 ? [x * 1.3, y * 0.82] : Math.abs(x) === 50 ? [x * 0.76, y * 0.6] : [x * 0.6, y * 0.76] }
  const k = f.at.length === 6 ? 1.5 : f.at.length === 2 && f.at[0]! >> 1 === f.at[1]! >> 1 ? 0.76 : 0.92
  return [f.at.reduce((n, a) => n + HALF[a]![0], 0) / f.at.length * k, f.at.reduce((n, a) => n + HALF[a]![1], 0) / f.at.length * k]
}
/** Where a meeple stands on a tile as it lies on the table, from the middle, on a tile 100 wide. */
export const anchor = (t: number, turns: number, feature: number) => { const [x, y] = spin(spotOf(TILES[t]!.features[feature]!, NAME[t]!), turns); return { x, y } }

const House = ({ x, y, n }: { x: number; y: number; n: number }) => <g transform={\`translate(\${x} \${y}) rotate(\${-90 * n})\`} strokeWidth="1.200" stroke={NIGHT} strokeLinejoin="round"><path d="M-7 7 V0 L0 -7 L7 0 V7Z" fill="#F7E7C4" /><path d="M-9 1 L0 -9 L9 1 L0 -4Z" fill="#8E2F1C" /><path d="M-2 7 V2.500 H2 V7" fill={BLUE} /></g>
const Tuft = ({ x, y }: { x: number; y: number }) => <path d={\`M\${x - 4} \${y} l2 -6 l2 6 l2 -6 l2 6\`} fill="none" stroke="#8CC9A6" strokeWidth="1.600" strokeLinecap="round" strokeLinejoin="round" />
/** One land tile, 100 by 100 around 0,0, the way it is printed. Enamel in gold wire. */
export const Land = memo(function Land({ t, turns = 0 }: { t: number; turns?: number }) {
  const tile = TILES[t]!, name = NAME[t]!, l = tile.features, roads = l.filter((f) => f.kind === 'road'), many = roads.length > 2 || name === 'X', w = tile.river
  const road = roads.map((f) => { if (f.at.length === 2) return curve(f.at[0]!, f.at[1]!); const [x, y] = MID[f.at[0]!]!, [a, b] = stop(f.at[0]!, name); return \`M\${x} \${y} L\${a} \${b}\` }).join(' ')
  const river = !w ? '' : w.length === 1 ? 'M0 50 Q-10 26 0 0' : name === 'monastery and road' ? 'M0 -50 C6 -26 28 -20 26 0 S6 26 0 50' : (w[0]! + 2) % 4 === w[1] ? (w[0] === 0 ? 'M0 -50 C10 -22 -10 22 0 50' : 'M-50 0 C-22 9 22 -9 50 0') : curve(w[0]!, w[1]!)
  const garden = l.some((f) => f.kind === 'garden'), [gx, gy] = plant(name), [cx, cy] = church(name)
  return (
    <g transform={\`rotate(\${turns * 90})\`}>
      <rect x="-50" y="-50" width="100" height="100" fill={TEAL} />
      <path d="M-50 -20 Q-20 -34 12 -24 T50 -30 V-6 Q20 4 -10 -4 T-50 4Z M-50 34 Q-14 22 16 32 T50 26 V44 Q20 50 -10 44 T-50 50Z" fill="#3A9384" opacity=".7" />
      {[[-38, -8], [38, 40], [-30, 42], [40, -14], [-8, 24], [14, -18]].map(([x, y]) => <Tuft key={x} x={x!} y={y!} />)}
      {river && <><path d={river} fill="none" stroke={GOLD} strokeWidth="19" /><path d={river} fill="none" stroke={WATER} strokeWidth="14.500" /><path d={river} fill="none" stroke="#A9D6E8" strokeWidth="1.800" strokeDasharray="7 6" /></>}
      {w?.length === 1 && <><ellipse cy="-6" rx={name === 'lake' ? 27 : 14} ry={name === 'lake' ? 20 : 11} fill={WATER} {...wire} />{name === 'lake' ? <path d="M-14 -8 q4 -4 8 0 t8 0 t8 0 M-8 0 q4 -4 8 0 t8 0" fill="none" stroke="#A9D6E8" strokeWidth="1.800" /> : <path d="M-18 -10 L-10 -26 L0 -18 L10 -28 L19 -9 L10 -13 L0 -9 L-10 -14Z" fill="#B9C4BE" {...wire} />}</>}
      {road && <><path d={road} fill="none" stroke={GOLD} strokeWidth="13" /><path d={road} fill="none" stroke={CREAM} strokeWidth="8.500" /></>}
      {many && <g><circle r="11" fill={CREAM} {...wire} /><circle r="4.500" fill={WATER} {...wire} strokeWidth="1.600" /></g>}
      {l.map((f, i) => { if (f.kind !== 'city') return null; const c = cityOf(f.at); return <g key={i} transform={\`rotate(\${c.n * 90})\`}><path d={c.d} fill={TERRA} {...wire} strokeWidth="3.600" /><path d={c.d} fill="#fff" opacity=".1" transform="scale(.93)" />{c.houses.map(([x, y]) => (f.shield && Math.hypot(x - c.arms[0], y - c.arms[1]) < 16 ? null : <House key={\`\${x}.\${y}\`} x={x} y={y} n={0} />))}{f.shield && <g transform={\`translate(\${c.arms[0]} \${c.arms[1]})\`}><path d="M-10 -11 H10 V0 Q10 9 0 14 Q-10 9 -10 0Z" fill={BLUE} {...wire} /><path d="M-10 -1 L0 -7 L10 -1 V4 L0 -2 L-10 4Z" fill="#fff" /></g>}</g> })}
      {l.some((f) => f.kind === 'monastery') && <g transform={\`translate(\${cx} \${cy}) scale(\${name === 'monastery and road' ? 0.8 : 1})\`} {...wire}><circle r="26" fill="#1F5F5A" /><path d="M-17 15 V-3 H6 V15Z" fill="#F7E7C4" /><path d="M-20 -2 L-14 -13 H3 L9 -2Z" fill="#6B4A8C" /><path d="M5 15 V-13 H17 V15Z" fill="#F7E7C4" /><path d="M3 -12 L11 -25 L19 -12Z" fill="#6B4A8C" /><path d="M-9 15 V7 a3.500 3.500 0 0 1 7 0 V15 M9 -4 h4" fill={BLUE} strokeWidth="1.800" /></g>}
      {garden && <g transform={\`translate(\${gx} \${gy})\`} {...wire} strokeWidth="1.800"><circle r="11" fill="#1F5F5A" />{[0, 72, 144, 216, 288].map((a) => <circle key={a} transform={\`rotate(\${a})\`} cy="-5.500" r="3.600" fill="#E58FA8" />)}<circle r="3" fill={CREAM} /></g>}
      <rect x="-49" y="-49" width="98" height="98" fill="none" stroke={GOLD} strokeWidth="1.800" opacity=".75" />
    </g>
  )
})
/** A meeple in the player's colour, with the player's sign. Farmers lie down, the abbot wears a miter. About 34 high. */
export function Meeple({ colour, lying, abbot }: { colour: ColourId; lying?: boolean; abbot?: boolean }) {
  const { hex } = colourOf(colour)
  return <g transform={lying ? 'rotate(90)' : undefined}><path d="M-13 15 Q-15 -2 -6 -5 A8 8 0 1 1 6 -5 Q15 -2 13 15Z" fill={hex} stroke="#fff" strokeWidth="6" strokeLinejoin="round" /><path d="M-13 15 Q-15 -2 -6 -5 A8 8 0 1 1 6 -5 Q15 -2 13 15Z" fill={hex} stroke={NIGHT} strokeWidth="2.600" strokeLinejoin="round" />{abbot && <path d="M-7.500 -12 Q-8 -21 0 -27 Q8 -21 7.500 -12Z M0 -25 V-13" fill={CREAM} stroke={NIGHT} strokeWidth="2.200" strokeLinejoin="round" />}<g transform="translate(0 6)"><Mark colour={colour} r={6.5} fill={NIGHT} /></g></g>
}
/** The space the tiles take up, in tiles. */
export function extent(keys: string[], ring = 0) { const l = keys.map((k) => k.split(',').map(Number) as [number, number]), xs = l.map((p) => p[0]), ys = l.map((p) => p[1]), x = Math.min(...xs) - ring, y = Math.min(...ys) - ring; return { x, y, w: Math.max(...xs) + ring + 1 - x, h: Math.max(...ys) + ring + 1 - y } }
`;export{e as default};