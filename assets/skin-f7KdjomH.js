var e=`import type { Skin } from '../types'
import { Fan, GOLD, GREEN, INK, IVORY, NIGHT } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill={GREEN} stroke={GOLD} strokeWidth="6" /><Fan x={100} y={112} r={84} />
      <path d="M58 176 V104 H74 V82 H88 V58 H96 V34 H104 V58 H112 V82 H126 V104 H142 V176Z" fill={IVORY} stroke={INK} strokeWidth="6" strokeLinejoin="round" /><path d="M72 118 v10 M72 140 v10 M86 98 v10 M86 120 v10 M86 142 v10 M100 78 v10 M100 100 v10 M100 122 v10 M114 98 v10 M114 120 v10 M114 142 v10 M128 118 v10 M128 140 v10" stroke={INK} strokeWidth="6" /><path d="M90 176 V154 H110 V176Z" fill={GOLD} stroke={INK} strokeWidth="5" />
    </g>
  ),
  vars: {
    '--world': 'radial-gradient(60% 50% at 50% 0%, #e3b75a40, transparent 75%), repeating-linear-gradient(60deg, #ffffff08 0 2px, transparent 2px 3rem), repeating-linear-gradient(-60deg, #ffffff08 0 2px, transparent 2px 3rem), linear-gradient(180deg, #245450, #132c2b)',
    '--ink': INK, '--soft': '#e9ddbd', '--color-haze': '#c5c4a6', '--color-gold': '#ffd27a',
    '--row': '#0d1c1bb8', '--panel': \`linear-gradient(165deg, #28605a, \${NIGHT})\`, '--well': '#0d1c1b', '--edge': GOLD, '--chip': '#0d1c1bcc',
    '--main': '#e3b04b', '--main-ink': '#20160a', '--main-edge': '#8c651c', '--quiet': '#35706a', '--quiet-edge': '#173a37',
  },
}
`;export{e as default};