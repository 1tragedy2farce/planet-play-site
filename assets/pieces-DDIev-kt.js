var e=`import { colourOf } from '../../../shared/protocol'
import { Mark } from '../../kit/ui'

export const TIN = '#16464C'
export const DEEP = '#0D2A2F'
export const GOLD = '#D8A63A'
export const CREAM = '#F6EACB'
export const RED = '#B2392F'

/** A glass marble with the player's own symbol inside, 100 units across. */
export function Marble({ colour, plain }: { colour: string; plain?: boolean }) {
  const { hex } = colourOf(colour)
  return (
    <g>
      <ellipse cx="5" cy="9" rx="46" ry="44" fill="#041114" opacity=".5" />
      <circle r="45" fill={hex} stroke="#0b1d21" strokeWidth="4" /><circle r="43" fill="#0b1d21" opacity=".16" /><circle cx="6" cy="8" r="30" fill="#fff" opacity=".2" />
      {!plain && <Mark colour={colour} r={25} fill="#0b1d21" />}
      <ellipse cx="-17" cy="-24" rx="16" ry="9" transform="rotate(-38 -17 -24)" fill="#fff" opacity=".85" />
    </g>
  )
}
/** Fans of gold rays, the ornament of the tin. Centred on 0,0, opening upwards, 100 units high. */
export const Fan = ({ n = 7, colour = GOLD }: { n?: number; colour?: string }) => <g stroke={colour} fill="none" strokeWidth="4">{Array.from({ length: n }, (_, i) => { const t = ((i / (n - 1)) * 2 - 1) * 1.25; return <path key={i} d={\`M0 0 L\${100 * Math.sin(t)} \${-100 * Math.cos(t)}\`} /> })}{[44, 72, 100].map((r) => <path key={r} d={\`M\${-r * Math.sin(1.25)} \${-r * Math.cos(1.25)} A\${r} \${r} 0 0 1 \${r * Math.sin(1.25)} \${-r * Math.cos(1.25)}\`} />)}</g>
`;export{e as default};