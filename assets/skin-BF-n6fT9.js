var e=`import type { Skin } from '../types'
import { BONE, CLOTH, DEEP, Gem, OCHRE, WOOD } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill={CLOTH} /><circle cx="100" cy="100" r="86" fill="none" stroke={BONE} strokeWidth="6" strokeDasharray="4 16" strokeLinecap="round" /><circle cx="100" cy="100" r="74" fill={WOOD} /><circle cx="100" cy="100" r="60" fill={DEEP} />
      {[[74, 84], [118, 76], [98, 112], [134, 112], [72, 124], [108, 142]].map(([x, y], i) => <g key={i} transform={\`translate(\${x} \${y}) scale(1.05)\`}><Gem n={[0, 1, 2, 3, 13, 5][i]!} /></g>)}
    </g>
  ),
  vars: {
    '--world': \`radial-gradient(60% 40% at 50% 0%, \${OCHRE}45, transparent 70%), repeating-linear-gradient(135deg, #f0e0bf0d 0 .3rem, transparent .3rem 2.4rem), repeating-linear-gradient(45deg, #f0e0bf0d 0 .3rem, transparent .3rem 2.4rem), linear-gradient(180deg, #4a2c1c, #1c110b 85%)\`,
    '--ink': '#160c07', '--soft': BONE, '--color-haze': '#cbb08d', '--color-gold': '#f2b25c',
    '--row': '#160c07b8', '--panel': 'linear-gradient(165deg, #5b3823, #341f13)', '--well': '#160c07', '--edge': '#b38a5e', '--chip': '#160c07c8',
    '--main': OCHRE, '--main-ink': '#1f0f04', '--main-edge': '#83480f', '--quiet': '#6d4a31', '--quiet-edge': '#3a2414',
  },
}
`;export{e as default};