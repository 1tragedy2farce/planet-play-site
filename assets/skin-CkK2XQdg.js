var e=`import type { Skin } from '../types'
import { BRASS, Die, Inlay, MAPLE, Man, NIGHT, TEAL, WALNUT } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill={WALNUT} /><g transform="translate(100 100) scale(1.86)"><Inlay a={MAPLE} b={TEAL} /></g>
      <g transform="translate(66 108) scale(.72)"><Man side={0} /></g><g transform="translate(96 142) scale(.72)"><Man side={1} /></g><g transform="translate(130 86) rotate(14) scale(.66)"><Die face={5} side={0} /></g>
    </g>
  ),
  vars: {
    '--world': \`radial-gradient(50% 44% at 80% 0%, \${BRASS}40, transparent 70%), radial-gradient(circle at 50% 50%, transparent 0 1.6rem, #ffffff09 1.6rem 1.75rem, transparent 1.75rem) 0 0 / 4.5rem 4.5rem, linear-gradient(180deg, #17525a, #0b242c 85%)\`,
    '--ink': '#081c22', '--soft': '#F6EBD3', '--color-haze': '#a5c7c5', '--color-gold': '#f0c56f',
    '--row': '#081c22b8', '--panel': 'linear-gradient(165deg, #1a5a62, #0e323a)', '--well': '#081c22', '--edge': '#6faaa8', '--chip': '#081c22c8',
    '--main': BRASS, '--main-ink': '#2c1b06', '--main-edge': '#8c651e', '--quiet': '#28707a', '--quiet-edge': NIGHT,
  },
}
`;export{e as default};