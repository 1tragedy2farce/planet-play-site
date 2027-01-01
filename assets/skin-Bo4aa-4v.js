var e=`import type { Skin } from '../types'
import { Tome } from './Tome'

export const skin: Skin = {
  Emblem: () => <g><circle cx="100" cy="100" r="96" fill="#d9b566" /><circle cx="100" cy="100" r="87" fill="#22345a" /><g transform="translate(100 104) scale(.56)"><Tome /></g></g>,
  vars: {
    '--world': 'radial-gradient(50% 60% at 50% 0%, #e9b96a33, transparent), repeating-linear-gradient(90deg, #ffffff08 0 .2rem, #0000 .2rem 3.4rem), linear-gradient(180deg, #223150, #101626)',
    '--ink': '#0d1220', '--soft': '#ece5d2', '--color-haze': '#b0b7cb', '--color-gold': '#e9c777',
    '--row': '#0d1220c0', '--panel': 'linear-gradient(165deg, #2f4169, #1b2540)', '--well': '#0d1220', '--edge': '#6b7ea9', '--chip': '#0d1220d0',
    '--main': '#e9c777', '--main-ink': '#241804', '--main-edge': '#94732a', '--quiet': '#93332e', '--quiet-edge': '#4d1613',
  },
}
`;export{e as default};