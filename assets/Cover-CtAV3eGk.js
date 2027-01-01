var e=`import type { CoverProps } from '../types'
import { BRASS, Card, Curio, INK, MOSS, PAPER, WALNUT } from './pieces'

/** The collector's study by lamplight: shelves up to the ceiling, and a drawer of cards pulled open. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 385 : 0
  const shelf = [[6, 3, 11, 23], [4, 0, 12, 18], [16, 34, 8, 21]]
  return (
    <g>
      <defs><radialGradient id="cc-lamp"><stop stopColor="#ffdf8f" stopOpacity=".75" /><stop offset="1" stopColor="#ffdf8f" stopOpacity="0" /></radialGradient></defs>
      <rect width="1600" height="900" fill="#24423a" />{Array.from({ length: 14 }, (_, i) => <g key={i}><rect x={i * 120} width="60" height="900" fill="#2b4d43" />{[90, 250, 410, 570].map((y) => <path key={y} d={\`M\${i * 120 + 90} \${y} q14 18 0 36 q-14 -18 0 -36Z\`} fill="#355c50" />)}</g>)}
      <g transform={\`translate(\${x} 0)\`}>
        <rect x="330" y="30" width="940" height="620" rx="10" fill={INK} /><rect x="344" y="44" width="912" height="600" fill={WALNUT} />
        {shelf.map((row, r) => row.map((n, c) => <g key={n} transform={\`translate(\${466 + c * 223} \${148 + r * 196})\`}><rect x="-98" y="-88" width="196" height="176" fill="#1c1009" /><rect x="-98" y="-88" width="196" height="50" fill="#000" opacity=".25" /><g transform="translate(0 18) scale(1.6)"><Curio n={n} /></g><rect x="-34" y="74" width="68" height="20" rx="3" fill={PAPER} stroke={BRASS} strokeWidth="3" /></g>))}
        <path d="M310 20 H1290 V52 H310Z" fill="#6b4528" stroke={INK} strokeWidth="6" />
      </g>
      <circle cx={x + 180} cy="420" r="380" fill="url(#cc-lamp)" />
      <g transform={\`translate(\${x + 180} 470)\`} stroke={INK} strokeWidth="6"><path d="M-80 0 L-46 -110 H46 L80 0Z" fill="#e7c04f" /><path d="M-6 0 V170 H6 V0Z" fill={BRASS} /><path d="M-52 188 Q0 150 52 188Z" fill={BRASS} /></g>
      <path d="M0 640 H1600 V900 H0Z" fill="#4a2d19" /><path d="M0 640 H1600 V668 H0Z" fill="#7a5030" /><path d="M0 730 q400 -22 800 0 t800 -6 M0 820 q500 18 900 -4 t700 4" stroke="#36200f" strokeWidth="6" fill="none" />
      {bare ? <g transform="translate(800 780)">{[-1, 0, 1].map((i) => <rect key={i} x={i * 420 - 180} y="-60" width="360" height="110" rx="12" fill="#5a3a22" stroke={INK} strokeWidth="6" />)}{[-1, 0, 1].map((i) => <circle key={i} cx={i * 420} cy="-6" r="17" fill={BRASS} stroke={INK} strokeWidth="5" />)}</g> : (
        <g transform={\`translate(\${x} 0)\`}>
          <path d="M360 690 H1240 L1330 900 H270Z" fill={INK} /><path d="M384 706 H1216 L1290 900 H310Z" fill={MOSS} />
          {[[null, 440, 770], [2, 580, 764], [null, 720, 770], [19, 860, 764], [2, 1000, 770], [null, 1140, 766]].map(([n, a, b], i) => <g key={i} transform={\`translate(\${a} \${b}) rotate(\${[-3, 5, -2, -7, 6, 2][i]}) scale(1.32)\`}><Card n={n as number | null} /></g>)}
        </g>)}
    </g>
  )
}
`;export{e as default};