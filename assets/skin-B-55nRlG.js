var e=`import type { Skin } from '../types'
import { BRICK, GRASS, WOOL } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g stroke="#2a2a24" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
      <circle cx="100" cy="100" r="95" fill="#A9D6E8" stroke="none" /><path d="M7 120 Q100 92 193 120 A95 95 0 0 1 7 120Z" fill={GRASS} stroke="none" />
      <path d="M46 104 Q26 84 48 68 Q48 40 78 42 Q100 20 124 40 Q156 40 152 70 Q174 88 154 108 Q140 132 100 126 Q60 132 46 104Z" fill={WOOL} /><path d="M66 72 Q100 54 134 72 Q136 112 100 122 Q64 112 66 72Z" fill="#4b443c" /><path d="M66 74 Q76 48 100 58 Q124 48 134 74 Q116 82 100 74 Q84 82 66 74Z" fill={WOOL} /><circle cx="86" cy="90" r="7" fill="#fff" stroke="none" /><circle cx="114" cy="90" r="7" fill="#fff" stroke="none" /><circle cx="87" cy="91" r="3.5" stroke="none" /><circle cx="113" cy="91" r="3.5" stroke="none" />
      <path d="M18 138 H182 V152 H18Z M22 162 H178 V176 H22Z" fill="#B98452" />{[40, 92, 146].map((x) => <rect key={x} x={x} y="126" width="16" height="60" rx="4" fill="#8A5A34" />)}
    </g>
  ),
  vars: {
    '--world': 'radial-gradient(60% 34% at 20% 0%, #fff6df40, transparent 70%), radial-gradient(9rem 5rem at 88% 18%, #ffffff12 98%, transparent), radial-gradient(12rem 6rem at 10% 92%, #0000001c 98%, transparent), linear-gradient(180deg, #4d8597, #4f7f3f 42%, #2e4b2a)',
    '--ink': '#1a2c17', '--soft': '#eef6dc', '--color-haze': '#c9dcb4', '--color-gold': '#f7d06a',
    '--row': '#1a2c17b0', '--panel': 'linear-gradient(165deg, #4a7440, #2c4727)', '--well': '#1a2c17', '--edge': '#9fc47e', '--chip': '#1a2c17c8',
    '--main': BRICK, '--main-ink': '#fff', '--main-edge': '#8c2f1c', '--quiet': '#5a8a4a', '--quiet-edge': '#2f5026',
  },
}
`;export{e as default};