var e=`import type { Skin } from '../types'
import { CREAM, Elephant, Flower, MARIGOLD, PINK, PLUM } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill={PINK} /><circle cx="100" cy="100" r="86" fill={MARIGOLD} /><circle cx="100" cy="100" r="80" fill="none" stroke={CREAM} strokeWidth="5" strokeDasharray="1 12" strokeLinecap="round" />
      <g transform="translate(100 100) scale(1.45)"><Flower a={CREAM} b={PINK} /></g><g transform="translate(98 112) scale(1.35)"><Elephant colour="mint" /></g>
    </g>
  ),
  vars: {
    '--world': \`radial-gradient(55% 45% at 85% 0%, \${MARIGOLD}55, transparent 70%), radial-gradient(circle, #fbebd212 0 .5rem, transparent .55rem) 0 0 / 3rem 3rem, linear-gradient(180deg, #8a2f58, #381129 85%)\`,
    '--ink': '#260a1b', '--soft': CREAM, '--color-haze': '#e0b3b4', '--color-gold': '#ffc45c',
    '--row': '#260a1bb8', '--panel': 'linear-gradient(165deg, #7c2a50, #44152f)', '--well': '#260a1b', '--edge': '#c98a8f', '--chip': '#260a1bc8',
    '--main': MARIGOLD, '--main-ink': '#361003', '--main-edge': '#9c5b08', '--quiet': '#8f3f63', '--quiet-edge': PLUM,
  },
}
`;export{e as default};