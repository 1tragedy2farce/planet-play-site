var e=`import type { CoverProps } from '../types'
import { GILT, Ivory, Steamer } from './pieces'

/** The river at night, a lit steamer going by, and five dice on the rail. */
export function Cover({ bare, wide }: CoverProps) {
  const dx = wide ? 60 : 0
  return (
    <g>
      <defs><linearGradient id="rf-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c2233" /><stop offset="1" stopColor="#3f7d8c" /></linearGradient></defs>
      <rect width="1600" height="620" fill="url(#rf-sky)" />{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 397) % 1600} cy={(i * 211) % 380} r={1.5 + (i % 3)} fill="#fff" opacity=".7" />)}
      <circle cx="560" cy="190" r="74" fill="#ffe9b8" /><path d="M0 540 Q200 470 420 520 T860 500 T1280 520 T1600 490 V640 H0Z" fill="#16323d" />
      <g opacity=".5" fill="#dfe9ea">{[[960, 116, 60], [890, 86, 48], [820, 70, 38], [1040, 150, 52]].map(([x, y, r]) => <circle key={x} cx={x! + dx} cy={y} r={r} />)}</g>
      <rect y="600" width="1600" height="300" fill="#12394a" /><g transform={\`translate(\${680 + dx} 610) scale(.92)\`}><Steamer /></g>
      {Array.from({ length: 26 }, (_, i) => <path key={i} d={\`M\${(i * 173) % 1600} \${642 + ((i * 47) % 150)} h\${50 + (i % 5) * 26}\`} stroke={i % 3 ? '#ffc860' : '#5f9fb0'} strokeWidth="6" strokeLinecap="round" opacity={i % 3 ? 0.55 : 0.4} />)}
      <rect y="800" width="1600" height="100" fill="#5a2a1a" /><rect y="800" width="1600" height="14" fill={GILT} />
      {!bare && [[850, 5, -8], [968, 5, 6], [1086, 5, -3], [1204, 5, 10], [1322, 2, -12]].map(([x, f, r]) => <g key={x} transform={\`translate(\${x! + dx * 0.7} 736) rotate(\${r}) scale(1.12)\`}><Ivory face={f!} /></g>)}
    </g>
  )
}
`;export{e as default};