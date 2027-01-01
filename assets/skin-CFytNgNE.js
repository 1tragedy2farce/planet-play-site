var e=`import type { Skin } from '../types'
import { INK, NAVY, PAPER, RED, Stamp } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill={RED} /><circle cx="100" cy="100" r="86" fill="none" stroke={PAPER} strokeWidth="4" />
      <g transform="translate(74 78) rotate(-12) scale(.86)"><Stamp tile={4 * 6 + 4} hole={RED} /></g><g transform="translate(126 122) rotate(9) scale(.98)"><rect x="-51" y="-51" width="102" height="102" fill={INK} opacity=".35" /><Stamp tile={2 * 6 + 4} hole={RED} /></g>
    </g>
  ),
  vars: {
    '--world': 'repeating-linear-gradient(45deg, #ffffff07 0 2px, transparent 2px 9px), repeating-linear-gradient(-45deg, #00000012 0 2px, transparent 2px 9px), radial-gradient(70% 40% at 50% 0%, #5b86a366, transparent 72%), linear-gradient(180deg, #33536f, #22384f 60%, #1a2b3e)',
    '--ink': '#131f2d', '--soft': '#f5ecd6', '--color-haze': '#c5ced4', '--color-gold': '#f6cb35',
    '--row': '#131f2db8', '--panel': 'linear-gradient(165deg, #35526c, #22384f)', '--well': '#131f2d', '--edge': '#c79a62', '--chip': '#131f2dcc',
    '--main': '#C23A30', '--main-ink': '#fff', '--main-edge': '#73201a', '--quiet': '#4a7391', '--quiet-edge': NAVY,
  },
}
`;export{e as default};