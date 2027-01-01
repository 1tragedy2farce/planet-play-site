var e=`import type { Skin } from '../types'
import { COCOA, CREAM, ICING, ROSE } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill={ROSE} stroke={CREAM} strokeWidth="6" /><circle cx="100" cy="100" r="82" fill="none" stroke={CREAM} strokeWidth="4" strokeDasharray="4 12" strokeLinecap="round" />
      <ellipse cx="100" cy="156" rx="66" ry="11" fill={CREAM} stroke={COCOA} strokeWidth="5" />
      {[[52, 122, 32, 0], [60, 90, 32, 1], [68, 58, 32, 2]].map(([x, y, h, i]) => <g key={i} stroke={COCOA} strokeWidth="5" strokeLinejoin="round"><rect x={x} y={y} width={(100 - x!) * 2} height={h} rx="7" fill={ICING[i!]![1]} /><path d={\`M\${x} \${y! + 14} V\${y! + 4} Q\${x} \${y! - 3} \${x! + 7} \${y! - 3} H\${193 - x!} Q\${200 - x!} \${y! - 3} \${200 - x!} \${y! + 4} V\${y! + 14} q-\${(100 - x!) / 3} 14 -\${(200 - 2 * x!) / 3} 0 t-\${(200 - 2 * x!) / 3} 0 t-\${(200 - 2 * x!) / 3} 0Z\`} fill={ICING[i!]![0]} /></g>)}
      <circle cx="100" cy="44" r="12" fill="#c4263f" stroke={COCOA} strokeWidth="5" /><path d="M102 33 q4 -13 16 -14" fill="none" stroke={COCOA} strokeWidth="5" strokeLinecap="round" />
    </g>
  ),
  vars: {
    '--world': 'radial-gradient(circle at 25% 20%, #ffffff14 0 5px, transparent 6px) 0 0/3.4rem 3.4rem, radial-gradient(circle at 75% 70%, #f6b6c422 0 5px, transparent 6px) 0 0/3.4rem 3.4rem, linear-gradient(180deg, #7c3042, #3f1b22)',
    '--ink': '#2a100f', '--soft': '#ffe6d6', '--color-haze': '#eab9b0', '--color-gold': '#ffd08a',
    '--row': '#2a100fb0', '--panel': 'linear-gradient(165deg, #8f3a4e, #4a1f28)', '--well': '#2a100f', '--edge': '#e08a9c', '--chip': '#2a100fcc',
    '--main': '#ffd9a0', '--main-ink': '#3d1a12', '--main-edge': '#b8803a', '--quiet': '#4f7d6d', '--quiet-edge': '#28463c',
  },
}
`;export{e as default};