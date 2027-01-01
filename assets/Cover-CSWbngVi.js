var e=`import type { CoverProps } from '../types'
import { BONE, Cloth, DEEP, Gem, lie, OCHRE, WOOD } from './pieces'

/** Under a big tree at sundown: red earth, round houses, and a carved board on mud cloth. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 120 : 0
  const hut = (a: number, b: number, s: number) => <g key={a} transform={\`translate(\${a} \${b}) scale(\${s})\`}><rect x="-62" y="0" width="124" height="86" fill="#b5673a" /><path d="M-62 34 l12 -12 l12 12 l12 -12 l12 12 l12 -12 l12 12 l12 -12 l12 12 l12 -12 l16 12" stroke={BONE} strokeWidth="5" fill="none" /><path d="M-16 86 V40 a16 16 0 0 1 32 0 V86Z" fill="#3a1d10" /><path d="M-96 8 L0 -92 L96 8Z" fill="#c99a53" stroke="#8d6630" strokeWidth="5" /><path d="M-48 -34 L-60 6 M0 -88 V6 M48 -34 L60 6" stroke="#8d6630" strokeWidth="4" /></g>
  return (
    <g>
      <defs><Cloth id="mc-cover" /><linearGradient id="mc-sky" x2="0" y2="1"><stop stopColor="#2c3b6b" /><stop offset=".55" stopColor="#d8603c" /><stop offset="1" stopColor="#f6b552" /></linearGradient></defs>
      <rect width="1600" height="900" fill="url(#mc-sky)" /><circle cx="1130" cy="370" r="120" fill="#ffe0a0" />
      <path d="M0 470 Q400 430 800 462 T1600 446 V620 H0Z" fill="#8f3f22" /><path d="M0 520 Q500 480 1000 518 T1600 500 V900 H0Z" fill="#b5532a" />
      {hut(690, 420, 0.9)}{hut(860, 440, 1.15)}{hut(1390, 430, 1.05)}
      <path d="M250 620 Q296 480 276 330 Q200 250 120 236 M282 360 Q330 260 430 232 M276 340 Q286 230 262 160" stroke="#3a1d10" strokeWidth="46" fill="none" strokeLinecap="round" /><path d="M180 630 Q240 590 250 520 h60 Q320 600 390 630Z" fill="#3a1d10" />
      {[[100, 190, 150], [250, 110, 170], [430, 170, 150], [330, 60, 140], [30, 270, 100], [540, 220, 90]].map(([a, b, r]) => <ellipse key={a} cx={a} cy={b} rx={r} ry={r! * 0.6} fill={r! > 145 ? '#3f5a30' : '#4f6d3a'} />)}
      {!bare && <g transform={\`translate(\${x} 0)\`}>
        <path d="M270 590 H1330 L1520 900 H80Z" fill="url(#mc-cover)" /><path d="M270 590 H1330" stroke={OCHRE} strokeWidth="10" strokeDasharray="4 18" />
        <path d="M400 640 H1210 Q1320 652 1330 754 Q1330 860 1210 876 H400 Q290 860 290 754 Q290 652 400 640Z" fill="#000" opacity=".4" transform="translate(0 22)" /><path d="M400 640 H1210 Q1320 652 1330 754 Q1330 846 1210 860 H400 Q290 846 290 754 Q290 652 400 640Z" fill={WOOD} stroke={DEEP} strokeWidth="8" />
        {Array.from({ length: 12 }, (_, i) => { const n = [4, 6, 0, 5, 3, 7, 5, 1, 4, 6, 2, 5][i]!; return <g key={i} transform={\`translate(\${470 + (i % 6) * 133} \${i > 5 ? 798 : 704})\`}><ellipse rx="56" ry="38" fill={DEEP} stroke="#c98a4d" strokeWidth="5" />{Array.from({ length: n }, (_, k) => { const at = lie(k, n, 36, 20, i); return <g key={k} transform={\`translate(\${at.x} \${at.y}) scale(.86)\`}><Gem n={k * 5 + i} /></g> })}</g> })}
        {[348, 1272].map((a, j) => <g key={a} transform={\`translate(\${a} 752)\`}><ellipse rx="42" ry="82" fill={DEEP} stroke="#c98a4d" strokeWidth="5" />{Array.from({ length: 9 + j * 3 }, (_, k) => { const at = lie(k, 12, 26, 58, j); return <g key={k} transform={\`translate(\${at.x} \${at.y}) scale(.86)\`}><Gem n={k * 3 + j} /></g> })}</g>)}
      </g>}
    </g>
  )
}
`;export{e as default};