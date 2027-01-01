var e=`import type { Skin } from '../types'
import { GOLD, INK, LAPIS, RUBRIC, VELLUM } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g strokeLinejoin="round" strokeLinecap="round">
      <circle cx="100" cy="100" r="95" fill={VELLUM} /><circle cx="100" cy="100" r="84" fill={LAPIS} stroke={GOLD} strokeWidth="7" />
      <g stroke={GOLD} strokeWidth="4" fill="none" opacity=".8"><path d="M34 132 q14 -26 4 -52 q22 6 22 26 M166 132 q-14 -26 -4 -52 q-22 6 -22 26" /><circle cx="40" cy="70" r="5" /><circle cx="160" cy="70" r="5" /></g>
      <path d="M58 158 V86 H72 V72 H86 V86 H92 V60 H108 V86 H114 V72 H128 V86 H142 V158Z" fill={RUBRIC} stroke={INK} strokeWidth="6" /><path d="M86 158 V126 Q100 106 114 126 V158Z" fill={INK} /><path d="M100 60 V28 L130 38 L100 48" fill={GOLD} stroke={INK} strokeWidth="5" />
      <path d="M62 170 H138" stroke={GOLD} strokeWidth="6" />
    </g>
  ),
  vars: {
    '--world': 'radial-gradient(circle at 50% 50%, #d9a62e2b 0 3px, transparent 3.5px) 0 0/44px 44px, linear-gradient(45deg, transparent 48.5%, #d9a62e1f 48.5% 51.5%, transparent 51.5%) 0 0/44px 44px, linear-gradient(-45deg, transparent 48.5%, #d9a62e1f 48.5% 51.5%, transparent 51.5%) 0 0/44px 44px, linear-gradient(165deg, #35568a, #253f66 50%, #182a47)',
    '--ink': '#241811', '--soft': '#F7EFD9', '--color-haze': '#D7CDB0', '--color-gold': '#FFE08A',
    '--row': '#1b1a22b8', '--panel': 'linear-gradient(165deg, #3a5c91, #22395d)', '--well': '#182a47', '--edge': GOLD, '--chip': '#182a47d0',
    '--main': RUBRIC, '--main-ink': '#fff', '--main-edge': '#661a17', '--quiet': '#4a6ea6', '--quiet-edge': '#22395d',
  },
}
`;export{e as default};