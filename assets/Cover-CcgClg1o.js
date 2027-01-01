var e=`import type { CoverProps } from '../types'
import { CREAM, LEAF, Piece, SOIL, STRAW } from './garden'

/** A raised bed on a summer morning, with a trowel and a row of seed packets. */
export function Cover({ bare, wide }: CoverProps) {
  const dx = wide ? 50 : 0
  const put = (piece: number, way: number, c: number, x: number, y: number) => <g key={\`\${piece}\${c}\`} transform={\`translate(\${x * 40} \${y * 40})\`}><Piece piece={piece} way={way} c={c} /></g>
  const packet = (x: number, y: number, r: number, c: number) => <g transform={\`translate(\${x} \${y}) rotate(\${r})\`}><rect x="8" y="10" width="170" height="240" rx="6" fill="#000" opacity=".25" /><rect width="170" height="240" rx="6" fill={CREAM} /><path d="M0 0 H170 V34 H0Z" fill={STRAW} /><g transform="translate(35 74) scale(2.500)"><Piece piece={0} c={c} /></g><path d="M34 200 H136 M50 220 H120" stroke="#8d7a56" strokeWidth="8" /></g>
  return (
    <g>
      <rect width="1600" height="900" fill="#8db35c" />{Array.from({ length: 90 }, (_, i) => <path key={i} d={\`M\${(i * 197) % 1600} \${(i * 131) % 900} q4 -22 -4 -32 M\${(i * 197) % 1600} \${(i * 131) % 900} q-2 -18 9 -26\`} stroke="#6e9443" strokeWidth="6" fill="none" strokeLinecap="round" />)}
      <path d="M0 640 Q240 560 420 700 T640 900 H0Z" fill="#d9c08a" /><path d="M0 700 Q200 640 350 760 T520 900" stroke="#c4a86c" strokeWidth="9" fill="none" />
      {packet(120, 130, -11, 2)}{packet(330, 90, 7, 1)}
      <g transform="translate(330 560) rotate(48)"><rect x="-22" y="-190" width="44" height="150" rx="20" fill="#c2352a" /><rect x="-9" y="-50" width="18" height="70" fill="#aab3b5" /><path d="M-52 14 H52 Q58 130 0 190 Q-58 130 -52 14Z" fill="#c9d1d2" /><path d="M0 30 V160" stroke="#98a3a5" strokeWidth="8" /></g>
      <g transform={\`translate(\${690 + dx} 40) rotate(3)\`}>
        <rect x="20" y="26" width="850" height="850" rx="14" fill="#000" opacity=".35" /><rect width="850" height="850" rx="14" fill="#a8794b" /><rect x="45" y="45" width="760" height="760" fill={SOIL} />
        <g transform="translate(45 45) scale(1.357)">
          <path d={Array.from({ length: 15 }, (_, i) => \`M\${i * 40} 0 V560 M0 \${i * 40} H560\`).join(' ')} stroke="#8a6342" strokeWidth="2.500" />
          {!bare && <>{put(18, 0, 0, 1, 1)}{put(9, 0, 0, 4, 0)}{put(13, 0, 0, 4, 4)}{put(12, 0, 1, 9, 1)}{put(19, 0, 1, 7, 6)}{put(15, 0, 1, 11, 3)}{put(17, 0, 2, 1, 6)}{put(11, 0, 2, 4, 9)}{put(20, 0, 2, 0, 9)}{put(16, 0, 3, 9, 9)}{put(14, 0, 3, 11, 7)}{put(7, 0, 3, 7, 11)}</>}
        </g>
      </g>
      <g transform="translate(610 800)" fill={LEAF}><path d="M0 0 Q-60 -60 -20 -120 Q30 -70 0 0 Q50 -80 110 -70 Q80 0 0 0" /></g>
    </g>
  )
}
`;export{e as default};