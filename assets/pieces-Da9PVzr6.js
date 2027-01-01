var e=`import { Spots } from '../../kit/ui'
import type { Side } from './engine'

export const TEAL = '#1F8A8C'
export const WALNUT = '#5A321F'
export const MAPLE = '#E2BC82'
export const BRASS = '#E0AE4F'
export const NIGHT = '#0F2B33'

/** A checker of shell or of black horn, 100 units across. */
export function Man({ side }: { side: Side }) {
  const [face, edge, cut] = side ? ['#2B2629', '#120E10', '#E0AE4F'] : ['#F6EBD3', '#A58B60', '#1F8A8C']
  return (
    <g>
      <circle cx="3" cy="5" r="49" fill="#000" opacity=".3" />
      <circle r="48" fill={face} stroke={edge} strokeWidth="4" /><circle r="37" fill="none" stroke={cut} strokeWidth="3" />
      {[0, 45, 90, 135].map((a) => <ellipse key={a} rx="25" ry="7" transform={\`rotate(\${a})\`} fill="none" stroke={cut} strokeWidth="3" />)}<circle r="6" fill={cut} />
    </g>
  )
}
export const Die = ({ face, side, spent }: { face: number; side: Side; spent?: boolean }) => (
  <g><rect x="-44" y="-40" width="92" height="92" rx="18" fill="#000" opacity=".35" /><rect x="-46" y="-46" width="92" height="92" rx="18" fill={side ? '#2B2629' : '#F6EBD3'} stroke={side ? BRASS : '#A58B60'} strokeWidth="3" /><Spots face={face} fill={side ? BRASS : NIGHT} />{spent && <rect x="-48" y="-48" width="100" height="104" rx="20" fill="#8e5732" opacity=".66" />}</g>
)
export const Cube = ({ value }: { value: number }) => (
  <g><rect x="-41" y="-37" width="86" height="86" rx="12" fill="#000" opacity=".35" /><rect x="-43" y="-43" width="86" height="86" rx="12" fill={BRASS} stroke="#7d5a1c" strokeWidth="4" /><text y="17" textAnchor="middle" fontSize="48" fontWeight="800" fill={NIGHT}>{value}</text></g>
)
/** An eight-pointed inlay star, 100 units across. */
export const Inlay = ({ a, b }: { a: string; b: string }) => <g><path d={STAR} fill={a} /><path d={STAR} transform="scale(.66) rotate(22.5)" fill={b} /><path d={STAR} transform="scale(.36)" fill={a} /></g>
const STAR = Array.from({ length: 16 }, (_, i) => { const r = i % 2 ? 36 : 50, t = (i * Math.PI) / 8; return \`\${i ? 'L' : 'M'}\${(r * Math.sin(t)).toFixed(1)} \${(-r * Math.cos(t)).toFixed(1)}\` }).join('') + 'Z'
/** The narrow band of inlay around the board. */
export const Marquetry = ({ id }: { id: string }) => <pattern id={id} width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill={WALNUT} /><path d="M0 0 L18 18 L0 36Z M36 0 L18 18 L36 36Z" fill={MAPLE} /><path d="M18 8 L28 18 L18 28 L8 18Z" fill={TEAL} stroke={WALNUT} strokeWidth="2" /></pattern>
`;export{e as default};