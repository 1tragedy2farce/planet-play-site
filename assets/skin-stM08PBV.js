var e=`import type { Skin } from '../types'
import { AMBER, CREAM, FOG, NIGHT, SLATE } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <defs><radialGradient id="fg-lamp" cx=".5" cy=".36" r=".6"><stop stopColor="#ffdf95" /><stop offset=".6" stopColor="#7b8d8c" /><stop offset="1" stopColor={SLATE} /></radialGradient></defs>
      <circle cx="100" cy="100" r="96" fill="url(#fg-lamp)" stroke={AMBER} strokeWidth="6" />
      <path d="M40 174 Q46 122 82 116 L100 128 L118 116 Q154 122 160 174 Q132 194 100 195 Q68 194 40 174Z" fill={NIGHT} /><path d="M82 116 L100 150 L118 116" fill={CREAM} /><path d="M66 126 L84 160 M134 126 L116 160" stroke={FOG} strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="100" cy="92" rx="27" ry="31" fill={NIGHT} /><path d="M52 78 Q100 98 148 78 Q144 68 130 68 L126 42 Q124 30 112 34 Q100 40 88 34 Q76 30 74 42 L70 68 Q56 68 52 78Z" fill={NIGHT} stroke={FOG} strokeWidth="4" /><path d="M70 66 Q100 78 130 66" fill="none" stroke={AMBER} strokeWidth="7" />
      <path d="M88 98 h7 M105 98 h7" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
    </g>
  ),
  vars: {
    '--world': 'radial-gradient(50% 32% at 75% 4%, #ffd98a38, transparent 75%), radial-gradient(90% 30% at 20% 60%, #c9d6d81f, transparent 70%), radial-gradient(80% 26% at 90% 88%, #c9d6d81a, transparent 70%), linear-gradient(180deg, #35505f, #17242c)',
    '--ink': '#0e171d', '--soft': '#dfe6e2', '--color-haze': '#adc0c4', '--color-gold': '#ffd27a',
    '--row': '#0e171db8', '--panel': 'linear-gradient(165deg, #37525f, #1c2a33)', '--well': '#0e171d', '--edge': '#8fa3a8', '--chip': '#0e171dcc',
    '--main': '#e0aa45', '--main-ink': '#20160a', '--main-edge': '#8a6117', '--quiet': '#40697b', '--quiet-edge': '#1d3541',
  },
}
`;export{e as default};