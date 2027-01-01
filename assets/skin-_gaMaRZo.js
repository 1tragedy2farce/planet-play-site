var e=`import type { Skin } from '../types'
import { CREAM, DEEP, GOLD, Marble, RED, TIN } from './pieces'

const star = (r: number) => Array.from({ length: 12 }, (_, i) => { const q = i % 2 ? r * 0.58 : r, t = (i * Math.PI) / 6; return \`\${i ? 'L' : 'M'}\${(100 + q * Math.sin(t)).toFixed(1)} \${(100 - q * Math.cos(t)).toFixed(1)}\` }).join('') + 'Z'
export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill={RED} /><circle cx="100" cy="100" r="88" fill="none" stroke={GOLD} strokeWidth="4" /><path d={star(84)} fill={TIN} stroke={GOLD} strokeWidth="6" strokeLinejoin="round" />
      <g transform="translate(74 92) scale(.46)"><Marble colour="coral" plain /></g><g transform="translate(126 92) scale(.46)"><Marble colour="gold" plain /></g><g transform="translate(100 134) scale(.46)"><Marble colour="cyan" plain /></g>
    </g>
  ),
  vars: {
    '--world': \`radial-gradient(50% 40% at 50% 0%, \${GOLD}38, transparent 70%), repeating-conic-gradient(from 0deg at 50% 118%, #ffffff0b 0 5deg, transparent 5deg 10deg), linear-gradient(180deg, #1c4f55, #0a1f23 85%)\`,
    '--ink': '#071719', '--soft': CREAM, '--color-haze': '#a3c2bf', '--color-gold': '#ecc162',
    '--row': '#071719b8', '--panel': 'linear-gradient(165deg, #1d555b, #0f3238)', '--well': '#071719', '--edge': '#6ea3a3', '--chip': '#071719c8',
    '--main': GOLD, '--main-ink': '#2a1c02', '--main-edge': '#86611a', '--quiet': '#2b6a70', '--quiet-edge': DEEP,
  },
}
`;export{e as default};