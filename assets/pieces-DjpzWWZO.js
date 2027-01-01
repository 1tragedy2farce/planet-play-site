var e=`import type { ReactNode } from 'react'
import { colourOfTile, shapeOf } from './engine'

export const RED = '#A92F27'
export const NAVY = '#22384F'
export const PAPER = '#F7EFDC'
export const TAN = '#C79A62'
export const INK = '#1E1A1A'
export const INKS = ['#D13A2E', '#EF8A2C', '#F6CB35', '#3E9150', '#2F74BF', '#7F4BA5']
const star = Array.from({ length: 16 }, (_, i) => { const r = i % 2 ? 15 : 30, a = (i * Math.PI) / 8; return \`\${i ? 'L' : 'M'}\${(Math.sin(a) * r).toFixed(1)} \${(-Math.cos(a) * r).toFixed(1)}\` }).join('') + 'Z'
export const SHAPE: ReactNode[] = [
  <circle r="25" />,
  <path d="M-27 -15 L-15 -27 L0 -12 L15 -27 L27 -15 L12 0 L27 15 L15 27 L0 12 L-15 27 L-27 15 L-12 0Z" />,
  <path d="M0 -31 L24 0 L0 31 L-24 0Z" />,
  <rect x="-23" y="-23" width="46" height="46" />,
  <path d={star} />,
  <path d="M0 0 m-9 -9 a14 14 0 1 1 18 0 a14 14 0 1 1 0 18 a14 14 0 1 1 -18 0 a14 14 0 1 1 0 -18Z" />,
]
const EDGE = [-36, -24, -12, 0, 12, 24, 36].flatMap((k) => [[k, -48], [k, 48], [-48, k], [48, k]])
/** One stamp, 100 x 100, centred on 0,0. Each ink has its own price, so colours can be told apart without seeing them. */
export function Stamp({ tile, hole = PAPER }: { tile: number; hole?: string }) {
  const c = colourOfTile(tile)
  return (
    <g>
      <rect x="-48" y="-48" width="96" height="96" fill="#fff" />{EDGE.map(([x, y]) => <circle key={\`\${x},\${y}\`} cx={x} cy={y} r="3.6" fill={hole} />)}
      <rect x="-40" y="-40" width="80" height="80" fill={INKS[c]} stroke={INK} strokeWidth="2.5" /><rect x="-35.5" y="-35.5" width="71" height="71" fill="none" stroke="#fff" strokeWidth="1.5" opacity=".6" />
      <g fill="#FFFBEF" stroke={INK} strokeWidth="4" strokeLinejoin="round" transform="translate(5 5) scale(.93)">{SHAPE[shapeOf(tile)]}</g>
      <rect x="-40" y="-40" width="25" height="25" fill={INK} /><text x="-27.5" y="-20" textAnchor="middle" fontSize="23" fontWeight="900" fill="#fff">{c + 1}</text>
    </g>
  )
}
/** A round postmark, centred on 0,0. */
export const Postmark = ({ colour, children }: { colour: string; children?: ReactNode }) => <g fill="none" stroke={colour} strokeWidth="5"><circle r="52" /><circle r="38" strokeWidth="3" /><path d="M50 -22 q24 -14 48 0 t48 0 M53 0 q24 -14 48 0 t48 0 M50 22 q24 -14 48 0 t48 0" />{children}</g>
`;export{e as default};