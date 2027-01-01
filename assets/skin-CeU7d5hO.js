var e=`import type { Skin } from '../types'
import { CREAM, DEEP, SEA, SUN, Tile } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g><circle cx="100" cy="100" r="97" fill={CREAM} /><circle cx="100" cy="100" r="88" fill={SEA} /><g transform="translate(66 104) rotate(-10) scale(.66)"><Tile t={13 + 10} /></g><g transform="translate(134 104) rotate(10) scale(.66)"><Tile t={104} /></g></g>
  ),
  vars: {
    '--world': \`radial-gradient(50% 40% at 84% 0%, \${SUN}52, transparent 70%), repeating-linear-gradient(115deg, #ffffff0a 0 3.5rem, transparent 3.5rem 7rem), linear-gradient(180deg, #17607c, #092f40 80%)\`,
    '--ink': '#07222e', '--soft': CREAM, '--color-haze': '#a9cbd3', '--color-gold': '#f7c766',
    '--row': '#07222eb8', '--panel': 'linear-gradient(165deg, #1b6b88, #0c3d52)', '--well': '#07222e', '--edge': '#6fa9ba', '--chip': '#07222ec8',
    '--main': SUN, '--main-ink': '#3b2503', '--main-edge': '#a36c12', '--quiet': '#2b7690', '--quiet-edge': DEEP,
  },
}
`;export{e as default};