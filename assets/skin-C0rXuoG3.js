var e=`import type { Skin } from '../types'
import { INDIGO, NIGHT, RED, THREAD } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g fill="none" strokeLinecap="round">
      <circle cx="100" cy="100" r="95" fill={INDIGO} /><circle cx="100" cy="100" r="84" stroke={THREAD} strokeWidth="5" strokeDasharray="14 10" />
      <g stroke="#8FA6C9" strokeWidth="4" strokeDasharray="9 8" opacity=".8">{[0, 60, 120].map((r) => <ellipse key={r} cx="100" cy="100" rx="66" ry="27" transform={\`rotate(\${r} 100 100)\`} />)}</g>
      <path d="M28 142 C60 176 96 150 84 112 C74 76 112 50 132 82" stroke={NIGHT} strokeWidth="22" /><path d="M28 142 C60 176 96 150 84 112 C74 76 112 50 132 82" stroke={RED} strokeWidth="13" />
      <circle cx="136" cy="94" r="31" fill={THREAD} stroke={NIGHT} strokeWidth="6" /><circle cx="136" cy="94" r="21" stroke="#cdbf9d" strokeWidth="4" />{[[128, 86], [144, 86], [128, 102], [144, 102]].map(([x, y]) => <circle key={\`\${x}\${y}\`} cx={x} cy={y} r="4.6" fill={NIGHT} />)}
    </g>
  ),
  vars: {
    '--world': 'radial-gradient(circle at 0 0, transparent 26px, #8fa6c926 26px 28px, transparent 28px) 0 0/56px 56px, radial-gradient(circle at 0 0, transparent 26px, #8fa6c926 26px 28px, transparent 28px) 28px 28px/56px 56px, linear-gradient(165deg, #2b4576, #1a2b4e 55%, #111d36)',
    '--ink': '#101b31', '--soft': '#E4EAF5', '--color-haze': '#B7C5DE', '--color-gold': '#F6D77A',
    '--row': '#101b31c0', '--panel': 'linear-gradient(165deg, #2F4C82, #1c2f56)', '--well': '#101b31', '--edge': '#8FA6C9', '--chip': '#101b31cc',
    '--main': RED, '--main-ink': '#fff', '--main-edge': '#7a2015', '--quiet': '#38599a', '--quiet-edge': '#1a2b4e',
  },
}
`;export{e as default};