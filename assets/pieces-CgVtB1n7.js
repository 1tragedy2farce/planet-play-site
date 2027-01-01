var e=`import { colourOf, type PlayerView } from '../../../shared/protocol'
import { Mark } from '../../kit/ui'
import { box, DOMINOES, type Half, type Land, type Square, TURNS } from './engine'

export const RUBRIC = '#A8322D'
export const LAPIS = '#2F4E7A'
export const VELLUM = '#F3E6C4'
export const GOLD = '#D9A62E'
export const INK = '#3F2E22'
/** One square is 80 across. */
export const Q = 80
const BASE: Record<Land, string> = { wheat: '#E6B93F', forest: '#3F7040', water: '#3F78A8', grass: '#9DBB55', swamp: '#8C8358', mine: '#544642' }
const Crown = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <path transform={\`translate(\${x} \${y}) scale(\${s})\`} d="M-10 7 L-12 -7 L-5 -1 L0 -10 L5 -1 L12 -7 L10 7Z" fill="#FFD75E" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
/** One square of land, drawn like a picture in the margin of an old book. */
export function Plot({ land, crowns }: Half) {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <rect width={Q} height={Q} fill={BASE[land]} />
      {land === 'wheat' && <g stroke="#9a6a14" strokeWidth="3" fill="#FBE08A">{[[16, 66], [32, 72], [48, 66], [64, 72]].map(([x, y]) => <g key={x}><path d={\`M\${x} \${y} V\${y! - 34}\`} fill="none" />{[0, 9, 18].map((k) => <path key={k} d={\`M\${x} \${y! - 20 - k} q-9 -1 -8 -9 q8 0 8 9 q0 -9 8 -9 q1 8 -8 9\`} strokeWidth="1.8" />)}</g>)}</g>}
      {land === 'forest' && <g stroke="#1f3a20" strokeWidth="2.6">{[[20, 50, 1], [58, 46, 1.05], [39, 68, 1.1]].map(([x, y, s]) => <g key={x} transform={\`translate(\${x} \${y}) scale(\${s})\`}><path d="M0 4 V12" stroke="#5b3a20" strokeWidth="6" /><path d="M-15 0 Q-20 -16 -8 -20 Q0 -34 9 -20 Q20 -16 15 0 Q0 8 -15 0Z" fill="#6A9B4F" /><path d="M-6 -8 q5 -5 11 -1" stroke="#CFE3A8" fill="none" /></g>)}</g>}
      {land === 'water' && <g fill="none" stroke="#BFE0EE" strokeWidth="3.4">{[30, 48, 66].map((y, i) => <path key={y} d={\`M\${8 + i * 4} \${y} q8 -9 16 0 t16 0 t16 0\`} />)}<path d="M50 34 q10 -10 18 0 q-8 10 -18 0 l-7 -6 v12Z" fill="#F3E6C4" stroke={INK} strokeWidth="2" /></g>}
      {land === 'grass' && <g><g stroke="#5f7f2c" strokeWidth="3" fill="none">{[[14, 40], [60, 30], [22, 70], [62, 68]].map(([x, y]) => <path key={x} d={\`M\${x} \${y} l-4 -9 M\${x! + 5} \${y} v-11 M\${x! + 10} \${y} l4 -9\`} />)}</g><g stroke={INK} strokeWidth="2.4"><path d="M32 60 v8 M48 60 v8" strokeWidth="4" /><path d="M26 54 q-4 -14 14 -14 q18 0 15 14 q-4 8 -15 7 q-11 1 -14 -7Z" fill="#FFF9EA" /><path d="M54 44 q10 -2 9 8 q-8 4 -10 -2Z" fill="#544642" /></g></g>}
      {land === 'swamp' && <g strokeWidth="3.4" fill="none"><path d="M6 66 q9 -7 17 0 t17 0 t17 0 t17 0 M10 74 q10 -6 20 0 t20 0" stroke="#5d6b4a" /><g stroke="#4c4a26">{[[22, 62], [36, 58], [56, 62]].map(([x, y], i) => <path key={x} d={\`M\${x} \${y} q\${i % 2 ? 4 : -4} -14 0 -30\`} />)}</g><g stroke="#4c2f1c" strokeWidth="8"><path d="M22 34 v-8 M36 30 v-9 M56 34 v-8" /></g></g>}
      {land === 'mine' && <g stroke={INK} strokeWidth="2.6"><path d="M12 72 Q14 36 40 34 Q66 36 68 72Z" fill="#2a2120" /><path d="M20 72 V46 H60 V72 M16 46 H64" stroke="#A9743E" strokeWidth="6" fill="none" /><g transform="translate(40 62)"><path d="M-12 8 L-6 -4 H8 L13 8Z" fill="#FFD75E" /><path d="M-2 -4 L2 8 M8 -4 L2 8 L-6 -4" fill="none" strokeWidth="1.6" /></g></g>}
      <rect x="1.5" y="1.5" width={Q - 3} height={Q - 3} fill="none" stroke={INK} strokeWidth="3" />
      {crowns > 0 && <><rect x="3" y="3" width={8 + crowns * 23} height="24" rx="4" fill="#F3E6C4" stroke={INK} strokeWidth="1.8" />{Array.from({ length: crowns }, (_, i) => <Crown key={i} x={18.5 + i * 23} y={16} s={0.86} />)}</>}
    </g>
  )
}
/** A domino lying across, with its corner at 0,0. */
export const Domino = ({ n }: { n: number }) => <g><rect x="3" y="6" width={Q * 2} height={Q} rx="4" fill="#000" opacity=".35" />{DOMINOES[n]!.map((h, i) => <g key={i} transform={\`translate(\${i * Q} 0)\`}><Plot {...h} /></g>)}<rect width={Q * 2} height={Q} rx="3" fill="none" stroke={INK} strokeWidth="5" /></g>
export const Castle = ({ colour }: { colour: string }) => { const { hex } = colourOf(colour); return <g strokeLinejoin="round"><rect width={Q} height={Q} fill={VELLUM} /><rect x="1.5" y="1.5" width={Q - 3} height={Q - 3} fill="none" stroke={INK} strokeWidth="3" /><path d="M12 72 V34 H20 V26 H28 V34 H34 V20 H46 V34 H52 V26 H60 V34 H68 V72Z" fill={hex} stroke={INK} strokeWidth="3.5" /><path d="M32 72 V56 Q40 46 48 56 V72Z" fill={INK} /><path d="M40 20 V6 L56 11 L40 16" fill={RUBRIC} stroke={INK} strokeWidth="2.5" /><g transform="translate(40 42)"><circle r="8" fill={VELLUM} stroke={INK} strokeWidth="1.8" /><Mark colour={colour} r={6} fill={INK} /></g></g> }
/** A king in the player's colour, about 60 high, standing on 0,0. */
export const King = ({ p }: { p: PlayerView }) => { const { hex } = colourOf(p.colour); return <g stroke={INK} strokeWidth="3" strokeLinejoin="round"><ellipse cy="1" rx="22" ry="6" fill="#000" opacity=".3" stroke="none" /><path d="M-20 0 Q-19 -28 0 -30 Q19 -28 20 0 Q0 7 -20 0Z" fill={hex} /><path d="M-9 -28 Q0 -14 9 -28" fill={VELLUM} /><circle cy="-36" r="11" fill="#F6D9B8" /><path d="M-10 -33 Q0 -18 10 -33 Q4 -28 0 -29 Q-4 -28 -10 -33Z" fill="#8A5636" strokeWidth="2" /><path d="M-12 -42 L-14 -56 L-6 -49 L0 -59 L6 -49 L14 -56 L12 -42Z" fill="#FFD75E" /><g stroke="none" transform="translate(0 -9)"><Mark colour={p.colour} r={8} fill={INK} /></g></g> }
export interface Put { domino: number; x: number; y: number; turn: number }
export const halves = (p: Put) => { const [dx, dy] = TURNS[p.turn]!; const [a, b] = DOMINOES[p.domino]!; return [{ ...a, x: p.x, y: p.y }, { ...b, x: p.x + dx, y: p.y + dy }] }
/** A kingdom with its castle at 0,0. Outlines show which squares came as one domino. */
export function Realm({ land, colour, fresh }: { land: readonly Square[]; colour: string; fresh?: number }) {
  const pairs = new Map<number, Square[]>()
  for (const q of land) pairs.set(q.domino, [...(pairs.get(q.domino) ?? []), q])
  return (
    <g>
      {[...pairs].map(([n, pair]) => { const b = { x: Math.min(...pair.map((q) => q.x)), y: Math.min(...pair.map((q) => q.y)) }, w = pair[0]!.y === pair[1]?.y ? 2 : 1, h = w === 2 ? 1 : pair.length; return <g key={n} className={fresh === n ? 'pop' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>{pair.map((q) => <g key={\`\${q.x},\${q.y}\`} transform={\`translate(\${q.x * Q} \${q.y * Q})\`}><Plot {...q} /></g>)}<rect x={b.x * Q} y={b.y * Q} width={w * Q} height={h * Q} fill="none" stroke={fresh === n ? '#FFF3C4' : INK} strokeWidth={fresh === n ? 8 : 5} /></g> })}
      <Castle colour={colour} />
    </g>
  )
}
/** The middle of a kingdom, in squares from the corner of the castle. */
export const middle = (land: readonly { x: number; y: number }[]) => { const b = box(land); return { x: (b.x0 + b.x1 + 1) / 2, y: (b.y0 + b.y1 + 1) / 2 } }
`;export{e as default};