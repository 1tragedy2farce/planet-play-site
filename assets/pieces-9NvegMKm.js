var e=`import type { ReactNode } from 'react'
import { CHUTES, LADDERS } from './engine'

export const BARK = '#5B3420'
export const PLANK = '#F1CE93'
export const LEAF = '#2F6B4F'
export const RUST = '#E8743B'
export const CREAM = '#FFF4D8'
export const NIGHT = '#17352B'
/** Squares are 90 wide. The board's top left corner is 0,0. */
export const SQ = 90
export function spot(n: number): { x: number; y: number } {
  if (n < 1) return { x: -58, y: 9.5 * SQ }
  const row = Math.floor((n - 1) / 10), k = (n - 1) % 10
  return { x: ((row % 2 ? 9 - k : k) + 0.5) * SQ, y: (9.5 - row) * SQ }
}
/** Points along a chute, so that a pawn can follow its bends. */
export function bend(from: number, to: number, t: number): { x: number; y: number } {
  const a = spot(from), b = spot(to)
  const dx = b.x - a.x, dy = b.y - a.y
  const len = Math.hypot(dx, dy)
  const off = Math.sin(t * Math.PI * (len > 330 ? 3 : 2)) * Math.min(34, len * 0.12) * (from % 2 ? 1 : -1)
  return { x: a.x + dx * t - (dy / len) * off, y: a.y + dy * t + (dx / len) * off }
}
const TUBES = ['#E0483E', '#2D8FA8', '#8A5CB8', '#E8743B', '#3D8B4B', '#D44E86']
export function Chute({ from, to, i }: { from: number; to: number; i: number }) {
  const n = 26
  const d = Array.from({ length: n + 1 }, (_, k) => { const p = bend(from, to, k / n); return \`\${k ? 'L' : 'M'}\${p.x.toFixed(1)} \${p.y.toFixed(1)}\` }).join('')
  const top = spot(from)
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d={d} stroke="#2b160b" strokeWidth="40" opacity=".3" transform="translate(5 8)" /><path d={d} stroke="#2b160b" strokeWidth="38" /><path d={d} stroke={TUBES[i % 6]} strokeWidth="31" /><path d={d} stroke="#000" strokeOpacity=".2" strokeWidth="15" /><path d={d} stroke="#fff" strokeOpacity=".45" strokeWidth="4" transform="translate(-9 -3)" />
      <circle cx={top.x} cy={top.y} r="24" fill="#2b160b" stroke={TUBES[i % 6]} strokeWidth="7" />
    </g>
  )
}
export function Ladder({ from, to }: { from: number; to: number }) {
  const a = spot(from), b = spot(to)
  const len = Math.hypot(b.x - a.x, b.y - a.y)
  const turn = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
  const rungs = Math.max(3, Math.round(len / 34))
  const draw = (colour: string, w: number) => <g stroke={colour} strokeWidth={w} strokeLinecap="round">{Array.from({ length: rungs }, (_, i) => <path key={i} d={\`M\${((i + 0.5) * len) / rungs} -17 V17\`} />)}<path d={\`M-8 -17 H\${len + 8} M-8 17 H\${len + 8}\`} strokeWidth={w + 2} /></g>
  return <g transform={\`translate(\${a.x} \${a.y}) rotate(\${turn})\`}><g transform={\`rotate(\${-turn}) translate(5 8) rotate(\${turn})\`} opacity=".3">{draw('#2b160b', 11)}</g>{draw('#4a2814', 12)}{draw('#F7C65B', 6)}</g>
}
const S = { stroke: '#2b160b', strokeWidth: 3.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const Acorn = ({ x = 0, y = 0, s = 1 }: { x?: number; y?: number; s?: number }) => <g transform={\`translate(\${x} \${y}) scale(\${s})\`} {...S}><path d="M-14 0 Q-13 20 0 26 Q13 20 14 0Z" fill="#C98A45" /><path d="M-18 1 Q-16 -14 0 -14 Q16 -14 18 1Z" fill="#7A4A28" /><path d="M0 -14 V-22" /></g>
/** One small picture for every deed, about 60 units across, centred on 0,0. */
const DEEDS: Record<number, ReactNode> = {
  1: <><path d="M-26 22 H26" {...S} /><Acorn y={6} s={0.8} /><path d="M0 -14 Q-2 -26 -14 -28 Q-12 -16 0 -14 Q2 -26 14 -28 Q12 -16 0 -14Z" fill="#6DB04E" {...S} /></>,
  4: <g {...S}><path d="M-24 -4 H24 L18 24 H-18Z" fill="#C98A45" /><path d="M-24 -4 Q0 -40 24 -4" fill="none" /><circle cx="-9" cy="-6" r="10" fill="#E0483E" /><circle cx="10" cy="-6" r="10" fill="#8CC152" /><path d="M-22 8 H22" /></g>,
  9: <g {...S}><path d="M-20 -26 L10 12" stroke="#7A4A28" strokeWidth="6" /><path d="M-4 24 L24 0 M-4 24 l-5 -8 M4 17 l-5 -8 M12 10 l-5 -8 M20 4 l-5 -8" fill="none" /><path d="M-26 20 q8 -14 14 0 q-7 8 -14 0Z" fill="#E8743B" /></g>,
  21: <g {...S}><path d="M-10 24 Q-24 0 -12 -14 A8 8 0 0 1 0 -20 A8 8 0 0 1 12 -14 Q24 0 10 24Z" fill="#B47A4A" /><path d="M-17 2 L17 -4 L18 8 L-15 14Z" fill="#fff" /><path d="M-4 -1 v10 M-9 5 h11" stroke="#E0483E" strokeWidth="4" /></g>,
  28: <g {...S}><path d="M4 -28 L26 -4 L2 18 L-14 -8Z" fill="#E0483E" /><path d="M4 -28 L2 18 M-14 -8 L26 -4" /><path d="M2 18 Q-6 30 -14 20 T-28 26" fill="none" /></g>,
  36: <g {...S}><path d="M-12 -8 H14 V22 H-12Z" fill="#2D8FA8" /><path d="M14 10 L28 -10 M24 -14 l9 6" fill="none" /><path d="M-12 -4 Q-30 4 -12 18 M-8 -8 Q1 -28 10 -8" fill="none" /><path d="M30 0 v6 M26 4 v6" stroke="#2D8FA8" /></g>,
  51: <g {...S}><path d="M0 -14 Q-16 -24 -28 -16 V18 Q-14 12 0 22 Q14 12 28 18 V-16 Q16 -24 0 -14Z" fill={CREAM} /><path d="M0 -14 V22 M-20 -6 h12 M-20 4 h12 M8 -6 h12 M8 4 h12" /></g>,
  71: <g {...S}><path d="M-28 -12 Q0 6 28 -12 M-28 6 Q0 26 28 6" fill="none" /><path d="M-18 2 v10 M-6 8 v10 M6 8 v10 M18 2 v10" stroke="#C98A45" strokeWidth="9" /><path d="M-28 -24 V22 M28 -24 V22" strokeWidth="6" /></g>,
  80: <g {...S}><path d="M14 -30 L-2 4" stroke="#7A4A28" strokeWidth="6" /><path d="M-14 0 L10 10 L4 28 L-26 14Z" fill="#F7C65B" /><path d="M-14 10 l-4 10 M-5 13 l-4 10" /><path d="M20 14 l4 4 M26 6 l4 2" /></g>,
  16: <g {...S}><path d="M-22 -24 H-6 V8 H4 Q8 20 0 22 H-22Z" fill="#E0483E" /><path d="M6 -14 H20 V12 H28 Q32 24 24 26 H6Z" fill="#E0483E" /><path d="M-26 26 q14 -10 26 0 q12 -6 28 2" stroke="#7A4A28" strokeWidth="7" fill="none" /></g>,
  47: <g {...S}><path d="M-28 -22 V24 M28 -22 V24" strokeWidth="6" stroke="#7A4A28" /><path d="M-28 -12 Q0 34 28 -12 Q0 10 -28 -12Z" fill="#8A5CB8" /><path d="M-10 -20 q-6 6 0 10 M10 -20 q6 6 0 10" fill="none" /></g>,
  49: <g {...S}><path d="M-20 12 Q-26 -22 0 -26 Q26 -22 20 12 Q0 24 -20 12Z" fill="#F0B030" /><path d="M-22 -4 H22 M-20 -14 H20 M-22 6 H22" /><circle cy="8" r="6" fill="#2b160b" /><circle cx="26" cy="-20" r="5" fill="#F7D34F" /><circle cx="-28" cy="18" r="5" fill="#F7D34F" /></g>,
  56: <g {...S}><path d="M-22 -4 H22 L18 26 H-18Z" fill="#A8683A" /><path d="M-21 8 H21" /><ellipse cy="-4" rx="22" ry="7" fill="#4FB2CC" /><path d="M-10 -14 q-6 -8 -2 -14 M2 -14 v-16 M14 -14 q6 -6 4 -12" stroke="#4FB2CC" strokeWidth="5" fill="none" /></g>,
  62: <g {...S}><path d="M-26 -18 V24 M-26 -10 L10 -20 V14 L-26 22 M-26 6 L10 -2 M-14 -13 V18 M-2 -16 V16" fill="none" stroke="#7A4A28" strokeWidth="5" /><path d="M18 8 h12 m-5 -5 l5 5 l-5 5" fill="none" /></g>,
  64: <g {...S}><path d="M-18 -24 H0 V0 Q18 0 20 12 H-18Z" fill="#D44E86" /><circle cx="-11" cy="19" r="6" fill="#F7C65B" /><circle cx="12" cy="19" r="6" fill="#F7C65B" /><path d="M-28 28 H28" strokeWidth="5" stroke="#7A4A28" /></g>,
  87: <g {...S}><path d="M0 -30 V-20" /><path d="M-14 -20 H14 L18 14 H-18Z" fill="#F7D34F" /><path d="M-20 14 H20 V22 H-20Z" fill="#7A4A28" /><path d="M0 -8 q8 8 0 16 q-8 -8 0 -16Z" fill="#E8743B" /></g>,
  93: <g {...S}><path d="M-26 20 q8 -22 16 -8 t16 -6 t18 -10" fill="none" stroke="#8A5CB8" strokeWidth="6" /><path d="M2 -6 L18 -28 L28 -20 L12 2 L0 4Z" fill="#E0483E" /></g>,
  95: <><Acorn x={-14} y={8} s={0.72} /><Acorn x={15} y={-6} s={0.72} /><path d="M-2 -22 l-10 -6 M-6 -12 l-12 -3 M26 22 l-9 -4" {...S} /></>,
  98: <g {...S}><circle cx="-18" cy="-8" r="8" fill="#B47A4A" /><path d="M-28 22 Q-28 4 -18 4 Q-8 4 -8 22Z" fill="#2D8FA8" /><circle cx="14" cy="-12" r="9" fill="#B47A4A" /><path d="M2 22 Q2 0 14 0 Q26 0 26 22Z" fill="#E0483E" /><path d="M-8 8 L4 6" strokeWidth="5" /></g>,
}
export const Deed = ({ n }: { n: number }) => <>{DEEDS[n]}</>
export const LADDER_LIST = Object.keys(LADDERS).map(Number)
export const CHUTE_LIST = Object.keys(CHUTES).map(Number)

const WEDGE = ['#E0483E', '#F7C65B', '#3D8B4B', '#2D8FA8', '#8A5CB8', '#E8743B']
/** A spinner of radius 100 with an arrow that comes to rest on \`face\`. Every new \`turns\` adds whole rounds. */
export function Spinner({ face, turns }: { face: number | null; turns: number }) {
  const angle = turns * 1080 + (face ? (face - 1) * 60 + 30 + ((turns * 17) % 30) - 15 : 0)
  return (
    <g>
      <circle r="104" cy="6" fill="#000" opacity=".35" /><circle r="104" fill="#7A4A28" stroke="#2b160b" strokeWidth="5" />
      {WEDGE.map((c, i) => { const p = (a: number, r: number) => \`\${(Math.sin(a) * r).toFixed(1)} \${(-Math.cos(a) * r).toFixed(1)}\`; const a = (i * Math.PI) / 3; const m = a + Math.PI / 6; return <g key={c}><path d={\`M0 0 L\${p(a, 92)} A92 92 0 0 1 \${p(a + Math.PI / 3, 92)}Z\`} fill={c} stroke={CREAM} strokeWidth="4" /><text x={Math.sin(m) * 72} y={-Math.cos(m) * 72 + 12} textAnchor="middle" fontWeight="600" fontSize="24" fill={i === 1 ? '#2b160b' : '#fff'} style={{ fontFamily: 'var(--font-display)' }}>{i + 1}</text></g> })}
      <g style={{ transform: \`rotate(\${angle}deg)\`, transition: 'transform 900ms cubic-bezier(.15,.7,.2,1)' }}><path d="M0 -56 L15 -28 H6 V30 H-6 V-28 H-15Z" fill="#2b160b" stroke={CREAM} strokeWidth="3.5" strokeLinejoin="round" /></g>
      <circle r="13" fill={CREAM} stroke="#2b160b" strokeWidth="4" />
    </g>
  )
}
/** A leafy crown of a tree, about 2r across. */
export const Leaves = ({ x, y, r, c = LEAF }: { x: number; y: number; r: number; c?: string }) => <g transform={\`translate(\${x} \${y}) scale(\${r / 100})\`}><path d="M-96 20 Q-122 -30 -72 -52 Q-62 -104 -8 -92 Q46 -118 72 -66 Q122 -48 100 8 Q112 62 56 66 Q14 100 -34 72 Q-92 78 -96 20Z" fill={c} /><path d="M-60 -22 q14 -26 40 -28 M10 -48 q24 -8 40 12 M-30 26 q24 14 50 2" stroke="#fff" strokeOpacity=".18" strokeWidth="9" fill="none" strokeLinecap="round" /></g>
`;export{e as default};