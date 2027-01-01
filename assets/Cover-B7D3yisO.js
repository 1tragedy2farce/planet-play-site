var e=`import type { CoverProps } from '../types'
import { Cake, COCOA, CREAM, ICING, ROSE, SAGE, SKY } from './pieces'

/** The window of a patisserie: a tall cake with a letter on every layer, between smaller stacks. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 330 : 0
  const tier = (cx: number, y: number, w: number, h: number, i: number, letters: string) => (
    <g key={i} stroke={COCOA} strokeWidth="6" strokeLinejoin="round">
      <rect x={cx - w / 2} y={y} width={w} height={h} rx="12" fill={ICING[i]![1]} />
      <path d={\`M\${cx - w / 2} \${y + 26} V\${y + 4} Q\${cx - w / 2} \${y - 10} \${cx - w / 2 + 14} \${y - 10} H\${cx + w / 2 - 14} Q\${cx + w / 2} \${y - 10} \${cx + w / 2} \${y + 4} V\${y + 26} q\${-w / 12} 30 \${-w / 6} 0 t\${-w / 6} 0 t\${-w / 6} 0 t\${-w / 6} 0 t\${-w / 6} 0 t\${-w / 6} 0Z\`} fill={ICING[i]![0]} />
      {!bare && [...letters].map((l, k) => <text key={k} x={cx + (k - (letters.length - 1) / 2) * 92} y={y + h - 14} textAnchor="middle" fontSize="70" fontWeight="800" fill={i === 4 ? CREAM : '#fff'} stroke={COCOA} strokeWidth="10" paintOrder="stroke" style={{ fontFamily: 'var(--font-body)' }}>{l}</text>)}
    </g>
  )
  const stand = (cx: number, y: number, w: number, foot: number) => <g stroke={COCOA} strokeWidth="6" strokeLinejoin="round"><path d={\`M\${cx - 16} \${y + 10} L\${cx - 26} \${foot - 16} H\${cx + 26} L\${cx + 16} \${y + 10}Z\`} fill={CREAM} /><ellipse cx={cx} cy={foot - 10} rx="74" ry="14" fill={CREAM} /><ellipse cx={cx} cy={y + 6} rx={w} ry="20" fill={CREAM} /></g>
  const stack = (cx: number, y: number, s: number, letters: string) => <g transform={\`translate(\${cx} \${y}) scale(\${s})\`}><Cake letter={letters.at(-1)!} height={letters.length} /></g>
  return (
    <g>
      <defs><linearGradient id="lc-wall" x2="0" y2="1"><stop stopColor="#F9E3D9" /><stop offset="1" stopColor="#F0B9AE" /></linearGradient></defs>
      <rect width="1600" height="900" fill="url(#lc-wall)" />{Array.from({ length: 21 }, (_, i) => <rect key={i} x={i * 80} width="40" height="720" fill="#fff" opacity=".28" />)}
      <path d="M0 0 H1600 V96 q-40 44 -80 0 t-80 0 t-80 0 t-80 0 t-80 0 t-80 0 t-80 0 t-80 0 t-80 0 t-80 0 t-80 0 t-80 0 t-80 0 t-80 0 t-80 0 t-80 0 t-80 0 t-80 0 t-80 0 t-80 0Z" fill={ROSE} stroke={COCOA} strokeWidth="7" />
      <rect y="712" width="1600" height="188" fill={SAGE} /><rect y="700" width="1600" height="40" fill={CREAM} stroke={COCOA} strokeWidth="6" />{Array.from({ length: 9 }, (_, i) => <rect key={i} x={28 + i * 178} y="768" width="140" height="150" rx="10" fill="none" stroke="#3d6656" strokeWidth="7" />)}
      <g transform={\`translate(\${x} 0)\`}>
        <ellipse cx="800" cy="450" rx="400" ry="330" fill={SKY} opacity=".7" />
        {stand(800, 610, 226, 716)}
        {tier(800, 496, 370, 112, 0, 'CAKE')}{tier(800, 386, 290, 110, 1, 'BAK')}{tier(800, 282, 206, 104, 2, 'JO')}{tier(800, 192, 122, 90, 3, 'Y')}
        <circle cx="800" cy="158" r="27" fill="#c4263f" stroke={COCOA} strokeWidth="6" /><circle cx="791" cy="149" r="7" fill="#fff" opacity=".8" /><path d="M803 132 q8 -34 40 -34" fill="none" stroke={COCOA} strokeWidth="7" strokeLinecap="round" />
        {!bare && <>{stand(480, 588, 116, 716)}{stack(438, 554, 1.7, 'PWM')}{stack(524, 554, 1.7, 'I')}{stand(1120, 560, 116, 716)}{stack(1080, 526, 1.7, 'S')}{stack(1166, 526, 1.7, 'TREB')}</>}
      </g>
    </g>
  )
}
`;export{e as default};