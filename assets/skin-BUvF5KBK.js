var e=`import type { Skin } from '../types'
import { BRASS, CREAM, LAMP, NIGHT, SKY, STEEL } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g strokeLinejoin="round" strokeLinecap="round">
      <circle cx="100" cy="100" r="96" fill={BRASS} /><circle cx="100" cy="100" r="86" fill={NIGHT} /><circle cx="100" cy="100" r="79" fill={SKY} stroke={BRASS} strokeWidth="2.500" />
      <path d="M128 34 A24 24 0 1 0 148 66 A20 20 0 0 1 128 34Z" fill={CREAM} /><path d="M52 44 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3Z M80 62 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z" fill={LAMP} />
      <path d="M26 132 V100 Q26 86 42 86 H174 Q178 92 179 100 V132Z" fill="#7C2F45" stroke={NIGHT} strokeWidth="5" /><path d="M24 94 H178" stroke={BRASS} strokeWidth="5" />
      {[40, 72, 104, 136].map((x, i) => <g key={x}><rect x={x} y="102" width="22" height="18" rx="3" fill={i === 2 ? '#4C5790' : LAMP} stroke={NIGHT} strokeWidth="3.500" />{i !== 2 && <path d={\`M\${x} 102 q11 9 22 0\`} fill="#C95B52" stroke={NIGHT} strokeWidth="2.500" />}</g>)}
      <path d="M22 146 H178 M36 158 H164" stroke={STEEL} strokeWidth="4" />{[48, 70, 130, 152].map((x) => <circle key={x} cx={x} cy="138" r="9" fill={BRASS} stroke={NIGHT} strokeWidth="4" />)}
    </g>
  ),
  vars: {
    '--world': \`radial-gradient(60% 40% at 78% -4%, #4a57a8aa, transparent 70%), radial-gradient(2px 2px at 12% 18%, #fff9, transparent), radial-gradient(2px 2px at 34% 8%, #fff8, transparent), radial-gradient(2px 2px at 58% 24%, #fff6, transparent), radial-gradient(2px 2px at 88% 34%, #fff7, transparent), linear-gradient(180deg, #232c66, \${SKY} 45%, \${NIGHT})\`,
    '--ink': NIGHT, '--soft': CREAM, '--color-haze': '#B9C2EC', '--color-gold': LAMP,
    '--row': '#0b1026c4', '--panel': 'linear-gradient(165deg, #242d66, #11183a)', '--well': '#080C1E', '--edge': '#8E99C9', '--chip': '#0b1026d8',
    '--main': BRASS, '--main-ink': '#241503', '--main-edge': '#8a5f1c', '--quiet': '#39468f', '--quiet-edge': '#171f4d',
  },
}
`;export{e as default};