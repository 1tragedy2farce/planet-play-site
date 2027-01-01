var e=`import type { Skin } from '../types'
import { BARK, CREAM, LEAF, RUST } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill="#8FD0D8" /><path d="M10 134 Q100 108 190 134 A96 96 0 0 1 10 134Z" fill="#4C8A4A" />
      <path d="M86 180 Q92 130 88 96 H114 Q110 130 118 180Z" fill={BARK} /><path d="M20 78 Q14 44 48 38 Q62 8 100 18 Q140 4 156 40 Q190 48 180 82 Q160 104 100 98 Q40 104 20 78Z" fill={LEAF} />
      <path d="M62 60 L100 34 L138 60Z" fill={RUST} stroke="#2b160b" strokeWidth="5" strokeLinejoin="round" /><rect x="70" y="60" width="60" height="40" fill="#F1CE93" stroke="#2b160b" strokeWidth="5" /><rect x="90" y="70" width="20" height="30" fill="#2b160b" />
      <path d="M76 102 L60 176 M92 102 L78 176 M73 116 h15 M70 132 h15 M66 148 h15 M63 164 h15" stroke="#F7C65B" strokeWidth="6" strokeLinecap="round" /><path d="M126 100 Q170 108 146 136 T168 172" stroke="#2b160b" strokeWidth="22" fill="none" strokeLinecap="round" /><path d="M126 100 Q170 108 146 136 T168 172" stroke="#E0483E" strokeWidth="14" fill="none" strokeLinecap="round" />
    </g>
  ),
  vars: {
    '--world': 'radial-gradient(70% 45% at 78% 0%, #ffe9a855, transparent 70%), radial-gradient(5rem 3.4rem at 12% 8%, #ffffff1c 98%, transparent), radial-gradient(7rem 4rem at 92% 88%, #0f2a2030 98%, transparent), linear-gradient(180deg, #3f8d8f, #2f6b4f 55%, #1d4633)',
    '--ink': '#12291f', '--soft': CREAM, '--color-haze': '#cfe3c4', '--color-gold': '#ffd166',
    '--row': '#12291fb0', '--panel': 'linear-gradient(165deg, #2f6b4f, #1d4633)', '--well': '#12291f', '--edge': '#8fc08a', '--chip': '#12291fc8',
    '--main': RUST, '--main-ink': '#2a0f02', '--main-edge': '#9c4115', '--quiet': '#3f7f5e', '--quiet-edge': '#1f4a35',
  },
}
`;export{e as default};