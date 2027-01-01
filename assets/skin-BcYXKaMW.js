var e=`import type { Skin } from '../types'
import { CREAM, GOLD, INK, Monster, NIGHT, RED } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g strokeLinejoin="round" strokeLinecap="round">
      <circle cx="100" cy="100" r="95" fill={RED} /><circle cx="100" cy="100" r="85" fill={GOLD} stroke={INK} strokeWidth="5" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} transform={\`translate(100 100) rotate(\${i * 30})\`} d="M-13 -83 L0 0 L13 -83Z" fill="#E08A2A" />)}
      <path d="M22 138 H48 V112 H64 V126 H80 V104 H96 V130 H118 V108 H138 V124 H156 V112 H178 Q150 184 100 184 Q50 184 22 138Z" fill={NIGHT} stroke={INK} strokeWidth="4" /><g transform="translate(100 92) scale(.74)"><Monster n={2} /></g><path d="M40 168 Q100 196 160 168" fill="none" stroke={CREAM} strokeWidth="4" strokeDasharray="7 7" />
    </g>
  ),
  vars: {
    '--world': \`radial-gradient(circle at 50% -10%, #f2b63238, transparent 48%), radial-gradient(#00000038 22%, transparent 24%) 0 0/9px 9px, linear-gradient(180deg, #1d4d5c, \${NIGHT} 45%, #141a2a)\`,
    '--ink': INK, '--soft': '#FBEFD3', '--color-haze': '#B9D5D3', '--color-gold': '#FFCB52',
    '--row': '#15131cc4', '--panel': 'linear-gradient(165deg, #245363, #182836)', '--well': INK, '--edge': '#5fa3a3', '--chip': '#15131cd8',
    '--main': '#F47A62', '--main-ink': '#200a08', '--main-edge': '#7f1f15', '--quiet': '#27686e', '--quiet-edge': '#123439',
  },
}
`;export{e as default};