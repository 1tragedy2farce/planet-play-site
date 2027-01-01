var e=`import type { Skin } from '../types'
import { DARK, GOLD, GREEN, Head, INK, LAPIS, LEATHER, VELLUM, VERMILION } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g strokeLinejoin="round" strokeLinecap="round">
      <circle cx="100" cy="100" r="96" fill={GOLD} stroke={INK} strokeWidth="4" /><circle cx="100" cy="100" r="84" fill={LAPIS} stroke={INK} strokeWidth="4" />
      {[0, 60, 120, 180, 240, 300].map((a) => <g key={a} transform={\`rotate(\${a} 100 100)\`}><path d="M100 22 q-10 10 0 20 q10 -10 0 -20Z" fill={a % 120 ? VERMILION : GREEN} stroke={INK} strokeWidth="2.500" /></g>)}
      <path d="M44 48 H156 V108 Q156 152 100 172 Q44 152 44 108Z" fill={VELLUM} stroke={INK} strokeWidth="6" />
      <g transform="translate(100 104) scale(1.12)"><Head race="rabbits" /></g>
    </g>
  ),
  vars: {
    '--world': \`radial-gradient(70% 45% at 50% -5%, #8a3a2a88, transparent 75%), repeating-linear-gradient(45deg, #ffffff06 0 2px, transparent 2px 9px), repeating-linear-gradient(-45deg, #00000012 0 2px, transparent 2px 9px), linear-gradient(180deg, #64282280, transparent), linear-gradient(180deg, \${LEATHER}, \${DARK} 85%)\`,
    '--ink': DARK, '--soft': VELLUM, '--color-haze': '#E2C3A4', '--color-gold': '#F6CB5D',
    '--row': '#260d0dc4', '--panel': 'linear-gradient(165deg, #5e2622, #2f1110)', '--well': '#1B0808', '--edge': '#C99A5B', '--chip': '#260d0dd8',
    '--main': GOLD, '--main-ink': '#2B1812', '--main-edge': '#8d6110', '--quiet': '#2f5c9e', '--quiet-edge': '#16305a',
  },
}
`;export{e as default};