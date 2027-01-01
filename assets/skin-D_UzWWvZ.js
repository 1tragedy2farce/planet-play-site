var e=`import type { Skin } from '../types'
import { CREAM, HEDGE, LAWN, Mallet, Rose } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g><circle cx="100" cy="100" r="96" fill={HEDGE} /><circle cx="100" cy="100" r="89" fill={CREAM} /><circle cx="100" cy="100" r="81" fill={LAWN} />
      <g transform="translate(100 112) rotate(42) scale(.82)"><Mallet /></g><g transform="translate(100 112) rotate(-42) scale(.82)"><Mallet band="#3f7fb5" /></g><g transform="translate(100 146) scale(.62)"><Rose /></g></g>
  ),
  vars: {
    '--world': 'repeating-linear-gradient(100deg, #ffffff07 0 5rem, transparent 5rem 10rem), radial-gradient(70% 55% at 50% 0%, #f0c04c2c, transparent 75%), linear-gradient(180deg, #2f5a3c, #13291c)',
    '--ink': '#0e1f15', '--soft': '#fff6df', '--color-haze': '#b5c9ac', '--color-gold': '#f0c04c',
    '--row': '#0e1f15b8', '--panel': 'linear-gradient(165deg, #376745, #1d3b28)', '--well': '#0e1f15', '--edge': '#86a682', '--chip': '#0e1f15c8',
    '--main': '#f0c04c', '--main-ink': '#2b1f06', '--main-edge': '#94701a', '--quiet': '#a83f5b', '--quiet-edge': '#5c1e2f',
  },
}
`;export{e as default};