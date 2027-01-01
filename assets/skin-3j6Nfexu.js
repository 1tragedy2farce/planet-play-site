var e=`import type { Skin } from '../types'
import { DARK, Framed, Gavel, GILT, GREEN, PALE, RED } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g><circle cx="100" cy="100" r="95" fill={GREEN} /><circle cx="100" cy="100" r="86" fill="none" stroke={GILT} strokeWidth="6" /><g transform="translate(100 88)"><Framed of={15} w={92} /></g><g transform="translate(116 146) scale(1.55)"><Gavel /></g></g>
  ),
  vars: {
    '--world': \`radial-gradient(60% 40% at 50% -6%, #f5d99a44, transparent 75%), repeating-linear-gradient(90deg, #ffffff07 0 26px, transparent 26px 52px), linear-gradient(180deg, #28604f, \${GREEN} 45%, \${DARK})\`,
    '--ink': DARK, '--soft': PALE, '--color-haze': '#B9D0BE', '--color-gold': '#EBC46C',
    '--row': '#0a1a15b8', '--panel': 'linear-gradient(165deg, #2b6452, #143329)', '--well': '#08130f', '--edge': GILT, '--chip': '#0c1f19d9',
    '--main': RED, '--main-ink': '#FFF3DC', '--main-edge': '#3F0D15', '--quiet': '#35705D', '--quiet-edge': '#17382D',
  },
}
`;export{e as default};