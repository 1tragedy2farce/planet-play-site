var e=`import type { Skin } from '../types'
import { CHERRY, CHROME, CREAM, INK, Pie, TEAL } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g><circle cx="100" cy="100" r="95" fill={CHROME} /><circle cx="100" cy="100" r="86" fill={CHERRY} /><circle cx="100" cy="100" r="76" fill={CREAM} /><g transform="translate(100 99)"><Pie wedges={[0, 1, 2, 3, 4]} r={64} /></g></g>
  ),
  vars: {
    '--world': \`radial-gradient(70% 45% at 50% -8%, #ffd16655, transparent 75%), repeating-linear-gradient(90deg, #ffffff09 0 20px, transparent 20px 40px), linear-gradient(180deg, #A32A45, \${CHERRY} 35%, \${INK})\`,
    '--ink': INK, '--soft': '#FBE4D2', '--color-haze': '#E5B9AE', '--color-gold': '#FFD166',
    '--row': '#2a0d17b8', '--panel': 'linear-gradient(165deg, #8C2740, #4A1526)', '--well': '#210A12', '--edge': CHROME, '--chip': '#2a0d17d9',
    '--main': TEAL, '--main-ink': '#0B2A27', '--main-edge': '#2C7A71', '--quiet': '#8C3A52', '--quiet-edge': '#4A1526',
  },
}
`;export{e as default};