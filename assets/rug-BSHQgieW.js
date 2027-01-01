var e=`import { memo, type ReactNode } from 'react'
import { colourOf, type PlayerView } from '../../../shared/protocol'
import { Mark } from '../../kit/ui'
import { NEUTRAL, type Public } from './engine'
import { CONTINENTS, continentOf, HIGH, LANDS, SEA, STITCHES, WIDE } from './world'

export const BRASS = '#D9A441'
export const MADDER = '#A6382E'
export const WOOL = '#F6E7C6'
export const DARK = '#2A1A14'
export const WALNUT = '#5B3A26'
const TIN = '#a9a397'
/** The size of one stitch, and of the whole rug. */
export const [SX, SY] = [14, 15.5]
export const RUG = { w: WIDE * SX, h: HIGH * SY }

const cells = LANDS.map((_, t) => STITCHES.flatMap((s, i): [number, number][] => (s === t ? [[i % WIDE, Math.floor(i / WIDE)]] : [])))
/** Moves some markers off a crowded border. In stitches. */
const NUDGE: Record<number, [number, number]> = { 2: [0, -2], 8: [-1, -1], 10: [0, 1], 13: [0, -0.7], 14: [0, 1.1], 15: [-0.5, 0.5], 16: [1, 0], 18: [0, 0.5], 21: [0, -1], 22: [1, 0.6], 23: [-0.6, 0.8], 26: [-1, 0], 27: [0, -1], 28: [0, -1], 29: [0, 0], 30: [1, 0], 36: [-1.5, -1], 37: [0, 0], 40: [-0.5, 0.5], 41: [0.5, 0.5] }
export const CENTRE: [number, number][] = cells.map((list, t) => {
  const [mx, my] = [0, 1].map((k) => list.reduce((n, c) => n + c[k]! + 0.5, 0) / list.length) as [number, number]
  const [dx, dy] = NUDGE[t] ?? [0, 0]
  return [(mx + dx) * SX, (my + dy) * SY]
})
const LABEL = ['Alaska', 'Northwest|Territory', 'Greenland', 'Alberta', 'Ontario', 'Quebec', 'Western|U.S.', 'Eastern|U.S.', 'Central|America', 'Venezuela', 'Peru', 'Brazil', 'Argentina', 'Iceland', 'Great|Britain', 'Scandinavia', 'Ukraine', 'N. Europe', 'S. Europe', 'Western|Europe', 'North|Africa', 'Egypt', 'E. Africa', 'Congo', 'South|Africa', 'Madagascar', 'Middle|East', 'Ural', 'Siberia', 'Yakutsk', 'Kamchatka', 'Irkutsk', 'Mongolia', 'Japan', 'Afghanistan', 'China', 'India', 'Siam', 'Indonesia', 'New|Guinea', 'Western|Australia', 'Eastern|Australia']
const SHAPE = cells.map((list) => {
  const has = new Set(list.map(([x, y]) => y * WIDE + x))
  return list.filter(([x, y]) => x === 0 || !has.has(y * WIDE + x - 1)).map(([x, y]) => { let n = 1; while (x + n < WIDE && has.has(y * WIDE + x + n)) n++; return \`M\${x * SX} \${y * SY}h\${n * SX}v\${SY + 0.4}h\${-n * SX}z\` }).join('')
})
/** The seams: round the coast, between territories, and between continents. */
const [COAST, SEAM, BORDER] = (() => {
  const out = ['', '', '']
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= WIDE || y >= HIGH ? -1 : STITCHES[y * WIDE + x]!)
  const kind = (a: number, b: number) => (a === b ? -1 : a < 0 || b < 0 ? 0 : continentOf[a] === continentOf[b] ? 1 : 2)
  for (let y = 0; y <= HIGH; y++) for (let x = 0; x <= WIDE; x++) {
    const side = kind(at(x - 1, y), at(x, y)), top = kind(at(x, y - 1), at(x, y))
    if (side >= 0) out[side] += \`M\${x * SX} \${y * SY}v\${SY}\`
    if (top >= 0) out[top] += \`M\${x * SX} \${y * SY}h\${SX}\`
  }
  return out as [string, string, string]
})()
/** Sea routes run between the two nearest stitches. The one over the Pacific leaves on one side and comes back on the other. */
const ROUTE = SEA.map(([a, b]) => {
  let best = { d: Infinity, p: '' }
  const wrap = a === 0 && b === 30
  for (const [ax, ay] of cells[a]!) for (const [bx, by] of cells[b]!) { const d = Math.hypot(ax + (wrap ? WIDE : 0) - bx, ay - by); if (d < best.d) best = { d, p: wrap ? \`M\${(ax + 0.5) * SX} \${(ay + 0.5) * SY}H-20 M\${(bx + 0.5) * SX} \${(by + 0.5) * SY}H\${RUG.w + 20}\` : \`M\${(ax + 0.5) * SX} \${(ay + 0.5) * SY}L\${(bx + 0.5) * SX} \${(by + 0.5) * SY}\` } }
  return best.p
}).join('')
const Cloth = memo(() => (
  <g><path d={ROUTE} stroke={WOOL} strokeWidth="5" strokeDasharray="10 9" fill="none" /></g>
))
const Seams = memo(() => (
  <g fill="none" strokeLinecap="square" style={{ pointerEvents: 'none' }}><path d={SEAM} stroke={DARK} strokeWidth="2.5" opacity=".75" /><path d={COAST} stroke={DARK} strokeWidth="4" /><path d={BORDER} stroke={DARK} strokeWidth="8" /><path d={BORDER} stroke={BRASS} strokeWidth="3.5" /></g>
))
export const hexOf = (players: PlayerView[], id: string) => (id === NEUTRAL ? TIN : id ? colourOf(players.find((p) => p.id === id)?.colour ?? 'white').hex : WOOL)
/** A toy drum that carries the number of armies. About 56 wide, centred on 0,0. */
export const Drum = ({ hex, colour, n }: { hex: string; colour?: string | undefined; n: number }) => (
  <g><path d="M-27 -13 V13 A27 10 0 0 0 27 13 V-13Z" fill={hex} stroke={DARK} strokeWidth="3.5" /><ellipse cy="-13" rx="27" ry="9.5" fill={WOOL} stroke={DARK} strokeWidth="3.5" />{colour && <g transform="translate(0 -13) scale(1.15 .8)"><Mark colour={colour} r={8.5} fill={DARK} /></g>}<text y="17.5" textAnchor="middle" fontSize={n > 99 ? 22 : 27} fontWeight="800" fill={DARK} letterSpacing="-1">{n}</text></g>
)
/** The woven map. \`glow\` marks territories, \`dim\` fades the rest. */
export function Rug({ b, players, glow = [], dim, names = 24, tint, children }: { b: Pick<Public, 'owner' | 'armies' | 'capitals'>; players: PlayerView[]; glow?: readonly number[]; dim?: boolean; names?: number; tint?: (t: number) => string; children?: ReactNode }) {
  const lit = new Set(glow)
  return (
    <g>
      <defs><pattern id="tin-weave" width={SX} height={SY} patternUnits="userSpaceOnUse"><path d={\`M1 2 L\${SX / 2} \${SY - 3} L\${SX - 1} 2\`} stroke="#000" strokeWidth="2" opacity=".11" fill="none" /><path d={\`M0 \${SY} H\${SX}\`} stroke="#fff" strokeWidth="1.5" opacity=".16" /></pattern></defs>
      <Cloth />
      {SHAPE.map((d, t) => <path key={t} d={d} style={{ fill: \`color-mix(in srgb, \${tint?.(t) ?? hexOf(players, b.owner[t]!)} 66%, \${WOOL})\`, transition: 'fill .6s' }} opacity={dim && !lit.has(t) ? 0.45 : 1} />)}
      {SHAPE.map((d, t) => <path key={t} d={d} fill="url(#tin-weave)" style={{ pointerEvents: 'none' }} />)}
      <Seams />
      {glow.map((t) => <path key={t} d={SHAPE[t]} fill="#fff" opacity=".28" style={{ pointerEvents: 'none' }} />)}
      {CENTRE.map(([x, y], t) => {
        const lines = LABEL[t]!.split('|')
        const owner = b.owner[t]!
        const home = b.capitals && Object.values(b.capitals).includes(t)
        return <g key={t} transform={\`translate(\${x} \${y})\`} style={{ pointerEvents: 'none' }}>
          {names > 0 && lines.map((l, i) => <text key={l} y={-14 - (lines.length - 1 - i) * names * 0.92} textAnchor="middle" fontSize={names} fontWeight="700" letterSpacing="-.6" fill={DARK} stroke={WOOL} strokeWidth="5" strokeOpacity=".75" strokeLinejoin="round" paintOrder="stroke">{l}</text>)}
          {home && <path d="M-34 44 V2 L-22 12 V-4 H22 V12 L34 2 V44Z" fill={BRASS} stroke={DARK} strokeWidth="3.5" />}
          {b.armies[t]! > 0 && <g transform="translate(0 16)"><g key={\`\${owner}\`} className="pop"><Drum hex={hexOf(players, owner)} colour={players.find((p) => p.id === owner)?.colour} n={b.armies[t]!} /></g></g>}
        </g>
      })}
      {children}
    </g>
  )
}
/** Where the bonus for each continent is woven into the sea. */
const PLAQUE: [number, number][] = [[104, 46], [600, 742], [745, 30], [652, 654], [985, 34], [1306, 462]]
/** Africa and Australia have little room at the sides, so their bonus gets a line of its own. */
const plaque = (name: string, bonus: number) => name === 'Africa' || name === 'Australia' ? [name, \`+\${bonus}\`] : \`\${name} +\${bonus}\`.split(/ (?=[A-Z])/)
export const Bonuses = ({ held, players }: { held: (string | null)[]; players: PlayerView[] }) => <g>{CONTINENTS.map((c, i) => <g key={c.name} transform={\`translate(\${PLAQUE[i]!.join(' ')})\`}><text textAnchor="middle" fontWeight="600" fontSize="24" fill={held[i] ? hexOf(players, held[i]!) : WOOL} stroke={DARK} strokeWidth="5" paintOrder="stroke" style={{ fontFamily: 'var(--font-display)' }}>{plaque(c.name, c.bonus).map((line, k) => <tspan key={line} x="0" dy={k ? 26 : 0}>{line}</tspan>)}</text></g>)}</g>

/** A tin soldier, 80 wide and 190 high, standing on 0,0. */
export const Soldier = ({ hex }: { hex: string }) => <g stroke={DARK} strokeWidth="4" strokeLinejoin="round"><ellipse cy="0" rx="42" ry="10" fill="#7a8a4a" /><path d="M-17 -4 V-62 H17 V-4 H3 V-50 H-3 V-4Z" fill="#f4efe2" /><path d="M-22 -60 V-118 Q0 -128 22 -118 V-60Z" fill={hex} /><path d="M-18 -112 L18 -66 M18 -112 L-18 -66" stroke="#fff" strokeWidth="7" /><path d="M22 -116 L34 -84 L26 -62 M-22 -116 L-34 -84 L-26 -62" stroke={hex} strokeWidth="13" fill="none" /><circle cy="-136" r="15" fill="#f2c9a3" /><path d="M-17 -140 V-182 Q0 -194 17 -182 V-140Z" fill={DARK} /><path d="M-17 -146 H17" stroke={BRASS} strokeWidth="6" /><path d="M36 -40 V-176" stroke="#8a5a30" strokeWidth="7" /><path d="M36 -176 V-202" stroke="#cfd4d6" strokeWidth="5" /></g>
/** The pictures on the cards. */
export const Arm = ({ arm }: { arm: number }) => arm === 0 ? <g transform="translate(0 38) scale(.42)"><Soldier hex={MADDER} /></g>
  : arm === 1 ? <g stroke={DARK} strokeWidth="4" strokeLinejoin="round"><path d="M-30 34 L-24 0 Q-26 -20 -4 -16 L8 -40 L14 -30 L34 -18 L30 -6 L16 -8 Q18 10 14 34 H4 L0 12 L-14 12 L-18 34Z" fill="#a8693a" /><path d="M8 -40 Q-8 -30 -4 -16" fill={DARK} /><path d="M-18 -14 Q-6 -2 6 -12 L4 2 H-18Z" fill={MADDER} /></g>
  : arm === 2 ? <g stroke={DARK} strokeWidth="4" strokeLinejoin="round"><path d="M-34 20 L22 -26 L34 -12 L-20 30Z" fill={BRASS} /><circle cx="-2" cy="20" r="18" fill="#a8693a" /><path d="M-2 2 V38 M-20 20 H16" /></g>
  : <g stroke={DARK} strokeWidth="4" strokeLinejoin="round"><path d="M0 -38 L10 -12 L38 -10 L16 8 L24 36 L0 20 L-24 36 L-16 8 L-38 -10 L-10 -12Z" fill={BRASS} /></g>
`;export{e as default};