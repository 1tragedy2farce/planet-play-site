var e=`import type { Skin } from '../types'
import { CREAM, FELT, GILT, Ivory } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x="88" y="2" width="24" height="22" rx="4" fill="#d8434f" transform={\`rotate(\${i * 30} 100 100)\`} />)}
      <circle cx="100" cy="100" r="86" fill="#7a1f2a" /><circle cx="100" cy="100" r="79" fill={GILT} /><circle cx="100" cy="100" r="72" fill={FELT} /><circle cx="100" cy="100" r="64" fill="none" stroke={CREAM} strokeWidth="2.500" strokeDasharray="5 5" />
      <g transform="translate(100 98) rotate(-10) scale(.76)"><Ivory face={5} /></g>
    </g>
  ),
  vars: {
    '--world': 'radial-gradient(60% 45% at 50% 0%, #e2a93b30, transparent 75%), repeating-linear-gradient(90deg, #ffffff08 0 2px, transparent 2px 46px), linear-gradient(180deg, #17364a, #0a1722 72%)',
    '--ink': '#08121a', '--soft': '#f9e9c6', '--color-haze': '#a9b9b8', '--color-gold': '#eebd5c',
    '--row': '#08121ab8', '--panel': 'linear-gradient(165deg, #1f4557, #12293a)', '--well': '#08121a', '--edge': '#7d9096', '--chip': '#08121ac8',
    '--main': '#e2a93b', '--main-ink': '#2a1806', '--main-edge': '#8a5f14', '--quiet': '#8e2c38', '--quiet-edge': '#4c141c',
  },
}
`;export{e as default};