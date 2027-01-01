var e=`import type { Skin } from '../types'
import { CELADON, GOLD, INDIGO, INK, Panda, RED, RICE } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g strokeLinejoin="round" strokeLinecap="round">
      <circle cx="100" cy="100" r="95" fill={INDIGO} /><circle cx="100" cy="100" r="84" fill={RICE} /><circle cx="100" cy="86" r="58" fill={RED} />
      {[40, 58, 146, 164].map((x, i) => <path key={x} d={\`M\${x} \${42 + (i % 2) * 14} V170\`} stroke="#3E7D45" strokeWidth="11" strokeDasharray="27 4" strokeLinecap="butt" />)}
      <path d="M22 142 Q60 124 100 138 T178 142 Q158 184 100 184 Q42 184 22 142Z" fill={CELADON} stroke={INK} strokeWidth="4" /><g transform="translate(100 160) scale(1.650)"><Panda /></g><circle cx="100" cy="100" r="84" fill="none" stroke={GOLD} strokeWidth="4" />
    </g>
  ),
  vars: {
    '--world': \`radial-gradient(circle at 78% 12%, #c8452f66 0 110px, transparent 114px), linear-gradient(178deg, #2d4a6b, \${INDIGO} 42%, #111b2b)\`,
    '--ink': INK, '--soft': '#FAF0D9', '--color-haze': '#B9CFD0', '--color-gold': '#F3C667',
    '--row': '#0f1826bf', '--panel': 'linear-gradient(165deg, #2d4668, #18263b)', '--well': INK, '--edge': '#8aa3b3', '--chip': '#0f1826d6',
    '--main': '#F0876E', '--main-ink': '#2b0d07', '--main-edge': '#8f2b1a', '--quiet': '#3f6f6c', '--quiet-edge': '#1d3b3a',
  },
}
`;export{e as default};