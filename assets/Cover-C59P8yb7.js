var e=`import type { CoverProps } from '../types'
import { Bee, HEX, Meadow, Pot } from './Hive'

/** Bees around an open comb in a meadow. */
export const Cover = ({ bare, wide }: CoverProps) => (
  <g><Meadow w={1600} h={900} />
    {!bare && <g transform={wide ? 'translate(250 0)' : undefined}>
      <path d="M800 60V-20" stroke="#5b350a" strokeWidth="26" />
      {[[0, 0], [1, 0], [2, 0], [-0.5, 1], [0.5, 1], [1.5, 1], [2.5, 1], [0, 2], [1, 2], [2, 2]].map(([c, r], i) => <g key={i} transform={\`translate(\${530 + c! * 180} \${60 + r! * 158}) scale(1.740)\`}><polygon points={HEX} fill={i % 3 === 1 ? '#8a5410' : '#ffcf4a'} stroke="#a8690f" strokeWidth="7" strokeLinejoin="round" />{i % 3 === 1 ? <path d="M8 60Q30 44 50 60T92 60V80L50 104 8 80Z" fill="#ffb31a" /> : <path d="M22 36L50 20" stroke="#fff3bf" strokeWidth="7" strokeLinecap="round" />}</g>)}
      <g transform="translate(420 300) scale(2.3)"><Bee /></g><g transform="translate(1230 250) scale(1.900)"><Bee flip /></g><g transform="translate(1080 660) scale(1.500)"><Bee flip /></g><g transform="translate(590 740) scale(2.400)"><Pot /></g><g transform="translate(800 770) scale(1.900)"><Pot /></g>
    </g>}
  </g>
)
`;export{e as default};