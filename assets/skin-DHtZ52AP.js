var e=`import type { Skin } from '../types'
import { BROWN, CORAL, Portrait, SUN, TEAL } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill={SUN} /><path d="M100 100 L52 17 A96 96 0 0 1 148 17Z M100 100 L196 100 A96 96 0 0 1 148 183Z M100 100 L4 100 A96 96 0 0 0 52 183Z" fill={CORAL} />
      <rect x="44" y="22" width="112" height="156" rx="8" fill="#fff" stroke={BROWN} strokeWidth="5" /><svg x="54" y="32" width="92" height="105" viewBox="-58 -66 116 132"><Portrait i={3} /></svg><text x="100" y="172" textAnchor="middle" fontSize="40" fontWeight="900" fill={TEAL}>?</text>
    </g>
  ),
  vars: {
    '--world': \`radial-gradient(circle at 50% -20%, transparent 24rem, #f3a71255 24.1rem 29rem, #e4572e66 29.1rem 34rem, #7a1f1a55 34.1rem 39rem, transparent 39.1rem), linear-gradient(180deg, #1f6f78, #174b55 60%, #123a43)\`,
    '--ink': '#0e2c33', '--soft': '#fbe9cb', '--color-haze': '#cfdcd2', '--color-gold': '#f7c04e',
    '--row': '#0e2c33b0', '--panel': 'linear-gradient(165deg, #27646c, #174650)', '--well': '#0e2c33', '--edge': '#e8a65a', '--chip': '#0e2c33c8',
    '--main': CORAL, '--main-ink': '#fff', '--main-edge': '#96301a', '--quiet': '#2f7f87', '--quiet-edge': '#0f3c45',
  },
}
`;export{e as default};