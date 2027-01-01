var e=`import type { CoverProps } from '../types'
import { BONE, CAVE, DEEP, Figure, Goods, Hand, OCHRE, PALE, Place, ROCK, RUST, SOOT } from './pieces'

const HANDS = [[620, 210, 1.1, -14, RUST], [760, 330, 1.25, 10, OCHRE], [1290, 190, 1.2, 8, RUST], [1440, 330, 1.05, -10, OCHRE], [560, 420, 0.9, 16, SOOT]] as const
/** Firelight on a painted wall, and hands from ten thousand years ago. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 60 : 0
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <rect width="1600" height="900" fill={CAVE} />
      <path d="M-20 60 Q240 10 520 70 T1100 40 T1620 90 V760 Q1300 700 980 752 T400 730 T-20 770Z" fill={ROCK} stroke={SOOT} strokeWidth="10" />
      <path d="M260 120 Q600 60 900 130 T1560 170 Q1400 360 1000 300 T260 120Z M420 520 Q760 420 1080 540 T1580 480 Q1440 690 1060 650 T420 520Z" fill={PALE} opacity=".6" />
      <path d="M60 330 Q300 280 480 360 T900 420 M1120 70 Q1150 240 1090 380 M1500 120 Q1470 300 1540 460" fill="none" stroke={SOOT} strokeWidth="5" opacity=".3" />
      <g transform={\`translate(\${x} 0)\`}>
        {HANDS.map(([hx, hy, s, r, f]) => <g key={hx} transform={\`translate(\${hx} \${hy})\`}><ellipse rx={78 * s} ry={84 * s} fill={f} opacity=".55" /><Hand fill={PALE} s={s} r={r} /></g>)}
        <g transform="translate(1040 330) scale(3.1)"><Place at="food" /></g><g transform="translate(1330 520) scale(1.7)"><Place at="food" /></g><g transform="translate(800 560) scale(1.5)"><Place at="food" /></g>
        {[[1180, 548], [1240, 566], [660, 600]].map(([a, b]) => <g key={a} transform={\`translate(\${a} \${b}) scale(2.6)\`}><Figure hex={RUST} /><path d="M12 -20 L16 18" stroke={SOOT} strokeWidth="2.500" /></g>)}
      </g>
      <path d="M-20 780 Q240 700 520 760 T1080 740 T1620 770 V920 H-20Z" fill={DEEP} stroke={SOOT} strokeWidth="8" /><path d="M-20 0 H1620 V50 Q1500 130 1380 70 T1140 60 T860 70 T560 50 T260 80 T-20 60Z" fill={DEEP} />
      {!bare && <g transform={\`translate(\${wide ? 1120 : 1050} 690)\`}>
        <ellipse cy="80" rx="150" ry="26" fill="#FF9A3C" opacity=".3" /><path d="M-90 84 L70 46 M-70 44 L90 84" stroke={SOOT} strokeWidth="38" /><path d="M-90 84 L70 46 M-70 44 L90 84" stroke="#8A5A33" strokeWidth="24" />
        <path d="M-60 52 Q-86 -30 -34 -70 Q-30 -40 -14 -34 Q-20 -110 28 -140 Q20 -90 50 -62 Q58 -80 54 -96 Q98 -30 58 52Z" fill="#F07A28" stroke={SOOT} strokeWidth="7" /><path d="M-30 52 Q-44 6 -14 -14 Q-6 4 4 4 Q2 -36 24 -52 Q26 -20 40 -4 Q48 24 32 52Z" fill="#FFD25E" />
        {([['wood', -330, 40], ['clay', -240, 66], ['stone', 236, 62], ['gold', 326, 40]] as const).map(([g, a, b]) => <g key={g} transform={\`translate(\${a} \${b})\`}><Goods of={g} s={2.5} /></g>)}
        {[['#45D9FF', -166, 14], ['#FF736E', 160, 16]].map(([h, a, b]) => <g key={a} transform={\`translate(\${a} \${b})\`}><Figure hex={String(h)} s={3.6} /></g>)}
      </g>}
      <circle cx={wide ? 1120 : 1050} cy="640" r="430" fill={BONE} opacity=".06" />
    </g>
  )
}
`;export{e as default};