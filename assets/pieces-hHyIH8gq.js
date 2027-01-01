var e=`import type { ReactNode } from 'react'
import { BUILDINGS, type Good, type Job, type Role, type Tile } from './town'

export const INK = '#0B2C36', NIGHT = '#07212A', SEA = '#1E8F98', LAGOON = '#7FD3C6', PLASTER = '#FFF3DC', CORAL = '#F0795A', SAND = '#F7DDA6', SUN = '#FFC94A', HIBISCUS = '#D93A6B', WOOD = '#9A5F35'
export const PAINT: Record<Good, string> = { corn: '#F5C338', indigo: '#4A62C9', sugar: '#F6F1E6', tobacco: '#B98443', coffee: '#5E3A2C' }
const LEAFY: Record<Tile, string> = { corn: '#F8DC83', indigo: '#A9B8EC', sugar: '#CFE8C4', tobacco: '#E0BE8B', coffee: '#A9C39A', quarry: '#C6C3BC' }
const CROP: Record<Tile, ReactNode> = {
  corn: <><path d="M0 -17 Q10 -10 8 6 Q4 15 0 16 Q-4 15 -8 6 Q-10 -10 0 -17Z" fill="#F5C338" /><path d="M-4 -8 H4 M-6 0 H6 M-5 8 H5 M0 -14 V14" strokeWidth="1.500" /><path d="M-8 2 Q-18 8 -14 18 Q-4 18 0 16 M8 2 Q18 8 14 18 Q4 18 0 16" fill="#5E9E4A" /></>,
  indigo: <><path d="M0 18 V-6" strokeWidth="3" /><path d="M0 6 Q-16 6 -16 -6 Q-2 -6 0 6Z M0 6 Q16 6 16 -6 Q2 -6 0 6Z" fill="#5E9E4A" /><circle cy="-10" r="5.500" fill="#4A62C9" /><circle cx="-8" cy="-14" r="4.500" fill="#4A62C9" /><circle cx="8" cy="-14" r="4.500" fill="#4A62C9" /></>,
  sugar: <><path d="M-9 18 V-10 M0 18 V-16 M9 18 V-8" stroke={INK} strokeWidth="8" /><path d="M-9 18 V-10 M0 18 V-16 M9 18 V-8" stroke="#8CC46B" strokeWidth="4.500" /><path d="M-12 6 H-6 M-3 0 H3 M6 8 H12 M-12 -4 H-6" strokeWidth="2" /><path d="M0 -16 Q8 -22 14 -16 M-9 -10 Q-18 -18 -20 -8" fill="none" stroke="#5E9E4A" strokeWidth="3.500" /></>,
  tobacco: <><path d="M0 18 Q-19 4 -11 -12 Q-4 -18 0 -20 Q4 -18 11 -12 Q19 4 0 18Z" fill="#B98443" /><path d="M0 18 V-14 M0 6 L-8 -1 M0 6 L8 -1 M0 -3 L-6 -9 M0 -3 L6 -9" fill="none" strokeWidth="2" /></>,
  coffee: <><ellipse rx="11" ry="16" fill="#6B4231" transform="rotate(28)" /><path d="M7 -13 Q-5 -3 2 2 T-7 13" fill="none" stroke={SAND} strokeWidth="3" /></>,
  quarry: <><path d="M-17 13 L-13 -7 L-2 -15 L12 -9 L17 13Z" fill="#8F9399" /><path d="M-13 -7 L-3 0 L12 -9 M-3 0 L-5 13" fill="none" strokeWidth="2" /></>,
}
export const Crop = ({ of, s = 1 }: { of: Tile; s?: number }) => <g transform={\`scale(\${s})\`} stroke={INK} strokeWidth="2.500" strokeLinejoin="round" strokeLinecap="round">{CROP[of]}</g>
/** One barrel of goods, 34 wide and 40 high, centred on 0,0. */
export const Barrel = ({ of, s = 1 }: { of: Good; s?: number }) => <g transform={\`scale(\${s})\`} stroke={INK} strokeWidth="2.500" strokeLinejoin="round"><path d="M-13 -19 H13 Q20 0 13 19 H-13 Q-20 0 -13 -19Z" fill={PAINT[of]} /><path d="M-15.500 -10 H15.500 M-15.500 10 H15.500" stroke={of === 'coffee' ? '#C99B77' : WOOD} strokeWidth="3.500" /><circle r="8.500" fill={PLASTER} strokeWidth="1.500" /><Crop of={of} s={0.36} /></g>
export const Doubloon = ({ s = 1, n }: { s?: number; n?: number | string }) => <g transform={\`scale(\${s})\`}><circle r="16" fill={SUN} stroke={INK} strokeWidth="2.500" /><circle r="11.500" fill="none" stroke="#B07A12" strokeWidth="1.500" />{n === undefined ? <path d="M0 -7 L5 0 L0 7 L-5 0Z" fill="#B07A12" /> : <text y="6.500" textAnchor="middle" fontSize="18" fontWeight="800" fill={INK}>{n}</text>}</g>
/** A colonist: a small round head in a straw hat. */
export const Colonist = ({ s = 1 }: { s?: number }) => <g transform={\`scale(\${s})\`} stroke={INK} strokeWidth="2" strokeLinejoin="round"><circle cy="2" r="8.500" fill="#B9774A" /><path d="M-13 -2 Q0 -8 13 -2 Q0 2 -13 -2Z M-7 -4 Q-6 -13 0 -13 Q6 -13 7 -4Z" fill={SUN} /></g>
export const Chip = ({ s = 1 }: { s?: number }) => <g transform={\`scale(\${s})\`}><path d="M0 -16 L14 -8 V8 L0 16 L-14 8 V-8Z" fill={HIBISCUS} stroke={INK} strokeWidth="2.500" strokeLinejoin="round" /><path d="M0 -7 L2 -2 L7 -2 L3 1.500 L4.500 7 L0 3.800 L-4.500 7 L-3 1.500 L-7 -2 L-2 -2Z" fill={PLASTER} /></g>
const JOB: Record<Job, ReactNode> = {
  stall: <><path d="M-15 -8 H15 L18 2 H-18Z" fill={CORAL} /><path d="M-13 2 V15 M13 2 V15 M-15 9 H15" /></>, homestead: <><path d="M-15 0 L0 -14 L15 0 V14 H-15Z" fill={SAND} /><path d="M0 14 V2 M0 6 Q-8 4 -7 -2 M0 6 Q8 4 7 -2" stroke="#3D7E3A" strokeWidth="3" fill="none" /></>,
  stonecutter: <><path d="M-12 15 L6 -6" strokeWidth="5" stroke={WOOD} /><path d="M-6 -12 L6 -18 L18 -4 L10 3Z" fill="#9BA0A6" /></>, shed: <><path d="M-15 -11 H15 V14 H-15Z" fill={WOOD} /><path d="M-15 -11 L15 14 M15 -11 L-15 14" stroke={SAND} strokeWidth="2.500" /></>,
  lodge: <><path d="M-17 -8 V14 M17 2 V14 M-17 8 H17" strokeWidth="4" /><path d="M-13 0 H17 V8 H-17 V0Z" fill={CORAL} /><circle cx="-10" cy="-3" r="5" fill={PLASTER} /></>, broker: <><path d="M0 -15 V14 M-8 14 H8 M-14 -10 H14" strokeWidth="3" /><path d="M-20 3 L-14 -10 L-8 3 Q-14 9 -20 3Z M8 3 L14 -10 L20 3 Q14 9 8 3Z" fill={SUN} /></>,
  arcade: <><path d="M-18 14 V-12 H18 V14 H11 V2 A5 5 0 0 0 2 2 V14 H-2 V2 A5 5 0 0 0 -11 2 V14Z" fill={CORAL} /></>, granary: <><path d="M-6 -10 Q-18 2 -13 14 H13 Q18 2 6 -10Z" fill={SAND} /><path d="M-7 -15 L-5 -9 H5 L7 -15 M-6 -10 H6" strokeWidth="3" /></>,
  workshop: <>{Array.from({ length: 8 }, (_, i) => <path key={i} d="M-3.500 -10 L-3 -17 H3 L3.500 -10Z" transform={\`rotate(\${i * 45})\`} fill="#9BA0A6" />)}<circle r="11" fill="#9BA0A6" /><circle r="4.500" fill={PLASTER} /></>, school: <><path d="M0 -9 Q-9 -15 -18 -10 V11 Q-9 6 0 12 Q9 6 18 11 V-10 Q9 -15 0 -9Z" fill={PLASTER} /><path d="M0 -9 V12 M-13 -4 H-5 M-13 2 H-5 M5 -4 H13 M5 2 H13" strokeWidth="2" /></>,
  lighthouse: <><path d="M-7 15 L-4 -8 H4 L7 15Z" fill={PLASTER} /><path d="M-6 6 H6 M-5 -1 H5" stroke={CORAL} strokeWidth="4" /><path d="M-5 -8 V-14 H5 V-8Z" fill={SUN} /><path d="M9 -12 L19 -16 M9 -9 L19 -6 M-9 -12 L-19 -16 M-9 -9 L-19 -6" strokeWidth="2.500" /></>, boatyard: <><path d="M-18 4 H18 Q13 15 0 15 Q-13 15 -18 4Z" fill={WOOD} /><path d="M-2 4 V-17 L14 0 H-2 M-5 -12 L-15 0 H-5Z" fill={PLASTER} /></>,
  guild: <><path d="M-13 -14 H13 V2 Q13 11 0 16 Q-13 11 -13 2Z" fill={HIBISCUS} /><path d="M-8 7 L8 -9 M8 7 L-8 -9" stroke={SUN} strokeWidth="4" /></>, manor: <><path d="M-20 14 V-2 L-10 -11 L0 -2 L10 -11 L20 -2 V14Z" fill={CORAL} /><path d="M-4 14 V4 H4 V14Z" fill={INK} /></>, barracks: <><path d="M-15 15 V-9 H-9 V-4 H-3 V-9 H3 V-4 H9 V-9 H15 V15Z" fill="#B9BDB9" /><path d="M0 -9 V-19 L10 -15 L0 -12" fill={HIBISCUS} /></>,
  exchange: <><path d="M-14 13 V7 H14 V13Z M-11 6 V0 H15 V6Z M-15 -1 V-7 H11 V-1Z M-10 -8 V-14 H14 V-8Z" fill={SUN} /></>, assembly: <><path d="M-19 -4 L0 -16 L19 -4Z M-18 15 V11 H18 V15Z" fill={PLASTER} /><path d="M-12 -3 V10 M-4 -3 V10 M4 -3 V10 M12 -3 V10" strokeWidth="4" /></>,
}
export const Sign = ({ b, s = 1 }: { b: number; s?: number }) => { const x = BUILDINGS[b]!; return x.makes ? <Barrel of={x.makes} s={s * 0.88} /> : <g transform={\`scale(\${s})\`} stroke={INK} strokeWidth="2.500" strokeLinejoin="round" strokeLinecap="round" fill="none">{JOB[x.job!]}</g> }
const WALLS = ['#F7A98C', '#F9C99A', '#EE8FA3', '#A6D9C8', '#F4D27F', '#C6B5E6']
const wall = (b: number) => { const g = BUILDINGS[b]!.makes; return g ? { corn: '#F8DC83', indigo: '#B9C5F1', sugar: '#FBF7EE', tobacco: '#E8CDA4', coffee: '#CDAE97' }[g] : WALLS[b % WALLS.length]! }
/** The signature: a plastered front whose shutters stand open where somebody works. */
export function Front({ b, on, w, h }: { b: number; on: number; w: number; h: number }) {
  const x = BUILDINGS[b]!, k = x.circles, ws = Math.min(24, (w - 10) / k - 5), top = h * 0.17
  return (
    <g stroke={INK} strokeWidth="2.500" strokeLinejoin="round">
      <path d={x.large ? \`M2 \${h - 1} V\${top} H\${w * 0.3} L\${w / 2} 1 L\${w * 0.7} \${top} H\${w - 2} V\${h - 1}Z\` : \`M2 \${h - 1} V\${top} H\${w - 2} V\${h - 1}Z\`} fill={wall(b)} /><path d={x.large ? \`M0 \${top} H\${w * 0.28} M\${w * 0.72} \${top} H\${w}\` : \`M0 \${top + 1} L5 \${top - 8} H\${w - 5} L\${w} \${top + 1}Z\`} fill={CORAL} strokeWidth={x.large ? 6 : 2.5} />
      <g transform={\`translate(\${w / 2} \${top + (h - top) * 0.33})\`}><Sign b={b} s={Math.min(1, h / 78)} /></g>
      {Array.from({ length: k }, (_, i) => { const cx = w / 2 + (i - (k - 1) / 2) * (ws + 5), wh = (h - top) * 0.3, y = h - wh - 5; return i < on
        ? <g key={i} transform={\`translate(\${cx} \${y})\`}><rect x={-ws / 2} width={ws} height={wh} rx="3" fill="#FFE08A" /><g transform={\`translate(0 \${wh * 0.58})\`}><Colonist s={Math.min(0.82, wh / 23)} /></g></g>
        : <g key={i} transform={\`translate(\${cx} \${y})\`}><rect x={-ws / 2} width={ws} height={wh} rx="3" fill={SEA} /><path d={\`M0 0 V\${wh} M\${-ws / 2 + 3} \${wh * 0.35} H-2 M\${-ws / 2 + 3} \${wh * 0.68} H-2 M2 \${wh * 0.35} H\${ws / 2 - 3} M2 \${wh * 0.68} H\${ws / 2 - 3}\`} strokeWidth="1.800" /></g> })}
    </g>
  )
}
/** A plantation or quarry, with its colonist if there is one. */
export const Plot = ({ tile, on, w, h }: { tile: Tile; on: boolean; w: number; h: number }) => <g stroke={INK} strokeWidth="2.500"><rect x="1" y="1" width={w - 2} height={h - 2} rx="6" fill={LEAFY[tile]} /><g transform={\`translate(\${w / 2} \${h * 0.4}) scale(\${Math.min(w, h) / 56})\`}><Crop of={tile} /></g><g transform={\`translate(\${w - 13} \${h - 13})\`}>{on ? <Colonist s={0.95} /> : <circle r="8" fill="#ffffff88" strokeWidth="2" strokeDasharray="4 3" />}</g></g>
/** Where the buildings of a city stand: two rows of six, and a large one needs two spaces side by side. */
export function layCity(city: readonly { b: number }[]): { col: number; row: number; span: number }[] {
  const used = new Set<number>()
  return city.map(({ b }) => {
    const span = BUILDINGS[b]!.large ? 2 : 1
    for (let i = 0; i < 12; i++) if (!used.has(i) && (span === 1 || (i % 6 < 5 && !used.has(i + 1)))) { used.add(i); if (span === 2) used.add(i + 1); return { col: i % 6, row: Math.floor(i / 6), span } }
    return { col: 0, row: 0, span }
  })
}
const FACE: Record<Role, ReactNode> = {
  settler: <><path d="M0 18 V0" strokeWidth="4" /><path d="M0 4 Q-20 2 -18 -14 Q-2 -14 0 4Z M0 0 Q18 -4 16 -18 Q0 -18 0 0Z" fill="#5E9E4A" /><path d="M-14 18 H14" strokeWidth="4" /></>, mayor: <><path d="M-17 6 H17 L13 14 H-13Z" fill={WOOD} /><g transform="translate(-7 0)"><Colonist s={0.75} /></g><g transform="translate(8 0)"><Colonist s={0.75} /></g></>,
  builder: <><path d="M-10 16 L6 -4" stroke={WOOD} strokeWidth="6" /><path d="M-6 -8 L2 -16 L18 -2 L10 6Z" fill="#9BA0A6" /></>, craftsman: <Barrel of="sugar" s={0.85} />, trader: <><path d="M0 -15 V14 M-8 14 H8 M-14 -10 H14" strokeWidth="3" /><path d="M-20 3 L-14 -10 L-8 3 Q-14 9 -20 3Z M8 3 L14 -10 L20 3 Q14 9 8 3Z" fill={SUN} /></>,
  captain: <><circle cy="-11" r="4.500" fill={PLASTER} /><path d="M0 -6 V15 M-8 -2 H8 M-15 4 Q-13 16 0 16 Q13 16 15 4" fill="none" strokeWidth="4" /></>, prospector: <><path d="M-18 -4 H18 Q15 13 0 13 Q-15 13 -18 -4Z" fill="#9BA0A6" /><circle cx="-6" cy="-5" r="4.500" fill={SUN} /><circle cx="3" cy="-8" r="5.500" fill={SUN} /><circle cx="10" cy="-4" r="3.500" fill={SUN} /></>, prospector2: null,
}
export const RoleSign = ({ role, s = 1 }: { role: Role; s?: number }) => <g transform={\`scale(\${s})\`} stroke={INK} strokeWidth="2.500" strokeLinejoin="round" strokeLinecap="round" fill="none"><circle r="24" fill={PLASTER} />{FACE[role === 'prospector2' ? 'prospector' : role]}</g>
/** A cargo ship with a place for every barrel. */
export function Hull({ size, good, n, w = 330 }: { size: number; good: Good | null; n: number; w?: number }) {
  const step = (w - 62) / 8, len = size * step + 40
  return (
    <g strokeLinejoin="round" stroke={INK} strokeWidth="3">
      <path d={\`M0 8 H\${len} L\${len - 18} 40 Q\${len / 2} 46 18 40Z\`} fill={WOOD} /><path d={\`M6 19 H\${len - 8}\`} stroke={SAND} strokeWidth="3" /><path d={\`M\${len - 14} 8 V-18 L\${len + 14} -2 H\${len - 14}\`} fill={PLASTER} />
      {Array.from({ length: size }, (_, i) => <g key={i} transform={\`translate(\${22 + (i + 0.5) * step - 4} -5)\`}>{good && i < n ? <Barrel of={good} s={0.76} /> : <rect x="-12" y="-14" width="24" height="28" rx="6" fill={good ? '#ffffff30' : '#ffffff18'} stroke={PLASTER} strokeWidth="1.800" strokeDasharray="4 4" />}</g>)}
    </g>
  )
}
`;export{e as default};