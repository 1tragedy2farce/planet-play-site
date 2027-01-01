var e=`import type { CoverProps } from '../types'
import { INDIGO, NIGHT, RED, THREAD } from './pieces'

const Btn = ({ x, y, r, fill, rim }: { x: number; y: number; r: number; fill: string; rim: string }) => <g transform={\`translate(\${x} \${y})\`}><ellipse cy={r * 0.16} rx={r * 1.03} ry={r * 1.02} fill="#0a1222" opacity=".5" /><circle r={r} fill={fill} stroke={rim} strokeWidth={r * 0.09} /><circle r={r * 0.72} fill="none" stroke={rim} strokeWidth={r * 0.07} opacity=".7" />{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => <circle key={\`\${a}\${b}\`} cx={a! * r * 0.25} cy={b! * r * 0.25} r={r * 0.12} fill={NIGHT} />)}<path d={\`M\${-r * 0.25} \${-r * 0.25} L\${r * 0.25} \${r * 0.25} M\${r * 0.25} \${-r * 0.25} L\${-r * 0.25} \${r * 0.25}\`} stroke={THREAD} strokeWidth={r * 0.09} /></g>
/** A half-finished cloth on a sewing table: three coloured threads wander over the patches, and one has reached the hem. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 330 : 0
  const Patch = ({ a, b, r, children }: { a: number; b: number; r: number; children?: React.ReactNode }) => <g transform={\`translate(\${a} \${b}) rotate(\${r})\`}><rect x="3" y="8" width="250" height="250" rx="6" fill="#0a1222" opacity=".4" /><rect width="250" height="250" rx="6" fill="#2F4C82" /><rect x="10" y="10" width="230" height="230" fill="none" stroke="#8FA6C9" strokeWidth="4" strokeDasharray="13 10" /><g fill="none" stroke="#8FA6C9" strokeWidth="3.5" strokeDasharray="11 8" opacity=".75">{children}</g></g>
  const thread = (d: string, c: string) => <g fill="none" strokeLinecap="round"><path d={d} stroke="#0d1628" strokeWidth="30" opacity=".55" /><path d={d} stroke={c} strokeWidth="19" /><path d={d} stroke="#ffffff66" strokeWidth="4" strokeDasharray="4 12" transform="translate(-3 -4)" /></g>
  return (
    <g>
      <rect width="1600" height="900" fill="#B98A5A" />{Array.from({ length: 7 }, (_, i) => <g key={i}><rect y={i * 130} width="1600" height="127" fill={i % 2 ? '#B38253' : '#BE9061'} /><path d={\`M0 \${i * 130 + 40} Q400 \${i * 130 + 60} 800 \${i * 130 + 36} T1600 \${i * 130 + 52} M0 \${i * 130 + 90} Q500 \${i * 130 + 70} 900 \${i * 130 + 92} T1600 \${i * 130 + 84}\`} stroke="#9c6d42" strokeWidth="4" fill="none" opacity=".6" /></g>)}
      <g transform={\`translate(\${x} 0)\`}>
        <path d="M250 930 L330 -40 L1420 -20 Q1500 440 1440 930Z" fill="#5d3f23" opacity=".45" transform="translate(16 22)" />
        <path d="M250 930 L330 -40 L1420 -20 Q1500 440 1440 930Z" fill={INDIGO} /><path d="M282 930 L358 -40 M1390 -20 Q1466 440 1408 930" stroke={THREAD} strokeWidth="7" strokeDasharray="22 14" fill="none" />
        <Patch a={440} b={60} r={-1}><circle cx="125" cy="125" r="88" /><circle cx="125" cy="125" r="56" /><circle cx="125" cy="125" r="24" /></Patch>
        <Patch a={704} b={56} r={0.6}>{[0, 1, 2, 3].map((i) => <path key={i} d={\`M20 \${60 + i * 52} q26 -34 52 0 t52 0 t52 0 t52 0\`} />)}</Patch>
        <Patch a={968} b={62} r={-0.6}><path d="M125 20 L230 125 L125 230 L20 125Z M125 66 L184 125 L125 184 L66 125Z M20 20 L230 230 M230 20 L20 230" /></Patch>
        <Patch a={438} b={326} r={0.8}><path d="M22 74 H228 M22 125 H228 M22 176 H228 M74 22 V228 M125 22 V228 M176 22 V228" /></Patch>
        <Patch a={702} b={322} r={-0.8}><path d="M125 125 m-90 0 a90 90 0 0 1 90 -90 M125 215 a90 90 0 0 0 90 -90 M35 215 a90 90 0 0 1 90 -90 a90 90 0 0 0 90 -90" /><circle cx="125" cy="125" r="100" /></Patch>
        <Patch a={966} b={328} r={1}>{[0, 1, 2, 3].map((i) => <path key={i} d={\`M\${28 + i * 52} 24 l24 40 l-24 40 l24 40 l-24 40 l24 40\`} />)}</Patch>
        <Patch a={440} b={590} r={-0.5}><path d="M125 20 V230 M20 125 H230 M50 50 L200 200 M200 50 L50 200" /><circle cx="125" cy="125" r="60" /></Patch><Patch a={704} b={588} r={0.5}><path d="M20 125 L125 20 L230 125 M20 180 L125 75 L230 180 M20 230 L125 130 L230 230" /></Patch>
        {!bare && <>
          {thread('M336 210 C470 210 500 180 560 190 C660 210 640 320 600 380 C540 470 640 520 720 470 C800 420 830 430 860 470', '#E8B23A')}
          {thread('M860 -30 C860 60 800 110 840 180 C880 250 980 220 1040 260 C1130 310 1060 420 1010 440', '#6FC2B4')}
          {thread('M1440 640 C1320 640 1300 560 1220 500 C1130 430 1190 330 1130 250 C1090 180 1190 130 1250 160 C1340 200 1330 100 1440 90', RED)}
          <Btn x={868} y={486} r={74} fill="#F6D77A" rim="#B98A2B" /><Btn x={1006} y={446} r={62} fill="#A9DED2" rim="#4f9789" /><Btn x={1450} y={92} r={66} fill="#E98374" rim="#8c2a1c" />
          <g transform="translate(1130 640) rotate(-24)"><path d="M-10 10 L330 26 L346 30 L330 38 L-10 40 Q-40 25 -10 10Z" fill="#0a1222" opacity=".4" transform="translate(6 14)" /><path d="M-10 6 L336 20 L352 25 L336 30 L-10 44 Q-44 25 -10 6Z" fill="#E7ECF1" stroke="#7d8a99" strokeWidth="4" /><ellipse cx="8" cy="25" rx="24" ry="6" fill={INDIGO} stroke="#7d8a99" strokeWidth="3" /></g>
          {thread('M1142 658 C1040 700 980 640 960 720 C940 800 1080 800 1150 860 C1180 890 1200 910 1210 940', THREAD)}
        </>}
        <g transform="translate(1330 720)">{bare && <><ellipse cx="6" cy="90" rx="110" ry="24" fill="#0a1222" opacity=".4" /><rect x="-70" y="-60" width="140" height="130" fill={RED} />{[-40, -20, 0, 20, 40, 58].map((y) => <path key={y} d={\`M-70 \${y} q70 14 140 -6\`} stroke="#8c2a1c" strokeWidth="4" fill="none" />)}<rect x="-92" y="-84" width="184" height="30" rx="10" fill="#D9AE78" stroke="#7a5330" strokeWidth="5" /><rect x="-92" y="66" width="184" height="30" rx="10" fill="#D9AE78" stroke="#7a5330" strokeWidth="5" /></>}</g>
      </g>
    </g>
  )
}
`;export{e as default};