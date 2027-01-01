var e=`import type { Skin } from '../types'
import { CREAM, Man, NAVY, RED } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill={NAVY} /><circle cx="100" cy="100" r="86" fill="#f2dfb8" />
      <path d="M100 14 A86 86 0 0 1 186 100 H100Z M100 186 A86 86 0 0 1 14 100 H100Z" fill={RED} />
      <g transform="translate(74 74) scale(1.05)"><Man side={0} /></g><g transform="translate(124 130) scale(1.15)"><Man side={1} king /></g>
    </g>
  ),
  vars: {
    '--world': \`linear-gradient(180deg, #24344de8, #182437f4), repeating-linear-gradient(0deg, \${CREAM} 0 3.2rem, #dccba8 3.2rem 3.4rem)\`,
    '--ink': '#111b2b', '--soft': CREAM, '--color-haze': '#b3c0d1', '--color-gold': '#f0c25a',
    '--row': '#111b2bb8', '--panel': 'linear-gradient(165deg, #34486a, #1f2e47)', '--well': '#111b2b', '--edge': '#8295b3', '--chip': '#111b2bc8',
    '--main': RED, '--main-ink': '#fff6e6', '--main-edge': '#7c1c15', '--quiet': '#46597a', '--quiet-edge': '#26344d',
  },
}
`;export{e as default};