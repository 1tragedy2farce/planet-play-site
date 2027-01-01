var e=`import type { Skin } from '../types'
import { Slice } from './Meat'

export const skin: Skin = {
  Emblem: () => <g><circle cx="100" cy="100" r="96" fill="#ffe9b8" /><circle cx="100" cy="100" r="86" fill="#2d7a4f" /><g transform="translate(100 100) rotate(-8) scale(.74)"><Slice face /></g></g>,
  vars: {
    '--world': 'conic-gradient(#ffffff0c 25%, #0000 0 50%, #ffffff0c 0 75%, #0000 0) 0 0 / 5rem 5rem, linear-gradient(180deg, #5b2027, #2a0d12)',
    '--ink': '#1f090c', '--soft': '#fbe6d8', '--color-haze': '#dcb0a8', '--color-gold': '#ffd667',
    '--row': '#1f090cc0', '--panel': 'linear-gradient(165deg, #6d2a31, #40161b)', '--well': '#1f090c', '--edge': '#b96a68', '--chip': '#1f090cd0',
    '--main': '#ffd667', '--main-ink': '#2b1503', '--main-edge': '#ab7a14', '--quiet': '#2d7a4f', '--quiet-edge': '#133d26',
  },
}
`;export{e as default};