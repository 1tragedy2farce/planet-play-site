var e=`import { seededRng } from '../../../shared/rng'
import type { Card } from './engine'
import { SPOTS, WAYS } from './island'

export const SEA = '#1F7C84', DEEP = '#14565F', FOAM = '#CDEFE3', SAND = '#F3D9A0', LEAF = '#5E9A4B', WOODS = '#3F7A44', NIGHT = '#2B1B1D', ROCK = '#7A4A35', LAVA = '#FF6B2C', SUN = '#FFC857', CREAM = '#FFF3DA', GEM = '#39E0D0'

type XY = readonly [number, number]
/** A smooth closed shape through these points. */
export const blob = (p: readonly XY[]) => p.map((_, i) => {
  const [a, b, c, d] = [-1, 0, 1, 2].map((k) => p[(i + k + p.length) % p.length]!) as [XY, XY, XY, XY]
  const q = (k: 0 | 1) => \`\${(b[k] + (c[k] - a[k]) / 6).toFixed(1)}\`, r = (k: 0 | 1) => \`\${(c[k] - (d[k] - b[k]) / 6).toFixed(1)}\`
  return \`\${i ? '' : \`M\${b[0]} \${b[1]}\`}C\${q(0)} \${q(1)} \${r(0)} \${r(1)} \${c[0]} \${c[1]}\`
}).join('') + 'Z'
const layer = (cx: number, cy: number, r: number, k: number) => blob(Array.from({ length: 16 }, (_, i) => { const t = (i / 16) * Math.PI * 2, d = r * (1 + 0.07 * Math.sin(3 * t + k) + 0.05 * Math.sin(5 * t + k * 2)); return [cx + d * 1.12 * Math.cos(t), cy + d * Math.sin(t)] as const }))
const COAST: readonly XY[] = [[22, 480], [52, 320], [120, 200], [240, 120], [350, 36], [500, 56], [640, 52], [820, 14], [1010, 24], [1170, 74], [1290, 170], [1342, 300], [1326, 410], [1378, 500], [1352, 590], [1262, 660], [1204, 716], [1252, 800], [1356, 806], [1362, 900], [1290, 976], [1120, 988], [960, 966], [800, 972], [620, 966], [440, 984], [300, 948], [190, 888], [92, 780], [70, 680], [10, 590]]
const inside = (x: number, y: number) => COAST.reduce((on, [ax, ay], i) => { const [bx, by] = COAST[(i + 1) % COAST.length]!; return ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !on : on }, false)
const LINKS = WAYS.flatMap((w, i) => w.filter((j) => i < j).map((j) => [SPOTS[i]!, SPOTS[j]!] as const)).filter(([a, b]) => ![a, b].some((s) => s.kind === 'cave' || s.kind === 'water' || s.kind === 'dock' || s.kind === 'start'))
const gap = (x: number, y: number) => Math.min(...SPOTS.map((s) => Math.hypot(s.x - x, s.y - y) - (s.kind === 'trail' ? 0 : 16)), ...LINKS.map(([a, b]) => Math.hypot((a.x + b.x) / 2 - x, (a.y + b.y) / 2 - y)))
const RIVER = 'M1216 706 C1160 640 1060 668 964 668 C900 668 880 650 858 628 M1180 668 C1120 600 1176 520 1160 470 C1146 420 1150 392 1128 372'
const wet = (x: number, y: number) => (Math.abs(y - 668) < 48 && x > 850 && x < 1230) || (Math.abs(x - 1155) < 50 && y > 360 && y < 670)
const BUSHES = (() => {
  const all: { x: number; y: number; k: number }[] = []
  const rng = seededRng(7)
  for (let i = 0; i < 2600; i++) {
    const px = Math.round(30 + rng.next() * 1340), py = Math.round(36 + rng.next() * 940)
    if (all.some((b) => Math.hypot(b.x - px, b.y - py) < 34)) continue
    if (inside(px, py) && inside(px - 24, py) && inside(px + 24, py) && inside(px, py + 24) && gap(px, py) > 40 && Math.hypot((px - 758) / 1.1, py - 512) > 262 && !wet(px, py) && Math.hypot(px - 870, py - 905) > 74) all.push({ x: px, y: py, k: Math.floor(rng.next() * 5) })
  }
  return all.sort((a, b) => a.y - b.y)
})()

export const Palm = ({ tall = 1 }: { tall?: number }) => <g><path d={\`M0 0 Q5 \${-14 * tall} 2 \${-27 * tall}\`} stroke="#8A5A33" strokeWidth="5" fill="none" strokeLinecap="round" />{[-150, -110, -60, -20, 25, 200].map((a) => <path key={a} d="M0 0 Q12 -9 25 2 Q12 -1 0 0Z" fill={a % 50 ? '#2F7A4C' : '#3E9455'} transform={\`translate(2 \${-27 * tall}) rotate(\${a})\`} />)}</g>
const Bush = ({ k }: { k: number }) => (k === 0 ? <g transform="translate(0 15)"><Palm /></g> : k === 1 ? <g><circle r="13" cy="3" fill="#2F6D40" /><circle r="10" cx="-7" cy="-4" fill="#4A8C48" /><circle r="8" cx="7" cy="-5" fill="#6BAA52" /></g> : k === 2 ? <g><path d="M-16 10 L0 -18 L16 10Z" fill="#2F6D40" /><path d="M0 -18 L16 10 H2Z" fill="#275B38" /></g> : k === 3 ? <g><circle r="11" fill="#4A8C48" /><circle r="3.4" cx="-3" cy="-3" fill={SUN} /><circle r="3.4" cx="5" cy="3" fill="#F28AA0" /></g> : <path d="M-14 8 Q-12 -10 0 -12 Q14 -8 14 8Z" fill="#8F8171" stroke="#6C5F55" strokeWidth="2" />)

export const Gem = ({ r = 20 }: { r?: number }) => <g transform={\`scale(\${r / 20})\`}><path d="M-11 -15 H11 L20 -3 L0 20 L-20 -3Z" fill={GEM} stroke="#0B5F63" strokeWidth="3" strokeLinejoin="round" /><path d="M-11 -15 L-7 -3 L0 20 L7 -3 L11 -15Z" fill="#A6FFF3" /><path d="M-20 -3 H20" stroke="#0B5F63" strokeWidth="1.5" /><path d="M-7 -3 L0 -15 L7 -3" fill="#fff" opacity=".75" /></g>
export const Boulder = ({ r = 24, hot = true }: { r?: number; hot?: boolean }) => <g transform={\`scale(\${r / 24})\`}>{hot && <path d="M-27 4 Q-34 -18 -20 -22 Q-18 -34 -6 -28 Q4 -42 12 -27 Q26 -32 24 -16 Q36 -8 27 6Z" fill={SUN} opacity=".9" />}<circle r="24" fill={LAVA} /><path d="M-16 -16 L-4 -22 L4 -12 L-6 -4Z M8 -14 L20 -8 L20 4 L9 2Z M-20 -4 L-10 0 L-10 12 L-19 10Z M-4 4 L8 8 L8 20 L-4 21Z" fill="#7C2318" /></g>
export const Cave = ({ n, r = 30 }: { n?: number; r?: number }) => <g transform={\`scale(\${r / 30})\`}><path d="M-33 22 Q-36 -30 0 -33 Q36 -30 33 22Z" fill="#8F7A68" stroke="#4E3C33" strokeWidth="3" /><path d="M-22 22 Q-23 -19 0 -21 Q23 -19 22 22Z" fill="#1A1014" />{n !== undefined && <text y="15" textAnchor="middle" fontSize="31" fontWeight="800" fill={SUN} fontFamily="var(--font-display)">{n}</text>}</g>
export const Pit = () => <g><ellipse cy="3" rx="36" ry="28" fill="#4B3029" stroke={SAND} strokeWidth="2.5" /><ellipse cy="5" rx="26" ry="18" fill="#1A1014" /><path d="M-14 9 Q-7 2 0 9 Q7 15 14 8" stroke={LAVA} strokeWidth="5" fill="none" strokeLinecap="round" /><path d="M-8 -6 q-6 -9 0 -17 M8 -6 q7 -9 0 -19" stroke="#E9DDD2" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".55" /></g>
export const Charm = () => <g><circle r="17" fill={SUN} stroke="#8A5A1C" strokeWidth="3" /><path d="M0 -11 L3.4 -3.6 L11 -3.4 L5 2 L7 10 L0 5.6 L-7 10 L-5 2 L-11 -3.4 L-3.4 -3.6Z" fill="#B5541E" /></g>
const Plank = ({ turn }: { turn: number }) => <g transform={\`rotate(\${turn})\`}>{[-20, 20].map((y) => <path key={y} d={\`M-62 \${y} Q0 \${y + 8} 62 \${y}\`} stroke="#5A3A22" strokeWidth="4" fill="none" />)}{Array.from({ length: 9 }, (_, i) => <rect key={i} x={-60 + i * 13.5} y={-17 + Math.sin((i / 8) * Math.PI) * 4} width="11" height="38" rx="2" fill={i % 2 ? '#B98250' : '#A56F41'} stroke="#5A3A22" strokeWidth="1.5" />)}</g>
export const Boat = () => <g><path d="M-46 8 H46 L32 30 H-32Z" fill="#B5452B" stroke={NIGHT} strokeWidth="3" /><path d="M-4 6 V-52" stroke="#7A5232" strokeWidth="5" /><path d="M2 -50 L36 0 H2Z" fill={CREAM} stroke="#C9B58C" strokeWidth="2" /><path d="M-10 -42 L-32 0 H-10Z" fill={SUN} stroke="#C98F2E" strokeWidth="2" /></g>
const Wreck = () => <g><path d="M-56 16 Q-60 -14 -38 -22 L-30 6 L-16 -20 L-8 8 L10 -18 L14 10 L44 -8 Q52 14 36 34 H-36Z" fill="#8A5A36" stroke="#4E3220" strokeWidth="3" strokeLinejoin="round" /><path d="M-46 16 H36" stroke="#4E3220" strokeWidth="3" /><path d="M-4 4 L18 -52" stroke="#6B4429" strokeWidth="6" strokeLinecap="round" /><path d="M10 -36 L38 -28 L24 -14 L30 -4 L2 -12Z" fill={CREAM} opacity=".9" /></g>
/** The volcano as seen from a boat: a cross old mountain with its mouth open. */
export const Grumble = ({ awake }: { awake: boolean }) => <g>
  <ellipse rx="86" ry="58" fill="#3A2220" /><ellipse cy="4" rx="68" ry="43" fill={awake ? LAVA : '#A83C1E'} className={awake ? 'glow' : ''} /><path d="M-52 10 Q-30 -12 -8 8 T34 4 T56 10 Q40 40 0 42 Q-40 40 -52 10Z" fill={awake ? SUN : LAVA} opacity=".85" />
  {[-1, 1].map((m) => <g key={m} transform={\`translate(\${m * 36 - 2} -66)\`}><ellipse rx="21" ry="19" fill={awake ? CREAM : '#6B4232'} stroke="#2A1718" strokeWidth="4" />{awake ? <><circle cx={-m * 5} cy="4" r="8.5" fill={NIGHT} /><path d={\`M\${-m * 25} -2 L\${m * 24} -23 L\${m * 27} -9 L\${-m * 20} 8Z\`} fill="#3A2220" /></> : <path d="M-17 4 Q0 15 17 4" stroke="#2A1718" strokeWidth="5" fill="none" strokeLinecap="round" />}</g>)}
</g>

/** Everything on the island that never changes. */
export function Island() {
  const coast = blob(COAST)
  return (
    <g>
      <rect width="1400" height="1000" fill={SEA} />
      {[150, 104, 62].map((w, i) => <path key={w} d={coast} fill="none" stroke={['#268A90', '#3A9F9F', '#6FC4B6'][i]} strokeWidth={w} strokeLinejoin="round" />)}
      <path d={coast} fill={SAND} stroke={FOAM} strokeWidth="12" strokeLinejoin="round" />
      <g clipPath="url(#hr-coast)"><path d={coast} fill={LEAF} /><path d={layer(430, 480, 330, 1)} fill={WOODS} opacity=".55" /><path d={layer(1120, 300, 190, 2)} fill={WOODS} opacity=".5" /><path d={layer(1010, 850, 130, 4)} fill={WOODS} opacity=".4" /><path d={coast} fill="none" stroke={SAND} strokeWidth="44" /></g>
      {[[270, '#8E6040'], [226, ROCK], [180, '#653A2D'], [136, '#522D27']].map(([r, fill], i) => <path key={i} d={layer(758, 505, r as number, 2 + i * 0.5)} fill={fill as string} stroke="#00000030" strokeWidth="4" />)}
      <path d={RIVER} fill="none" stroke="#6B4A36" strokeWidth="92" strokeLinecap="round" /><path d={RIVER} fill="none" stroke="#3A9F9F" strokeWidth="66" strokeLinecap="round" /><path d={RIVER} fill="none" stroke={FOAM} strokeWidth="4" strokeDasharray="26 34" opacity=".7" />
      <path d="M1216 706 L1262 660 L1204 716 L1252 800Z" fill="#3A9F9F" />
      {BUSHES.map((b, i) => <g key={i} transform={\`translate(\${b.x} \${b.y})\`}><Bush k={b.k} /></g>)}
      {[56, 46].map((w, i) => LINKS.map(([a, b]) => <path key={\`\${w}-\${a.id}-\${b.id}\`} d={\`M\${a.x} \${a.y}L\${b.x} \${b.y}\`} stroke={i ? '#E2BE80' : '#7A5533'} strokeWidth={w} strokeLinecap="round" />))}
      {SPOTS.filter((s) => s.kind === 'cave').map((s) => WAYS[s.id]!.map((j) => <path key={s.id} d={\`M\${s.x} \${s.y}L\${SPOTS[j]!.x} \${SPOTS[j]!.y}\`} stroke="#E2BE80" strokeWidth="26" strokeLinecap="round" />))}
      {SPOTS.filter((s) => s.pit && s.pit !== 'W').map((p) => { const c = SPOTS.find((s) => s.chip === p.pit)!; return <path key={p.id} d={\`M\${p.x} \${p.y}L\${c.x} \${c.y}\`} stroke={CREAM} strokeWidth="5" strokeDasharray="2 12" strokeLinecap="round" /> })}
      {SPOTS.map((s) => <g key={s.id} transform={\`translate(\${s.x} \${s.y})\`}>{
        s.kind === 'trail' ? (s.dark ? <><circle r="19" fill={NIGHT} stroke={SUN} strokeWidth="2.5" /><rect x="-6.5" y="-9.5" width="13" height="19" rx="2.5" fill={SUN} transform="rotate(10)" /></> : <><circle r="18" fill={CREAM} stroke="#9A6E40" strokeWidth="2.5" />{s.chip && <path d="M-10 7 L-7 -7 L3 -10 L11 -1 L7 9Z" fill={LAVA} stroke="#7C2318" strokeWidth="2" />}</>)
        : s.kind === 'cave' ? <Cave n={s.cave!} /> : s.kind === 'pit' ? <Pit /> : s.kind === 'bridge' ? <Plank turn={s.turn} />
        : s.kind === 'step' ? <g><path d="M-38 26 H38 L28 -14 H-28Z" fill="#B9AD99" stroke="#5F5548" strokeWidth="3" /><path d="M-33 8 H33 M-30 -4 H30" stroke="#5F5548" strokeWidth="2.5" />{[-23, 23].map((x) => <rect key={x} x={x - 7} y="-44" width="14" height="36" fill="#D4C9B4" stroke="#5F5548" strokeWidth="3" />)}<path d="M-36 -42 H8 L14 -50 L36 -40" stroke="#5F5548" strokeWidth="9" fill="none" /></g>
        : s.kind === 'summit' ? <><path d="M-30 20 L-24 -14 L0 -26 L26 -12 L30 20Z" fill="#3A2220" stroke={SUN} strokeWidth="3" /><ellipse cy="2" rx="17" ry="10" fill={SUN} /></>
        : s.kind === 'start' ? <Wreck /> : s.kind === 'dock' ? <g>{[-22, 0, 22].map((y) => <rect key={y} x="-34" y={y - 9} width="68" height="18" rx="3" fill={y ? '#A56F41' : '#B98250'} stroke="#5A3A22" strokeWidth="2" />)}<path d="M-28 34 V52 M28 34 V52" stroke="#5A3A22" strokeWidth="7" /></g>
        : <path d="M-34 0 q11 -12 22 0 t22 0 t22 0 M-26 16 q11 -12 22 0 t22 0" stroke={FOAM} strokeWidth="5" fill="none" strokeLinecap="round" />
      }</g>)}
    </g>
  )
}
export const IslandDefs = () => <clipPath id="hr-coast"><path d={blob(COAST)} /></clipPath>

const ART: Record<Card, { fill: string; draw: React.ReactNode }> = {
  fireball: { fill: '#B5301C', draw: <Boulder r={27} /> },
  fake: { fill: '#5B6A78', draw: <g><Gem r={25} /><path d="M-24 20 L24 -22" stroke="#B5301C" strokeWidth="7" strokeLinecap="round" /></g> },
  cancel: { fill: '#46303A', draw: <path d="M-19 -19 L19 19 M19 -19 L-19 19" stroke={CREAM} strokeWidth="11" strokeLinecap="round" /> },
  talisman: { fill: '#6A4FA0', draw: <g><path d="M-22 -22 H22 V4 Q20 22 0 30 Q-20 22 -22 4Z" fill={SUN} stroke={NIGHT} strokeWidth="3" /><path d="M0 -14 V18 M-13 0 H13" stroke="#6A4FA0" strokeWidth="6" strokeLinecap="round" /></g> },
  reroll: { fill: '#1F7C84', draw: <g><rect x="-15" y="-15" width="30" height="30" rx="6" fill={CREAM} /><circle r="4" fill={NIGHT} /><circle cx="-8" cy="-8" r="3" fill={NIGHT} /><circle cx="8" cy="8" r="3" fill={NIGHT} /><path d="M-25 8 A27 27 0 0 1 14 -24 M25 -8 A27 27 0 0 1 -14 24" stroke={SUN} strokeWidth="5" fill="none" strokeLinecap="round" /></g> },
  again: { fill: '#3F7A44', draw: <g><path d="M-22 6 A22 22 0 1 1 0 24" stroke={CREAM} strokeWidth="8" fill="none" strokeLinecap="round" /><path d="M-34 -4 L-22 14 L-10 -2Z" fill={CREAM} /><text y="9" textAnchor="middle" fontSize="23" fontWeight="800" fill={SUN} fontFamily="var(--font-display)">+1</text></g> },
  take: { fill: '#8A4B7A', draw: <g><rect x="-22" y="-20" width="26" height="36" rx="4" fill={CREAM} transform="rotate(-12)" /><path d="M2 2 H28 M18 -9 L29 2 L18 13" stroke={SUN} strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g> },
  ahead4: { fill: '#C26A1C', draw: null }, ahead5: { fill: '#C26A1C', draw: null }, ahead6: { fill: '#C26A1C', draw: null },
  back1: { fill: '#3B5D8C', draw: null }, back2: { fill: '#3B5D8C', draw: null }, back3: { fill: '#3B5D8C', draw: null },
  double: { fill: '#9A7A1A', draw: <text y="13" textAnchor="middle" fontSize="36" fontWeight="800" fill={CREAM} fontFamily="var(--font-display)">x2</text> },
}
/** A card, 76 x 104, centred on 0,0. */
export function CardFace({ card }: { card: Card }) {
  const { fill, draw } = ART[card], n = card.at(-1), on = card.startsWith('ahead')
  return <g><rect x="-38" y="-52" width="76" height="104" rx="9" fill={CREAM} stroke={NIGHT} strokeWidth="2" /><rect x="-32" y="-46" width="64" height="92" rx="5" fill={fill} /><circle r="44" cy="62" fill="#ffffff14" />{draw ? <g transform="scale(.92)">{draw}</g> : <g><text y="6" textAnchor="middle" fontSize="38" fontWeight="800" fill={CREAM} fontFamily="var(--font-display)">{n}</text><path d={on ? 'M-18 26 H14 M4 16 L16 26 L4 36' : 'M18 26 H-14 M-4 16 L-16 26 L-4 36'} stroke={SUN} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>}</g>
}
`;export{e as default};