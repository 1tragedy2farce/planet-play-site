var e=`import type { Skin } from '../types'
import { GOLD } from './Manor'

export const skin: Skin = {
  Emblem: () => <g><circle cx="100" cy="100" r="96" fill={GOLD} /><circle cx="100" cy="100" r="86" fill="#0f2f2a" /><g stroke={GOLD} strokeWidth="3" opacity=".45">{[40, 65, 90, 115, 140].map((a) => <path key={a} d={\`M100 180L\${100 + 105 * Math.cos((a * Math.PI) / 180)} \${180 - 105 * Math.sin((a * Math.PI) / 180)}\`} />)}</g><circle cx="100" cy="100" r="91" fill="none" stroke={GOLD} strokeWidth="11" /><path d="M100 168L66 92 84 34H116L134 92Z" fill="#f4ead2" stroke="#07120f" strokeWidth="6" strokeLinejoin="round" /><path d="M100 166V104" stroke="#07120f" strokeWidth="5" /><circle cx="100" cy="98" r="9" fill="#07120f" /><path d="M150 112Q170 142 150 150 130 142 150 112Z" fill="#45c98a" stroke="#07120f" strokeWidth="5" /></g>,
  vars: {
    '--world': 'radial-gradient(60% 45% at 50% 0%, #e3c36a33, transparent 75%), linear-gradient(180deg, #14433a, #081a17)',
    '--ink': '#07120f', '--soft': '#dfe9df', '--color-haze': '#a6c0b4', '--color-gold': GOLD,
    '--row': '#07120fb0', '--panel': 'linear-gradient(165deg, #1a5247, #0c2a26)', '--well': '#07120f', '--edge': GOLD, '--chip': '#07120fc8',
    '--main': GOLD, '--main-ink': '#1c1504', '--main-edge': '#8d7023', '--quiet': '#1f6b57', '--quiet-edge': '#0b2f26',
  },
}
`;export{e as default};