var e=`import { useId } from 'react'
import type { Kind, Side } from './moves'

export const IVORY = '#F1E4C8'
export const OAK = '#4A2C1B'
export const LIGHT = '#DCD2BA'
export const DARK = '#6F8791'
export const GOLD = '#D7A54A'
export const NIGHT = '#17232B'

const SHAPE: Record<Kind, string> = {
  p: 'M-16 29 C-13 16 -8 8 -8 0 H-13 V-5 H-9 A13 13 0 1 1 9 -5 H13 V0 H8 C8 8 13 16 16 29Z',
  r: 'M-20 29 L-15 -8 L-22 -14 V-36 H-13 V-28 H-5 V-36 H5 V-28 H13 V-36 H22 V-14 L15 -8 L20 29Z',
  n: 'M-19 29 C-20 12 -5 6 -6 -5 C-12 0 -17 4 -23 4 C-31 3 -32 -7 -27 -12 C-21 -18 -18 -28 -9 -33 L-9 -44 L2 -35 C19 -30 25 -6 20 29Z',
  b: 'M-18 29 C-15 16 -9 10 -8 4 H-13 V-1 C-20 -14 -12 -28 0 -38 C12 -28 20 -14 13 -1 V4 H8 C9 10 15 16 18 29Z',
  q: 'M-20 29 C-15 14 -12 8 -13 0 L-27 -28 L-14 -18 L-9 -36 L0 -19 L9 -36 L14 -18 L27 -28 L13 0 C12 8 15 14 20 29Z',
  k: 'M-20 29 C-15 14 -12 8 -13 0 C-28 -8 -25 -27 -11 -27 C-5 -27 -2 -23 0 -18 C2 -23 5 -27 11 -27 C25 -27 28 -8 13 0 C12 8 15 14 20 29Z',
}
/** A carved chess piece in a 100 x 100 box centred on 0,0. */
export function Piece({ kind, side }: { kind: Kind; side: Side }) {
  const id = useId()
  const [body, shine, line, cut] = side ? [OAK, '#8A5A38', '#1D100A', '#E0B984'] : [IVORY, '#FFFDF4', '#5B4630', '#8F7650']
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs><linearGradient id={id} x1="0" x2="1"><stop offset="0" stopColor={shine} /><stop offset=".45" stopColor={body} /><stop offset="1" stopColor={side ? '#2C180E' : '#C9B48A'} /></linearGradient></defs>
      <ellipse cx="3" cy="42" rx="31" ry="6" fill="#0c1215" opacity=".35" />
      <g fill={\`url(#\${id})\`} stroke={line} strokeWidth="3.4">
        <path d={SHAPE[kind]} />
        {kind === 'k' && <path d="M-4 -19 V-31 H-11 V-39 H-4 V-46 H4 V-39 H11 V-31 H4 V-19Z" />}
        {kind === 'q' && [[-27, -30], [-9, -38], [9, -38], [27, -30]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.6" />)}
        {kind === 'b' && <circle cy="-40" r="4.6" />}
        <path d="M-27 43 V35 Q-27 29 -20 28 H20 Q27 29 27 35 V43Z" />
      </g>
      <g fill="none" stroke={cut} strokeWidth="2.6">
        <path d="M-21 39 l5 -6 l5 6 l5 -6 l5 6 l5 -6 l5 6 l5 -6 l5 6" />
        {kind === 'n' && <><path d="M4 -29 Q13 -18 11 2 M12 -20 Q17 -10 16 6" /><circle cx="-10" cy="-20" r="2.4" fill={cut} /><path d="M-25 -4 l4 1" /></>}
        {kind === 'b' && <path d="M-1 -27 V-10 M-7 -19 H5" />}
        {kind === 'r' && <path d="M-14 -14 H14 M-3 14 V4 a3 3 0 0 1 6 0 V14" />}
        {kind === 'q' && <path d="M-13 -5 H13 M-10 8 H10" />}
        {kind === 'k' && <path d="M-13 -4 H13 M-10 8 H10" />}
        {kind === 'p' && <path d="M-7 -13 A8 8 0 0 1 0 -21" />}
      </g>
    </g>
  )
}
/** A band of plaited knotwork, \`n\` crossings long, 40 units each. */
export const Knot = ({ n, colour, back }: { n: number; colour: string; back: string }) => (
  <g fill="none" strokeLinecap="round">
    {[1, -1].map((s) => Array.from({ length: n }, (_, i) => <path key={\`\${s}\${i}\`} d={\`M\${i * 40} \${s * (i % 2 ? 10 : -10)} C\${i * 40 + 18} \${s * (i % 2 ? 10 : -10)} \${i * 40 + 22} \${s * (i % 2 ? -10 : 10)} \${i * 40 + 40} \${s * (i % 2 ? -10 : 10)}\`} stroke={colour} strokeWidth="7" />))}
    {Array.from({ length: n }, (_, i) => <circle key={i} cx={i * 40 + 20} r="3" fill={back} />)}
  </g>
)
`;export{e as default};