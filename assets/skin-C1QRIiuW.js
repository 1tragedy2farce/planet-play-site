var e=`import type { Skin } from '../types'
import { DUSK, FOAM, GOLD, INK, LEAF, NIGHT, SAND, SEA } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g strokeLinejoin="round" strokeLinecap="round" stroke={INK} strokeWidth="4">
      <circle cx="100" cy="100" r="95" fill={SAND} /><circle cx="100" cy="100" r="84" fill={DUSK} /><circle cx="118" cy="78" r="36" fill={GOLD} stroke="none" />
      <path d="M44 128 Q60 74 88 62 L98 74 L110 60 Q140 80 156 128Z" fill={LEAF} /><path d="M82 96 V74 Q100 58 118 74 V96" fill="none" stroke={SAND} strokeWidth="9" />
      <path d="M18 122 q14 -16 27 0 t27 0 t27 0 t27 0 t27 0 t29 0 Q172 184 100 184 Q28 184 18 122Z" fill={SEA} /><path d="M34 148 q11 -12 22 0 t22 0 t22 0 t22 0 t22 0 t22 0 M58 168 q10 -10 20 0 t20 0 t20 0 t22 0" fill="none" stroke={FOAM} strokeWidth="5" /><circle cx="100" cy="100" r="84" fill="none" stroke={NIGHT} strokeWidth="5" />
    </g>
  ),
  vars: {
    '--world': \`radial-gradient(80% 38% at 70% 0%, \${DUSK}77, transparent 75%), repeating-linear-gradient(176deg, #ffffff07 0 3px, transparent 3px 26px), linear-gradient(180deg, #2a5a63, \${SEA} 30%, \${NIGHT} 78%, #0B2129)\`,
    '--ink': INK, '--soft': '#FBECCB', '--color-haze': '#A9D3CC', '--color-gold': '#FFCB6B',
    '--row': '#0b2129bd', '--panel': 'linear-gradient(165deg, #1d525c, #0f2f3a)', '--well': INK, '--edge': '#5fa3a3', '--chip': '#0b2129d4',
    '--main': '#F29A62', '--main-ink': '#2a1206', '--main-edge': '#9c4a22', '--quiet': '#2a7a7c', '--quiet-edge': '#113b40',
  },
}
`;export{e as default};