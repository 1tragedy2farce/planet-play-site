var e=`import type { Skin } from '../types'
import { BRASS, Card, INK, MOSS, PAPER, WALNUT } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill={WALNUT} /><circle cx="100" cy="100" r="86" fill="none" stroke={BRASS} strokeWidth="5" /><circle cx="100" cy="100" r="78" fill={MOSS} />
      <g transform="translate(70 104) rotate(-12) scale(.92)"><Card n={6} /></g><g transform="translate(130 104) rotate(11) scale(.92)"><Card n={6} /></g>
    </g>
  ),
  vars: {
    '--world': \`radial-gradient(60% 40% at 50% 0%, #f2c14e30, transparent 70%), repeating-linear-gradient(90deg, #ffffff07 0 2.2rem, transparent 2.2rem 4.4rem), linear-gradient(180deg, #35584b, #1a2d26 80%)\`,
    '--ink': '#13211c', '--soft': PAPER, '--color-haze': '#cfc4a4', '--color-gold': '#efc36a',
    '--row': '#13211cb8', '--panel': 'linear-gradient(165deg, #5d3d25, #3a2414)', '--well': INK, '--edge': '#b08d55', '--chip': '#13211cd0',
    '--main': BRASS, '--main-ink': INK, '--main-edge': '#7a5517', '--quiet': '#6b4a2f', '--quiet-edge': '#3a2414',
  },
}
`;export{e as default};