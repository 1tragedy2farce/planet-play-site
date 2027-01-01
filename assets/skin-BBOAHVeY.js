var e=`import type { Skin } from '../types'
import { Bee, HEX } from './Hive'

export const skin: Skin = {
  Emblem: () => <g><circle cx="100" cy="100" r="96" fill="#7a4a10" /><circle cx="100" cy="100" r="85" fill="#f9b91f" />{[[65, 24], [29, 88], [101, 88]].map(([x, y]) => <polygon key={x} points={HEX} transform={\`translate(\${x} \${y}) scale(.7)\`} fill="#ffe08a" stroke="#a8690f" strokeWidth="7" />)}<g transform="translate(98 106) scale(1.2)"><Bee /></g></g>,
  vars: {
    '--world': 'radial-gradient(70% 50% at 80% 0%, #ffe08a55, transparent 75%), linear-gradient(180deg, #a8690f, #5b350a)',
    '--ink': '#2a1906', '--soft': '#ffefcb', '--color-haze': '#e6c48d', '--color-gold': '#ffd24a',
    '--row': '#2a1906c0', '--panel': 'linear-gradient(165deg, #b57518, #6e420c)', '--well': '#331f08', '--edge': '#ffd24a', '--chip': '#331f08d0',
    '--main': '#ffc21f', '--main-ink': '#2a1906', '--main-edge': '#9c6208', '--quiet': '#96610f', '--quiet-edge': '#4b2d07',
  },
}
`;export{e as default};