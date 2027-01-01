var e=`import type { Skin } from '../types'
import { CupArt, DieArt } from './Die'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill="#7D5516" /><circle cx="100" cy="100" r="90" fill="#D9A441" /><circle cx="100" cy="100" r="80" fill="#5A1F1B" />
      <g transform="translate(86 92) rotate(-14) scale(.74)"><CupArt /></g>
      <g transform="translate(108 104) rotate(12) scale(.56)"><DieArt face={5} /></g>
    </g>
  ),
  vars: {
    '--world': 'radial-gradient(70% 60% at 50% 0%, #a3602c66, transparent 75%), repeating-linear-gradient(90deg, #0000 0 11.6rem, #0007 11.6rem 11.8rem), linear-gradient(180deg, #3a2013, #1b0e08)',
    '--ink': '#160b06', '--soft': '#f0dfc0', '--color-haze': '#d3b88f', '--color-gold': '#f0bd58',
    '--row': '#160b06c0', '--panel': 'linear-gradient(165deg, #55301a, #33190d)', '--well': '#1a0d07', '--edge': '#8a5d34', '--chip': '#1a0d07d0',
    '--main': '#e3ad45', '--main-ink': '#2a1407', '--main-edge': '#8a5d1a', '--quiet': '#6b2722', '--quiet-edge': '#35110f',
  },
}
`;export{e as default};