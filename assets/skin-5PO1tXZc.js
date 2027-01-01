var e=`import type { Skin } from '../types'
import { BOARD, BRASS, CREAM, DEEP, GLOW, MINT, TEAL } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g><circle cx="100" cy="100" r="95" fill={TEAL} /><circle cx="100" cy="100" r="86" fill={MINT} stroke={BRASS} strokeWidth="7" /><path d="M18 128 H64 M136 128 H182 M64 128 V166 M136 128 V166" stroke={BOARD} strokeWidth="9" fill="none" /><circle cx="100" cy="84" r="48" fill={GLOW} opacity=".7" /><path d="M76 118 Q58 98 62 74 Q70 42 100 42 Q130 42 138 74 Q142 98 124 118Z" fill={CREAM} stroke={BOARD} strokeWidth="6" /><path d="M84 116 L78 82 L92 94 L100 78 L108 94 L122 82 L116 116" stroke="#E8A21C" strokeWidth="6" fill="none" strokeLinejoin="round" /><path d="M78 122 H122 M80 136 H120 M84 150 H116" stroke={BOARD} strokeWidth="10" strokeLinecap="round" /></g>
  ),
  vars: {
    '--world': \`radial-gradient(60% 40% at 50% -6%, #ffd87344, transparent 75%), radial-gradient(#00000030 1.5px, transparent 2px) 0 0 / 22px 22px, linear-gradient(180deg, #3C6158, \${TEAL} 40%, \${BOARD})\`,
    '--ink': DEEP, '--soft': '#DDE8DB', '--color-haze': '#AFC4B9', '--color-gold': '#FFD873',
    '--row': '#0f1615b8', '--panel': 'linear-gradient(165deg, #3A5C53, #1B2422)', '--well': '#0F1615', '--edge': BRASS, '--chip': '#0f1615d0',
    '--main': '#E8A21C', '--main-ink': '#231705', '--main-edge': '#8F5F0B', '--quiet': '#3F655B', '--quiet-edge': '#1A2D28',
  },
}
`;export{e as default};