var e=`import type { CoverProps } from '../types'
import { Bill, Duck, Pond, Reeds } from './Duck'

const Full = ({ x, y, s, c, head, odd }: { x: number; y: number; s: number; c: string; head: string; odd?: boolean }) => (
  <g transform={\`translate(\${x} \${y}) scale(\${s})\`}><Duck colour={c} odd={!!odd} /><ellipse cx="66" cy="-152" rx="48" ry="46" fill={head} stroke="#2a1c12" strokeWidth="6" /><g transform="translate(106 -146)"><Bill /></g><circle cx={odd ? 74 : 80} cy="-160" r={odd ? 14 : 8} fill="#fff8e6" stroke="#2a1c12" strokeWidth="4" /><circle cx={odd ? 78 : 82} cy="-160" r="5" fill="#2a1c12" /><path d="M-110 6Q-60 -8 0 6T100 4" stroke="#d9f0e4" strokeWidth="8" fill="none" strokeLinecap="round" /></g>
)
/** Four decoys in a row, and one that is not quite sure of itself. */
export const Cover = ({ bare, wide }: CoverProps) => (
  <g transform={wide ? 'translate(300 -60)' : 'translate(100 -60)'}>
    <Pond water={540} /><Reeds x={30} y={620} s={1.300} /><Reeds x={1400} y={640} s={1.450} />
    {!bare && <><Full x={260} y={690} s={1.150} c="#a8693a" head="#2f6f5e" /><Full x={560} y={680} s={1.150} c="#a8693a" head="#2f6f5e" /><Full x={1160} y={690} s={1.150} c="#a8693a" head="#2f6f5e" /><g transform="rotate(-4 860 800)"><Full x={850} y={850} s={1.900} c="#f0b550" head="#f0b550" odd /></g></>}
  </g>
)
`;export{e as default};