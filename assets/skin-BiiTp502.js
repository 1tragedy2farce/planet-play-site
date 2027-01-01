var e=`import type { Skin } from '../types'
import { Checker, CREAM, GOLD, RED, TEAL } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill="#124a4f" /><circle cx="100" cy="100" r="90" fill={TEAL} />
      {[[0, GOLD], [1, RED], [2, GOLD], [3, RED]].map(([i, c]) => <g key={i} transform={\`translate(\${43 + Number(i) * 38} \${157 - Number(i) * 38}) scale(.38)\`}><Checker hex={String(c)} /></g>)}
      {[[43, 119], [43, 81], [81, 81], [81, 43], [119, 43], [119, 119], [119, 157], [81, 157], [157, 81], [157, 119]].map(([x, y]) => <circle key={\`\${x}-\${y}\`} cx={x} cy={y} r="16" fill="#0d3135" />)}
      <circle cx="100" cy="100" r="93" fill="none" stroke={CREAM} strokeWidth="6" />
    </g>
  ),
  vars: {
    '--world': 'repeating-conic-gradient(from 0deg at 50% -12%, #ffffff0a 0 6deg, transparent 6deg 12deg), radial-gradient(80% 60% at 50% 0%, #f2b13438, transparent 75%), linear-gradient(180deg, #54202c, #210c13)',
    '--ink': '#1a090e', '--soft': '#fff1d0', '--color-haze': '#d3b3a6', '--color-gold': '#f2b134',
    '--row': '#1a090eb8', '--panel': 'linear-gradient(165deg, #6a2934, #3c151e)', '--well': '#1a090e', '--edge': '#b27a6c', '--chip': '#1a090ec8',
    '--main': '#f2b134', '--main-ink': '#2a1505', '--main-edge': '#94630f', '--quiet': '#1f7a80', '--quiet-edge': '#0d4347',
  },
}
`;export{e as default};