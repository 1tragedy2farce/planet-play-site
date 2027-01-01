var e=`import type { Skin } from '../types'
import { BRASS, FEVER, INK, MINT, PAPER, SEA, TILE } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g strokeLinejoin="round" strokeLinecap="round">
      <circle cx="100" cy="100" r="96" fill={BRASS} stroke={INK} strokeWidth="4" /><circle cx="100" cy="100" r="84" fill={PAPER} stroke={INK} strokeWidth="4" />
      <path d="M44 58 H156 M34 86 H166 M32 114 H168 M42 142 H158 M58 34 V166 M86 20 V180 M114 20 V180 M142 34 V166" stroke={SEA} strokeWidth="3" />
      <path d="M34 134 L58 122 L78 130 L100 92 L120 104 L146 52" fill="none" stroke={FEVER} strokeWidth="11" /><circle cx="146" cy="52" r="11" fill={FEVER} stroke={PAPER} strokeWidth="4" />
      <g transform="rotate(38 118 128)" stroke={INK} strokeWidth="4"><path d="M108 74 a10 10 0 0 1 20 0 V146 a20 20 0 1 1 -20 0Z" fill="#fff" /><path d="M118 96 V156" stroke={FEVER} strokeWidth="8" /><circle cx="118" cy="162" r="11" fill={FEVER} stroke="none" /><path d="M128 86 h-7 M128 100 h-7 M128 114 h-7" strokeWidth="3" /></g>
    </g>
  ),
  vars: {
    '--world': \`linear-gradient(#ffffff0a 2px, transparent 2px) 0 0 / 74px 74px, linear-gradient(90deg, #ffffff0a 2px, transparent 2px) 0 0 / 74px 74px, linear-gradient(180deg, #25655e, \${TILE} 40%, #0d2b29)\`,
    '--ink': '#0B2422', '--soft': PAPER, '--color-haze': MINT, '--color-gold': '#FFD25E',
    '--row': '#0b2422bd', '--panel': 'linear-gradient(165deg, #1f5a54, #10332f)', '--well': '#081B1A', '--edge': '#7DB3A8', '--chip': '#0b2422d4',
    '--main': '#F0604F', '--main-ink': '#2A0703', '--main-edge': '#8f2a1f', '--quiet': '#2f7a71', '--quiet-edge': '#123f3a',
  },
}
`;export{e as default};