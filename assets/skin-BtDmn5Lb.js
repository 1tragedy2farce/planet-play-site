var e=`import type { Skin } from '../types'
import { Burst, CREAM, DEEP, Heart, MUSTARD, ORANGE, Star, TEAL, Coin } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g><circle cx="100" cy="100" r="95" fill={MUSTARD} /><g transform="translate(100 100)"><Burst r={84} fill={ORANGE} /></g><rect x="42" y="78" width="116" height="78" rx="10" fill={TEAL} stroke={CREAM} strokeWidth="6" /><path d="M78 78 V64 Q78 56 86 56 H114 Q122 56 122 64 V78" stroke={CREAM} strokeWidth="8" fill="none" /><g transform="translate(66 118)"><Star r={15} /></g><g transform="translate(100 118)"><Heart r={16} /></g><g transform="translate(134 118)"><Coin r={16} /></g></g>
  ),
  vars: {
    '--world': \`radial-gradient(circle at 12% 12%, #f3c13a33 0 3.2rem, transparent 3.3rem), radial-gradient(circle at 92% 30%, #e4572e38 0 5rem, transparent 5.1rem), radial-gradient(circle at 20% 88%, #e9849a2b 0 6.5rem, transparent 6.6rem), linear-gradient(170deg, #1c8c88, \${DEEP} 75%)\`,
    '--ink': DEEP, '--soft': '#E3F0E4', '--color-haze': '#B8DAD2', '--color-gold': '#FFD45E',
    '--row': '#06262acc', '--panel': 'linear-gradient(165deg, #1b7573, #0d3a3e)', '--well': '#072327', '--edge': MUSTARD, '--chip': '#0a2f33d9',
    '--main': ORANGE, '--main-ink': '#FFF7E8', '--main-edge': '#8E2B10', '--quiet': '#2B8F89', '--quiet-edge': '#0F4C4B',
  },
}
`;export{e as default};