var e=`import type { Skin } from '../types'
import { CLARET, CREAM, DEEP, GOLD, Hex, INK } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g><circle cx="100" cy="100" r="95" fill={CLARET} /><circle cx="100" cy="100" r="85" fill={CREAM} stroke={GOLD} strokeWidth="5" /><circle cx="100" cy="100" r="77" fill="none" stroke={GOLD} strokeWidth="1.6" />
      <g transform="translate(100 72)"><Hex tile="c" s={38} /></g><g transform="translate(67 129)"><Hex tile="g24" s={38} /></g><g transform="translate(133 129)"><Hex tile="r" s={38} /></g><circle cx="100" cy="100" r="90" fill="none" stroke={INK} strokeWidth="2" opacity=".4" /></g>
  ),
  vars: {
    '--world': \`radial-gradient(70% 45% at 50% -8%, #b2566455, transparent 75%), repeating-linear-gradient(90deg, #ffffff05 0 2px, transparent 2px 13px), linear-gradient(180deg, #6b1f33, #3f1420 50%, \${DEEP})\`,
    '--ink': DEEP, '--soft': '#F0DFC0', '--color-haze': '#DDB9A6', '--color-gold': '#E9C46A',
    '--row': '#1f0a12b8', '--panel': 'linear-gradient(165deg, #74283c, #37111d)', '--well': '#1a080e', '--edge': GOLD, '--chip': '#260d16d9',
    '--main': '#E9C46A', '--main-ink': '#33191F', '--main-edge': '#8F6A1F', '--quiet': '#8A3A50', '--quiet-edge': '#421523',
  },
}
`;export{e as default};