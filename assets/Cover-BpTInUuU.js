var e=`import type { CoverProps } from '../types'
import { Kid, SNOW, WOOL } from './pieces'

const Fort = ({ side, w = 5 }: { side: number; w?: number }) => (
  <g>{[0, 1, 2].flatMap((row) => Array.from({ length: w }, (_, i) => (row === 2 && i % 2 ? null : <rect key={\`\${row}\${i}\`} x={i * 92 + (row % 2 ? -22 : 0)} y={-row * 62} width="88" height="58" rx="14" fill={row === 2 ? '#ffffff' : '#e6f1fb'} stroke="#a9c3dd" strokeWidth="5" />)))}
    <path d={\`M\${w * 46} -124 V-330\`} stroke="#6b4a2f" strokeWidth="12" /><path d={\`M\${w * 46 + 6} -326 Q\${w * 46 + 70} -350 \${w * 46 + 130} -318 L\${w * 46 + 104} -276 L\${w * 46 + 130} -232 Q\${w * 46 + 70} -262 \${w * 46 + 6} -238Z\`} fill={WOOL[side]![0]} stroke={WOOL[side]![1]} strokeWidth="5" /></g>
)
/** Two snow forts on a hill at dusk, and a snowball in the air. */
export function Cover({ bare, wide }: CoverProps) {
  const dx = wide ? 60 : 0
  return (
    <g>
      <rect width="1600" height="900" fill="#5c7fb3" /><rect width="1600" height="420" fill="#f7b58d" opacity=".45" /><circle cx="330" cy="250" r="90" fill="#ffe3b8" />
      <path d="M0 460 L190 300 L330 420 L520 250 L760 460 L960 330 L1200 470 L1400 320 L1600 430 V900 H0Z" fill="#89a9d1" />
      {[90, 190, 300, 560, 660, 1500].map((x, i) => <g key={x} transform={\`translate(\${x} \${500 + (i % 3) * 24})\`}><path d="M0 -170 L56 -60 H26 L74 20 H-74 L-26 -60 H-56Z" fill="#2f4f6e" /><path d="M0 -170 L24 -122 Q0 -108 -24 -122Z M-50 -30 L-26 -60 H26 L50 -30 Q0 -10 -50 -30Z" fill={SNOW} /></g>)}
      <path d="M0 560 Q400 470 800 540 T1600 500 V900 H0Z" fill="#dbe9f6" /><path d="M0 660 Q360 600 760 690 T1600 640 V900 H0Z" fill={SNOW} />
      <g transform={\`translate(\${dx} 0)\`}>
        <g transform="translate(560 650) scale(.85)">{!bare && <g transform="translate(120 -110) scale(1.7)"><Kid side={0} /></g>}<Fort side={0} w={4} /></g>
        <g transform="translate(1030 650)">{!bare && <><g transform="translate(110 -170) scale(1.9)"><Kid side={1} /></g><g transform="translate(376 -196) scale(1.7)"><Kid side={1} rank={10} /></g></>}<Fort side={1} /></g>
        <path d="M800 470 Q930 330 1060 420" stroke="#fff" strokeWidth="7" strokeDasharray="4 26" strokeLinecap="round" fill="none" /><circle cx="1074" cy="430" r="25" fill="#fff" stroke="#a9c3dd" strokeWidth="5" />
      </g>
      {[[100, 90], [470, 130], [700, 70], [900, 180], [1150, 90], [1420, 160], [260, 420], [1530, 60], [600, 300], [980, 60]].map(([x, y]) => <circle key={\`\${x}\`} cx={x} cy={y} r="9" fill="#fff" opacity=".9" />)}
      {[[180, 800], [240, 812], [208, 762]].map(([x, y]) => <circle key={\`\${x}\${y}\`} cx={x} cy={y} r="36" fill="#fff" stroke="#a9c3dd" strokeWidth="5" />)}
    </g>
  )
}
`;export{e as default};