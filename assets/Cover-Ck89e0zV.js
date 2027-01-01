var e=`import type { CoverProps } from '../types'
import { BOARD, BRASS, CREAM, DEEP, GLOW, House, MINT, PlantCard, RED, TEAL, Token } from './pieces'

const TOWN = [[610, 430, 1], [760, 330, 1], [930, 420, 1], [1110, 300, 1], [1280, 410, 1], [1450, 320, 0], [700, 570, 1], [1010, 560, 1], [1330, 570, 0]] as const
const WIRE = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [0, 6], [6, 7], [2, 7], [7, 8], [4, 8], [3, 7]] as const
/** A control room by night: the big wall panel, and the lamps of a whole country going on. */
export function Cover({ bare, wide }: CoverProps) {
  const k = bare ? 'b' : 'c'
  return (
    <g>
      <defs>
        <linearGradient id={\`bs-wall-\${k}\`} x2="0" y2="1"><stop offset="0" stopColor="#223833" /><stop offset="1" stopColor={DEEP} /></linearGradient>
        <radialGradient id={\`bs-lamp-\${k}\`}><stop offset="0" stopColor={GLOW} stopOpacity=".95" /><stop offset="1" stopColor={GLOW} stopOpacity="0" /></radialGradient>
        <linearGradient id={\`bs-left-\${k}\`}><stop offset="0" stopColor={DEEP} stopOpacity=".94" /><stop offset="1" stopColor={DEEP} stopOpacity="0" /></linearGradient>
        <pattern id={\`bs-dot-\${k}\`} width="34" height="34" patternUnits="userSpaceOnUse"><circle cx="17" cy="17" r="2.2" fill="#00000030" /></pattern>
      </defs>
      <rect width="1600" height="900" fill={\`url(#bs-wall-\${k})\`} />
      <rect x="40" y="110" width="1520" height="560" rx="34" fill={MINT} stroke={BRASS} strokeWidth="16" /><rect x="40" y="110" width="1520" height="560" rx="34" fill={\`url(#bs-dot-\${k})\`} />
      <path d="M60 300 Q240 210 420 330 T860 260 T1240 210 T1540 250 V640 H60Z" fill="#B8D6D3" opacity=".75" /><path d="M60 470 Q320 400 560 500 T1060 470 T1540 480 V650 H60Z" fill="#E3DDB4" opacity=".8" />
      {[[110, 260], [290, 200], [440, 330], [330, 540], [150, 480]].map(([x, y], i, all) => <g key={x}><path d={\`M\${x} \${y}L\${all[(i + 1) % 5]![0]} \${all[(i + 1) % 5]![1]}\`} stroke={BOARD} strokeWidth="10" /><circle cx={x} cy={y} r="26" fill={BOARD} stroke={BRASS} strokeWidth="6" /></g>)}
      {WIRE.map(([a, b]) => <g key={\`\${a}-\${b}\`}><path d={\`M\${TOWN[a][0]} \${TOWN[a][1]}L\${TOWN[b][0]} \${TOWN[b][1]}\`} stroke={BOARD} strokeWidth="18" /><path d={\`M\${TOWN[a][0]} \${TOWN[a][1]}L\${TOWN[b][0]} \${TOWN[b][1]}\`} stroke={BRASS} strokeWidth="6" /></g>)}
      {TOWN.map(([x, y, on], i) => <g key={i} transform={\`translate(\${x} \${y})\`}>{on && !bare ? <circle r="120" fill={\`url(#bs-lamp-\${k})\`} /> : null}<circle r="46" fill={BOARD} stroke={BRASS} strokeWidth="9" /><circle r="31" fill={on && !bare ? ['#FF8A3C', '#FFD873', '#5AD1B8', '#FF6A55', '#FFD873', '', '#FF6A55', '#5AD1B8'][i] : '#3B4A46'} /><ellipse cx="-9" cy="-12" rx="10" ry="7" fill="#fff" opacity=".6" /></g>)}
      <path d="M0 720 H1600 V900 H0Z" fill={TEAL} /><path d="M0 720 H1600" stroke={BRASS} strokeWidth="12" />
      {[160, 320, 480].map((x) => <g key={x} transform={\`translate(\${x} 806)\`}><circle r="44" fill={CREAM} stroke={BOARD} strokeWidth="9" /><path d="M-24 14 A28 28 0 0 1 24 14" stroke={RED} strokeWidth="5" fill="none" /><path d="M0 16 L14 -20" stroke={BOARD} strokeWidth="5" strokeLinecap="round" /></g>)}
      {!bare && <g>
        <g transform="translate(850 640) rotate(-7) scale(1.9)"><PlantCard no={26} /></g><g transform="translate(1080 626) rotate(3) scale(1.9)"><PlantCard no={37} /></g><g transform="translate(1310 642) rotate(9) scale(1.9)"><PlantCard no={39} /></g>
        <g transform="translate(660 720)"><Token of="coal" r={38} /></g><g transform="translate(606 650)"><Token of="garbage" r={34} /></g><g transform="translate(690 640)"><Token of="oil" r={34} /></g><g transform="translate(1476 700)"><House fill={RED} k={4} /></g>
      </g>}
      {wide && <rect width="1000" height="900" fill={\`url(#bs-left-\${k})\`} />}
    </g>
  )
}
`;export{e as default};