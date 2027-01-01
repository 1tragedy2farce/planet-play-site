var e=`import type { CoverProps } from '../types'
import { BRASS, CREAM, DEEP, Fan, Hotel, House, Tower } from './pieces'
import { Spots } from '../../kit/ui'

/** The boulevard on opening night: stepped towers, searchlights and a wet street full of reflections. */
export function Cover({ bare, wide }: CoverProps) {
  const dx = wide ? 60 : 0
  return (
    <g>
      <defs><linearGradient id="gb-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#081d25" /><stop offset="1" stopColor="#1e6b6a" /></linearGradient><linearGradient id="gb-beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ffe9ad" stopOpacity=".5" /><stop offset="1" stopColor="#ffe9ad" stopOpacity="0" /></linearGradient></defs>
      <rect width="1600" height="900" fill="url(#gb-sky)" />
      <g transform="translate(0 -56)">
      <g transform={\`translate(\${1050 + dx} 700)\`} opacity=".4"><Fan r={780} n={27} sw={4} /><Fan r={470} n={27} sw={4} /></g>
      {[[700, -26], [1390, 22], [1120, -5]].map(([x, r]) => <path key={x} d="M-16 0 L-110 -800 H110 L16 0Z" transform={\`translate(\${x! + dx} 700) rotate(\${r})\`} fill="url(#gb-beam)" />)}
      <g transform="translate(0 700)">{[[-20, 150, 230, 2], [150, 120, 300, 3], [290, 160, 200, 5], [470, 120, 330, 4], [1480, 140, 340, 6]].map(([x, w, h, k]) => <Tower key={x} x={x! + (x! > 400 ? dx : 0)} w={w!} h={h!} seed={k!} fill="#123c47" lit="#d8a94b" />)}</g>
      <g transform={\`translate(\${dx} 700)\`}><Tower x={620} w={170} h={330} fill="#1b5a62" seed={3} /><Tower x={1300} w={170} h={300} fill="#1b5a62" seed={6} /><Tower x={760} w={180} h={430} fill="#256f73" seed={2} /><Tower x={1160} w={180} h={390} fill="#256f73" seed={5} /><Tower x={930} w={240} h={520} fill="#2f8581" seed={4} spire /></g>
      <rect y="696" width="1600" height="264" fill={DEEP} /><path d="M0 700 H1600" stroke={BRASS} strokeWidth="8" /><path d="M0 800 H1600" stroke={CREAM} strokeWidth="6" strokeDasharray="70 46" opacity=".55" />{Array.from({ length: 26 }, (_, i) => <rect key={i} x={i * 64 + (i % 3) * 9} y={712 + (i % 4) * 8} width="9" height={80 + (i % 5) * 18} fill="#ffd98a" opacity=".18" />)}
      <g transform={\`translate(\${760 + dx} 742)\`}><path d="M-128 30 Q-134 -8 -90 -12 L-46 -18 Q-26 -58 14 -58 H50 Q82 -56 96 -14 Q134 -8 130 30Z" fill="#a5322c" /><path d="M-28 -18 Q-14 -46 14 -46 H20 V-18Z M32 -46 H48 Q68 -44 78 -18 H32Z" fill="#ffe3a0" /><path d="M-128 12 H130" stroke={BRASS} strokeWidth="5" /><circle cx="-76" cy="32" r="25" fill="#0b0f12" /><circle cx="-76" cy="32" r="12" fill={CREAM} /><circle cx="78" cy="32" r="25" fill="#0b0f12" /><circle cx="78" cy="32" r="12" fill={CREAM} /><path d="M-124 6 L-400 -14 V46Z" fill="#ffe9ad" opacity=".28" /></g>
      {!bare && <g transform={\`translate(\${dx} 0)\`}>
        {[[1010, 716, -10, 5], [1130, 742, 12, 3]].map(([x, y, r, f]) => <g key={x} transform={\`translate(\${x} \${y}) rotate(\${r}) scale(1.02)\`}><rect x="-46" y="-42" width="100" height="100" rx="13" fill="#000" opacity=".4" /><rect x="-50" y="-50" width="100" height="100" rx="13" fill={CREAM} stroke={BRASS} strokeWidth="5" /><Spots face={f!} fill={DEEP} /></g>)}
        <g transform="translate(1290 742) scale(3.6)"><Hotel /></g><g transform="translate(1406 752) scale(3.4)"><House /></g><g transform="translate(1472 752) scale(3.4)"><House /></g></g>}
      </g>
    </g>
  )
}
`;export{e as default};