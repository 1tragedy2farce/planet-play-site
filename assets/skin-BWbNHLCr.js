var e=`import type { Skin } from '../types'
import { CLAY, GROUT, INK, TEAL, Tile } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="95" fill={GROUT} /><clipPath id="gg-round"><circle cx="100" cy="100" r="88" /></clipPath>
      <g clipPath="url(#gg-round)"><g transform="translate(100 100) rotate(-12) scale(1.52)">{[[-60, -60, 1], [-20, -60, 0], [20, -60, 4], [-60, -20, 3], [-20, -20, 2], [20, -20, 1], [-60, 20, 0], [-20, 20, 4]].map(([x, y, g]) => <g key={\`\${x}\${y}\`} transform={\`translate(\${x} \${y})\`}><Tile glaze={g!} /></g>)}<rect x="22" y="22" width="36" height="36" rx="4" fill="#cbb78f" stroke="#a98f6b" strokeWidth="2" strokeDasharray="5 4" /><g transform="translate(30 32) rotate(18)"><Tile glaze={0} /></g></g></g>
      <circle cx="100" cy="100" r="91" fill="none" stroke={INK} strokeWidth="9" />
    </g>
  ),
  vars: {
    '--world': 'linear-gradient(#ffffff0d 2px, transparent 2px) 0 0/100% 58px, linear-gradient(90deg, #ffffff0d 2px, transparent 2px) 0 0/58px 100%, radial-gradient(70% 40% at 50% 0%, #f7c98a55, transparent 75%), linear-gradient(170deg, #8a4a3a, #5b3133 48%, #352023)',
    '--ink': INK, '--soft': '#FBF1E0', '--color-haze': '#E8CDB6', '--color-gold': '#FFE08A',
    '--row': '#2b1a1ab8', '--panel': 'linear-gradient(165deg, #7a4238, #46292b)', '--well': '#2b1a1a', '--edge': '#d99c72', '--chip': '#2b1a1ad0',
    '--main': TEAL, '--main-ink': '#fff', '--main-edge': '#174744', '--quiet': CLAY, '--quiet-edge': '#7a3519',
  },
}
`;export{e as default};