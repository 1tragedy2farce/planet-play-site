var e=`import type { Skin } from '../types'
import { DARK, GOLD, IVORY, LIGHT, Piece } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill="#3a2418" /><circle cx="100" cy="100" r="88" fill={DARK} />
      <path d="M100 12 A88 88 0 0 1 188 100 H100Z M100 188 A88 88 0 0 1 12 100 H100Z" fill={LIGHT} />
      <g transform="translate(72 104) scale(1.25)"><Piece kind="k" side={0} /></g><g transform="translate(130 110) scale(1.12)"><Piece kind="n" side={1} /></g>
    </g>
  ),
  vars: {
    '--world': \`radial-gradient(45% 40% at 14% 0%, \${GOLD}3a, transparent 70%), radial-gradient(60% 50% at 100% 30%, #7fa3b038, transparent 70%), repeating-linear-gradient(90deg, #00000024 0 2px, transparent 2px 7rem), linear-gradient(180deg, #2b4049, #101a20)\`,
    '--ink': '#0e171c', '--soft': IVORY, '--color-haze': '#a7bbc1', '--color-gold': '#e8bf6e',
    '--row': '#0e171cb8', '--panel': 'linear-gradient(165deg, #304751, #1b2a32)', '--well': '#0e171c', '--edge': '#7d959d', '--chip': '#0e171cc8',
    '--main': GOLD, '--main-ink': '#2a1a08', '--main-edge': '#8a6322', '--quiet': '#3f5863', '--quiet-edge': '#22323a',
  },
}
`;export{e as default};