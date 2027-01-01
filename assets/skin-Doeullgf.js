var e=`import type { Skin } from '../types'
import { BRASS, COBALT, LINE, NAVY, Wonder } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g><circle cx="100" cy="100" r="95" fill={COBALT} /><circle cx="100" cy="100" r="86" fill="none" stroke={LINE} strokeWidth="2" strokeDasharray="6 6" /><path d="M100 6 V194 M6 100 H194" stroke={LINE} strokeWidth="1" opacity=".5" /><g transform="translate(32 56) scale(.68)"><Wonder city={1} done={0.62} id="ks-emblem" /></g><path d="M86 26 H114 L108 58 H92Z" fill={BRASS} stroke="#fff" strokeWidth="4" strokeLinejoin="round" /></g>
  ),
  vars: {
    '--world': \`linear-gradient(#cfe3ff14 1px, transparent 1px) 0 0 / 24px 24px, linear-gradient(90deg, #cfe3ff14 1px, transparent 1px) 0 0 / 24px 24px, linear-gradient(#cfe3ff1f 1px, transparent 1px) 0 0 / 120px 120px, linear-gradient(90deg, #cfe3ff1f 1px, transparent 1px) 0 0 / 120px 120px, linear-gradient(165deg, #1c5aa6, \${COBALT} 45%, \${NAVY})\`,
    '--ink': NAVY, '--soft': '#DCE9FB', '--color-haze': '#A9C6EC', '--color-gold': '#F2C968',
    '--row': '#071b3ac4', '--panel': 'linear-gradient(165deg, #1d56a0, #0c2c58)', '--well': '#06162f', '--edge': LINE, '--chip': '#081d3dd9',
    '--main': BRASS, '--main-ink': '#2B1D04', '--main-edge': '#80580F', '--quiet': '#2A65B3', '--quiet-edge': '#0F2F5E',
  },
}
`;export{e as default};