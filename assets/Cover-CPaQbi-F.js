var e=`import { useSvgId } from '../../../ui/planets'
import type { CoverProps } from '../types'
import { CupArt, DieArt } from './Die'

/** A harbour tavern at night: plank wall, moonlit window, one lantern and a table mid-game. */
export function Cover({ bare, wide }: CoverProps) {
  const id = useSvgId()
  const die = (x: number, y: number, r: number, k: number, face: number) => <g key={x} transform={\`translate(\${x} \${y}) rotate(\${r}) scale(\${k})\`}><ellipse cx="54" cy="102" rx="60" ry="14" fill="#000" opacity=".35" /><DieArt face={face} /></g>
  return (
    <g>
      <defs>
        <radialGradient id={id + 'g'}><stop offset="0" stopColor="#FFC766" stopOpacity=".85" /><stop offset=".35" stopColor="#F09A3C" stopOpacity=".34" /><stop offset="1" stopColor="#F09A3C" stopOpacity="0" /></radialGradient>
        <linearGradient id={id + 't'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A2622F" /><stop offset="1" stopColor="#4C2711" /></linearGradient>
        <linearGradient id={id + 'n'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#17324A" /><stop offset="1" stopColor="#4B7C8C" /></linearGradient>
      </defs>
      <rect width="1600" height="900" fill="#2A160C" />
      {Array.from({ length: 14 }, (_, i) => <g key={i}><rect x={i * 118} width="112" height="620" fill={i % 3 ? '#3B2012' : '#442616'} /><path d={\`M\${i * 118 + 30} 0 q14 160 -4 310 t10 310\`} fill="none" stroke="#2A160C" strokeWidth="3" opacity=".7" /></g>)}
      <rect y="92" width="1600" height="40" fill="#1E0F08" />
      {/* window over the harbour */}
      <g transform="translate(610 190)">
        <rect x="-20" y="-20" width="340" height="300" rx="10" fill="#1E0F08" /><rect width="300" height="260" fill={\`url(#\${id}n)\`} />
        <circle cx="218" cy="62" r="30" fill="#F7EBC8" /><path d="M0 190 H300 V260 H0Z" fill="#1B3B4C" /><path d="M196 200 h48 M186 216 h66 M200 232 h40" stroke="#F7EBC8" strokeWidth="4" opacity=".7" />
        <path d="M58 196 h92 l-14 22 h-64Z M100 196 V96 M100 102 l42 80 h-42Z M96 112 l-32 70 h32Z" fill="#0F1F2B" stroke="#0F1F2B" strokeWidth="4" />
        <path d="M150 0 V260 M0 130 H300" stroke="#1E0F08" strokeWidth="14" />
      </g>
      {/* lantern */}
      <circle cx="1210" cy="290" r="520" fill={\`url(#\${id}g)\`} />
      <g transform="translate(1210 270)"><path d="M0 -140 V-72" stroke="#120906" strokeWidth="8" /><path d="M-40 -56 Q0 -92 40 -56Z" fill="#8A5D1A" /><rect x="-36" y="-56" width="72" height="98" rx="10" fill="#FFD98A" /><path d="M0 26 Q-20 0 0 -34 Q20 0 0 26Z" fill="#fff" /><path d="M-36 -56 V42 M36 -56 V42 M-12 -56 V42 M12 -56 V42" stroke="#8A5D1A" strokeWidth="6" /><rect x="-46" y="40" width="92" height="16" rx="6" fill="#8A5D1A" /></g>
      {/* table */}
      <path d="M0 640 Q800 560 1600 640 V900 H0Z" fill={\`url(#\${id}t)\`} />
      <path d="M0 640 Q800 560 1600 640" fill="none" stroke="#D99A56" strokeWidth="6" opacity=".7" />
      {[700, 760, 830].map((y) => <path key={y} d={\`M0 \${y} Q800 \${y - 70} 1600 \${y}\`} fill="none" stroke="#3A1C0B" strokeWidth="4" opacity=".55" />)}
      {!bare && (
        <g transform={wide ? 'translate(330 40)' : undefined}>
          <g transform="translate(820 590) scale(1.65)"><CupArt tint="#7A2A24" /></g>
          <g transform="translate(1120 520) rotate(-62) scale(1.75)"><CupArt /></g>
          {die(930, 650, -9, 0.95, 5)}{die(1050, 672, 14, 0.95, 1)}{die(1168, 640, -20, 0.9, 5)}{die(1270, 668, 6, 0.95, 3)}
        </g>
      )}
    </g>
  )
}
`;export{e as default};