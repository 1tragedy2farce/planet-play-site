var e=`import type { Skin } from '../types'
import { Climber, DUSK, ICE, NAVY, ORANGE, ROCK, SAND } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <defs><clipPath id="sf-round"><circle cx="100" cy="100" r="86" /></clipPath></defs>
      <circle cx="100" cy="100" r="96" fill={NAVY} /><g clipPath="url(#sf-round)"><rect width="200" height="200" fill={DUSK} /><circle cx="146" cy="58" r="26" fill={SAND} /><path d="M0 190 L92 32 L200 190Z" fill={ROCK} /><path d="M92 32 L64 80 L80 74 L92 88 L106 72 L122 78Z" fill={ICE} /><path d="M0 200 V168 Q100 146 200 172 V200Z" fill={ORANGE} /></g>
      <g transform="translate(116 118) scale(.98)"><Climber colour="mint" /></g>
    </g>
  ),
  vars: {
    '--world': \`radial-gradient(60% 45% at 20% 0%, #f4a94e85, transparent 72%), linear-gradient(172deg, transparent 0 62%, #16303f 62.2%), linear-gradient(168deg, transparent 0 48%, #7c3a44 48.2%), linear-gradient(180deg, #b9573f, #6b3040 60%)\`,
    '--ink': '#0c1c26', '--soft': SAND, '--color-haze': '#f0c9b0', '--color-gold': '#ffc46b',
    '--row': '#0c1c26c4', '--panel': 'linear-gradient(165deg, #24485d, #14293a)', '--well': '#0f2431', '--edge': '#86a9b8', '--chip': '#0c1c26d0',
    '--main': ORANGE, '--main-ink': '#220c02', '--main-edge': '#96380f', '--quiet': '#35617a', '--quiet-edge': NAVY,
  },
}
`;export{e as default};