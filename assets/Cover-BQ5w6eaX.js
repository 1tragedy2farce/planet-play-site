var e=`import type { PlayerView } from '../../../shared/protocol'
import { Counter } from '../../kit/ui'
import type { CoverProps } from '../types'
import { BRASS, Cube, FEVER, Flask, INK, LINE, MINT, PAPER, SEA, TILE } from './pieces'

const nurse = (avatar: string, colour: string) => ({ avatar, colour } as PlayerView)
/** A night ward by the sea: the chart at the foot of the bed, and the curve that must not reach the top. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 1130 : 1050
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <rect width="1600" height="900" fill={TILE} />
      {Array.from({ length: 11 }, (_, r) => Array.from({ length: 17 }, (_, c) => <rect key={\`\${r}-\${c}\`} x={c * 100 - 30 + (r % 2) * 50} y={r * 62 - 20} width="94" height="56" rx="5" fill={(r * 7 + c * 5) % 9 === 0 ? '#2B6D66' : '#205750'} />))}
      <g stroke={INK} strokeWidth="9"><path d="M110 470 V190 A150 150 0 0 1 410 190 V470Z" fill={SEA} /><circle cx="318" cy="180" r="46" fill="#FFE9B0" stroke="none" /><path d="M110 360 Q190 310 260 352 T410 330 V470 H110Z" fill={LINE} stroke="none" /><path d="M150 402 q20 -14 40 0 t40 0 M260 432 q20 -14 40 0 t40 0" stroke={MINT} strokeWidth="6" fill="none" /><path d="M110 470 V190 A150 150 0 0 1 410 190 V470Z M260 42 V470 M110 300 H410" fill="none" stroke={PAPER} strokeWidth="17" /><path d="M84 478 H436" stroke={BRASS} strokeWidth="26" /></g>
      <path d="M-20 720 H1620 V920 H-20Z" fill="#0F3330" /><path d="M-20 720 H1620" stroke={BRASS} strokeWidth="12" />
      <g transform={\`translate(\${x} 440) rotate(-3)\`} stroke={INK} strokeWidth="9">
        <rect x="-330" y="-300" width="660" height="560" rx="26" fill={BRASS} /><rect x="-296" y="-250" width="592" height="480" fill={PAPER} strokeWidth="6" /><path d="M-110 -330 H110 V-250 H-110Z" fill="#8FA9A5" /><circle cy="-318" r="24" fill={TILE} />
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={\`M\${-260 + i * 65} -210 V190 M-270 \${-200 + i * 48} H270\`} stroke="#A9CBC2" strokeWidth="4" />)}
        <path d="M-260 140 L-195 110 L-130 128 L-65 40 L0 -20 L65 0 L130 -92 L195 -160" fill="none" stroke={FEVER} strokeWidth="20" />{[[-260, 140], [-195, 110], [-130, 128], [-65, 40], [0, -20], [65, 0], [130, -92], [195, -160]].map(([a, b]) => <circle key={a} cx={a} cy={b} r="17" fill={FEVER} stroke={PAPER} strokeWidth="6" />)}
        <path d="M-270 -190 H270" stroke={FEVER} strokeWidth="6" strokeDasharray="22 16" />
      </g>
      {!bare && <>
        <g transform={\`translate(\${x + 330} 560) scale(3.3)\`}><Flask d="teal" state="cured" /></g><g transform={\`translate(\${x + 218} 606) scale(2.5)\`}><Flask d="rose" state="cured" /></g>
        <g transform={\`translate(\${x - 356} 660) rotate(-10)\`}><Cube d="plum" s={3.2} /></g><g transform={\`translate(\${x - 262} 672) rotate(6)\`}><Cube d="gold" s={3.2} /></g><g transform={\`translate(\${x - 312} 588) rotate(3)\`}><Cube d="rose" s={3.2} /></g>
        <g transform={\`translate(\${x - 110} 640)\`}><Counter p={nurse('cat', 'coral')} r={70} fill={PAPER} /></g><g transform={\`translate(\${x + 60} 654)\`}><Counter p={nurse('robot', 'gold')} r={62} fill={PAPER} /></g>
      </>}
    </g>
  )
}
`;export{e as default};