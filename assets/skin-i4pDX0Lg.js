var e=`import type { Skin } from '../types'
import { BEAK, Gull, Puffin, TURF } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="95" fill="#9CC7D3" /><circle cx="142" cy="52" r="17" fill="#FBEFC4" />
      <path d="M9 126 Q50 112 100 126 T191 126 A95 95 0 0 1 9 126Z" fill="#2f6d82" />
      <path d="M44 122 L58 112 H146 L158 122 L150 186 A95 95 0 0 1 52 184Z" fill="#8c857a" /><path d="M58 140 v30 M84 132 v44 M118 134 v52 M140 142 v24" stroke="#6a645c" strokeWidth="6" strokeLinecap="round" /><path d="M38 118 Q100 96 164 118 Q160 134 140 128 Q124 138 100 128 Q78 138 62 128 Q44 134 38 118Z" fill={TURF} />
      <g transform="translate(74 82) scale(.86)"><Puffin /></g><g transform="translate(146 88) rotate(24) scale(.74)"><Gull /></g>
      <path d="M22 160 q11 -9 22 0 M158 164 q11 -9 22 0" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" />
    </g>
  ),
  vars: {
    '--world': 'radial-gradient(50% 30% at 82% 0%, #fbefc440, transparent 70%), repeating-radial-gradient(ellipse 46rem 13rem at 40% 118%, #ffffff12 0 6px, transparent 6px 54px), linear-gradient(180deg, #3f7f94, #23566b 46%, #173c4c)',
    '--ink': '#102a35', '--soft': '#E3F1F2', '--color-haze': '#B5D3DA', '--color-gold': '#FFD75E',
    '--row': '#102a35b8', '--panel': 'linear-gradient(165deg, #2f6d82, #1b4657)', '--well': '#102a35', '--edge': '#7fb3c2', '--chip': '#102a35c8',
    '--main': BEAK, '--main-ink': '#1f0f05', '--main-edge': '#9c4418', '--quiet': '#3b7f95', '--quiet-edge': '#1d4757',
  },
}
`;export{e as default};