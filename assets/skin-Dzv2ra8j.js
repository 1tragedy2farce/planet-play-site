var e=`import type { Skin } from '../types'
import { INK, LEAF, PAPER, RED } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g strokeLinecap="round" strokeLinejoin="round">
      <circle cx="100" cy="100" r="95" fill={PAPER} /><circle cx="100" cy="100" r="86" fill="#8CCBE0" /><path d="M16 118 Q60 96 100 112 T184 118 A86 86 0 0 1 16 118Z" fill={LEAF} />
      <path d="M62 116 Q80 50 128 36 M136 122 Q136 70 128 36" fill="none" stroke={INK} strokeWidth="9" /><path d="M126 38 Q92 10 62 34 Q88 62 126 38Z" fill="#9CC46A" stroke={INK} strokeWidth="6" /><path d="M116 36 Q92 28 76 35" stroke={PAPER} strokeWidth="4" fill="none" />
      {[[64, 134], [136, 140]].map(([x, y]) => <g key={x} transform={\`translate(\${x} \${y})\`}><circle r="36" fill={RED} stroke={INK} strokeWidth="7" /><path d="M-20 -4 Q-18 -20 -2 -22" stroke={PAPER} strokeWidth="8" fill="none" /></g>)}
    </g>
  ),
  vars: {
    '--world': 'repeating-linear-gradient(172deg, #ffffff10 0 3px, transparent 3px 19px), linear-gradient(180deg, #4591ae, #35807c 52%, #2F6B45)',
    '--ink': INK, '--soft': '#F4F9EC', '--color-haze': '#D3E8D2', '--color-gold': '#FFE59A',
    '--row': '#17301Fb8', '--panel': 'linear-gradient(165deg, #357a4e, #1F4A33)', '--well': INK, '--edge': '#9CC46A', '--chip': '#17301Fd0',
    '--main': RED, '--main-ink': '#fff', '--main-edge': '#8a1420', '--quiet': '#3E8E5A', '--quiet-edge': '#1F4A33',
  },
}
`;export{e as default};