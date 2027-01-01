var e=`import type { CoverProps } from '../types'
import { DARK, GOLD, Knot, LIGHT, Piece } from './pieces'
import type { Kind, Side } from './moves'

/** A timber hall by the sea: the fire on one side, a grey window on the other, and a game under way. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 130 : 0
  const men: [number, number, Kind, Side, number][] = [[560, 570, 'r', 1, 1.5], [760, 540, 'k', 1, 1.9], [1010, 560, 'b', 1, 1.6], [430, 690, 'p', 0, 1.6], [650, 690, 'n', 0, 2.1], [900, 690, 'q', 0, 2.4], [1160, 680, 'p', 1, 1.7]]
  return (
    <g>
      <defs>
        <linearGradient id="ch-sea" x2="0" y2="1"><stop stopColor="#b9cdd2" /><stop offset=".6" stopColor="#7d9aa5" /><stop offset="1" stopColor="#4a6a78" /></linearGradient>
        <radialGradient id="ch-fire"><stop stopColor="#ffb14e" stopOpacity=".85" /><stop offset="1" stopColor="#ff8a2e" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="1600" height="900" fill="#2a1a12" />
      {Array.from({ length: 11 }, (_, i) => <g key={i}><rect x={i * 150} width="146" height="620" fill={i % 2 ? '#38241a' : '#3f291d'} /><path d={\`M\${i * 150 + 40} 0 q14 200 -4 340 t8 280\`} stroke="#2a1a12" strokeWidth="4" fill="none" /></g>)}
      <g transform="translate(1040 130) scale(.92)"><path d="M0 420 V150 A170 170 0 0 1 340 150 V420Z" fill="url(#ch-sea)" /><path d="M0 330 Q90 306 170 322 T340 312 V420 H0Z" fill="#3d5c69" />
        <path d="M120 306 q46 26 100 0 l-10 26 h-80Z" fill="#2a1a12" /><path d="M168 304 V214 h4 q38 24 40 66 l-40 6Z" fill="#c8553d" />
        <path d="M0 420 V150 A170 170 0 0 1 340 150 V420Z M170 -20 V420 M0 200 H340" fill="none" stroke="#1c110b" strokeWidth="20" /></g>
      <circle cx="170" cy="520" r="430" fill="url(#ch-fire)" />
      {[[90, 610, 1], [170, 610, 1.4], [250, 610, 1]].map(([a, b, s]) => <path key={a} transform={\`translate(\${a} \${b}) scale(\${s * 0.95})\`} d="M0 0 C-46 -30 -34 -82 -4 -130 C2 -92 44 -72 34 -30 C30 -8 16 0 0 0Z" fill="#ffb14e" stroke="#e8622a" strokeWidth="8" />)}
      <path d="M-20 620 V330 H380 V620 H310 V470 Q190 370 40 470 V620Z" fill="#6d7f86" stroke="#1c110b" strokeWidth="8" />{[[-10, 400], [60, 348], [190, 348], [300, 400], [310, 500], [-20, 500]].map(([a, b]) => <rect key={\`\${a}\${b}\`} x={a} y={b} width="78" height="44" rx="8" fill="#849399" />)}<rect x="-20" y="300" width="430" height="36" rx="6" fill="#1c110b" />
      <g transform="translate(0 40)" opacity=".8"><Knot n={41} colour={GOLD} back="#2a1a12" /></g>
      <rect y="596" width="1600" height="304" fill="#24150e" />
      {!bare && <g transform={\`translate(\${x} 0)\`}>
        <path d="M330 590 H1250 L1420 900 H160Z" fill="#6b432a" />
        {Array.from({ length: 24 }, (_, i) => { const r = Math.floor(i / 8), c = i % 8, y0 = 606 + r * 98, y1 = y0 + 98, at = (k: number, y: number) => 790 + (k - 4) * (106 + (y - 606) * 0.13); return <path key={i} d={\`M\${at(c, y0)} \${y0} H\${at(c + 1, y0)} L\${at(c + 1, y1)} \${y1} H\${at(c, y1)}Z\`} fill={(r + c) % 2 ? DARK : LIGHT} /> })}
        {men.map(([a, b, k, s, z]) => <g key={a} transform={\`translate(\${a} \${b}) scale(\${z})\`}><Piece kind={k} side={s} /></g>)}
      </g>}
    </g>
  )
}
`;export{e as default};