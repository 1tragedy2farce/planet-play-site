var e=`import type { Skin } from '../types'
import { AMBER, BARK, BONE, CHAR, Creature, hexagon, MOSS } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g strokeLinejoin="round" strokeLinecap="round">
      <circle cx="100" cy="100" r="95" fill={BARK} /><circle cx="100" cy="100" r="84" fill={MOSS} stroke={BONE} strokeWidth="4" />
      <g transform="translate(100 106)"><path d={hexagon(62)} transform="translate(0 7)" fill="#a8966a" stroke="#a8966a" strokeWidth="9" /><path d={hexagon(62)} fill={BONE} stroke={BONE} strokeWidth="9" /><g transform="translate(0 4) scale(1.22)"><Creature bug="queen" ink={CHAR} cut={BONE} /></g></g>
    </g>
  ),
  vars: {
    '--world': \`radial-gradient(60% 45% at 22% 6%, #8b9a4a55, transparent 75%), radial-gradient(50% 40% at 88% 92%, \${AMBER}40, transparent 75%), linear-gradient(170deg, #4b4a24, #302616 55%, #1b140c)\`,
    '--ink': '#1b140c', '--soft': '#F2E8CD', '--color-haze': '#D3C59C', '--color-gold': '#F0B65A',
    '--row': '#1b140cb8', '--panel': 'linear-gradient(165deg, #4a3a20, #2a2013)', '--well': '#1b140c', '--edge': '#8a7446', '--chip': '#1b140cc8',
    '--main': '#E39A45', '--main-ink': '#24170a', '--main-edge': '#8f5418', '--quiet': '#5a5f2c', '--quiet-edge': '#2c2f14',
  },
}
`;export{e as default};