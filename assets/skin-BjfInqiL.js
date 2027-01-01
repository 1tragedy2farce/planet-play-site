var e=`import type { Skin } from '../types'
import { Gem, Grumble, NIGHT, SAND, SEA } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g><circle cx="100" cy="100" r="95" fill={SEA} /><path d="M16 142 Q56 124 66 62 Q100 34 134 62 Q144 124 184 142 Q156 192 100 195 Q44 192 16 142Z" fill="#7A4A35" /><path d="M14 144 Q60 128 100 140 Q140 128 186 144 Q156 193 100 195 Q44 193 14 144Z" fill={SAND} /><g transform="translate(100 104) scale(.62)"><Grumble awake /></g><g transform="translate(100 166)"><Gem r={22} /></g></g>
  ),
  vars: {
    '--world': \`radial-gradient(70% 45% at 50% -8%, #ff8a4a66, transparent 75%), linear-gradient(180deg, #7C3326, #4A2226 40%, \${NIGHT})\`,
    '--ink': NIGHT, '--soft': '#F6E3C8', '--color-haze': '#D9B9A0', '--color-gold': '#FFC857',
    '--row': '#1c0f12b8', '--panel': 'linear-gradient(165deg, #6B3129, #3A1E21)', '--well': '#1A0E11', '--edge': '#B5623A', '--chip': '#1c0f12d9',
    '--main': '#FF7A33', '--main-ink': '#2B1206', '--main-edge': '#A33E12', '--quiet': '#2D7F79', '--quiet-edge': '#14484A',
  },
}
`;export{e as default};