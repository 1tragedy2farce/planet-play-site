var e=`import type { CoverProps } from '../types'
import { Block, INK, PAPER, RED, Roller, TRAY } from './pieces'

/** A printer's bench: a tray of wood type, a fresh poster and an ink roller. */
export function Cover({ bare, wide }: CoverProps) {
  const dx = wide ? 60 : 0
  const letters = [...'TYPERIOTWORDSINK']
  return (
    <g>
      <rect width="1600" height="900" fill="#7a5636" />{Array.from({ length: 7 }, (_, i) => <g key={i}><path d={\`M0 \${i * 140 + 40} H1600\`} stroke="#5d3f26" strokeWidth="7" /><path d={\`M\${(i * 330) % 900} \${i * 140 + 100} q180 -18 420 4\`} stroke="#6a4a2d" strokeWidth="5" fill="none" /></g>)}
      {/* Yesterday's poster, still wet. */}
      <g transform="translate(70 90) rotate(-7)"><rect x="12" y="16" width="470" height="640" fill="#000" opacity=".3" /><rect width="470" height="640" fill={PAPER} /><rect x="18" y="18" width="434" height="604" fill="none" stroke={INK} strokeWidth="6" /><path d="M50 90 H420" stroke={RED} strokeWidth="56" /><path d="M50 176 H420" stroke={INK} strokeWidth="44" /><path d="M50 250 H330" stroke={INK} strokeWidth="44" />{[320, 356, 392, 428, 464, 500, 536, 572].map((y, i) => <path key={y} d={\`M50 \${y} H\${i % 3 === 2 ? 190 : 222} M250 \${y} H\${i % 4 === 3 ? 380 : 420}\`} stroke="#8c8270" strokeWidth="11" />)}</g>
      <g transform={\`translate(\${700 + dx} 60) rotate(4)\`}>
        <rect x="16" y="22" width="780" height="780" rx="20" fill="#000" opacity=".4" /><rect width="780" height="780" rx="20" fill={TRAY} /><rect x="24" y="24" width="732" height="732" rx="10" fill="#2a1c13" />
        {letters.map((l, i) => <g key={i} transform={\`translate(\${116 + (i % 4) * 182} \${116 + (i >> 2) * 182}) scale(1.7)\`}><Block letter={bare ? ' ' : l} on={i < 4} /></g>)}
      </g>
      <g transform="translate(560 660) rotate(-38) scale(1.15)"><Roller /></g>
    </g>
  )
}
`;export{e as default};