var e=`import type { Skin } from '../types'
import { CLAY, INK, KAYA, MIST, MOSS, Stone } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill={MOSS} /><circle cx="100" cy="100" r="85" fill={KAYA} />
      <path d="M66 24 V176 M134 24 V176 M24 66 H176 M24 134 H176" stroke={INK} strokeWidth="5" />
      <g transform="translate(66 66) scale(.62)"><Stone side={0} /></g><g transform="translate(134 66) scale(.62)"><Stone side={1} /></g><g transform="translate(134 134) scale(.62)"><Stone side={0} /></g>
    </g>
  ),
  vars: {
    '--world': \`radial-gradient(60% 45% at 78% 0%, #dbe8b640, transparent 70%), repeating-radial-gradient(circle at 12% 108%, transparent 0 1.1rem, #ffffff0d 1.1rem 1.3rem), linear-gradient(180deg, #4a6240, #1f2c1f 85%)\`,
    '--ink': '#151d15', '--soft': MIST, '--color-haze': '#b4c3a6', '--color-gold': '#e3c078',
    '--row': '#151d15b8', '--panel': 'linear-gradient(165deg, #465e40, #28382a)', '--well': '#151d15', '--edge': '#93a986', '--chip': '#151d15c8',
    '--main': CLAY, '--main-ink': '#fff5ea', '--main-edge': '#6f2f1e', '--quiet': '#566f4c', '--quiet-edge': '#2b3b2a',
  },
}
`;export{e as default};