var e=`import type { Skin } from '../types'
import { BRASS, LEATHER, Letter, LINEN, NIGHT } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g><circle cx="100" cy="100" r="95" fill={LEATHER} /><circle cx="100" cy="100" r="86" fill="none" stroke={BRASS} strokeWidth="5" /><circle cx="100" cy="100" r="79" fill="none" stroke={BRASS} strokeWidth="1.6" strokeDasharray="4 5" /><g transform="translate(100 102) rotate(-8)"><Letter w={126} /></g></g>
  ),
  vars: {
    '--world': \`radial-gradient(70% 50% at 50% -8%, #8a4a3a66, transparent 75%), repeating-linear-gradient(45deg, #ffffff06 0 2px, transparent 2px 9px), linear-gradient(180deg, #4a2620, #2a1715 55%, \${NIGHT})\`,
    '--ink': NIGHT, '--soft': LINEN, '--color-haze': '#D3B99A', '--color-gold': '#E2B75E',
    '--row': '#140b0bb3', '--panel': 'linear-gradient(165deg, #57302a, #2b1816)', '--well': '#120a0a', '--edge': BRASS, '--chip': '#1b1012d9',
    '--main': '#C0392B', '--main-ink': '#FFF6E6', '--main-edge': '#6E1A13', '--quiet': '#6A4034', '--quiet-edge': '#331b16',
  },
}
`;export{e as default};