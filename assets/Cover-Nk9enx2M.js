var e=`import type { CoverProps } from '../types'
import { Meadow, Sheep } from './Meadow'

/** A flock at sunset. One of them has come undone. */
export const Cover = ({ bare, wide }: CoverProps) => (
  <g transform={wide ? 'translate(300 -60)' : 'translate(100 -60)'}>
    <Meadow day={0.36} sun />
    {!bare && <>{[[180, 800, 1], [470, 770, 0.92], [1230, 800, 1]].map(([x, y, s]) => <g key={x} transform={\`translate(\${x} \${y}) scale(\${s! * 1.350})\`}><Sheep band={x === 470 ? '#3f7fb8' : '#f25f5c'} face /></g>)}<g transform="translate(850 920) scale(2.300)"><Sheep band="#ffd35c" wolf face /></g><path d="M640 800Q560 860 600 930T500 950" fill="none" stroke="#fff8ec" strokeWidth="11" strokeLinecap="round" /></>}
  </g>
)
`;export{e as default};