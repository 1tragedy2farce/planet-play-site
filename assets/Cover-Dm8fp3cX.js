var e=`import type { CoverProps } from '../types'
import { Brush, Disc, PAPER, RED, SUMI } from './pieces'

/** A writing table at dusk: paper, a red sun in wash, ink hills, and stones on a ruled sheet. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 180 : 0
  const stones: [number, number, 1 | 2][] = [[0, 0, 1], [1, 0, 2], [2, 0, 1], [0, 1, 2], [1, 1, 1], [2, 1, 1], [3, 1, 1], [1, 2, 2], [2, 2, 2], [3, 2, 1]]
  return (
    <g>
      <rect width="1600" height="900" fill={PAPER} />
      <rect width="1600" height="900" fill={SUMI} opacity={wide || bare ? 0.12 : 0} />
      <circle cx={1180} cy="300" r="210" fill={RED} opacity=".88" />
      <path d="M0 640 Q300 420 520 520 Q700 330 860 470 Q1010 300 1180 480 Q1330 390 1600 560 V900 H0Z" fill="#57525c" opacity=".32" />
      <path d="M0 760 Q260 560 470 660 Q690 480 900 640 Q1120 500 1290 640 Q1440 560 1600 660 V900 H0Z" fill="#37323b" opacity=".55" />
      <path d="M0 860 Q240 740 520 800 Q820 700 1100 790 Q1340 720 1600 800 V900 H0Z" fill={SUMI} />
      {[[300, 170], [360, 150], [430, 176], [1420, 130], [1490, 112]].map(([a, b], i) => <path key={i} d={\`M\${a} \${b} q14 -14 26 0 q12 -14 26 0\`} stroke={SUMI} strokeWidth="5" fill="none" strokeLinecap="round" />)}
      {!bare && <g transform={\`translate(\${800 + x} 330) rotate(-7)\`}>
        <rect x="14" y="20" width="520" height="400" fill="#000" opacity=".35" /><rect width="520" height="400" fill="#f8f0dd" />
        {[0, 1, 2, 3].map((k) => <path key={k} d={\`M0 \${50 + k * 100} H520\`} stroke={SUMI} strokeWidth="5" />)}{[0, 1, 2, 3, 4].map((k) => <path key={k} d={\`M\${60 + k * 100} 0 V400\`} stroke={SUMI} strokeWidth="5" />)}
        {stones.map(([c, r, side]) => <g key={\`\${c}\${r}\`} transform={\`translate(\${110 + c * 100} \${100 + r * 100})\`}><Disc side={side} /></g>)}
        <g transform="translate(410 100) scale(1.1)"><Brush colour={RED} /></g>
      </g>}
    </g>
  )
}
`;export{e as default};