var e=`import type { ReactNode } from 'react'
import { colourOf, type PlayerView } from '../../../shared/protocol'
import { Mark } from '../../kit/ui'
import type { Card, Tile } from './engine'
import { LANDING, PLACES, SPOTS, TREASURE, type Treasure } from './island'

export const INK = '#0B2129', SEA = '#1D5F69', FOAM = '#BFE3DA', DUSK = '#E07A4A', SAND = '#F6DDA6', LEAF = '#3F7A55', ROSE = '#C94F4F', NIGHT = '#0F3440', GOLD = '#F2B84B'
export const ELEMENT: Record<Treasure, string> = { stone: '#7C9A45', harp: '#E3B04B', lamp: '#D2502E', cup: '#3C8FB0' }
const ln = { stroke: INK, strokeWidth: 3.4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
/** The four treasures, about 80 across. */
export function Relic({ t, grey }: { t: Treasure; grey?: boolean }) {
  const c = grey ? '#5d7a7c' : ELEMENT[t], hi = grey ? '#7f999a' : SAND
  switch (t) {
    case 'stone': return <g {...ln}><path d="M-36 14 Q-40 -26 -4 -34 Q34 -36 38 4 Q40 32 4 34 Q-30 36 -36 14Z" fill={c} /><path d="M2 2 q-7 -8 -12 0 q-3 12 11 13 q18 -1 17 -17 q-3 -18 -22 -16 q-20 4 -20 22" fill="none" stroke={hi} strokeWidth="5" /></g>
    case 'harp': return <g {...ln}><path d="M-22 -34 Q-34 0 -14 24 H14 Q34 0 22 -34 L12 -30 Q20 -4 8 12 H-8 Q-20 -4 -12 -30Z" fill={c} /><path d="M-14 24 H14 L20 36 H-20Z" fill={c} /><path d="M-7 -22 V12 M0 -24 V12 M7 -22 V12 M-14 -24 H14" stroke={hi} strokeWidth="3" /></g>
    case 'lamp': return <g {...ln}><path d="M-40 -2 Q-26 6 -20 2 Q0 -14 22 4 Q40 2 38 14 Q34 24 18 18 Q10 26 -4 26 Q-22 26 -28 12 Q-38 10 -40 -2Z" fill={c} /><path d="M-14 26 H10 L16 36 H-20Z" fill={c} /><path d="M-40 -6 Q-52 -20 -38 -36 Q-26 -20 -34 -6Z" fill={hi} /><path d="M-8 6 H12" stroke={hi} strokeWidth="4" /></g>
    case 'cup': return <g {...ln}><path d="M-28 -34 H28 Q30 6 0 10 Q-30 6 -28 -34Z" fill={c} /><path d="M-5 10 H5 V24 H20 V34 H-20 V24 H-5Z" fill={c} /><path d="M-26 -18 q7 -8 13 0 t13 0 t13 0 t12 0" fill="none" stroke={hi} strokeWidth="4.5" /></g>
  }
}
/** A two-seater with a rotor, about 90 across. */
export const Copter = ({ fill = ROSE }: { fill?: string }) => <g {...ln}><path d="M10 -8 L46 -14 V-24 L52 -24 V-2 L14 8Z" fill={fill} /><path d="M-34 6 Q-34 -20 -6 -20 H8 Q20 -18 18 4 Q16 18 0 18 H-22 Q-32 18 -34 6Z" fill={fill} /><path d="M-30 2 Q-30 -14 -10 -14 V2Z" fill={FOAM} /><path d="M-4 -20 V-32 M-44 -32 H36 M-24 18 V28 M4 18 V28 M-36 28 H16" fill="none" strokeWidth="5" /></g>
const Bags = () => <g {...ln}><path d="M-36 30 Q-44 8 -22 8 H-6 Q8 8 2 30Z M2 30 Q-4 8 14 8 H24 Q42 8 36 30Z M-20 8 Q-26 -14 -4 -14 H8 Q26 -14 20 8Z" fill={SAND} /><path d="M-12 -14 l-6 -12 h14Z" fill={SAND} /><path d="M-28 19 h14 M12 19 h14 M-8 -3 h14" strokeWidth="3" /></g>
const cardFill = (c: Card) => (c === 'lift' ? '#F0C9A0' : c === 'sandbags' ? '#A9793F' : c === 'rise' ? '#2B6E8C' : ELEMENT[c])
/** A Treasure card, 100 by 136 and centred. */
export const Ticket = ({ c }: { c: Card }) => <g><rect x="-50" y="-68" width="100" height="136" rx="11" fill={SAND} stroke={INK} strokeWidth="5" /><rect x="-41" y="-59" width="82" height="118" rx="6" fill={cardFill(c)} /><path d="M-41 26 q10 -10 20.500 0 t20.500 0 t20.500 0 t20.500 0 V53 a6 6 0 0 1 -6 6 H-35 a6 6 0 0 1 -6 -6Z" fill={NIGHT} opacity=".45" /><g transform="translate(0 -8) scale(.9)">{c === 'lift' ? <g transform="scale(.8)"><Copter /></g> : c === 'sandbags' ? <Bags /> : c === 'rise' ? <path d="M-34 14 q8 -12 17 0 t17 0 t17 0 t17 0 M0 -4 V-40 M-14 -28 L0 -42 L14 -28" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /> : <><circle r="38" fill={SAND} opacity=".32" /><Relic t={c} /></>}</g></g>

const Arch = ({ c, children }: { c: string; children?: ReactNode }) => <g {...ln}><path d="M-34 40 V-4 Q-34 -36 0 -36 Q34 -36 34 -4 V40 H17 V-2 Q17 -18 0 -18 Q-17 -18 -17 -2 V40Z" fill={c} /><path d="M-34 14 H-17 M17 14 H34 M-29 -20 L-14 -12 M29 -20 L14 -12" strokeWidth="2.6" />{children}</g>
const Steps = ({ c }: { c: string }) => <g {...ln}><path d="M-48 40 V24 H-36 V8 H-24 V-8 H24 V8 H36 V24 H48 V40Z" fill={c} /><path d="M-16 -8 V-26 H16 V-8 M-22 -26 H22 L0 -42Z" fill={c} /><path d="M-9 40 V-8 H9 V40 M-9 0H9M-9 10H9M-9 20H9M-9 30H9" fill={SAND} strokeWidth="2.4" /></g>
const Tree = ({ x, y, s = 1, c = LEAF }: { x: number; y: number; s?: number; c?: string }) => <g transform={\`translate(\${x} \${y}) scale(\${s})\`} {...ln}><path d="M0 0 V-24" strokeWidth="6" /><circle cy="-34" r="17" fill={c} /></g>
const Palm = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <g transform={\`translate(\${x} \${y}) scale(\${s})\`} {...ln}><path d="M0 0 Q6 -22 0 -40" fill="none" strokeWidth="6" /><path d="M0 -40 Q-22 -54 -28 -30 Q-14 -40 0 -40 Q-8 -60 12 -62 Q4 -50 0 -40 Q22 -54 30 -32 Q14 -40 0 -40Z" fill={LEAF} /></g>
const Cave = ({ c }: { c: string }) => <g {...ln}><path d="M-60 40 Q-54 -10 -26 -22 Q0 -46 28 -22 Q56 -8 60 40Z" fill={c} /><path d="M-28 40 Q-30 -4 0 -8 Q30 -4 28 40Z" fill={INK} /></g>
/** What stands on each tile, in the order of PLACES, drawn in a box from -70 to 70 and -48 to 44. */
const SCENE: ReactNode[] = [
  <g key="s"><ellipse cy="26" rx="54" ry="16" fill="#D8B878" {...ln} /><path d="M-10 18 V34 M10 18 V34 M-10 26 H10" {...ln} strokeWidth="6" /><g transform="translate(4 -14) scale(.82)"><Copter /></g></g>,
  <Arch key="s" c={LEAF}><path d="M-46 40 Q-52 14 -40 2 M-46 28 l-10 -8 M-44 18 l10 -8 M46 40 Q52 14 40 2 M46 28 l10 -8 M44 18 l-10 -8" fill="none" stroke="#2A5A3C" /></Arch>,
  <Arch key="s" c={GOLD}><path d="M0 -34 l8 5 v9 l-8 5 l-8 -5 v-9Z" fill={DUSK} /><path d="M-52 18 l8 5 v9 l-8 5 l-8 -5 v-9Z M52 18 l8 5 v9 l-8 5 l-8 -5 v-9Z" fill="#FCE3A0" /></Arch>,
  <Arch key="s" c="#33405E"><path d="M4 -30 a8 8 0 1 0 4 12 a7 7 0 0 1 -4 -12Z" fill={SAND} strokeWidth="2" /><path d="M-52 -26 v8 M-56 -22 h8 M52 -34 v8 M48 -30 h8" stroke={SAND} strokeWidth="2.6" /></Arch>,
  <Arch key="s" c="#F3EFE2"><path d="M-56 40 l8 -18 l10 18Z M38 40 l10 -24 l10 24Z" fill="#F3EFE2" /></Arch>,
  <Arch key="s" c="#B2532C"><circle cx="0" cy="-27" r="6" fill={INK} /><path d="M-54 40 V16 h8 M54 40 V8 h-8" fill="none" strokeWidth="6" /></Arch>,
  <g key="s"><Steps c="#8E9C6A" /><path d="M-48 40 Q-40 6 -20 2 M48 40 Q44 14 26 4 M-20 -26 Q-34 -10 -30 8 M18 -30 Q34 -14 32 10" fill="none" {...ln} stroke="#5E4327" strokeWidth="5" /></g>,
  <g key="s"><Steps c="#7E9BA6" /><path d="M-58 -34 l-5 13 M-40 -40 l-5 13 M-52 -8 l-5 13 M44 -40 l-5 13 M62 -30 l-5 13 M52 -6 l-5 13 M34 -20 l-4 10" {...ln} stroke="#2B6E8C" strokeWidth="4" /></g>,
  <g key="s"><Tree x={-46} y={42} /><Tree x={48} y={42} s={1.1} /><path d="M-30 -30 H32 M-20 -30 V-4 M-4 -30 V6 M12 -30 V-8" fill="none" {...ln} /><path d="M-24 -4 h8 v24 h-8Z M-8 6 h8 v28 h-8Z M8 -8 h8 v22 h-8Z" fill={GOLD} {...ln} /></g>,
  <g key="s"><Tree x={-50} y={42} s={0.9} /><Tree x={-30} y={42} s={0.7} /><path d="M8 -44 L30 -18 L10 14 L-8 -16Z" fill={ROSE} {...ln} /><path d="M8 -44 L10 14 M-8 -16 L30 -18 M10 14 q14 8 4 16 q-10 6 4 12" fill="none" {...ln} strokeWidth="2.6" /><path d="M46 -30 L58 -14 L48 6 L38 -12Z" fill={GOLD} {...ln} /></g>,
  <g key="s"><Cave c="#7B5648" /><path d="M-14 40 Q-20 20 -6 12 Q-4 22 2 14 Q4 2 0 -2 Q18 10 14 40Z" fill={DUSK} {...ln} /><path d="M-5 40 Q-6 28 2 24 Q9 32 6 40Z" fill={GOLD} /></g>,
  <g key="s"><Cave c="#5C6470" /><path d="M-14 -4 V8 M10 -5 V14" {...ln} stroke={SAND} strokeWidth="2.4" /><path d="M-21 8 h14 v16 h-14Z M3 14 h14 v16 h-14Z" fill={GOLD} {...ln} strokeWidth="2.6" /></g>,
  <g key="s" {...ln}><path d="M-44 40 V8 H44 V40Z" fill="#EBD9C8" /><path d="M-44 8 Q-44 -10 -30 -16 Q-16 -10 -16 8Z M16 8 Q16 -10 30 -16 Q44 -10 44 8Z" fill="#D79AA0" /><path d="M-20 8 Q-22 -24 0 -36 Q22 -24 20 8Z" fill="#D79AA0" /><circle cy="-38" r="6" fill="#fff" /><path d="M-8 40 V24 Q0 14 8 24 V40Z" fill={INK} /><circle cx="-27" cy="24" r="6" fill="#fff" /><circle cx="27" cy="24" r="6" fill="#fff" /></g>,
  <g key="s" {...ln}><path d="M0 36 L-52 4 Q-52 -30 -26 -36 Q-14 -46 0 -40 Q14 -46 26 -36 Q52 -30 52 4Z" fill="#E9A08A" /><path d="M0 36 L-34 -24 M0 36 L-14 -36 M0 36 L14 -36 M0 36 L34 -24" /><path d="M-16 36 H16 V44 H-16Z" fill="#E9A08A" /></g>,
  <g key="s" {...ln}><path d="M-62 34 q10 -8 20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke={SEA} strokeWidth="5" /><path d="M-34 14 Q-54 14 -56 2 Q-44 -4 -32 4 M30 -2 Q34 -18 48 -18 Q60 -16 58 -4 Q54 8 38 6 M-22 16 l-10 16 M18 16 l10 16" fill="#8FB36A" /><path d="M-38 16 Q-36 -24 0 -26 Q36 -24 36 16Z" fill={LEAF} /><path d="M-14 -22 L-20 14 M14 -22 L18 14 M-32 -2 H32" strokeWidth="2.6" /><circle cx="48" cy="-8" r="2" fill={INK} /></g>,
  <g key="s" {...ln}><path d="M-64 42 Q-30 -6 0 -8 Q30 -6 64 42Z" fill={LEAF} /><path d="M-12 -4 L-6 -16 H6 L12 -4Z" fill="#7B5648" /><path d="M-9 -17 Q-14 -32 0 -46 Q14 -32 9 -17Z" fill={DUSK} /><path d="M-4 -17 Q-5 -26 1 -32 Q6 -24 4 -17Z" fill={GOLD} /><path d="M-40 -34 q-10 6 -6 16 M40 -34 q10 6 6 16" fill="none" stroke={ROSE} /></g>,
  <g key="s" {...ln}><path d="M-40 40 V10 H40 V40Z" fill="#D8C39A" /><path d="M-40 10 Q-40 -30 0 -32 Q40 -30 40 10Z" fill="#4C6F9B" /><path d="M-6 -31 L10 -30 L22 8 H-4Z" fill={INK} /><path d="M6 -18 l3 6 6 1 -4 5 1 6 -6 -3 -5 3 1 -6 -4 -5 6 -1Z" fill={GOLD} strokeWidth="2" /><path d="M-8 40 V24 H8 V40" fill={INK} /></g>,
  <g key="s" {...ln}><path d="M-70 42 V-14 H-42 L-34 42Z M70 42 V-14 H42 L34 42Z" fill="#7B5648" /><path d="M-42 -12 Q0 22 42 -12 M-42 -30 Q0 2 42 -30" fill="none" /><path d="M-42 -30 V-12 M42 -30 V-12 M-24 -17 V-1 M-8 -10 V6 M8 -10 V6 M24 -17 V-1" strokeWidth="2.6" /><path d="M-30 38 q8 -7 15 0 t15 0 t15 0 t15 0" fill="none" stroke={SEA} strokeWidth="4" /></g>,
  <g key="s" {...ln}>{[-52, -34, -18, 0, 16, 32, 50].map((x, i) => <g key={x}><path d={\`M\${x} 42 Q\${x + 4} 10 \${x + (i % 2 ? 6 : -5)} \${-20 - (i % 3) * 6}\`} fill="none" stroke={LEAF} strokeWidth="4.5" /><ellipse cx={x + (i % 2 ? 6 : -5)} cy={-24 - (i % 3) * 6} rx="4.5" ry="11" fill="#8A5A2E" strokeWidth="2.4" /></g>)}</g>,
  <g key="s" {...ln}><path d="M-64 42 V-22 Q-40 -34 -14 -26 V20 H14 V-26 Q40 -34 64 -22 V42Z" fill="#7E8D70" /><path d="M-14 -26 H14 V22 H-14Z" fill={FOAM} /><path d="M-5 -20 V16 M5 -20 V16" stroke="#3C8FB0" /><ellipse cy="30" rx="42" ry="13" fill="#3C8FB0" /><path d="M-22 30 q6 -5 11 0 t11 0 t11 0 t11 0" fill="none" stroke={FOAM} /></g>,
  <g key="s" {...ln}>{[[-58, -20, 34], [-18, -20, 34], [22, -20, 34], [-64, 4, 38], [-19, 4, 38], [26, 4, 38]].map(([x, y, w]) => <rect key={\`\${x}\${y}\`} x={x} y={y} width={w} height={y! < 0 ? 18 : 30} rx="3" fill={(x! + y!) % 3 ? '#F7F3E8' : '#BFE3DA'} />)}<path d="M-14 -24 L0 -44 L14 -24Z" fill="#fff" /></g>,
  <g key="s" {...ln}><path d="M-64 42 V26 H-40 V10 H-16 V-6 H64 V42Z" fill="#B98B54" /><path d="M-40 26 H64 M-16 10 H64" /><path d="M32 -6 V-22" strokeWidth="7" /><path d="M8 -24 Q6 -46 32 -46 Q58 -46 56 -24 Q32 -14 8 -24Z" fill={LEAF} /><circle cx="22" cy="-28" r="4" fill="#6B3A5B" /><circle cx="36" cy="-34" r="4" fill="#6B3A5B" /><circle cx="46" cy="-26" r="4" fill="#6B3A5B" /></g>,
  <g key="s" {...ln}><path d="M-50 36 L-42 -30 Q-28 -46 -18 -26 L-8 36Z" fill="#8B6A58" /><path d="M8 36 L20 -12 Q32 -26 42 -8 L54 36Z" fill="#A47E64" /><path d="M-66 36 q9 -9 18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0" fill="none" stroke={SEA} strokeWidth="5.5" /><path d="M0 -34 q6 -7 11 0 q6 -7 11 0" fill="none" /></g>,
  <g key="s"><Tree x={-48} y={42} s={1.3} c="#2F5F4A" /><Tree x={48} y={42} s={1.3} c="#2F5F4A" /><Palm x={-20} y={42} s={0.7} /><path d="M0 -16 Q-30 -44 -34 -18 Q-32 0 0 -4 Q32 0 34 -18 Q30 -44 0 -16Z" fill={SAND} {...ln} /><path d="M0 -22 V6 M-4 -24 L-10 -34 M4 -24 L10 -34" {...ln} /><circle cx="-18" cy="-18" r="4" fill={DUSK} /><circle cx="18" cy="-18" r="4" fill={DUSK} /></g>,
]
const SKY = ['#F2A65A', '#E9B872', '#EAC58B', '#E58E5B', '#EFA98A', '#F0C27A']
/** An Island tile, 140 by 140 and centred. Its name is only drawn on the TV. */
export function Land({ place, tile, named = true }: { place: number; tile: Tile; named?: boolean }) {
  if (tile.sunk) return <g opacity=".7"><path d="M-40 -6 q10 -9 20 0 t20 0 t20 0 t20 0 M-26 14 q9 -8 17 0 t17 0 t17 0" fill="none" stroke={FOAM} strokeWidth="3.4" strokeLinecap="round" opacity=".55" /></g>
  const p = PLACES[place]!, h = named ? 98 : 134
  return (
    <g>
      <rect x="-67" y="-61" width="134" height="134" rx="9" fill="#00000055" /><rect x="-67" y="-67" width="134" height="134" rx="9" fill={SAND} stroke={place === LANDING ? ROSE : INK} strokeWidth={place === LANDING ? 6 : 4} />
      <svg x="-61" y="-61" width="122" height={h - 12} viewBox={named ? '-72 -52 144 101.500' : '-72 -72 144 144'}><rect x="-72" y="-72" width="144" height="160" fill={SKY[place % 6]} /><circle cx={place % 2 ? 44 : -46} cy="-26" r="14" fill="#FBE3B4" /><rect x="-72" y="30" width="144" height="60" fill={[14, 17, 18, 19, 22].includes(place) ? '#5FA3A3' : '#9DAA5C'} />{SCENE[place]}</svg>
      {named && <foreignObject x="-64" y="28" width="128" height="38"><div style={{ height: '100%', display: 'grid', placeItems: 'center', textAlign: 'center', font: \`700 \${p.name.length > 13 ? 15.5 : 18}px/1 var(--font-body)\`, color: INK }}>{p.name}</div></foreignObject>}
      {tile.flooded && <g><rect x="-67" y="-67" width="134" height="134" rx="9" fill="#1F7FA6" opacity=".55" />{[-36, -8, 20].map((y) => <path key={y} d={\`M-56 \${y} q9 -11 18.500 0 t18.500 0 t18.500 0 t18.500 0 t18.500 0 t18.500 0\`} fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />)}</g>}
      {p.treasure && <g transform="translate(47 -47)"><circle r="21" fill={ELEMENT[p.treasure]} stroke={INK} strokeWidth="4" /><g transform="scale(.36)"><Relic t={p.treasure} /></g></g>}
    </g>
  )
}
/** An adventurer: a pawn in the player's colour with their symbol, standing on 0,0. */
export const Pawn = ({ p }: { p: PlayerView }) => { const { hex } = colourOf(p.colour); return <g {...ln} strokeWidth="4"><ellipse cy="2" rx="21" ry="7" fill="#00000070" stroke="none" /><path d="M-19 0 Q-15 -26 -8 -31 H8 Q15 -26 19 0Z" fill={hex} /><circle cy="-40" r="13" fill={hex} /><path d="M-20 -45 Q0 -53 20 -45 Q12 -48 10 -58 H-10 Q-12 -48 -20 -45Z" fill={SAND} /><circle cy="-13" r="9" fill="#fff" stroke="none" /><Pin colour={p.colour} /></g> }
const Pin = ({ colour }: { colour: string }) => <g transform="translate(0 -13)"><Mark colour={colour} r={7.5} fill={INK} /></g>
export const cell = (spot: number, size: number) => ({ x: (SPOTS[spot]!.x + 0.5) * size, y: (SPOTS[spot]!.y + 0.5) * size })
export const relicName = (t: Treasure) => TREASURE[t].name
`;export{e as default};