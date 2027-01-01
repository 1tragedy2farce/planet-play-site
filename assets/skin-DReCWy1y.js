var e=`import type { Skin } from '../types'
import { BoatBack, BoatFront, INK, LAVA, NIGHT, SEA } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g strokeLinejoin="round" strokeLinecap="round">
      <circle cx="100" cy="100" r="95" fill="#F2A65A" /><circle cx="100" cy="96" r="60" fill="#F8C978" />
      <path d="M74 62 Q46 54 58 34 Q72 14 96 28 Q120 8 140 30 Q156 50 126 62Z" fill="#5d5450" stroke={INK} strokeWidth="5" />
      <path d="M18 138 L74 58 H124 L182 138Z" fill="#6B564B" stroke={INK} strokeWidth="6" /><path d="M74 58 H124 L136 76 L122 92 L112 74 L100 116 L90 80 L74 94 L62 76Z" fill={LAVA} stroke={INK} strokeWidth="4" />
      <path d="M8 124 Q100 140 192 124 A95 95 0 0 1 8 124Z" fill={SEA} stroke={INK} strokeWidth="5" /><path d="M30 146 q10 -8 20 0 M150 146 q10 -8 20 0" stroke="#fff" strokeWidth="5" fill="none" />
      <g transform="translate(100 146) scale(1.35)"><BoatBack /><circle cx="-14" cy="-14" r="8" fill="#F6D9B8" stroke={INK} strokeWidth="3" /><circle cx="14" cy="-14" r="8" fill="#F6D9B8" stroke={INK} strokeWidth="3" /><BoatFront /></g>
    </g>
  ),
  vars: {
    '--world': 'radial-gradient(60% 34% at 78% 0%, #f2a65a80, transparent 72%), repeating-linear-gradient(177deg, #ffffff0a 0 4px, transparent 4px 26px), linear-gradient(180deg, #2b6f7f, #17506a 40%, #0d2f3e)',
    '--ink': INK, '--soft': '#FDF3DC', '--color-haze': '#CFE0DB', '--color-gold': '#FFE27A',
    '--row': '#0b2530bd', '--panel': 'linear-gradient(165deg, #1d6a82, #0F3B4C)', '--well': INK, '--edge': '#E8B36A', '--chip': '#0b2530d0',
    '--main': LAVA, '--main-ink': '#fff', '--main-edge': '#8f2c10', '--quiet': '#1f7f97', '--quiet-edge': NIGHT,
  },
}
`;export{e as default};