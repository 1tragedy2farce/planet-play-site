var e=`import type { Skin } from '../types'
import { CORAL, INK, LAGOON, NIGHT, PLASTER, SAND, SEA, SUN, WOOD } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g strokeLinejoin="round" strokeLinecap="round" stroke={INK} strokeWidth="5">
      <circle cx="100" cy="100" r="95" fill={CORAL} /><circle cx="100" cy="100" r="82" fill="#FCE1B0" /><circle cx="136" cy="66" r="22" fill={SUN} stroke="none" />
      <path d="M92 136 V34 Q150 62 148 120 Q118 108 92 122Z" fill={PLASTER} /><path d="M84 122 V52 Q48 84 46 120Z" fill={CORAL} /><path d="M88 28 V140" strokeWidth="7" /><path d="M36 130 H164 L148 156 H56Z" fill={WOOD} />
      <path d="M19 152 q10 -12 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t22 -2 Q160 182 100 182 Q40 182 19 152Z" fill={SEA} /><path d="M56 168 q8 -8 16 0 t16 0 M104 168 q8 -8 16 0 t16 0" stroke={LAGOON} strokeWidth="4" fill="none" /><circle cx="100" cy="100" r="82" fill="none" />
    </g>
  ),
  vars: {
    '--world': \`radial-gradient(60% 34% at 74% -4%, #ffb46a88, transparent 75%), repeating-linear-gradient(178deg, #ffffff0a 0 3px, transparent 3px 30px), linear-gradient(180deg, #2a9d9c, #14616d 42%, \${NIGHT})\`,
    '--ink': NIGHT, '--soft': SAND, '--color-haze': '#A8DCD3', '--color-gold': SUN,
    '--row': '#07212abf', '--panel': 'linear-gradient(165deg, #1b6b75, #0c3844)', '--well': '#04161D', '--edge': '#6FC2B8', '--chip': '#07212ad6',
    '--main': CORAL, '--main-ink': '#2c0d05', '--main-edge': '#96391f', '--quiet': '#247f86', '--quiet-edge': '#0e4049',
  },
}
`;export{e as default};