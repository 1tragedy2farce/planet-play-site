var e=`import type { Skin } from '../types'
import { BRASS, Compass, NAVY, PAPER, Peg } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g><circle cx="100" cy="100" r="96" fill="#6d4a17" /><circle cx="100" cy="100" r="92" fill={BRASS} /><circle cx="100" cy="100" r="80" fill={PAPER} /><g transform="translate(100 100) scale(.92)"><Compass ink={NAVY} /></g><g transform="translate(136 66) scale(.95)"><Peg hit /></g></g>
  ),
  vars: {
    '--world': 'repeating-radial-gradient(circle at 88% 12%, #ffffff0a 0 2px, transparent 2px 4.5rem), radial-gradient(70% 55% at 20% 0%, #d9a54a26, transparent 70%), linear-gradient(180deg, #1a3f4e, #0a1c26 75%)',
    '--ink': '#08161e', '--soft': '#f1e4c3', '--color-haze': '#a5b8b6', '--color-gold': '#e6b75e',
    '--row': '#08161eb8', '--panel': 'linear-gradient(165deg, #24505f, #132f3c)', '--well': '#08161e', '--edge': '#7b979c', '--chip': '#08161ec8',
    '--main': '#c2452d', '--main-ink': '#fff3dc', '--main-edge': '#6e2213', '--quiet': '#3b6875', '--quiet-edge': '#1c3b45',
  },
}
`;export{e as default};