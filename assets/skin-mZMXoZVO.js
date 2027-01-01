var e=`import type { Skin } from '../types'
import { Bloom, DEEP, INK, LEAF } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill={LEAF} /><path d="M100 14 Q166 40 172 118 V150 H28 V118 Q34 40 100 14Z" fill="#CFE8D8" stroke={DEEP} strokeWidth="7" /><path d="M100 14 V150 M64 40 Q56 90 58 150 M136 40 Q144 90 142 150 M34 88 H166" stroke={DEEP} strokeWidth="5" fill="none" />
      <path d="M20 150 H180 Q160 186 100 194 Q40 186 20 150Z" fill={DEEP} /><g transform="translate(58 134)"><Bloom side={0} r={30} /></g><g transform="translate(142 134)"><Bloom side={1} r={30} /></g><g transform="translate(100 116)"><Bloom side={2} r={38} /></g>
    </g>
  ),
  vars: {
    '--world': 'radial-gradient(60% 45% at 70% 0%, #fff8d033, transparent 75%), repeating-linear-gradient(90deg, #ffffff12 0 2px, transparent 2px 9rem), repeating-linear-gradient(0deg, #ffffff0d 0 2px, transparent 2px 9rem), linear-gradient(180deg, #4b8a72, #2a6049 45%, #1b4232)',
    '--ink': INK, '--soft': '#e2efdb', '--color-haze': '#c3dbc4', '--color-gold': '#f7c65b',
    '--row': '#16352ab8', '--panel': 'linear-gradient(165deg, #2f6e55, #1b4232)', '--well': DEEP, '--edge': '#9cc6a8', '--chip': '#16352acc',
    '--main': '#ee7a62', '--main-ink': '#2a0b06', '--main-edge': '#9a3726', '--quiet': '#3f8468', '--quiet-edge': '#1d4735',
  },
}
`;export{e as default};