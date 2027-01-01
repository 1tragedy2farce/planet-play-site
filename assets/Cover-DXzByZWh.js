var e=`import type { CoverProps } from '../types'
import { Arm, Cameo, Envelope, GILT, INK, PAPER, WINE, WOOD } from './pieces'

/** A panelled hall at midnight: a tall window with the storm behind it, the candle, and the evidence on the table. */
export function Cover({ bare, wide }: CoverProps) {
  const dx = wide ? 60 : 0
  return (
    <g>
      <defs><radialGradient id="rm-glow"><stop offset="0" stopColor="#ffcf7a" stopOpacity=".75" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient><linearGradient id="rm-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#15253a" /><stop offset="1" stopColor="#4a6a80" /></linearGradient></defs>
      <rect width="1600" height="900" fill="#1d3a2e" />{Array.from({ length: 56 }, (_, i) => { const [x, y] = [(i % 14) * 122 + (Math.floor(i / 14) % 2 ? 61 : 0), Math.floor(i / 14) * 150 + 40]; return <path key={i} d={\`M\${x} \${y} q26 32 0 66 q-26 -34 0 -66 M\${x} \${y + 66} v26 m0 -10 q26 -6 30 -28 m-30 28 q-26 -6 -30 -28\`} fill="none" stroke={GILT} strokeOpacity=".17" strokeWidth="4" /> })}
      <rect y="560" width="1600" height="150" fill="#2b1711" />{Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 136 + 16} y="582" width="104" height="110" fill="none" stroke="#4a2a1d" strokeWidth="7" />)}<rect y="552" width="1600" height="14" fill="#5d3a29" />
      <g transform={\`translate(\${800 + dx} 0)\`}><path d="M-130 552 V210 Q-130 70 0 60 Q130 70 130 210 V552Z" fill="#5d3a29" /><path d="M-108 540 V212 Q-108 92 0 84 Q108 92 108 212 V540Z" fill="url(#rm-sky)" /><circle cx="42" cy="196" r="42" fill="#f3e9c6" /><path d="M-108 420 Q-60 380 -30 420 T60 410 T108 430 V540 H-108Z" fill="#0d1a22" /><path d="M-70 420 V330 L-44 300 L-18 330 V420 M-52 300 V270" fill="#0d1a22" stroke="#0d1a22" strokeWidth="6" /><rect x="-52" y="346" width="14" height="22" fill="#ffd98a" /><path d="M-20 100 L-46 210 L-22 206 L-52 300" stroke="#fff6cf" strokeWidth="6" fill="none" strokeLinejoin="round" /><path d="M0 84 V540 M-108 250 H108 M-108 400 H108" stroke="#5d3a29" strokeWidth="9" /><path d="M-128 60 H-190 Q-200 320 -176 552 H-100 Q-130 300 -84 62Z M128 60 H190 Q200 320 176 552 H100 Q130 300 84 62Z" fill={WINE} /><rect x="-205" y="44" width="410" height="24" rx="12" fill={GILT} /></g>
      {[['ruby', 1120, 260], ['orchid', 1290, 330], ['azure', 1440, 240]].map(([id, x, y]) => <g key={id as string} transform={\`translate(\${(x as number) + dx} \${y})\`}><rect x="-78" y="-98" width="156" height="196" fill={GILT} /><rect x="-64" y="-84" width="128" height="168" fill={INK} /><g transform="translate(0 6)"><Cameo id={id as 'ruby'} r={54} ring="#1d1410" /></g></g>)}
      <rect y="646" width="1600" height="254" fill={WOOD} /><rect y="646" width="1600" height="16" fill="#6b4430" />
      <circle cx={1090 + dx} cy="520" r="360" fill="url(#rm-glow)" /><g transform={\`translate(\${1090 + dx} 596) scale(2.3)\`}><Arm id="candlestick" /></g>
      {!bare && <><g transform={\`translate(\${880 + dx} 672) rotate(-7) scale(1.35)\`}><Envelope /></g><g transform={\`translate(\${1270 + dx} 672) rotate(6) scale(1.5)\`}><Arm id="revolver" /></g><g transform={\`translate(\${1420 + dx} 686) scale(1.25)\`}><Arm id="rope" /></g><g transform={\`translate(\${690 + dx} 686) rotate(12) scale(1.3)\`}><Arm id="knife" /></g></>}
      <path d="M0 860 H1600" stroke={PAPER} strokeOpacity=".06" strokeWidth="50" />
    </g>
  )
}
`;export{e as default};