var e=`import type { Skin } from '../types'
import { Dromedary, INDIGO, INK, MADDER, SAND } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g strokeLinejoin="round" strokeLinecap="round">
      <circle cx="100" cy="100" r="95" fill={MADDER} /><circle cx="100" cy="100" r="86" fill="none" stroke={SAND} strokeWidth="7" strokeDasharray="9 9" /><circle cx="100" cy="100" r="76" fill={INDIGO} stroke={INK} strokeWidth="4" />
      <path d="M30 128 Q70 104 110 124 T170 122 Q160 176 100 176 Q44 174 30 128Z" fill={SAND} /><g transform="translate(98 128) scale(.86)"><Dromedary c={3} /></g><g transform="translate(94 90) scale(.74)"><Dromedary c={0} /></g><g transform="translate(98 60) scale(.62)"><Dromedary c={2} /></g>
    </g>
  ),
  vars: {
    '--world': \`repeating-linear-gradient(0deg, #00000018 0 2px, transparent 2px 6px), repeating-linear-gradient(90deg, #ffffff09 0 2px, transparent 2px 6px), repeating-linear-gradient(90deg, #1F2F5559 0 34px, transparent 34px 170px), linear-gradient(175deg, #7c2519, #4A1E17 55%, #2A1712)\`,
    '--ink': INK, '--soft': '#FBEBCB', '--color-haze': '#EBC592', '--color-gold': '#FFD071',
    '--row': '#2a1712c4', '--panel': 'linear-gradient(165deg, #6b2a1d, #3b1812)', '--well': INK, '--edge': '#c98a4a', '--chip': '#2a1712d6',
    '--main': '#F3BE57', '--main-ink': INK, '--main-edge': '#a56b1c', '--quiet': '#2f477c', '--quiet-edge': '#182544',
  },
}
`;export{e as default};