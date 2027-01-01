var e=`import type { Skin } from '../types'
import { BRICK, BROWN, GOLD, OLIVE, ORANGE, PAPER } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill={OLIVE} stroke={PAPER} strokeWidth="6" />
      <g transform="rotate(-6 100 100)" stroke={BROWN} strokeWidth="6" strokeLinejoin="round"><rect x="46" y="48" width="108" height="112" rx="9" fill={PAPER} /><path d="M46 78 V57 Q46 48 55 48 H145 Q154 48 154 57 V78Z" fill={ORANGE} /><path d="M72 38 V58 M128 38 V58" strokeWidth="9" strokeLinecap="round" /></g>
      <g transform="rotate(-6 100 100)"><text x="100" y="147" textAnchor="middle" fontSize="68" fontWeight="800" fill={BRICK}>31</text></g>
      <circle cx="146" cy="142" r="26" fill={GOLD} stroke={BROWN} strokeWidth="6" /><text x="146" y="155" textAnchor="middle" fontSize="36" fontWeight="800" fill={BROWN}>$</text>
    </g>
  ),
  vars: {
    '--world': 'radial-gradient(70% 45% at 30% 0%, #ffffff1f, transparent 70%), repeating-linear-gradient(0deg, transparent 0 7rem, #0000001a 7rem 7.15rem), linear-gradient(180deg, #66732f, #343c18)',
    '--ink': '#241508', '--soft': '#f3e6c0', '--color-haze': '#d3cd9c', '--color-gold': '#ffd96e',
    '--row': '#241508b8', '--panel': 'linear-gradient(165deg, #707d35, #3d4720)', '--well': '#241508', '--edge': '#f0c75e', '--chip': '#241508cc',
    '--main': '#ef8a3e', '--main-ink': '#2a1405', '--main-edge': '#94470f', '--quiet': '#3f7480', '--quiet-edge': '#1f434c',
  },
}
`;export{e as default};