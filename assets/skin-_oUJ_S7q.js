var e=`import type { Skin } from '../types'
import { Gem, Stone } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill="#8a6a30" /><circle cx="100" cy="100" r="92" fill="#d2a95a" /><circle cx="100" cy="100" r="83" fill="#15171c" />
      <g transform="translate(100 100)">
        <g transform="translate(-37 -37) scale(1.05)"><Gem kind="2L" /></g><g transform="translate(37 -37) scale(1.05)"><Gem kind="2W" /></g>
        <g transform="translate(-37 37) scale(1.05)"><Gem kind="3W" /></g><g transform="translate(37 37) scale(1.05)"><Gem kind="3L" /></g>
        <g transform="rotate(-8) scale(1.2)"><Stone tile="C" /></g>
      </g>
    </g>
  ),
  vars: {
    '--world': 'radial-gradient(60% 55% at 50% -8%, #3f7f6a70, transparent 75%), linear-gradient(118deg, transparent 38%, #ffffff09 39% 40%, transparent 41% 62%, #ffffff06 63% 63.6%, transparent 65%), linear-gradient(180deg, #22252c, #101216 70%)',
    '--ink': '#0d0f13', '--soft': '#e9e2d6', '--color-haze': '#a9b0b4', '--color-gold': '#e2bd72',
    '--row': '#0d0f13b8', '--panel': 'linear-gradient(165deg, #2f333c, #1b1e24)', '--well': '#0d0f13', '--edge': '#6b707a', '--chip': '#0d0f13c8',
    '--main': '#e2bd72', '--main-ink': '#241a08', '--main-edge': '#8a6a30', '--quiet': '#2f6b57', '--quiet-edge': '#163a2e',
  },
}
`;export{e as default};