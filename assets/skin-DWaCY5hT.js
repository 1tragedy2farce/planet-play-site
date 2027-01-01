var e=`import type { Skin } from '../types'
import { BONE, CAVE, DEEP, Hand, OCHRE, Place, ROCK, RUST, SOOT } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M100 5 Q150 0 176 40 Q204 84 188 128 Q170 188 108 194 Q44 200 18 146 Q-4 96 22 50 Q48 10 100 5Z" fill={SOOT} /><path d="M100 14 Q146 10 168 46 Q194 88 178 126 Q162 178 106 184 Q50 188 28 142 Q8 98 32 56 Q54 18 100 14Z" fill={ROCK} />
      <circle cx="128" cy="78" r="40" fill={RUST} opacity=".4" /><g transform="translate(126 88) rotate(12)"><Hand fill={BONE} s={0.95} /></g><g transform="translate(76 134) scale(.92)"><Place at="food" /></g><path d="M40 70 h14 M36 84 h20 M44 56 h12" stroke={OCHRE} strokeWidth="6" />
    </g>
  ),
  vars: {
    '--world': \`radial-gradient(46% 40% at 8% 4%, #ff9a3c55, transparent 70%), radial-gradient(40% 40% at 96% 100%, #ff7a2a33, transparent 70%), radial-gradient(3px 5px at 30% 40%, #0003, transparent), linear-gradient(170deg, #5b3521, \${CAVE} 45%, \${DEEP})\`,
    '--ink': DEEP, '--soft': BONE, '--color-haze': '#D9B48A', '--color-gold': '#F6B94E',
    '--row': '#1c0f0abd', '--panel': 'linear-gradient(165deg, #55331f, #25150d)', '--well': '#120906', '--edge': '#B98858', '--chip': '#1c0f0ad6',
    '--main': OCHRE, '--main-ink': '#24140D', '--main-edge': '#7d4a10', '--quiet': '#8a3d20', '--quiet-edge': '#47190a',
  },
}
`;export{e as default};