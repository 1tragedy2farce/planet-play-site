var e=`import type { ReactNode } from 'react'
import { colourOf, type PlayerView } from '../../../shared/protocol'
import { Mark } from '../../kit/ui'
import { CELLS, N, type Tower } from './engine'
import type { God } from './gods'

export const TERRA = '#C75B2A'
export const GLAZE = '#1F1A17'
export const SLIP = '#F2DDB8'
export const OCHRE = '#E3A869'
/** One space is 168 by 150. The top left corner of the terrace is 0,0. */
export const W = 168
export const H = 150
const UP = 25
export const corner = (c: number) => ({ x: (c % N) * W, y: Math.floor(c / N) * H })
/** Where a Worker stands: the middle of the top of the tower. */
export const stand = (c: number, t: Tower) => { const { x, y } = corner(c); return { x: x + W / 2, y: y + H / 2 + 14 - t.level * UP } }
const TOPS = ['#D9784A', '#E9B77A', '#F7E9CC'], FRONTS = ['#8f3f1c', '#a8703a', '#c2a87c']
const face = (level: number) => ({ x: 9 + (level - 1) * 13, y: 9 + (level - 1) * 13 - UP * level, w: W - 18 - (level - 1) * 26, h: H - 18 - (level - 1) * 26 })
const key = (x: number, y: number, n: number) => Array.from({ length: n }, (_, i) => \`M\${x + i * 18} \${y + 10} v-10 h13 v10 h-7 v-5\`).join(' ')
/** One space with its tower, with the corner of the space at 0,0. */
export function Building({ t }: { t: Tower }) {
  return (
    <g strokeLinejoin="round">
      {Array.from({ length: t.level }, (_, i) => { const f = face(i + 1); return <g key={i}><rect x={f.x} y={f.y + f.h - 4} width={f.w} height={UP + 4} fill={FRONTS[i]} stroke={GLAZE} strokeWidth="3.5" /><path d={key(f.x + 8, f.y + f.h + 9, Math.floor((f.w - 14) / 18))} fill="none" stroke={i === 1 ? '#5a3612' : i ? '#7d6238' : '#F2DDB8'} strokeWidth="2.6" opacity=".75" /><rect x={f.x} y={f.y} width={f.w} height={f.h} rx="3" fill={TOPS[i]} stroke={GLAZE} strokeWidth="3.5" /><rect x={f.x + 7} y={f.y + 7} width={f.w - 14} height={f.h - 14} fill="none" stroke={FRONTS[i]} strokeWidth="2.4" /></g> })}
      {t.dome && (() => { const r = 62 - t.level * 6, y = H / 2 + 16 - t.level * UP; return <g><ellipse cx={W / 2} cy={y + r * 0.28} rx={r * 1.08} ry={r * 0.4} fill="#000" opacity=".3" /><path d={\`M\${W / 2 - r} \${y + r * 0.2} A\${r} \${r * 1.02} 0 0 1 \${W / 2 + r} \${y + r * 0.2} A\${r} \${r * 0.36} 0 0 1 \${W / 2 - r} \${y + r * 0.2}Z\`} fill="#3E6C8C" stroke={GLAZE} strokeWidth="4" /><path d={\`M\${W / 2 - r * 0.62} \${y - r * 0.12} Q\${W / 2 - r * 0.5} \${y - r * 0.56} \${W / 2 - r * 0.06} \${y - r * 0.64}\`} fill="none" stroke="#BFD9E6" strokeWidth="6" strokeLinecap="round" /><circle cx={W / 2} cy={y - r * 0.84} r="6" fill={OCHRE} stroke={GLAZE} strokeWidth="3" /></g> })()}
    </g>
  )
}
/** The bare terrace on its rock. */
export function Terrace({ children }: { children?: ReactNode }) {
  const w = N * W, h = N * H
  return (
    <g strokeLinejoin="round">
      <path d={\`M-34 \${h - 10} L-20 \${h + 58} L70 \${h + 48} L150 \${h + 72} L300 \${h + 52} L470 \${h + 76} L640 \${h + 54} L770 \${h + 70} L\${w + 22} \${h + 50} L\${w + 34} \${h - 10}Z\`} fill="#4B2314" stroke={GLAZE} strokeWidth="5" />
      <rect x="-34" y="-34" width={w + 68} height={h + 60} rx="8" fill={GLAZE} /><path d={\`\${key(-22, -24, 49)} \${key(-22, h + 8, 49)}\`} fill="none" stroke={OCHRE} strokeWidth="3" />
      <rect x="-8" y="-8" width={w + 16} height={h + 12} fill={OCHRE} />
      {Array.from({ length: CELLS }, (_, c) => { const { x, y } = corner(c); return <g key={c}><rect x={x + 2} y={y + 2} width={W - 4} height={H - 4} rx="4" fill={(c % N + Math.floor(c / N)) % 2 ? '#DDA05F' : '#E8B478'} stroke="#9c5f2c" strokeWidth="2.5" />{c % 3 === 0 && <path d={\`M\${x + 24} \${y + 118} q10 -5 20 0 M\${x + 104} \${y + 34} q8 -4 18 0\`} stroke="#9c5f2c" strokeWidth="2.5" fill="none" opacity=".6" />}</g> })}
      {children}
    </g>
  )
}
/** A light on top of a tower. */
export const Halo = ({ c, t, on, glow }: { c: number; t: Tower; on?: boolean; glow?: boolean }) => { const { x, y } = corner(c); const f = t.level ? face(t.level) : { x: 9, y: 9, w: W - 18, h: H - 18 }; return <rect className={glow ? 'glow' : undefined} x={x + f.x + 5} y={y + f.y + 5} width={f.w - 10} height={f.h - 10} rx="6" fill={on ? '#fff8dc' : '#ffffff66'} fillOpacity={on ? 0.75 : 0.45} stroke={on ? '#1F6F8C' : '#fff'} strokeWidth={on ? 10 : 6} /> }
/** A Worker painted like a figure on a vase, about 96 high. Two players who share a side are both on the shield. */
export const Worker = ({ who }: { who: PlayerView[] }) => {
  const a = colourOf(who[0]!.colour).hex, b = colourOf(who[who.length - 1]!.colour).hex
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <ellipse cy="2" rx="32" ry="10" fill="#000" opacity=".35" />
      <path d="M-10 0 L-7 -28 M12 0 L7 -28" stroke={GLAZE} strokeWidth="12" /><path d="M-20 -26 Q-22 -58 0 -62 Q22 -58 20 -26 Q0 -18 -20 -26Z" fill={GLAZE} stroke={SLIP} strokeWidth="2.5" />
      <path d="M-20 -26 Q-34 -44 -14 -60 L-6 -56 Q-14 -40 -10 -23Z" fill={a} stroke={GLAZE} strokeWidth="3" />
      <path d="M-13 -66 Q-15 -90 4 -91 Q19 -90 18 -72 L10 -72 L10 -62 Q-6 -58 -13 -66Z" fill={GLAZE} stroke={SLIP} strokeWidth="2.5" /><path d="M4 -78 h11" stroke={SLIP} strokeWidth="3" />
      <path d="M12 -93 Q-2 -108 -18 -92 Q-26 -80 -24 -62 Q-16 -76 -10 -84 Q0 -94 12 -93Z" fill={b} stroke={GLAZE} strokeWidth="3" />
      <circle cx="13" cy="-38" r="20" fill={SLIP} stroke={GLAZE} strokeWidth="4" />
      {who.length > 1 ? <><path d="M13 -56 A18 18 0 0 0 13 -20Z" fill={a} /><path d="M13 -56 A18 18 0 0 1 13 -20Z" fill={b} /><g transform="translate(5 -38)"><Mark colour={who[0]!.colour} r={6.5} fill={GLAZE} /></g><g transform="translate(21 -38)"><Mark colour={who[1]!.colour} r={6.5} fill={GLAZE} /></g></> : <><circle cx="13" cy="-38" r="17" fill={a} /><g transform="translate(13 -38)"><Mark colour={who[0]!.colour} r={12} fill={GLAZE} /></g></>}
    </g>
  )
}
const ICONS: Record<God, string> = {
  apollo: 'M-14 -22 Q-24 8 -10 18 H10 Q24 8 14 -22 M-15 -12 H15 M-6 -12 V18 M0 -12 V18 M6 -12 V18',
  artemis: 'M-10 -24 Q22 0 -10 24 M-10 -24 L-10 24 M-20 0 H18 M10 -6 L18 0 L10 6',
  athena: 'M-14 20 Q-20 -10 -14 -22 L-6 -14 H6 L14 -22 Q20 -10 14 20Z M-7 -6 a4 4 0 1 0 .1 0 M7 -6 a4 4 0 1 0 .1 0 M-3 4 L0 9 L3 4',
  atlas: 'M0 -22 a13 13 0 1 0 .1 0 M-13 -9 H13 M0 -22 V4 M-20 6 Q0 18 20 6 M0 12 V24 M-8 24 H8',
  demeter: 'M0 24 V-20 M0 -8 Q-14 -10 -12 -22 Q0 -20 0 -8 Q14 -10 12 -22 Q0 -20 0 -8 M0 8 Q-14 6 -12 -6 Q0 -4 0 8 Q14 6 12 -6 Q0 -4 0 8',
  hephaestus: 'M-18 -18 H14 V-4 H-18Z M-2 -4 V24',
  hermes: 'M-16 14 H18 Q20 4 6 2 L-6 -8 L-14 -6Z M-10 -6 Q-22 -10 -22 -22 Q-10 -20 -4 -9 M-14 -8 Q-24 -8 -26 -14',
  minotaur: 'M-12 -8 Q-24 -10 -20 -24 M12 -8 Q24 -10 20 -24 M-12 -8 H12 L8 18 Q0 26 -8 18Z M-5 2 v2 M5 2 v2 M-4 14 h8',
  pan: 'M-16 -18 V20 M-8 -18 V14 M0 -18 V8 M8 -18 V2 M16 -18 V-4 M-20 -8 H20',
  prometheus: 'M0 -24 Q16 -8 12 6 Q8 18 0 18 Q-12 18 -13 6 Q-12 -4 -4 -8 Q-4 -16 0 -24Z M-8 24 H8',
  ares: 'M-18 20 L14 -14 M6 -20 L20 -20 L20 -6Z M-18 -16 L16 20 M-10 14 L-18 20',
  charon: 'M-22 8 Q0 20 22 8 L16 18 H-16Z M4 -24 L-10 24',
  chronus: 'M-12 -22 H12 L0 0 L12 22 H-12 L0 0Z M-5 16 H5',
  hera: 'M0 24 Q-4 6 0 -2 M0 -24 Q14 -18 12 -4 Q6 6 0 6 Q-6 6 -12 -4 Q-14 -18 0 -24Z M0 -12 a4 4 0 1 0 .1 0',
  hestia: 'M-20 10 H20 V22 H-20Z M0 -20 Q12 -6 6 6 H-6 Q-12 -6 0 -20',
  hypnus: 'M6 -22 A22 22 0 1 0 20 12 A18 18 0 0 1 6 -22Z',
  limus: 'M-20 0 Q0 18 20 0Z M-20 0 H20 M-12 12 L-14 22 M12 12 L14 22 M-6 -10 L6 -20 M6 -10 L-6 -20',
  persephone: 'M0 -14 a17 17 0 1 0 .1 0 M-6 -14 L-8 -24 L0 -18 L8 -24 L6 -14 M-4 4 v3 M4 0 v3 M0 10 v3',
  poseidon: 'M0 24 V-22 M-14 -20 V-6 Q-14 2 0 2 Q14 2 14 -6 V-20 M-4 -18 L0 -24 L4 -18',
  triton: 'M-22 14 Q-10 14 -8 -2 Q-4 -18 12 -14 Q20 -8 12 0 Q4 0 6 -6 M-22 22 q8 -8 16 0 t16 0 t12 0',
  zeus: 'M6 -24 L-12 4 H0 L-6 24 L14 -6 H2Z',
}
/** The sign of a god in a black roundel, 64 across, centred on 0,0. */
export const Sign = ({ god }: { god: God }) => <g><circle r="32" fill={GLAZE} stroke={OCHRE} strokeWidth="3" /><path d={ICONS[god]} transform="scale(.86)" fill="none" stroke={OCHRE} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" /></g>
`;export{e as default};