var e=`import type { CoverProps } from '../types'
import { Globe, INK, PAPER, TINT } from './skin'

/** A surveyor's desk in 1904: the board drawn in pen and tint, with deeds, coins and a lamp-lit green baize top. */
export function Cover({ bare, wide }: CoverProps) {
  const tint = [TINT.lot, TINT.necessity, TINT.lot, TINT.trespass, TINT.railroad, TINT.lot, TINT.luxury]
  const card = (x: number, y: number, r: number, title: string, line: string, fill: string) => (
    <g key={title} transform={\`translate(\${x} \${y}) rotate(\${r})\`}>
      <rect x="-122" y="-72" width="250" height="156" rx="6" fill="#000" opacity=".3" /><rect x="-128" y="-80" width="250" height="156" rx="6" fill={fill} /><rect x="-117" y="-69" width="228" height="134" fill="none" stroke={INK} strokeWidth="3" />
      <text x="-3" y="-8" textAnchor="middle" fontSize="34" fill={INK} fontFamily="var(--font-display)" fontWeight="600">{title}</text><text x="-3" y="38" textAnchor="middle" fontSize="19" fill={INK} fontFamily="var(--font-display)" fontWeight="600">{line}</text>
    </g>
  )
  return (
    <g>
      <rect width="1600" height="900" fill="#2a4634" />
      <circle cx="1120" cy="260" r="820" fill="#7fa06a" opacity=".2" /><circle cx="1120" cy="260" r="520" fill="#d8c98a" opacity=".14" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={\`M0 \${i * 78 + 30} H1600\`} stroke="#1c3225" strokeWidth="2" opacity=".5" />)}
      <g transform={\`translate(\${wide ? 940 : 660} 70) rotate(9)\`}>
        <rect x="14" y="20" width="1000" height="900" fill="#000" opacity=".32" /><rect width="1000" height="900" fill={PAPER} stroke={INK} strokeWidth="6" />
        {tint.map((c, i) => <g key={i}><rect x={170 + i * 112} y="0" width="112" height="150" fill={c} stroke={INK} strokeWidth="4" /><rect x="0" y={170 + i * 108} width="150" height="108" fill={tint[(i + 3) % 7]} stroke={INK} strokeWidth="4" />
          {(i % 7 === 0 || i === 2 || i === 5) && <text x={226 + i * 112} y="92" textAnchor="middle" fontSize="34" fill={INK} fontFamily="var(--font-display)" fontWeight="600">\${i + 18}</text>}</g>)}
        <g transform="translate(92 92) scale(1.6)"><Globe /></g>
        <path d="M170 170 H1000 M170 170 V900" stroke={INK} strokeWidth="6" />
      </g>
      {!bare && <g transform={wide ? 'translate(230 0)' : undefined}>
        {card(1130, 610, -10, 'Deed', 'Lot 22', TINT.lot)}{card(1330, 480, 8, 'Charter', 'Light', TINT.franchise)}{card(1010, 420, -4, 'Luxury', 'counts $60', TINT.luxury)}
        {[[880, 650], [925, 690], [850, 706]].map(([x, y], i) => <g key={i} transform={\`translate(\${x} \${y})\`}><ellipse cx="4" cy="8" rx="46" ry="40" fill="#000" opacity=".3" /><ellipse rx="45" ry="39" fill="#d6a93f" stroke={INK} strokeWidth="3" /><ellipse rx="35" ry="30" fill="none" stroke={INK} strokeWidth="2" /><text y="11" textAnchor="middle" fontSize="23" fill={INK} fontFamily="var(--font-display)" fontWeight="600">$50</text></g>)}
      </g>}
    </g>
  )
}
`;export{e as default};