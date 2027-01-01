var e=`import type { Skin } from '../types'
import { AMBER, LEAD, PANES, PEARL, PLUM } from './glass'

export const skin: Skin = {
  Emblem: () => (
    <g><circle cx="100" cy="100" r="97" fill={LEAD} />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d="M0 0 L-44.500 -77 A89 89 0 0 1 44.500 -77Z" transform={\`translate(100 100) rotate(\${i * 60})\`} fill={PANES[[3, 1, 0, 4, 2, 5][i]!]![0]} stroke={LEAD} strokeWidth="7" />)}<circle cx="100" cy="100" r="37" fill={LEAD} /><circle cx="100" cy="100" r="30" fill={PEARL} /><path d="M84 114 V98 L100 82 L116 98 V114Z" fill={AMBER} stroke={LEAD} strokeWidth="5" strokeLinejoin="round" /></g>
  ),
  vars: {
    '--world': \`radial-gradient(45% 40% at 85% 0%, #f4b63f40, transparent 70%), radial-gradient(50% 45% at 0% 30%, #cf573030, transparent 70%), radial-gradient(60% 50% at 60% 100%, #2f7f8f4a, transparent 70%), linear-gradient(180deg, #2f2548, \${LEAD} 80%)\`,
    '--ink': '#0c1226', '--soft': PEARL, '--color-haze': '#b9bfd8', '--color-gold': '#f7c766',
    '--row': '#0c1226b8', '--panel': 'linear-gradient(165deg, #4a3866, #20203f)', '--well': '#0c1226', '--edge': '#8a80b0', '--chip': '#0c1226c8',
    '--main': AMBER, '--main-ink': '#2b1903', '--main-edge': '#9c6a12', '--quiet': '#534373', '--quiet-edge': PLUM,
  },
}
`;export{e as default};