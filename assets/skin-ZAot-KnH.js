var e=`import type { Skin } from '../types'
import { DOODLES } from '../../party/drawing'
import { Tee } from './Tee'

export const skin: Skin = {
  Emblem: () => <g><circle cx="100" cy="100" r="96" fill="#17a398" /><circle cx="100" cy="100" r="88" fill="none" stroke="#fff" strokeWidth="5" strokeDasharray="14 10" /><g transform="translate(22 20) scale(.39)"><Tee cloth={4} drawing={DOODLES[0]} /></g></g>,
  vars: {
    '--world': 'radial-gradient(#ffffff0d 22%, transparent 24%) 0 0 / 1.4rem 1.4rem, linear-gradient(115deg, #e4572e33 0 30%, transparent 30.2%), linear-gradient(180deg, #24394a, #131c26)',
    '--ink': '#0f1720', '--soft': '#e6edf0', '--color-haze': '#a7bac4', '--color-gold': '#ffc914',
    '--row': '#0f1720c0', '--panel': 'linear-gradient(165deg, #2f4a5c, #1b2a36)', '--well': '#0f1720', '--edge': '#5f7f92', '--chip': '#0f1720d0',
    '--main': '#ffc914', '--main-ink': '#221a02', '--main-edge': '#ab7f00', '--quiet': '#127e76', '--quiet-edge': '#07423e',
  },
}
`;export{e as default};