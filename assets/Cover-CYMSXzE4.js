var e=`import type { Race } from './beasts'
import type { CoverProps } from '../types'
import { DARK, GOLD, GREEN, Head, INK, LAPIS, LEATHER, SOIL, VELLUM, VERMILION } from './pieces'

const Beast = ({ x, y, s, race, body, r = 0, arms }: { x: number; y: number; s: number; race: Race; body: string; r?: number; arms?: 'flag' | 'spear' | 'horn' }) => (
  <g transform={\`translate(\${x} \${y}) rotate(\${r}) scale(\${s})\`} stroke={INK} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
    {arms === 'spear' && <><path d="M44 88 L62 -78" strokeWidth="6" /><path d="M54 -70 L64 -104 L72 -68Z" fill="#D8D3CB" /></>}{arms === 'flag' && <><path d="M44 88 L56 -92" strokeWidth="6" /><path d="M56 -92 Q86 -104 108 -84 Q88 -74 112 -54 Q84 -46 53 -54Z" fill={VERMILION} /></>}
    <path d="M-20 98 V120 H-34 M20 98 V120 H34" fill="none" strokeWidth="8" /><path d="M-34 100 Q-40 36 0 32 Q40 36 34 100 Q0 110 -34 100Z" fill={body} /><path d="M0 34 V104" strokeWidth="3" /><path d="M-30 78 H30" stroke={GOLD} strokeWidth="6" /><path d="M28 56 L48 46" strokeWidth="9" />
    {arms === 'horn' && <path d="M-30 56 L-46 30 M-46 30 Q-64 8 -86 16 Q-74 -4 -40 20Z" fill={GOLD} />}
    <Head race={race} />
  </g>
)
/** The margin of a very old book, where the beasts have started a war over the letters. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 1150 : 1050
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <rect width="1600" height="900" fill={LEATHER} /><rect x="60" y="-40" width="1500" height="980" rx="16" fill="#D9C594" stroke={INK} strokeWidth="6" /><path d="M84 -40 H1536 V940 H84Z" fill={VELLUM} stroke={INK} strokeWidth="5" />
      {Array.from({ length: 15 }, (_, i) => <path key={i} d={\`M150 \${66 + i * 58} H\${600 - ((i * 97) % 130)}\`} stroke="#B59F70" strokeWidth="15" opacity=".55" />)}
      <g transform="translate(150 118)"><rect width="230" height="230" fill={LAPIS} stroke={INK} strokeWidth="6" /><rect x="14" y="14" width="202" height="202" fill="none" stroke={GOLD} strokeWidth="7" /><path d="M66 50 H172 V84 H108 V100 H158 V132 H108 V150 H174 V184 H66 L78 166 V68Z" fill={GOLD} stroke={INK} strokeWidth="6" /></g>
      <g stroke={INK} strokeWidth="6">
        <path d="M640 940 V560 Q760 500 860 560 T1090 540 T1320 566 T1560 530 V940Z" fill={SOIL.hill} /><path d="M640 940 V660 Q800 610 960 668 T1270 650 T1560 660 V940Z" fill={SOIL.forest} /><path d="M640 940 V760 Q820 720 1010 772 T1560 752 V940Z" fill={SOIL.farmland} />
        <path d="M1250 556 V330 H1282 V360 H1314 V330 H1346 V360 H1378 V330 H1410 V556Z" fill="#D8CDBA" /><path d="M1306 556 V486 A24 24 0 0 1 1354 486 V556Z" fill={DARK} /><path d="M1330 330 V230" strokeWidth="8" /><path d="M1330 232 Q1376 214 1410 240 Q1376 254 1412 280 Q1372 286 1330 276Z" fill={LAPIS} />
        {[[700, 590, 1.2], [786, 610, 0.9], [1500, 590, 1.2]].map(([a, b, s]) => <g key={a} transform={\`translate(\${a} \${b}) scale(\${s})\`}><path d="M0 40 V0" strokeWidth="11" /><path d="M-40 6 Q-56 -30 -20 -40 Q0 -74 24 -40 Q58 -30 40 6Z" fill={GREEN} /></g>)}
      </g>
      <path d="M640 -20 Q700 90 640 200 T640 420 T640 640 T640 940" fill="none" stroke={GREEN} strokeWidth="12" />{Array.from({ length: 9 }, (_, i) => <path key={i} transform={\`translate(\${i % 2 ? 622 : 664} \${30 + i * 104}) rotate(\${i % 2 ? 180 : 0})\`} d="M0 0 Q26 -36 62 -16 Q52 24 0 0Z" fill={i % 3 === 0 ? VERMILION : i % 3 === 1 ? LAPIS : '#5E9A4B'} stroke={INK} strokeWidth="5" />)}
      {!bare && <>
        <Beast x={x - 250} y={440} s={1.75} race="frogs" body={LAPIS} r={-4} arms="horn" /><Beast x={x + 300} y={450} s={1.7} race="hens" body="#7D5BA6" r={5} arms="spear" />
        <Beast x={x - 90} y={540} s={1.95} race="foxes" body="#8A5A3A" r={-3} arms="spear" /><Beast x={x + 120} y={530} s={2.05} race="rabbits" body={VERMILION} r={3} arms="flag" />
      </>}
    </g>
  )
}
`;export{e as default};