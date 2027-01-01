var e=`import type { Skin } from '../types'
import { CHERRY, crown, MINT, NIGHT } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <g transform="translate(100 100)"><path d={crown(97)} fill="#b9322c" /><path d={crown(93)} fill={CHERRY} /><circle r="72" fill="#fff6e8" /><circle r="64" fill={MINT} />
        {[[-26, 20, 17], [16, 30, 12], [-4, -8, 22], [28, -14, 14], [-30, -30, 9], [8, -42, 8]].map(([x, y, r]) => <g key={x}><circle cx={x} cy={y} r={r} fill="#fff" opacity=".9" /><circle cx={x} cy={y} r={r} fill="none" stroke={NIGHT} strokeWidth="4" /></g>)}</g>
    </g>
  ),
  vars: {
    '--world': 'repeating-conic-gradient(#ffffff09 0 25%, transparent 0 50%) 0 0 / 7rem 7rem, radial-gradient(80% 60% at 50% 0%, #2aa7a050, transparent 75%), linear-gradient(180deg, #1c4a50, #0c2226)',
    '--ink': '#09191c', '--soft': '#ffe9d2', '--color-haze': '#a4c4c1', '--color-gold': '#ffd08a',
    '--row': '#09191cb8', '--panel': 'linear-gradient(165deg, #265d63, #143b40)', '--well': '#09191c', '--edge': '#7ea8a8', '--chip': '#09191cc8',
    '--main': '#ff7a59', '--main-ink': '#33100a', '--main-edge': '#a83c22', '--quiet': '#1f7f7a', '--quiet-edge': '#0e4744',
  },
}
`;export{e as default};