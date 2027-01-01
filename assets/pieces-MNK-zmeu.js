var e=`import type { ReactNode } from 'react'
import { CLAW, ENERGY, HEART } from './engine'
import { cardOf, type Card } from './powers'

export const RED = '#C8392B', TEAL = '#2E7F86', CREAM = '#F6E6C2', INK = '#1B1922', GOLD = '#F2B632', NIGHT = '#173A48'
const line = { stroke: INK, strokeWidth: 5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
/** Dots like cheap colour printing. */
export const Dots = ({ k }: { k: string }) => <defs><pattern id={k} width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><circle cx="5.5" cy="5.5" r="2.5" fill={INK} opacity=".2" /></pattern></defs>
const Eye = ({ x, y, r, slit }: { x: number; y: number; r: number; slit?: boolean }) => <g><circle cx={x} cy={y} r={r} fill={CREAM} {...line} strokeWidth="4" />{slit ? <path d={\`M\${x} \${y - r * 0.6}V\${y + r * 0.6}\`} stroke={INK} strokeWidth={r * 0.45} strokeLinecap="round" /> : <circle cx={x + r * 0.15} cy={y + r * 0.1} r={r * 0.42} fill={INK} />}</g>
const Teeth = ({ x, y, w, n, up = false }: { x: number; y: number; w: number; n: number; up?: boolean }) => <path d={\`M\${x} \${y} \${Array.from({ length: n }, (_, i) => \`l\${w / n / 2} \${up ? -13 : 13} l\${w / n / 2} \${up ? 13 : -13}\`).join(' ')}Z\`} fill={CREAM} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
export const STARS = ['The Thing from the Reef', 'Pinchzilla', 'It Oozes!', 'Robo-Colossus', 'Queen of the Moths', 'The Cactus Walks'] as const
/** Six stars of the screen, our own. Each stands with its feet at y 100 and is about 200 wide. */
export function Monster({ n }: { n: number }) {
  switch (n % 6) {
    case 0: return <g {...line}>
      <path d="M-46 100 Q-76 46 -58 -4 Q-60 -70 0 -76 Q60 -70 58 -4 Q76 46 46 100Z" fill="#2E8C84" /><path d="M-56 -30 L-92 -52 L-78 -20 L-98 -4 L-62 4 M56 -30 L92 -52 L78 -20 L98 -4 L62 4" fill="#F2B632" /><path d="M-14 -76 L-22 -104 L0 -90 L22 -104 L14 -76Z" fill="#F2B632" />
      <Eye x={-24} y={-34} r={17} slit /><Eye x={24} y={-34} r={17} slit />{[-34, -12, 12, 34].map((x, i) => <path key={x} d={\`M\${x} 2 q\${i % 2 ? 12 : -12} 22 0 40 q\${i % 2 ? -14 : 14} 16 \${i < 2 ? -10 : 10} 28\`} fill="none" stroke={INK} strokeWidth="19" />)}{[-34, -12, 12, 34].map((x, i) => <path key={x} d={\`M\${x} 2 q\${i % 2 ? 12 : -12} 22 0 40 q\${i % 2 ? -14 : 14} 16 \${i < 2 ? -10 : 10} 28\`} fill="none" stroke="#6CC2AE" strokeWidth="10" />)}
      <path d="M-58 40 Q-104 40 -92 84 M58 40 Q104 40 92 84" fill="none" strokeWidth="24" /><path d="M-58 40 Q-104 40 -92 84 M58 40 Q104 40 92 84" fill="none" stroke="#2E8C84" strokeWidth="14" />
    </g>
    case 1: return <g {...line}>
      {[-1, 1].map((d) => <g key={d} transform={\`scale(\${d} 1)\`}><path d="M34 60 L66 68 L78 100 M26 72 L48 84 L50 100" fill="none" strokeWidth="11" /><path d="M52 20 Q84 8 78 -30" fill="none" strokeWidth="22" /><path d="M52 20 Q84 8 78 -30" fill="none" stroke={RED} strokeWidth="12" /><path d="M76 -26 Q42 -44 58 -86 Q66 -64 78 -62 Q90 -78 104 -84 Q116 -40 76 -26Z" fill={RED} /></g>)}
      <path d="M-66 34 Q-70 -22 0 -26 Q70 -22 66 34 Q52 84 0 84 Q-52 84 -66 34Z" fill={RED} /><path d="M-44 -4 Q0 -22 44 -4" fill="none" stroke={CREAM} strokeWidth="6" strokeDasharray="2 13" /><path d="M-18 -22 L-24 -50 M18 -22 L24 -50" strokeWidth="8" /><Eye x={-25} y={-56} r={14} /><Eye x={25} y={-56} r={14} /><path d="M-34 36 Q0 64 34 36 Q0 46 -34 36Z" fill={INK} /><Teeth x={-24} y={40} w={48} n={4} />
    </g>
    case 2: return <g {...line}>
      <path d="M-88 100 Q-96 70 -70 66 Q-78 0 -44 -34 Q-24 -88 10 -76 Q56 -72 58 -18 Q84 20 72 62 Q98 72 88 100Z" fill="#7FB04A" /><path d="M-52 60 q-4 24 6 30 M50 40 q12 26 4 44" fill="none" stroke="#C9E37D" strokeWidth="9" /><circle cx="-54" cy="16" r="8" fill="#C9E37D" /><circle cx="54" cy="4" r="6" fill="#C9E37D" /><circle cx="4" cy="-28" r="33" fill={CREAM} /><circle cx="8" cy="-25" r="17" fill={RED} /><circle cx="9" cy="-25" r="7" fill={INK} stroke="none" />
      <path d="M-40 30 Q4 72 46 28 Q30 66 4 66 Q-28 66 -40 30Z" fill={INK} /><Teeth x={-26} y={42} w={58} n={5} />
    </g>
    case 3: return <g {...line}>
      <rect x="-38" y="66" width="26" height="34" fill="#6C8FA3" /><rect x="12" y="66" width="26" height="34" fill="#6C8FA3" /><path d="M-54 14 H-84 V52 M54 14 H84 V52" fill="none" strokeWidth="21" /><path d="M-54 14 H-84 V52 M54 14 H84 V52" fill="none" stroke="#6C8FA3" strokeWidth="11" /><path d="M-96 54 q12 -16 24 0 v18 h-7 v-10 h-10 v10 h-7Z M72 54 q12 -16 24 0 v18 h-7 v-10 h-10 v10 h-7Z" fill={GOLD} />
      <path d="M-56 0 H56 L46 72 H-46Z" fill="#8FB2C2" /><circle cx="0" cy="34" r="20" fill={RED} /><path d="M0 34 L11 23" strokeWidth="5" stroke={CREAM} /><path d="M-44 -70 H44 V-8 H-44Z" fill="#B9D2DA" /><path d="M0 -70 V-92" /><circle cy="-96" r="8" fill={RED} /><rect x="-32" y="-56" width="64" height="22" rx="6" fill={INK} /><circle cx="-15" cy="-45" r="6" fill={GOLD} stroke="none" /><circle cx="15" cy="-45" r="6" fill={GOLD} stroke="none" /><path d="M-24 -21 H24 M-12 -27 V-15 M0 -27 V-15 M12 -27 V-15" strokeWidth="4" /><path d="M-44 -48 h-11 v22 h11 M44 -48 h11 v22 h-11" fill={GOLD} />
    </g>
    case 4: return <g {...line}>
      {[-1, 1].map((d) => <g key={d} transform={\`scale(\${d} 1)\`}><path d="M12 -30 Q60 -96 104 -72 Q112 -20 66 2 Q104 22 86 70 Q50 82 12 34Z" fill="#8C5A9C" /><path d="M66 -48 a14 14 0 1 0 .1 0 M60 28 a10 10 0 1 0 .1 0" fill={GOLD} strokeWidth="4" /><path d="M8 -54 Q18 -90 42 -96 M20 -84 l14 4 M28 -92 l12 8" fill="none" /></g>)}
      <path d="M0 -20 Q30 0 22 56 Q14 96 0 100 Q-14 96 -22 56 Q-30 0 0 -20Z" fill="#D9B7DE" /><path d="M-23 30 H23 M-21 52 H21 M-15 74 H15" strokeWidth="7" /><path d="M0 -66 Q34 -62 28 -30 Q18 -8 0 -8 Q-18 -8 -28 -30 Q-34 -62 0 -66Z" fill="#D9B7DE" /><Eye x={-13} y={-40} r={12} /><Eye x={13} y={-40} r={12} /><path d="M-8 -20 L0 -12 L8 -20" fill={RED} />
    </g>
    default: return <g {...line}>
      <path d="M-30 100 V-44 Q-30 -84 0 -84 Q30 -84 30 -44 V100Z" fill="#E0B23C" /><path d="M-30 34 H-56 Q-82 34 -82 6 V-22 Q-82 -36 -70 -36 Q-58 -36 -58 -22 V4 Q-58 10 -50 10 H-30 M30 16 H56 Q82 16 82 -12 V-40 Q82 -54 70 -54 Q58 -54 58 -40 V-16 Q58 -8 50 -8 H30" fill="#E0B23C" /><path d="M-12 -70 V-60 M12 -70 V-60 M0 40 V52 M-15 62 V74 M15 62 V74 M0 82 V92 M-70 -14 V-4 M70 -32 V-22" strokeWidth="4" /><Eye x={-13} y={-38} r={10} /><Eye x={14} y={-38} r={13} /><path d="M-22 -12 Q0 -2 22 -12 L18 18 Q0 28 -18 18Z" fill={INK} /><Teeth x={-19} y={-8} w={38} n={4} /><Teeth x={-16} y={18} w={32} n={3} up /><path d="M-14 -84 Q-26 -106 -6 -100 Q0 -116 8 -100 Q26 -106 14 -84Z" fill={RED} />
    </g>
  }
}
export const Star = ({ r, fill = GOLD }: { r: number; fill?: string }) => <path d={\`M\${Array.from({ length: 10 }, (_, i) => \`\${(Math.sin((i * Math.PI) / 5) * (i % 2 ? r * 0.45 : r)).toFixed(2)} \${(-Math.cos((i * Math.PI) / 5) * (i % 2 ? r * 0.45 : r)).toFixed(2)}\`).join('L')}Z\`} fill={fill} stroke={INK} strokeWidth={r * 0.13} strokeLinejoin="round" />
export const Heart = ({ r, fill = RED }: { r: number; fill?: string }) => <path transform={\`scale(\${r / 20})\`} d="M0 18 C-30 -2 -18 -20 -8 -17 Q-2 -15 0 -8 Q2 -15 8 -17 C18 -20 30 -2 0 18Z" fill={fill} stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
export const Bolt = ({ r, fill = '#7FD0C0' }: { r: number; fill?: string }) => <path transform={\`scale(\${r / 20})\`} d="M4 -20 L-13 4 H-2 L-5 20 L13 -5 H2 L9 -20Z" fill={fill} stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
export const Claw = ({ r, fill = INK }: { r: number; fill?: string }) => <path transform={\`scale(\${r / 20})\`} d="M-13 -15 Q-2 -2 -11 17 Q-8 -1 -17 -11Z M0 -19 Q11 -2 0 20 Q3 0 -5 -14Z M13 -17 Q22 0 11 16 Q15 0 8 -13Z" fill={fill} />
/** One of the six dice, 2s wide and centred on 0,0. */
export function Die({ face, s = 40, lit = false }: { face?: number; s?: number; lit?: boolean }) {
  return <g><rect x={-s} y={-s + s * 0.1} width={2 * s} height={2 * s} rx={s * 0.3} fill="#00000060" /><rect x={-s} y={-s} width={2 * s} height={2 * s} rx={s * 0.3} fill={lit ? GOLD : CREAM} stroke={INK} strokeWidth={s * 0.1} />{face === undefined ? null : face === ENERGY ? <Bolt r={s * 0.62} fill="#3FA796" /> : face === CLAW ? <Claw r={s * 0.62} /> : face === HEART ? <Heart r={s * 0.62} /> : <text y={s * 0.39} textAnchor="middle" fontFamily="var(--font-display)" fontWeight="600" fontSize={s * 1.1} fill={INK}>{face}</text>}</g>
}
/** A lobby card: what the power is called, what it costs and what it does. */
export function PowerCard({ card, w = 212, h = 318, price, children }: { card: Card; w?: number; h?: number; price?: number; children?: ReactNode }) {
  const c = cardOf(card), pays = price ?? c.cost
  return (
    <g>
      <rect width={w} height={h} rx="12" fill={CREAM} stroke={INK} strokeWidth="5" /><rect x="8" y="8" width={w - 16} height="92" rx="6" fill={c.keep ? TEAL : RED} />
      <foreignObject x="12" y="10" width={w - 24} height="88"><div style={{ height: '100%', display: 'grid', placeItems: 'center', textAlign: 'center', font: \`600 \${c.name.length > 15 ? 18 : 21}px/1 var(--font-display)\`, color: '#fff' }}>{c.name}</div></foreignObject>
      <foreignObject x="12" y="104" width={w - 24} height={h - 164}><div style={{ height: '100%', display: 'grid', placeItems: 'center', textAlign: 'center', font: \`600 \${c.text.length > 105 ? 18 : c.text.length > 70 ? 20.5 : 23}px/1.14 var(--font-body)\`, color: INK }}>{c.text}</div></foreignObject>
      <g transform={\`translate(\${w - 72} \${h - 32})\`}><Bolt r={20} fill="#3FA796" /><text x="22" y="11" fontSize="32" fontWeight="800" fill={INK}>{pays}</text></g><text x="14" y={h - 22} fontSize="19" fontWeight="700" fill={c.keep ? TEAL : RED}>{c.keep ? 'Keep' : 'Discard'}</text>{children}
    </g>
  )
}
/** The city that always gets it. About 660 by 200, standing on y 0. */
export const Skyline = ({ fill, lit }: { fill: string; lit: string }) => <g><path d="M-330 0 V-70 H-286 V-104 H-240 V-60 H-214 V-128 H-170 V-150 H-158 V-128 H-128 V-84 H-104 V0Z M100 0 V-92 H128 V-140 H176 V-108 H206 V-62 H232 V-120 H282 V-88 H330 V0Z" fill={fill} stroke={INK} strokeWidth="4" /><path d="M-24 0 L-9 -118 L0 -176 L9 -118 L24 0 M-19 -40 H19 M-14 -80 H14 M-19 -40 L14 -80 M19 -40 L-14 -80" fill="none" stroke={fill} strokeWidth="8" /><path d="M-314 -50h14M-314 -28h14M-268 -84h14M-268 -58h14M-200 -108h14M-200 -80h14M-172 -52h14M-146 -96h12M146 -122h14M146 -94h14M118 -60h14M188 -78h12M250 -100h14M250 -70h14M296 -60h14M296 -32h14" stroke={lit} strokeWidth="9" /></g>
`;export{e as default};