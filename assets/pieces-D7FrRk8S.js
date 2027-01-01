var e=`import type { ReactNode } from 'react'
import type { Camel } from './engine'

export const MADDER = '#C23B2E', SAND = '#F4D9A0', INDIGO = '#1F2F55', INK = '#2A1712', PALE = '#FBF0D4'
export const WOOL = ['#2F74B5', '#4C9150', '#E8802B', '#F0C23C', '#F7F1E1'] as const
const TRIM = ['#F4D9A0', '#F7F1E1', '#1F2F55', '#C23B2E', '#C23B2E'] as const
/** Every camel has its own saddle cloth, so colour is never the only sign. */
function Motif({ c }: { c: Camel }) {
  const t = TRIM[c]
  switch (c) {
    case 0: return <path d="M0 -40 L9 -27 L0 -14 L-9 -27Z M0 -33 L4 -27 L0 -21 L-4 -27Z" fill={t} fillRule="evenodd" />
    case 1: return <path d="M-12 -30 H12 M-14 -22 H14 M-15 -14 H15" stroke={t} strokeWidth="4" />
    case 2: return <path d="M-15 -16 L-8 -27 L0 -16 L8 -27 L15 -16" fill="none" stroke={t} strokeWidth="5" />
    case 3: return <>{[[0, -34], [-8, -23], [8, -23], [0, -15]].map(([x, y]) => <circle key={\`\${x}\${y}\`} cx={x} cy={y} r="3.6" fill={t} />)}</>
    case 4: return <><circle cy="-25" r="10" fill="none" stroke={t} strokeWidth="5" /><circle cy="-25" r="2.6" fill={t} /></>
  }
}
/** A camel of felt, facing right, with its feet at y 34. */
export const Dromedary = ({ c, flip = false }: { c: Camel; flip?: boolean }) => (
  <g transform={flip ? 'scale(-1 1)' : undefined} strokeLinejoin="round" strokeLinecap="round">
    <path d="M-46 34 L-41 4 Q-48 -10 -37 -16 Q-21 -20 -16 -34 Q0 -56 16 -34 Q21 -20 30 -18 Q35 -24 34 -40 Q35 -56 50 -54 L66 -46 Q68 -37 58 -35 L49 -34 Q51 -8 38 4 L36 34 H22 L18 12 H-20 L-27 34Z" fill={WOOL[c]} stroke={INK} strokeWidth="4.5" />
    <path d="M-20 -8 L-14 -34 Q0 -50 14 -34 L20 -8 Q0 -2 -20 -8Z" fill={INK} opacity={c === 4 ? 0.12 : 0.2} /><Motif c={c} />
    <circle cx="50" cy="-46" r="2.8" fill={INK} /><path d="M40 -52 L36 -60 M-41 0 Q-53 6 -50 18" fill="none" stroke={INK} strokeWidth="4" /><path d="M38 -28 L49 -26" stroke={MADDER} strokeWidth="4.5" />
  </g>
)
/** How high one camel stands above the next. */
export const STEP = 41
/** Two palms and water, or the shimmer of nothing at all. Centred on 0,0, 96 wide. */
export const Desert = ({ oasis }: { oasis: boolean }) => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <rect x="-48" y="-36" width="96" height="72" rx="8" fill={oasis ? '#3E8F87' : '#E0A458'} stroke={INK} strokeWidth="4" />
    {oasis ? <><ellipse cx="-14" cy="22" rx="26" ry="8" fill="#8FD0D0" stroke={INK} strokeWidth="2.5" /><path d="M-18 18 Q-14 -2 -20 -12" fill="none" stroke="#7a4a22" strokeWidth="6" /><path d="M-20 -14 Q-38 -26 -42 -8 Q-32 -14 -20 -14 Q-10 -30 4 -16 Q-8 -16 -20 -14 Q-22 -32 -34 -30" fill="#A6CB58" stroke={INK} strokeWidth="2.5" /></> : <path d="M-40 -8 q10 -10 20 0 t20 0 M-40 8 q10 -10 20 0 t20 0 M-40 24 q10 -10 20 0 t20 0" fill="none" stroke={MADDER} strokeWidth="5" />}
    <text x="26" y="12" textAnchor="middle" fontSize="34" fontWeight="900" fill={PALE} stroke={INK} strokeWidth="6" paintOrder="stroke">{oasis ? '+1' : '−1'}</text>
  </g>
)
export const Die = ({ c, n, s = 26 }: { c: Camel; n?: number; s?: number }) => <g><rect x={-s} y={-s} width={2 * s} height={2 * s} rx={s * 0.28} fill={WOOL[c]} stroke={INK} strokeWidth={s * 0.14} />{n === undefined ? <text y={s * 0.42} textAnchor="middle" fontSize={s * 1.2} fontWeight="900" fill={INK}>?</text> : [[[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]]][n - 1]!.map(([x, y]) => <circle key={\`\${x}\${y}\`} cx={x! * s * 0.44} cy={y! * s * 0.44} r={s * 0.19} fill={INK} />)}</g>
/** A Leg Betting tile: a woven tag with a camel and a value. */
export const Tag = ({ c, value, w = 92, h = 104, children }: { c: Camel; value: ReactNode; w?: number; h?: number; children?: ReactNode }) => <g><path d={\`M\${-w / 2} \${-h / 2} H\${w / 2} V\${h / 2 - 12} L\${w / 4} \${h / 2} L0 \${h / 2 - 12} L\${-w / 4} \${h / 2} L\${-w / 2} \${h / 2 - 12}Z\`} fill={PALE} stroke={INK} strokeWidth="4" strokeLinejoin="round" /><path d={\`M\${-w / 2 + 2} \${-h / 2 + 2} H\${w / 2 - 2} V\${-h / 2 + 11} H\${-w / 2 + 2}Z\`} fill={WOOL[c]} /><g transform={\`translate(-3 \${-h * 0.06}) scale(\${w / 150})\`}><Dromedary c={c} /></g><text y={h / 2 - 16} textAnchor="middle" fontSize={h * 0.27} fontWeight="900" fill={INK}>{value}</text>{children}</g>
/** A row of kilim steps, \`n\` of them, each 40 wide and 24 high. */
export const Steps = ({ n, a, b }: { n: number; a: string; b: string }) => <>{Array.from({ length: n }, (_, i) => <g key={i} transform={\`translate(\${i * 40} 0)\`}><rect width="40" height="24" fill={a} /><path d="M20 2 L38 12 L20 22 L2 12Z" fill={b} /><path d="M20 8 L28 12 L20 16 L12 12Z" fill={a} /></g>)}</>
/** Threads over everything, so that it looks woven. */
export const Weave = ({ k }: { k: string }) => <defs><pattern id={k} width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 1H8M0 5H8" stroke="#000" strokeWidth="1.3" opacity=".13" /><path d="M2 0V8M6 0V8" stroke="#fff" strokeWidth=".9" opacity=".12" /></pattern></defs>
/** The pyramid, 200 wide, its top at 0,-130. */
export const Pyramid = ({ left }: { left?: readonly Camel[] }) => <g strokeLinejoin="round"><path d="M0 -130 L104 20 H-104Z" fill={SAND} stroke={INK} strokeWidth="5" /><path d="M0 -130 L104 20 H34Z" fill="#D9A85B" stroke={INK} strokeWidth="5" />{[-90, -52, -16].map((y) => <path key={y} d={\`M\${-(y + 130) * 0.693} \${y} H\${(y + 130) * 0.227}\`} stroke={MADDER} strokeWidth="6" strokeDasharray="12 7" />)}{left && <g transform="translate(-22 -2) scale(.62)">{left.map((c, i) => <g key={c} transform={\`translate(\${(i - (left.length - 1) / 2) * 34} 0)\`}><rect x="-13" y="-13" width="26" height="26" rx="6" fill={WOOL[c]} stroke={INK} strokeWidth="4" /></g>)}</g>}</g>
`;export{e as default};