var e=`import type { ReactNode } from 'react'
import { CENTER, colourAt, DROP, FLOOR, MARKER, SIZE, type Public, type Studio } from './engine'

export const CLAY = '#C4623A'
export const TEAL = '#2E7C78'
export const PLASTER = '#F6EDDA'
export const GROUT = '#D9C9A8'
export const INK = '#33201f'
const FILLS = ['#2F8F94', '#EDB23C', '#C9562F', '#7A4A86', '#FBF6E9']
const LINES = ['#BFE6E2', '#8a5a10', '#F9D9B8', '#E7C9EE', '#6d8f9c']
/** One tile, 40 across, with its corner at 0,0. Every glaze has a picture of its own. */
export function Tile({ glaze, ghost }: { glaze: number; ghost?: boolean }) {
  const c = LINES[glaze]!
  return (
    <g opacity={ghost ? 0.26 : 1} strokeLinecap="round" strokeLinejoin="round">
      <rect x="1.5" y="1.5" width="37" height="37" rx="4.5" fill={FILLS[glaze]} stroke={INK} strokeWidth={ghost ? 1 : 2.2} />
      {!ghost && <path d="M5 9 Q5 5 9 5 H30" fill="none" stroke="#fff" strokeWidth="2.4" opacity=".55" />}
      {glaze === 0 && <path d="M7 15 q6.5 -7 13 0 t13 0 M7 23 q6.5 -7 13 0 t13 0 M7 31 q6.5 -7 13 0 t13 0" fill="none" stroke={c} strokeWidth="3" />}
      {glaze === 1 && <path d="M20 8 L23.5 16.5 L32 20 L23.5 23.5 L20 32 L16.5 23.5 L8 20 L16.5 16.5Z" fill={c} />}
      {glaze === 2 && <><path d="M20 7 L33 20 L20 33 L7 20Z" fill="none" stroke={c} strokeWidth="3" /><path d="M20 15 L25 20 L20 25 L15 20Z" fill={c} /></>}
      {glaze === 3 && <>{[0, 90, 180, 270].map((r) => <ellipse key={r} cx="20" cy="12.5" rx="4.8" ry="6.6" transform={\`rotate(\${r} 20 20)\`} fill={c} />)}<circle cx="20" cy="20" r="3.4" fill="#EDB23C" /></>}
      {glaze === 4 && <><circle cx="20" cy="20" r="10" fill="none" stroke={c} strokeWidth="3" /><circle cx="20" cy="20" r="3.2" fill={c} />{[[9, 9], [31, 9], [9, 31], [31, 31]].map(([x, y]) => <circle key={\`\${x}\${y}\`} cx={x} cy={y} r="2.2" fill={c} />)}</>}
    </g>
  )
}
/** The starting player marker: a brush with "1st" on it. */
export const First = () => <g><rect x="1.5" y="1.5" width="37" height="37" rx="18" fill={INK} stroke={PLASTER} strokeWidth="2.5" /><text x="20" y="27" textAnchor="middle" fontSize="19" fontWeight="800" fill={PLASTER}>1st</text></g>
const Slot = ({ dark }: { dark?: boolean }) => <rect x="2.5" y="2.5" width="35" height="35" rx="4" fill={dark ? '#0000001c' : '#ffffff70'} stroke="#a98f6b" strokeWidth="1.6" strokeDasharray="5 4" />
/** A workshop tray with four tiles, 116 across. */
export function Tray({ tiles, hot }: { tiles: number[]; hot?: boolean }) {
  return <g><rect x="3" y="7" width="110" height="110" rx="22" fill="#000" opacity=".28" /><rect width="112" height="112" rx="22" fill={tiles.length ? '#8a5638' : '#8a563855'} stroke={hot ? '#FFE08A' : INK} strokeWidth={hot ? 6 : 3} /><rect x="9" y="9" width="94" height="94" rx="14" fill="none" stroke="#c08a62" strokeWidth="2.5" strokeDasharray="9 7" opacity={tiles.length ? 1 : 0.4} />{tiles.map((t, i) => <g key={i} transform={\`translate(\${15 + (i % 2) * 42} \${15 + Math.floor(i / 2) * 42})\`}><Tile glaze={t} /></g>)}</g>
}
/** The measure of one player's board: 40 for each tile, 460 wide and 280 high. */
export const BENCH = { w: 460, h: 282 }
const L = 8, WALL = 244
/** Pattern lines, wall and floor line. \`extra\` draws on top, for the phone. */
export function Bench({ b, plain, fresh, extra }: { b: Studio; plain: boolean; fresh?: { row: number; col: number; points: number }[]; extra?: ReactNode }) {
  return (
    <g>
      <rect width={BENCH.w} height={BENCH.h} rx="14" fill={GROUT} stroke={INK} strokeWidth="3" /><rect x={WALL - 6} y="6" width="212" height="212" rx="8" fill={PLASTER} stroke="#a98f6b" strokeWidth="2" />
      {b.lines.map((l, r) => Array.from({ length: r + 1 }, (_, k) => <g key={\`\${r}\${k}\`} transform={\`translate(\${L + (SIZE - 1 - k) * 41.5} \${10 + r * 41})\`}>{k < l.n ? <Tile glaze={l.glaze!} /> : <Slot />}</g>))}
      {b.lines.map((_, r) => <path key={r} d={\`M\${L + 212} \${22 + r * 41} l9 8 l-9 8\`} fill="none" stroke={CLAY} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />)}
      {b.wall.map((row, r) => row.map((g, c) => { const f = fresh?.find((x) => x.row === r && x.col === c); return <g key={\`\${r}\${c}\`} transform={\`translate(\${WALL + c * 40} \${12 + r * 40})\`}>{g !== null ? <g className={f ? 'pop' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><Tile glaze={g} /></g> : plain ? <Slot /> : <Tile glaze={colourAt(r, c)} ghost />}{f && <g transform="translate(34 6)"><circle r="11" fill={INK} stroke="#fff" strokeWidth="1.5" /><text y="5.5" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">{f.points}</text></g>}</g> }))}
      {FLOOR.map((n, i) => <g key={i} transform={\`translate(\${L + i * 41.5} 228)\`}>{b.floor[i] === undefined ? <><Slot dark /><text x="20" y="27" textAnchor="middle" fontSize="19" fontWeight="700" fill="#8d4a2b">−{n}</text></> : <>{b.floor[i] === MARKER ? <First /> : <Tile glaze={b.floor[i]!} />}<g transform="translate(20 42)"><rect x="-13" y="-8" width="26" height="15" rx="7" fill={INK} /><text y="4" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">−{n}</text></g></>}</g>)}
      {extra}
    </g>
  )
}
export const rowBox = (r: number) => (r === DROP ? { x: 4, y: 224, w: 298, h: 54 } : { x: L + (SIZE - 1 - r) * 41.5 - 2, y: 8 + r * 41, w: (r + 1) * 41.5 + 2, h: 43 })
export const wallBox = (r: number, c: number) => ({ x: WALL + c * 40, y: 12 + r * 40, w: 40, h: 40 })
export const minus = (floor: number[]) => floor.reduce((n, _, i) => n + FLOOR[i]!, 0)
/** All the piles that can be taken from, with the center first. */
export const piles = (b: Public) => [{ from: CENTER, tiles: b.center }, ...b.displays.map((tiles, from) => ({ from, tiles }))]
`;export{e as default};