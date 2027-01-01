var e=`import type { CoverProps } from '../types'
import type { Bug } from './engine'
import { AMBER, BARK, BONE, CHAR, DX, DY, Leaf, MOSS, Tile } from './pieces'

const Mushroom = ({ x, y, s, cap }: { x: number; y: number; s: number; cap: string }) => <g transform={\`translate(\${x} \${y}) scale(\${s})\`} stroke={CHAR} strokeWidth="6"><path d="M-22 0 Q-14 -60 -18 -92 H18 Q14 -60 22 0Z" fill={BONE} /><path d="M-86 -86 Q-70 -176 0 -178 Q70 -176 86 -86 Q0 -66 -86 -86Z" fill={cap} /><path d="M-42 -124 q12 -22 28 -16 M14 -150 q18 -4 24 14 M34 -104 h20" fill="none" stroke={BONE} strokeWidth="9" /></g>
const HIVE: [Bug, 0 | 1, number, number][] = [['ant', 1, -1, -1], ['grasshopper', 0, 0, -1], ['spider', 1, 1, -1], ['beetle', 0, -1, 0], ['queen', 0, 0, 0], ['ant', 0, 1, 0], ['spider', 0, -1, 1], ['beetle', 1, 0, 1], ['queen', 1, 1, 1]]
/** Low between the roots: big leaves behind, and the tiles lying on the ground in front. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 1130 : 1030
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <rect width="1600" height="900" fill="#8C9A4E" /><circle cx={x} cy="330" r="430" fill="#A9B25E" /><circle cx={x} cy="330" r="290" fill="#C9C77A" />
      {Array.from({ length: 13 }, (_, i) => <path key={i} d={\`M\${i * 132 - 40} 0 Q\${i * 132 + (i % 2 ? 50 : -30)} 330 \${i * 132 + 10} 640\`} stroke={i % 3 ? '#74823C' : '#5F6E33'} strokeWidth={12 + (i % 3) * 7} fill="none" opacity=".55" />)}
      <path d="M-40 0 H300 Q250 330 390 640 Q430 760 620 820 H-40Z" fill={BARK} stroke={CHAR} strokeWidth="8" />{[40, 96, 160, 214].map((a, i) => <path key={a} d={\`M\${a} 0 Q\${a - 20 + i * 8} 300 \${a + 40 + i * 24} 690\`} fill="none" stroke="#6B4C2C" strokeWidth="9" />)}
      <g transform="translate(1560 610) rotate(-24) scale(1.9)"><Leaf fill={AMBER} vein="#7d4212" /></g><g transform="translate(1210 640) rotate(16) scale(1.75)"><Leaf fill="#A8542A" vein="#5e2a12" /></g><g transform="translate(560 690) rotate(-14) scale(1.7)"><Leaf fill="#D39A3C" vein="#87571a" /></g>
      <Mushroom x={wide ? 850 : 330} y={wide ? 735 : 740} s={wide ? 1.05 : 1.5} cap="#C8382F" /><Mushroom x={wide ? 965 : 200} y={wide ? 750 : 760} s={wide ? 0.6 : 0.9} cap="#B4502A" />
      <path d="M0 700 Q240 640 520 690 T1040 680 T1600 700 V900 H0Z" fill={MOSS} stroke={CHAR} strokeWidth="8" />
      <path d="M0 800 Q400 750 800 800 T1600 790 V900 H0Z" fill="#33331b" />
      {Array.from({ length: 24 }, (_, i) => <path key={i} d={\`M\${i * 70 + 10} 706 q-6 -34 -20 -44 M\${i * 70 + 10} 706 q8 -30 24 -36\`} stroke="#8FA452" strokeWidth="6" fill="none" />)}
      <g transform="translate(180 860) rotate(74) scale(1.2)"><Leaf fill="#D39A3C" vein="#87571a" /></g><g transform="translate(1500 880) rotate(-80) scale(1.1)"><Leaf fill="#A8542A" vein="#5e2a12" /></g>
      {!bare && <g transform={\`translate(\${x} 420) scale(1.72)\`}>{HIVE.map(([bug, side, q, r], i) => <g key={i} transform={\`translate(\${DX * (q + r / 2) * 1} \${DY * r}) rotate(\${((i * 37) % 7) - 3})\`}><Tile piece={{ bug, side }} /></g>)}</g>}
    </g>
  )
}
`;export{e as default};