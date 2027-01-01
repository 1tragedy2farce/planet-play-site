var e=`import { DOODLES } from '../../party/drawing'
import type { CoverProps } from '../types'
import { Tee } from './Tee'

/** A screen-printing shop with fresh shirts on the line and ink everywhere. */
export function Cover({ bare, wide }: CoverProps) {
  const at = (x: number, y: number, r: number, s: number, cloth: number, d: number) => <g transform={\`translate(\${x} \${y}) rotate(\${r}) scale(\${s})\`}><Tee cloth={cloth} drawing={DOODLES[d]} /></g>
  return (
    <g>
      <rect width="1600" height="900" fill="#1f3a48" />{Array.from({ length: 70 }, (_, i) => <rect key={i} x={(i % 10) * 170 - (Math.floor(i / 10) % 2) * 85} y={Math.floor(i / 10) * 96} width="164" height="90" rx="4" fill={i % 7 === 3 ? '#2b4c5d' : '#25434f'} />)}
      <g transform="translate(1180 60)"><rect width="330" height="220" fill="#9ad6e8" stroke="#14232c" strokeWidth="14" /><path d="M165 0V220M0 110H330" stroke="#14232c" strokeWidth="10" /></g>
      <path d="M0 170Q800 300 1600 150" fill="none" stroke="#e6d5ab" strokeWidth="9" />
      <rect y="690" width="1600" height="210" fill="#b98a55" /><rect y="690" width="1600" height="16" fill="#e0b37c" />
      {[[120, '#e4572e'], [330, '#17a398'], [1480, '#ffc914']].map(([x, c]) => <g key={x} transform={\`translate(\${x} 720)\`}><rect x="-60" y="-110" width="120" height="120" rx="8" fill="#d7dfe2" /><path d={\`M-60 -110H60V-70Q40 -50 30 -72T0 -56T-34 -70T-60 -60Z\`} fill={c as string} /><ellipse cy="-110" rx="60" ry="15" fill={c as string} /></g>)}
      {!bare && <g transform={wide ? 'translate(110 0)' : undefined}>{at(560, 232, -5, 0.86, 3, 1)}{at(1170, 214, 5, 0.86, 2, 3)}{at(805, 238, 1, 1.2, 4, 0)}<g transform="translate(980 760)"><path d="M0 -10L30 -66 66 -20 128 -46 106 14 160 44 96 58 92 118 40 82 -10 118 -16 58 -80 44 -28 14 -50 -46Z" fill="#e4572e" stroke="#14232c" strokeWidth="9" /><path d="M8 10V66M8 40L42 10M20 32L44 66M66 14V62M66 14h.1" stroke="#fff" strokeWidth="13" strokeLinecap="round" /></g></g>}
    </g>
  )
}
`;export{e as default};