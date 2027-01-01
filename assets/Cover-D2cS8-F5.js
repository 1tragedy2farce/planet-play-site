var e=`import type { CoverProps } from '../types'
import { BARK, CREAM, Leaves, RUST } from './pieces'

/** A giant tree on a bright morning, with a house in its crown, ladders going up and a red chute coming down. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 330 : 0
  const Critter = ({ a, b, c, coat, s = 1, ear = 0 }: { a: number; b: number; c: string; coat: string; s?: number; ear?: number }) => <g transform={\`translate(\${a} \${b}) scale(\${s})\`} stroke="#2b160b" strokeWidth="5" strokeLinejoin="round">{ear ? <path d="M-22 -30 L-26 -62 L-4 -42 M22 -30 L26 -62 L4 -42" fill={coat} /> : <><circle cx="-24" cy="-42" r="12" fill={coat} /><circle cx="24" cy="-42" r="12" fill={coat} /></>}<path d="M-28 46 Q-36 0 0 0 Q36 0 28 46Z" fill={c} /><circle cy="-20" r="32" fill={coat} /><ellipse cy="-10" rx="15" ry="11" fill={CREAM} stroke="none" /><circle cx="-12" cy="-26" r="4" fill="#2b160b" stroke="none" /><circle cx="12" cy="-26" r="4" fill="#2b160b" stroke="none" /><circle cy="-15" r="4" fill="#2b160b" stroke="none" /><path d="M-8 -6 Q0 2 8 -6" fill="none" strokeWidth="4" /></g>
  return (
    <g>
      <defs><linearGradient id="tt-sky" x2="0" y2="1"><stop stopColor="#6fc3d4" /><stop offset="1" stopColor="#d9f0d4" /></linearGradient></defs>
      <rect width="1600" height="900" fill="url(#tt-sky)" /><circle cx="250" cy="170" r="86" fill="#FFE9A8" />
      {[[420, 150, 1], [1420, 230, 0.8], [120, 330, 0.7]].map(([a, b, s]) => <path key={a} transform={\`translate(\${a} \${b}) scale(\${s})\`} d="M-90 20 a34 34 0 0 1 20 -52 a50 50 0 0 1 92 -8 a38 38 0 0 1 56 60Z" fill="#fff" opacity=".85" />)}
      <path d="M0 640 Q260 540 560 620 T1160 600 T1600 620 V900 H0Z" fill="#7DB765" />{[[60, 610, 90], [200, 590, 70], [1500, 590, 100], [1360, 610, 70]].map(([a, b, r], i) => <g key={a}><rect x={a! - 10} y={b!} width="20" height="110" fill={BARK} /><Leaves x={a!} y={b! - 30} r={r!} c={i % 2 ? '#4F9A5B' : '#3F8457'} /></g>)}
      <path d="M0 760 Q400 690 800 740 T1600 720 V900 H0Z" fill="#4C8A4A" />
      <g transform={\`translate(\${x} 0)\`}>
        <path d="M690 860 Q760 700 740 480 L700 300 H900 L880 480 Q860 700 940 860 Q820 830 690 860Z" fill={BARK} /><path d="M770 780 Q790 620 780 480 M836 800 Q820 640 840 470" stroke="#3a1d0c" strokeWidth="9" fill="none" /><path d="M740 470 Q640 430 560 440 M880 460 Q1000 420 1080 430" stroke={BARK} strokeWidth="46" strokeLinecap="round" />
        <Leaves x={560} y={300} r={190} c="#3F8457" /><Leaves x={1060} y={290} r={190} c="#3F8457" /><Leaves x={800} y={150} r={240} /><Leaves x={640} y={170} r={150} c="#4F9A5B" /><Leaves x={990} y={150} r={150} c="#4F9A5B" />
        <path d="M600 300 L800 170 L1000 300Z" fill={RUST} stroke="#2b160b" strokeWidth="9" strokeLinejoin="round" /><path d="M640 300 l24 -16 l24 16 l24 -16 l24 16 l24 -16 l24 16 l24 -16 l24 16 l24 -16 l24 16 l24 -16 l24 16 l24 -16 l32 16" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="6" />
        <rect x="640" y="300" width="320" height="150" fill="#F1CE93" stroke="#2b160b" strokeWidth="9" /><path d="M640 338 H960 M640 376 H960 M640 414 H960" stroke="#c4914f" strokeWidth="5" /><path d="M600 450 H1000 V482 H600Z" fill="#A8683A" stroke="#2b160b" strokeWidth="8" /><path d="M770 450 V366 a30 30 0 0 1 60 0 V450Z" fill="#2b160b" /><circle cx="700" cy="370" r="28" fill="#8FD0D8" stroke="#2b160b" strokeWidth="8" /><circle cx="900" cy="370" r="28" fill="#8FD0D8" stroke="#2b160b" strokeWidth="8" />
        <path d="M610 300 q30 40 60 0 q30 40 60 0" fill="none" stroke="#2b160b" strokeWidth="4" />{['#E0483E', '#F7C65B', '#2D8FA8', '#8A5CB8'].map((c, i) => <path key={c} d={\`M\${618 + i * 30} \${312 + (i % 2) * 6} l22 0 l-11 22Z\`} fill={c} />)}
        <g stroke="#4a2814" strokeWidth="16" strokeLinecap="round"><path d="M640 482 L560 800 M720 482 L646 800" />{[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={\`M\${632 - i * 11} \${516 + i * 43} h78\`} />)}</g><g stroke="#F7C65B" strokeWidth="8" strokeLinecap="round"><path d="M640 482 L560 800 M720 482 L646 800" />{[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={\`M\${632 - i * 11} \${516 + i * 43} h78\`} />)}</g>
        {[['#2b160b', 78], ['#E0483E', 62], ['#b9302a', 34]].map(([c, w]) => <path key={c} d="M960 474 Q1140 500 1060 600 T1180 790" fill="none" stroke={c as string} strokeWidth={w as number} strokeLinecap="round" />)}<path d="M950 458 Q1120 484 1044 592 T1156 780" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="7" strokeLinecap="round" />
        {!bare && <><Critter a={614} b={640} c="#2D8FA8" coat="#C98A45" s={0.95} /><Critter a={1086} b={580} c="#F7C65B" coat="#E8743B" ear={1} s={1} /><Critter a={800} b={430} c="#8A5CB8" coat="#9a9088" s={0.72} /></>}
        {!bare && !wide && <><Critter a={420} b={790} c="#E0483E" coat="#B47A4A" s={1.25} /><Critter a={1320} b={800} c="#3D8B4B" coat="#7A5a44" s={1.2} /></>}
      </g>
      <path d="M0 850 Q400 810 800 846 T1600 836 V900 H0Z" fill="#3a7240" />
    </g>
  )
}
`;export{e as default};