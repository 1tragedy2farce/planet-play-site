var e=`import type { Skin } from '../types'
import { GLAZE, OCHRE, SLIP, TERRA } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g strokeLinejoin="round" strokeLinecap="round">
      <circle cx="100" cy="100" r="95" fill={GLAZE} /><circle cx="100" cy="100" r="82" fill={TERRA} stroke={OCHRE} strokeWidth="5" />
      <path d="M36 150 H164 V136 H36Z M48 136 H152 V122 H48Z" fill={GLAZE} stroke={OCHRE} strokeWidth="3" />{[62, 88, 114, 140].map((x) => <path key={x} d={\`M\${x - 7} 122 V78 H\${x + 7} V122Z\`} fill={GLAZE} stroke={OCHRE} strokeWidth="2.5" />)}
      <path d="M46 78 H154 V68 H46Z M44 68 L100 34 L156 68Z" fill={GLAZE} stroke={OCHRE} strokeWidth="3" /><path d="M100 46 a9 9 0 1 0 .1 0" fill={OCHRE} />
    </g>
  ),
  vars: {
    '--world': \`radial-gradient(70% 45% at 40% 0%, #e3a86940, transparent 75%), repeating-linear-gradient(90deg, #00000014 0 2px, transparent 2px 34px), linear-gradient(175deg, #7d3418, #4B2314 48%, #27140d)\`,
    '--ink': GLAZE, '--soft': '#FBEBD2', '--color-haze': '#E9C9A4', '--color-gold': '#FFD88A',
    '--row': '#1f1a17bd', '--panel': 'linear-gradient(165deg, #6d2f17, #3a1b10)', '--well': GLAZE, '--edge': OCHRE, '--chip': '#1f1a17d6',
    '--main': SLIP, '--main-ink': GLAZE, '--main-edge': '#a8703a', '--quiet': '#8f3f1c', '--quiet-edge': '#4B2314',
  },
}
`;export{e as default};