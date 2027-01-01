var e=`import type { ReactNode } from 'react'
import { colourOf, type PlayerView } from '../../../shared/protocol'
import { Glide, Mark } from '../../kit/ui'
import { findPlayer } from '../../views'
import type { Beast, Public, Terrain, Under } from './engine'
import { CENTER, LANDINGS, SPACES } from './sea'

export const LAVA = '#E4572E'
export const SEA = '#17617A'
export const SAND = '#FBE9C0'
export const NIGHT = '#0F3B4C'
export const INK = '#0b2530'
/** Spaces are 78 wide. The middle of the island is 0,0. */
export const STEP = 78
export const spot = (n: number) => ({ x: (SPACES[n]!.x * STEP) / 2, y: SPACES[n]!.r * STEP * 0.866 })
/** The safe islands, in the order of LANDINGS. */
export const HAVENS = [{ x: -462, y: -368 }, { x: 462, y: -368 }, { x: 462, y: 368 }, { x: -462, y: 368 }]
export const HALF = { x: 545, y: 456 }
const hex = (r: number) => Array.from({ length: 6 }, (_, i) => \`\${(r * Math.sin((i * Math.PI) / 3)).toFixed(1)},\${(-r * Math.cos((i * Math.PI) / 3)).toFixed(1)}\`).join(' ')
const HEX = hex(45), LAND = hex(43)

/** One person, about 44 high, standing on 0,0. */
export const Pawn = ({ p, wet }: { p: PlayerView; wet?: boolean }) => {
  const { hex: c } = colourOf(p.colour)
  return (
    <g stroke={INK} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
      {!wet && <ellipse cy="1" rx="15" ry="5" fill="#000" opacity=".3" stroke="none" />}
      {wet ? <><path d="M-15 -8 Q-24 -22 -18 -30 M15 -8 Q24 -22 18 -30" strokeWidth="9" fill="none" /><path d="M-15 -8 Q-24 -22 -18 -30 M15 -8 Q24 -22 18 -30" stroke={c} strokeWidth="5" fill="none" /><path d="M-14 4 V-10 Q-13 -20 0 -20 Q13 -20 14 -10 V4Z" fill={c} /></> : <path d="M-14 0 Q-15 -23 0 -23 Q15 -23 14 0 Q0 5 -14 0Z" fill={c} />}
      <circle cy="-29" r="9" fill="#F6D9B8" /><path d="M-14 -31 Q-10 -36 -8 -36 Q-7 -44 0 -44 Q7 -44 8 -36 Q10 -36 14 -31 Q0 -27 -14 -31Z" fill={SAND} />
      <g stroke="none" transform="translate(0 -9)"><Mark colour={p.colour} r={8.5} fill={INK} /></g>
      {wet && <path d="M-24 4 q6 -6 12 0 t12 0 t12 0 t12 0" fill="none" stroke="#fff" strokeWidth="4" />}
    </g>
  )
}
/** A lifeboat with three seats. The front is drawn over the people in it. */
export const BoatBack = () => <g stroke={INK} strokeWidth="3"><ellipse cy="15" rx="37" ry="8" fill="#ffffff55" stroke="none" /><path d="M-36 -8 Q0 -20 36 -8 L30 6 H-30Z" fill="#7a4a24" /></g>
export const BoatFront = () => <g stroke={INK} strokeWidth="3" strokeLinejoin="round"><path d="M-38 -8 Q0 4 38 -8 Q34 14 22 17 H-22 Q-34 14 -38 -8Z" fill="#F0A03C" /><path d="M-35 0 Q0 12 35 0" stroke="#fff" strokeWidth="4.5" fill="none" /><circle r="5.5" cy="11" fill={LAVA} strokeWidth="2.4" /></g>
export const Creature = ({ kind }: { kind: Beast }) => (
  <g stroke={INK} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
    {kind === 'shark' ? <><path d="M-32 12 Q-22 -16 10 -17 Q28 -14 34 2 Q22 12 -32 12Z" fill="#8FA3AE" /><path d="M-10 -14 Q-6 -34 10 -38 Q8 -24 16 -16Z" fill="#6f8693" /><path d="M34 2 Q18 4 10 10 Q24 14 34 2Z" fill="#fff" /><path d="M14 9 l4 -5 l4 4 l4 -5 l3 3" fill="none" strokeWidth="2" /><circle cx="19" cy="-6" r="3" fill={INK} stroke="none" /><path d="M-32 12 L-42 -8 L-22 0Z" fill="#6f8693" /></>
      : kind === 'whale' ? <><path d="M-34 14 Q-36 -20 2 -21 Q34 -20 37 6 Q34 15 22 15Z" fill="#3E6FA8" /><path d="M36 5 Q18 10 -4 6 Q8 16 24 15 Q34 14 36 5Z" fill="#DCE9F2" /><path d="M-32 0 Q-46 -6 -46 -26 Q-34 -24 -32 -14 Q-28 -26 -16 -28 Q-18 -8 -32 0Z" fill="#3E6FA8" /><circle cx="17" cy="-3" r="3" fill={INK} stroke="none" /><path d="M8 -24 q-2 -12 -12 -13 M8 -24 q2 -12 12 -13" stroke="#DFF2F5" strokeWidth="4.5" fill="none" /></>
        : <><path d="M-38 12 q2 -24 14 -24 q12 0 12 24Z" fill="#7B4FA0" /><path d="M-6 12 q2 -18 11 -18 q10 0 10 18Z" fill="#7B4FA0" /><path d="M16 12 Q18 -12 10 -22 Q8 -38 26 -38 Q42 -36 42 -26 L30 -20 Q36 -4 32 12Z" fill="#7B4FA0" /><path d="M12 -30 L4 -38 M16 -36 L12 -46 M24 -38 L24 -48" stroke="#F2A65A" strokeWidth="5" /><path d="M-30 -6 l3 5 M-24 -9 l1 6 M4 -3 l2 5" stroke="#F2A65A" strokeWidth="3.5" /><circle cx="27" cy="-30" r="3.6" fill="#FFE27A" strokeWidth="2" /><path d="M42 -26 l8 3 M42 -26 l7 -5" stroke={LAVA} strokeWidth="3" /></>}
    <path d="M-42 13 q7 -6 14 0 t14 0 t14 0 t14 0 t14 0 t14 0" fill="none" stroke="#fff" strokeWidth="4" />
  </g>
)
const RISE: Record<Terrain, number> = { beach: 5, forest: 10, mountain: 15 }
/** A piece of the island. */
export const Land = ({ terrain }: { terrain: Terrain }) => {
  const up = RISE[terrain]
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <polygon points={LAND} fill={terrain === 'beach' ? '#C79A55' : terrain === 'forest' ? '#2d4a24' : '#3d332f'} stroke={INK} strokeWidth="3" />
      <g transform={\`translate(0 \${-up})\`}><polygon points={LAND} fill={terrain === 'beach' ? '#F5D68E' : terrain === 'forest' ? '#5E9440' : '#8B7466'} stroke={INK} strokeWidth="2.5" />
        {terrain === 'beach' ? <><path d="M-26 18 q8 -6 16 0 M8 26 q8 -6 16 0 M-20 -16 q6 -5 12 0" stroke="#C79A55" strokeWidth="3" fill="none" /><path d="M20 4 Q18 -10 23 -20" stroke="#8A5636" strokeWidth="5" fill="none" /><path d="M23 -20 Q12 -30 6 -20 Q16 -24 23 -20 Q22 -34 32 -34 Q28 -26 23 -20 Q36 -24 39 -14 Q30 -20 23 -20Z" fill="#4E8A4A" stroke={INK} strokeWidth="1.6" /></>
          : terrain === 'forest' ? <g stroke={INK} strokeWidth="2">{[[-20, -4], [2, -16], [22, 0], [-6, 14], [16, 24], [-26, 20]].map(([x, y]) => <path key={x} d={\`M\${x! - 11} \${y! + 6} L\${x} \${y! - 15} L\${x! + 11} \${y! + 6}Z\`} fill={x! % 4 ? '#3E7A34' : '#2f6330'} />)}</g>
            : <><path d="M-32 20 L-8 -26 L4 -8 L14 -22 L34 18 Q0 30 -32 20Z" fill="#6B564B" stroke={INK} strokeWidth="2.5" /><path d="M-8 -26 L-18 -7 L-9 -12 L-3 -4 L4 -8Z M14 -22 L7 -7 L15 -10 L22 -4Z" fill={SAND} /></>}
      </g>
    </g>
  )
}
export const rise = (t: Terrain | undefined) => (t ? RISE[t] : 0)
/** What was found, as a picture about 90 across. */
export const Find = ({ under }: { under: Under | 'message' }) => {
  if (under === 'shark' || under === 'whale') return <g transform="translate(0 8)"><Creature kind={under} /></g>
  if (under === 'boat') return <><BoatBack /><BoatFront /></>
  if (under === 'whirlpool') return <g fill="none" strokeLinecap="round"><circle r="42" fill={NIGHT} /><path d="M0 0 q14 -4 12 -14 q-6 -14 -22 -8 q-18 10 -8 28 q14 20 38 6 q18 -18 6 -40" stroke="#BDE6EE" strokeWidth="6" /><path d="M-34 -4 q2 -26 26 -32 M34 10 q-10 24 -34 24" stroke="#4fa3b8" strokeWidth="5" /></g>
  if (under === 'volcano') return <g stroke={INK} strokeWidth="3.5" strokeLinejoin="round"><path d="M-24 -20 Q-44 -34 -28 -46 Q-10 -56 0 -44 Q18 -58 32 -42 Q42 -28 22 -20Z" fill="#5d5450" /><path d="M-46 36 L-16 -18 H16 L46 36Z" fill="#6B564B" /><path d="M-16 -18 H16 L22 -4 L12 6 L6 -6 L-2 20 L-8 -2 L-18 4 L-22 -6Z" fill={LAVA} /></g>
  return <g stroke={INK} strokeWidth="3.5" strokeLinejoin="round"><rect x="-38" y="-26" width="76" height="52" rx="5" fill={SAND} /><path d="M-38 -22 L0 8 L38 -22" fill="none" /><circle cy="10" r="10" fill={LAVA} /></g>
}
type Spots = Pick<Public, 'land' | 'people' | 'boats' | 'creatures'>
/** Where everything stands, so that nothing hides anything else. */
export function arrange(b: Spots) {
  const crowd = new Map<string, number[]>()
  const add = (k: string, i: number) => crowd.set(k, [...(crowd.get(k) ?? []), i])
  const beasts = Object.entries(b.creatures).map(([i, c]) => ({ id: Number(i), ...c }))
  const boats = Object.entries(b.boats).map(([i, c]) => ({ id: Number(i), ...c }))
  b.people.forEach((p, i) => { if (p.place.on !== 'gone') add(\`\${p.place.on}\${p.place.n}\${p.place.on === 'safe' ? p.owner : ''}\`, i) })
  const beastAt = (n: number) => beasts.filter((c) => c.at === n), boatOn = (n: number) => boats.find((c) => c.at === n)
  const boat = new Map(boats.map((c) => { const { x, y } = spot(c.at); return [c.id, { x, y: y + (beastAt(c.at).length ? 20 : 12) }] }))
  const beast = new Map(beasts.map((c) => { const { x, y } = spot(c.at), k = beastAt(c.at), i = k.findIndex((o) => o.id === c.id); return [c.id, { x: x + (i - (k.length - 1) / 2) * 26, y: y + (boatOn(c.at) ? -14 : swims(c.at) ? -8 : 6) }] }))
  function swims(n: number) { return crowd.has(\`sea\${n}\`) }
  const person = b.people.map((p, i) => {
    const { on, n } = p.place
    if (on === 'gone') return null
    const mates = crowd.get(\`\${on}\${n}\${on === 'safe' ? p.owner : ''}\`)!, k = mates.indexOf(i), m = mates.length
    if (on === 'boat') { const at = boat.get(n)!; return { x: at.x + (k - (m - 1) / 2) * 21, y: at.y + 6 } }
    if (on === 'safe') { const groups = [...new Set(b.people.filter((o) => o.place.on === 'safe' && o.place.n === n).map((o) => o.owner))], g = groups.indexOf(p.owner), h = HAVENS[n]!; return { x: h.x + (g % 2 ? 24 : -24) - (groups.length === 1 ? -24 : 0) - 6 + Math.min(k, 2) * 5, y: h.y + (groups.length > 2 ? (g > 1 ? 42 : 0) : 24) } }
    const { x, y } = spot(n), row = m > 3 ? 2 : 1, per = Math.ceil(m / row), r = Math.floor(k / per), here = Math.min(per, m - r * per)
    const low = on === 'land' ? 14 - rise(b.land[n]) : beastAt(n).length || boatOn(n) ? 34 : 18
    return { x: x + ((k % per) - (here - 1) / 2) * (m > 1 ? Math.min(26, 60 / per) : 0), y: y + low - (row === 2 ? (1 - r) * 22 - 4 : 0) }
  })
  return { boats, boat, beasts, beast, person }
}
/** The whole sea with everything on it. \`over\` is drawn on top of the land but under the pieces. */
export function Scene({ b, players, under, sunk, children }: { b: Spots; players: PlayerView[]; under?: ReactNode; sunk?: ReactNode; children?: ReactNode }) {
  const at = arrange(b)
  const lands = Object.entries(b.land).map(([k, t]) => ({ n: Number(k), t })).sort((p, q) => p.n - q.n)
  const groups = HAVENS.flatMap((h, n) => [...new Set(b.people.filter((p) => p.place.on === 'safe' && p.place.n === n).map((p) => p.owner))].map((owner) => { const all = b.people.flatMap((p, i) => (p.owner === owner && p.place.on === 'safe' && p.place.n === n ? [i] : [])); return { key: \`\${n}\${owner}\`, count: all.length, at: at.person[all[0]!]! } }))
  return (
    <g>
      {SPACES.map((_, n) => { const { x, y } = spot(n); return <g key={n} transform={\`translate(\${x} \${y.toFixed(1)})\`}><polygon points={HEX} fill={n === CENTER ? '#2a7f95' : n % 3 ? '#1d7089' : '#1f768f'} stroke="#0f4b5f" strokeWidth="2.5" />{n % 4 === 1 && <path d="M-18 4 q6 -6 12 0 t12 0 t12 0" fill="none" stroke="#6fb6c6" strokeWidth="3" opacity=".6" strokeLinecap="round" />}</g> })}
      {LANDINGS.flat().map((n) => <polygon key={n} transform={\`translate(\${spot(n).x} \${spot(n).y})\`} points={HEX} fill="#3aa3a8" stroke="#0f4b5f" strokeWidth="2.5" />)}
      {HAVENS.map((h, i) => <g key={i} transform={\`translate(\${h.x} \${h.y})\`} stroke={INK} strokeWidth="3" strokeLinejoin="round"><ellipse cy="6" rx="82" ry="70" fill="#ffffff40" stroke="none" /><path d="M-74 10 Q-80 -34 -36 -52 Q8 -70 52 -44 Q82 -14 70 26 Q48 64 0 62 Q-60 62 -74 10Z" fill="#F5D68E" /><path d="M-54 0 Q-58 -26 -26 -38 Q10 -52 42 -32 Q60 -10 50 8 Q0 -16 -54 0Z" fill="#6FA548" /><path d="M34 -30 V-66" strokeWidth="4" /><path d="M34 -66 L62 -56 L34 -46Z" fill="#fff" /><circle cx="44" cy="-56" r="4" fill={LAVA} stroke="none" /></g>)}
      {under}
      {lands.map(({ n, t }) => <g key={n} transform={\`translate(\${spot(n).x} \${spot(n).y.toFixed(1)})\`}><Land terrain={t} /></g>)}
      {sunk}
      {at.beasts.map((c) => <Glide key={c.id} {...at.beast.get(c.id)!} ms={800}><Creature kind={c.kind} /></Glide>)}
      {at.boats.map((c) => <Glide key={c.id} {...at.boat.get(c.id)!}><BoatBack /></Glide>)}
      {b.people.map((p, i) => { const q = at.person[i]; return q && <Glide key={i} {...q}><Pawn p={findPlayer(players, p.owner)} wet={p.place.on === 'sea'} /></Glide> })}
      {at.boats.map((c) => <Glide key={c.id} {...at.boat.get(c.id)!}><BoatFront /></Glide>)}
      {groups.map((g) => g.count > 1 && <g key={g.key} transform={\`translate(\${g.at.x + 20} \${g.at.y - 30})\`}><circle r="13" fill={INK} stroke="#fff" strokeWidth="2.5" /><text y="7" textAnchor="middle" fontSize="19" fontWeight="800" fill="#fff">{g.count}</text></g>)}
      {children}
    </g>
  )
}
export const HexRing = ({ n, stroke, fill = 'none', w = 6, glow }: { n: number; stroke: string; fill?: string; w?: number; glow?: boolean }) => <polygon className={glow ? 'glow' : undefined} transform={\`translate(\${spot(n).x} \${spot(n).y.toFixed(1)})\`} points={hex(40)} fill={fill} stroke={stroke} strokeWidth={w} strokeLinejoin="round" />
`;export{e as default};