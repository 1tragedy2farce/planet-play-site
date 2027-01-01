var e=`import type { CoverProps } from '../types'
import { Boat, Boulder, DEEP, FOAM, Gem, Grumble, NIGHT, Palm, SAND, SEA, SUN, WOODS } from './pieces'

/** Sunset in the lagoon: Old Grumble has woken up and is throwing rocks. */
export function Cover({ bare, wide }: CoverProps) {
  const k = bare ? 'b' : 'c'
  return (
    <g>
      <defs>
        <linearGradient id={\`hr-sky-\${k}\`} x2="0" y2="1"><stop offset="0" stopColor="#5A2440" /><stop offset=".45" stopColor="#D9572F" /><stop offset=".75" stopColor="#FFC46A" /></linearGradient>
        <linearGradient id={\`hr-left-\${k}\`}><stop offset="0" stopColor={NIGHT} stopOpacity=".92" /><stop offset="1" stopColor={NIGHT} stopOpacity="0" /></linearGradient>
      </defs>
      <rect width="1600" height="900" fill={\`url(#hr-sky-\${k})\`} /><circle cx="690" cy="470" r="105" fill="#FFE3A0" />
      {[[240, 250, 260], [1380, 210, 300], [420, 160, 180]].map(([x, y, w]) => <path key={x} d={\`M\${x! - w! / 2} \${y} q\${w! / 8} -40 \${w! / 4} -12 q\${w! / 8} -44 \${w! / 4} -4 q\${w! / 7} -28 \${w! / 2} 16Z\`} fill="#FF9A5A" opacity=".55" />)}
      <rect y="640" width="1600" height="260" fill={SEA} />{[668, 712, 770, 850].map((y, i) => <path key={y} d={\`M\${-40 + i * 30} \${y} \${'q30 -14 60 0 t60 0 '.repeat(15)}\`} fill="none" stroke={i % 2 ? FOAM : '#6FC4B6'} strokeWidth="5" opacity=".55" />)}
      <path d="M610 690 Q820 600 890 330 Q960 232 1060 246 Q1170 230 1230 330 Q1300 600 1520 690Z" fill="#7A4A35" /><path d="M1060 246 Q1170 230 1230 330 Q1300 600 1520 690 H1200 Q1180 430 1060 246Z" fill="#5E3629" />
      <path d="M905 344 Q940 470 880 590 Q930 600 945 690 L1000 690 Q1010 540 966 420Z M1170 360 Q1150 470 1210 560 Q1190 640 1230 690 H1180 Q1130 560 1136 400Z" fill="#FF6B2C" opacity=".9" />
      <g transform="translate(1060 380) scale(1.75)"><Grumble awake /></g>
      <path d="M560 720 Q760 620 900 668 Q1080 610 1240 664 Q1420 620 1590 716 Q1350 790 1080 786 Q780 792 560 720Z" fill={SAND} stroke={FOAM} strokeWidth="9" /><path d="M640 696 Q780 636 900 672 Q1070 620 1230 668 Q1380 640 1500 694 Q1300 726 1080 722 Q820 730 640 696Z" fill={WOODS} />
      {[[690, 708, 3.1], [800, 700, 2.3], [1370, 700, 2.6], [1470, 716, 3.3], [1270, 696, 2]].map(([x, y, s]) => <g key={x} transform={\`translate(\${x} \${y}) scale(\${s})\`}><Palm tall={1.2} /></g>)}
      {!bare && <g>
        {[[1290, 190, 52], [820, 170, 40], [1440, 400, 46]].map(([x, y, r]) => <g key={x}><path d={\`M1060 330 Q\${(1060 + x!) / 2} \${y! - 90} \${x} \${y}\`} stroke={SUN} strokeWidth="10" strokeDasharray="3 24" strokeLinecap="round" fill="none" opacity=".8" /><g transform={\`translate(\${x} \${y})\`}><Boulder r={r!} /></g></g>)}
        <g transform="translate(1060 700)"><circle r="92" fill={SUN} opacity=".28" /><Gem r={70} /></g>
        <g transform="translate(1392 742) scale(1.5)"><Boat /></g>
      </g>}
      {bare && <rect y="860" width="1600" height="40" fill={DEEP} opacity=".4" />}
      {wide && <rect width="1000" height="900" fill={\`url(#hr-left-\${k})\`} />}
    </g>
  )
}
`;export{e as default};