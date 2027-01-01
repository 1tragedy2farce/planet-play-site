var e=`import type { Skin } from '../types'
import { BLUE, CREAM, GOLD, NIGHT, TEAL, TERRA } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g strokeLinejoin="round" strokeLinecap="round" stroke={GOLD} strokeWidth="5">
      <circle cx="100" cy="100" r="93" fill={BLUE} /><path d="M20 130 Q60 96 100 116 T180 122 Q168 176 100 178 Q36 176 20 130Z" fill={TEAL} />
      <path d="M36 138 V84 h12 v10 h12 v-10 h12 v10 h56 v-10 h12 v10 h12 v-10 h12 V138 Q100 118 36 138Z" fill={TERRA} /><path d="M80 126 V60 h9 v9 h7 v-9 h8 v9 h7 v-9 h9 V126 Q100 122 80 126Z" fill={TERRA} /><path d="M100 60 V34 L124 42 L100 50" fill={CREAM} />
      <path d="M91 126 V104 a9 9 0 0 1 18 0 V126" fill={NIGHT} /><path d="M100 126 Q92 148 118 156 T100 178" fill="none" stroke={GOLD} strokeWidth="17" strokeLinecap="butt" /><path d="M100 126 Q92 148 118 156 T100 178" fill="none" stroke={CREAM} strokeWidth="9" strokeLinecap="butt" /><circle cx="100" cy="100" r="93" fill="none" strokeWidth="7" />
    </g>
  ),
  vars: {
    '--world': \`radial-gradient(120% 90% at 50% 0%, #1f5566, transparent 62%), repeating-linear-gradient(45deg, #ffffff08 0 2px, transparent 2px 22px), repeating-linear-gradient(-45deg, #ffffff08 0 2px, transparent 2px 22px), linear-gradient(#16394A, \${NIGHT})\`,
    '--ink': NIGHT, '--soft': '#F9EED2', '--color-haze': '#A9C9C6', '--color-gold': '#F2C66B',
    '--row': '#081922b8', '--panel': 'linear-gradient(165deg, #1f5060, #12303d)', '--well': NIGHT, '--edge': '#7FA7A2', '--chip': '#081922d6',
    '--main': '#E8865F', '--main-ink': '#2a0f05', '--main-edge': '#8a3319', '--quiet': '#2F7F74', '--quiet-edge': '#174840',
  },
}
`;export{e as default};