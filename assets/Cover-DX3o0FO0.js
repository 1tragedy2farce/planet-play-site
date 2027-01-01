var e=`import type { CoverProps } from '../types'
import { Badge, Burst, Coin, CREAM, DEEP, Heart, INK, MUSTARD, ORANGE, PINK, Star, TEAL, TONE } from './pieces'

/** A high street from 1960: every door is a job, and success floats above the roofs. */
export function Cover({ bare, wide }: CoverProps) {
  const shop = (path: number, x: number, w: number, h: number, wall: string) => (
    <g transform={\`translate(\${x} \${770 - h})\`}>
      <rect width={w} height={h} fill={wall} /><rect x="-8" y="-14" width={w + 16} height="20" fill={INK} opacity=".85" />
      {Array.from({ length: Math.floor((h - 300) / 90) }, (_, r) => [0.18, 0.5, 0.82].map((q) => <g key={\`\${r}\${q}\`} transform={\`translate(\${w * q} \${40 + r * 90})\`}><rect x="-20" width="40" height="54" fill={r % 2 ? '#FFE9A8' : '#BFE3E4'} stroke={CREAM} strokeWidth="5" /></g>))}
      <g transform={\`translate(0 \${h - 230})\`}><path d={\`M-10 0 H\${w + 10} L\${w + 22} 46 H-22Z\`} fill={TONE[path]} />{Array.from({ length: 5 }, (_, i) => <path key={i} d={\`M\${(w / 5) * i + 2} 0 H\${(w / 5) * (i + 0.5)} L\${(w / 5) * (i + 0.5) - 4} 46 H\${(w / 5) * i - 8}Z\`} fill={CREAM} />)}<rect x={w * 0.1} y="70" width={w * 0.44} height="112" fill="#CFEDEB" stroke={CREAM} strokeWidth="7" /><rect x={w * 0.64} y="66" width={w * 0.26} height="164" fill={INK} /><circle cx={w * 0.68} cy="154" r="6" fill={MUSTARD} /><g transform={\`translate(\${w * 0.32} 126)\`}><Badge path={path} r={44} /></g></g>
    </g>
  )
  return (
    <g>
      <defs><linearGradient id="dj-sky" x2="0" y2="1"><stop offset="0" stopColor="#1C8C88" /><stop offset=".62" stopColor="#8CCBB5" /><stop offset="1" stopColor="#F9DFA6" /></linearGradient><linearGradient id="dj-left"><stop offset="0" stopColor={DEEP} stopOpacity=".88" /><stop offset="1" stopColor={DEEP} stopOpacity="0" /></linearGradient></defs>
      <rect width="1600" height="900" fill="url(#dj-sky)" /><circle cx="1130" cy="320" r="190" fill={MUSTARD} opacity=".9" />
      {([[200, 200, 60], [520, 140, 44], [840, 210, 56], [1500, 160, 62]] as const).map(([x, y, r], i) => <g key={x} transform={\`translate(\${x} \${y})\`} opacity=".85"><Burst r={r} fill={i % 2 ? PINK : CREAM} /></g>)}
      {shop(4, -20, 260, 470, '#C9705A')}{shop(5, 270, 240, 400, '#7FA88A')}{shop(1, 540, 250, 520, '#E3B55B')}{shop(0, 820, 250, 410, '#E98F9F')}{shop(3, 1100, 230, 540, '#5FA9A3')}{shop(2, 1360, 260, 440, '#E0885A')}
      <rect y="766" width="1600" height="26" fill="#D8CDB4" /><rect y="790" width="1600" height="110" fill="#3B4650" /><path d="M0 846 H1600" stroke={MUSTARD} strokeWidth="8" strokeDasharray="70 50" />
      {!bare && <g>
        <g transform="translate(960 270) rotate(-10)"><Star r={92} /></g><g transform="translate(1160 214)"><Heart r={92} /></g><g transform="translate(1350 290) rotate(10)"><Coin r={86} /></g>
        {([[1000, '#D9476A'], [1300, '#35508C']] as const).map(([x, c]) => <g key={x} transform={\`translate(\${x} 712)\`}><ellipse cy="62" rx="58" ry="14" fill="#000" opacity=".3" /><path d="M-46 60 Q-40 40 -16 -24 H16 Q40 40 46 60 Q0 76 -46 60Z" fill={c} /><circle cy="-44" r="32" fill={c} /><circle cx="-10" cy="-54" r="8" fill="#fff" opacity=".45" /></g>)}
        <g transform="translate(1150 716) rotate(9)"><rect x="-52" y="-52" width="104" height="104" rx="20" fill={ORANGE} stroke="#8E2B10" strokeWidth="4" />{[[-25, -25], [25, 25], [0, 0], [25, -25], [-25, 25]].map(([x, y]) => <circle key={\`\${x},\${y}\`} cx={x} cy={y} r="10" fill="#fff" />)}</g>
      </g>}
      {wide && <rect width="1000" height="900" fill="url(#dj-left)" />}
      <rect y="892" width="1600" height="8" fill={TEAL} />
    </g>
  )
}
`;export{e as default};