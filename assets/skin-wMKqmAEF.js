var e=`import type { Skin } from '../types'
import { BRASS, Gem, IVORY, NIGHT, PEACOCK } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill={PEACOCK} /><circle cx="100" cy="100" r="86" fill="none" stroke={BRASS} strokeWidth="6" />
      <path d="M100 176 Q40 160 38 96 Q40 40 100 26 Q160 40 162 96 Q160 160 100 176Z" fill={IVORY} stroke={BRASS} strokeWidth="5" /><path d="M100 172 V124 M100 172 Q70 160 62 132 M100 172 Q130 160 138 132" fill="none" stroke={PEACOCK} strokeWidth="6" strokeLinecap="round" />
      <g transform="translate(100 78)"><Gem g={3} r={36} /></g><g transform="translate(60 118)"><Gem g={1} r={19} /></g><g transform="translate(140 118)"><Gem g={2} r={19} /></g>
    </g>
  ),
  vars: {
    '--world': \`radial-gradient(70% 40% at 50% 0%, #e2b04033, transparent 70%), radial-gradient(circle at 0% 100%, transparent 7rem, #c79a3b33 7.1rem 7.35rem, transparent 7.4rem 9rem, #c79a3b26 9.1rem 9.3rem, transparent 9.4rem), radial-gradient(circle at 100% 100%, transparent 7rem, #c79a3b33 7.1rem 7.35rem, transparent 7.4rem 9rem, #c79a3b26 9.1rem 9.3rem, transparent 9.4rem), linear-gradient(180deg, #43305f, #2b2140 60%, #1f1830)\`,
    '--ink': '#1a1426', '--soft': '#f3e8d3', '--color-haze': '#c8bcd6', '--color-gold': '#f0cd78',
    '--row': '#1a1426b8', '--panel': 'linear-gradient(165deg, #49356a, #2c2142)', '--well': '#1a1426', '--edge': '#c79a3b', '--chip': '#1a1426cc',
    '--main': BRASS, '--main-ink': NIGHT, '--main-edge': '#78580f', '--quiet': '#2a7a75', '--quiet-edge': '#124542',
  },
}
`;export{e as default};