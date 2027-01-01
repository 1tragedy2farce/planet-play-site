var e=`import type { Skin } from '../types'
import { Button, DARK, MILK, MUSTARD, RUST, TEAL, WALNUT } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g strokeLinejoin="round" strokeLinecap="round">
      <circle cx="100" cy="100" r="95" fill={WALNUT} /><circle cx="100" cy="100" r="85" fill={TEAL} />
      {[[62, 62, RUST], [100, 62, MILK], [62, 100, MILK], [100, 100, MUSTARD]].map(([x, y, c]) => <rect key={\`\${x}\${y}\`} x={Number(x) - 19} y={Number(y) - 19} width="38" height="38" fill={String(c)} stroke={DARK} strokeWidth="2.5" />)}
      <path d="M48 48 h66 v66 h-66Z" fill="none" stroke="#fffaf0" strokeWidth="3" strokeDasharray="8 6" />
      <g transform="translate(126 126)"><Button r={40} /></g><path d="M126 116 L136 126 M136 116 L126 126" stroke={MILK} strokeWidth="4" /><path d="M116 136 L46 172 M46 172 l12 -2" stroke={MILK} strokeWidth="5" />
    </g>
  ),
  vars: {
    '--world': \`radial-gradient(70% 45% at 50% 0%, #a5683f66, transparent 75%), repeating-linear-gradient(92deg, #00000022 0 2px, transparent 2px 19px, #ffffff08 19px 21px, transparent 21px 47px), linear-gradient(175deg, #6a4430, \${WALNUT} 45%, #2A1912)\`,
    '--ink': DARK, '--soft': '#FBEFD6', '--color-haze': '#E2C9A0', '--color-gold': '#F5C565',
    '--row': '#2a1912c4', '--panel': 'linear-gradient(165deg, #5d3b2b, #38231a)', '--well': DARK, '--edge': '#a97a4d', '--chip': '#2a1912d0',
    '--main': '#F09070', '--main-ink': '#30130a', '--main-edge': '#9c3a26', '--quiet': '#25686c', '--quiet-edge': '#143b3e',
  },
}
`;export{e as default};