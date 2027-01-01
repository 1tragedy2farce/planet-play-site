var e=`import type { Skin } from '../types'
import { Brush, Disc, PAPER, RED, SUMI } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill={SUMI} /><circle cx="100" cy="100" r="90" fill={PAPER} />
      <g transform="translate(100 100) scale(1.72)" opacity=".9"><Brush colour={RED} /></g>
      <g transform="translate(78 84) scale(.82)"><Disc side={1} /></g><g transform="translate(122 118) scale(.82)"><Disc side={2} /></g>
    </g>
  ),
  vars: {
    '--world': 'radial-gradient(70% 60% at 82% 6%, #c8412f2e, transparent 70%), radial-gradient(90% 60% at 10% 110%, #8b7a5f40, transparent 70%), linear-gradient(180deg, #2f2b31, #18161a)',
    '--ink': '#131115', '--soft': '#efe4cc', '--color-haze': '#b8ada0', '--color-gold': '#e9c98a',
    '--row': '#131115b8', '--panel': 'linear-gradient(165deg, #3b363d, #242026)', '--well': '#131115', '--edge': '#8b7f78', '--chip': '#131115c8',
    '--main': '#c8412f', '--main-ink': '#fff6e8', '--main-edge': '#7a2015', '--quiet': '#4c4650', '--quiet-edge': '#29252c',
  },
}
`;export{e as default};