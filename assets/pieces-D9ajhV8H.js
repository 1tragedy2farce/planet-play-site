var e=`import type { Side } from './engine'

export const MOSS = '#5F7F45'
export const KAYA = '#D9AD66'
export const INK = '#23201B'
export const MIST = '#DDE4D6'
export const CLAY = '#B5563C'

/** A river stone, 100 units across. No two lie quite the same way: \`n\` turns it. */
export function Stone({ side, n = 0 }: { side: Side; n?: number }) {
  const [a, b, c] = side ? ['#F7F5EE', '#C9C6B8', '#FFFFFF'] : ['#34373A', '#121315', '#7C858A']
  return (
    <g>
      <ellipse cx="4" cy="7" rx="48" ry="47" fill="#1b1408" opacity=".38" />
      <circle r="48" fill={b} /><circle cx="-3" cy="-4" r="43" fill={a} />
      <path d="M-30 -16 Q-18 -36 8 -35 Q-14 -28 -24 -10Z" fill={c} opacity=".85" />
      {side === 1 && <g transform={\`rotate(\${n * 47})\`} stroke="#DAD6C6" strokeWidth="2.5" fill="none"><path d="M-36 8 Q0 20 36 6 M-30 22 Q0 32 30 20" /></g>}
    </g>
  )
}
/** Raked gravel with rings around a rock, in a 200 x 200 box centred on 0,0. */
export const Garden = () => (
  <g fill="none" stroke="#C4C7B4" strokeWidth="5">{[58, 74, 90].map((r) => <ellipse key={r} rx={r} ry={r * 0.72} />)}<path d="M-44 14 Q-46 -30 -10 -38 Q30 -44 42 -6 Q50 26 20 30 Q-34 36 -44 14Z" fill="#6E746C" stroke="#474C46" /><path d="M-40 16 Q-20 0 6 14 Q28 4 40 14 Q30 34 0 32 Q-34 36 -40 16Z" fill={MOSS} stroke="none" /></g>
)
`;export{e as default};