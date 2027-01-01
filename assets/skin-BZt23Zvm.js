var e=`import type { Skin } from '../types'
import { Block, INK, PAPER, RED } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g><circle cx="100" cy="100" r="97" fill={PAPER} /><circle cx="100" cy="100" r="88" fill={RED} /><g transform="translate(78 84) rotate(-9) scale(.72)"><Block letter="T" /></g><g transform="translate(128 120) rotate(8) scale(.72)"><Block letter="R" /></g></g>
  ),
  vars: {
    '--world': 'radial-gradient(60% 50% at 82% 0%, #e2a65a33, transparent 70%), repeating-linear-gradient(0deg, #00000026 0 3px, transparent 3px 7rem), linear-gradient(180deg, #4b3527, #1f1511 80%)',
    '--ink': INK, '--soft': PAPER, '--color-haze': '#c9b596', '--color-gold': '#f4c98b',
    '--row': '#17110eb8', '--panel': 'linear-gradient(165deg, #5e4331, #2c1e16)', '--well': '#17110e', '--edge': '#a3825f', '--chip': '#17110ec8',
    '--main': RED, '--main-ink': '#fff6e4', '--main-edge': '#7c1e0e', '--quiet': '#6b4d38', '--quiet-edge': '#332218',
  },
}
`;export{e as default};