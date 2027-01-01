var e=`import type { ReactNode } from 'react'
import type { MOODS } from './engine'

export const SLAB = '#474d58'
const INK = '#2c303a'
const face = <circle r="42" fill="#ffd84d" stroke={INK} strokeWidth="6" />
const FACES: Record<(typeof MOODS)[number], ReactNode> = {
  love: <path d="M0 40C-64 -4 -42 -46 -16 -40 -6 -38 0 -26 0 -22 0 -26 6 -38 16 -40 42 -46 64 -4 0 40Z" fill="#ff5f86" stroke={INK} strokeWidth="6" strokeLinejoin="round" />,
  laugh: <g>{face}<path d="M-24 -10L-12 -18-6 -8M24 -10L12 -18 6 -8" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" /><path d="M-24 6H24Q20 32 0 32-20 32 -24 6Z" fill={INK} /><path d="M-12 24Q0 16 12 24 0 34 -12 24Z" fill="#ff8fb0" /></g>,
  wow: <g>{face}<circle cx="-15" cy="-12" r="7" fill={INK} /><circle cx="15" cy="-12" r="7" fill={INK} /><ellipse cy="18" rx="11" ry="14" fill={INK} /></g>,
  star: <path d="M0 -46L14 -15 47 -12 22 10 30 43 0 25-30 43-22 10-47 -12-14 -15Z" fill="#7fd0ff" stroke={INK} strokeWidth="6" strokeLinejoin="round" />,
  fire: <g stroke={INK} strokeWidth="6" strokeLinejoin="round"><path d="M0 44C-44 44 -40 2 -22 -12 -20 4 -12 4 -10 -6 -8 -26 2 -36 8 -46 10 -24 40 -8 36 18 34 36 18 44 0 44Z" fill="#ff7a2f" /><path d="M2 40C-18 38 -14 18 2 4 16 18 20 36 2 40Z" fill="#ffd84d" stroke="none" /></g>,
  puzzled: <g>{face}<circle cx="-15" cy="-6" r="6" fill={INK} /><circle cx="15" cy="-6" r="6" fill={INK} /><path d="M-25 -24L-8 -20M8 -28Q18 -32 26 -24M-12 22Q0 12 14 20" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" /></g>,
}
export const Mood = ({ mood, className, size }: { mood: (typeof MOODS)[number]; className?: string; size?: number }) => <svg viewBox="-52 -52 104 104" className={className} width={size} height={size} aria-hidden="true">{FACES[mood]}</svg>
export const Stick = ({ fill }: { fill: string }) => <g><rect x="-60" y="-15" width="120" height="30" rx="8" fill={fill} stroke={INK} strokeWidth="5" /><path d="M-48 -5H36" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".6" /></g>
/** The mayor, in a sash and a hat. */
export const Mayor = () => (
  <g stroke={INK} strokeWidth="6" strokeLinejoin="round"><path d="M-78 130Q-84 22 0 22 84 22 78 130Z" fill="#34548c" /><path d="M-52 36L46 130H4L-72 62Z" fill="#ffd84d" /><path d="M-14 24L0 48 14 24Z" fill="#f7f4ea" /><circle cy="-18" r="44" fill="#d99a6c" /><path d="M-52 -46H52V-58H34V-112H-34V-58H-52Z" fill={INK} /><path d="M-34 -70H34" stroke="#ff8fb0" strokeWidth="10" /><path d="M-30 4Q-14 -14 0 -2 14 -14 30 4 14 12 0 4-14 12-30 4Z" fill="#f7f4ea" strokeWidth="4" /><circle cx="-15" cy="-24" r="5" fill={INK} stroke="none" /><circle cx="15" cy="-24" r="5" fill={INK} stroke="none" /></g>
)
/** A small town square: a row of houses, and cobbles. */
export const Square = ({ w = 1400, h = 1000, top = 150, children }: { w?: number; h?: number; top?: number; children?: ReactNode }) => (
  <g><rect width={w} height={h} fill="#9fd3ee" />
    {Array.from({ length: Math.ceil(w / 140) }, (_, i) => { const t = top - 110 + ((i * 47) % 60); const c = ['#f0a58a', '#f6d28b', '#a9cfa4', '#e7b7c8', '#b9c4e8'][i % 5]; return <g key={i} transform={\`translate(\${i * 140} 0)\`}><path d={\`M0 \${top + 20}V\${t}L70 \${t - 46} 140 \${t}V\${top + 20}Z\`} fill={c} stroke={INK} strokeWidth="5" strokeLinejoin="round" />{[24, 80].map((x) => <rect key={x} x={x} y={t + 18} width="34" height="44" rx="4" fill="#fff6d8" stroke={INK} strokeWidth="4" />)}</g> })}
    <rect y={top} width={w} height={h - top} fill="#b9ab9c" />
    {Array.from({ length: Math.ceil((h - top) / 62) }, (_, r) => Array.from({ length: Math.ceil(w / 110) + 1 }, (_, c) => <rect key={\`\${r}-\${c}\`} x={c * 110 - (r % 2) * 55 + 4} y={top + r * 62 + 4} width="102" height="54" rx="16" fill={['#c9bcad', '#c2b4a4', '#d0c4b6'][(r * 5 + c * 3) % 3]} />))}{children}</g>
)
`;export{e as default};