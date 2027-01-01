var e=`import { memo } from 'react'
import { N, PIECES } from './pieces'

export const STRAW = '#E8A33D'
export const LEAF = '#4F7A3A'
export const CREAM = '#FBF3DE'
export const NIGHT = '#23371F'
export const SOIL = '#6B4A2F'
/** Blue, yellow, red, green: the bed, its edge and the plant. */
export const BEDS: [string, string, string][] = [['#2c61b4', '#173c78', '#bcd6ff'], ['#eab022', '#94690a', '#fff3b8'], ['#c2352a', '#741810', '#ffc9ba'], ['#3f9142', '#1d5622', '#d3f3a4']]
export const FLOWERS = ['cornflowers', 'sunflowers', 'tulips', 'cabbages'] as const

/** One plant in a 40 x 40 box centred on 0,0. Each colour is a different plant. */
export const Plant = memo(({ c }: { c: number }) => {
  const [, edge, bloom] = BEDS[c]!
  if (c === 0) return <g>{Array.from({ length: 8 }, (_, i) => <path key={i} d="M0 -3 L-5 -15 L0 -12 L5 -15Z" transform={\`rotate(\${i * 45})\`} fill={bloom} />)}<circle r="4" fill={edge} /></g>
  if (c === 1) return <g><circle r="14" fill={bloom} strokeDasharray="4 2.300" stroke={bloom} strokeWidth="5" /><circle r="8" fill="#6a3b12" /></g>
  if (c === 2) return <g><path d="M-10 -12 L-4 -5 L0 -14 L4 -5 L10 -12 V0 A10 9 0 0 1 -10 0Z" fill={bloom} /><path d="M0 8 V16 M0 15 Q-8 14 -10 8 M0 15 Q8 14 10 8" stroke={edge} strokeWidth="3.500" fill="none" strokeLinecap="round" /></g>
  return <g><path d="M0 -15 Q9 -17 12 -8 Q18 0 12 8 Q9 17 0 15 Q-9 17 -12 8 Q-18 0 -12 -8 Q-9 -17 0 -15Z" fill={bloom} /><path d="M0 14 V-6 M0 8 L-9 1 M0 8 L9 1 M0 0 L-6 -6 M0 0 L6 -6" stroke={edge} strokeWidth="2.600" fill="none" strokeLinecap="round" /></g>
})
/** Squares of one colour on a grid of 40 x 40 cells. Neighbours are joined, because a colour never touches itself along an edge. */
export function Beds({ cells, c, has, plants = true }: { cells: readonly (readonly [number, number])[]; c: number; has: (x: number, y: number) => boolean; plants?: boolean }) {
  const [bed, edge] = BEDS[c]!
  const layer = (fill: string, inset: number, drop: number) => cells.map(([x, y]) => { const [r, d] = [has(x + 1, y) ? 0 : inset, has(x, y + 1) ? 0 : inset]; const [l, t] = [has(x - 1, y) ? 0 : inset, has(x, y - 1) ? 0 : inset]; return <rect key={\`\${x},\${y}\`} x={x * 40 + l} y={y * 40 + t + drop} width={40 - l - r + (r ? 0 : 0.6)} height={40 - t - d + (d ? 0 : 0.6)} rx={plants ? 5 : 3} fill={fill} /> })
  // Square off the rounded corners where two cells meet.
  const seams = cells.flatMap(([x, y]) => [has(x + 1, y) && <rect key={\`h\${x},\${y}\`} x={x * 40 + 30} y={y * 40 + (has(x, y - 1) && has(x + 1, y - 1) ? -6 : 5)} width="20" height={has(x, y - 1) && has(x + 1, y - 1) ? 41 : 30} fill={bed} />, has(x, y + 1) && <rect key={\`v\${x},\${y}\`} x={x * 40 + 5} y={y * 40 + 30} width="30" height="20" fill={bed} />])
  return <g>{layer(edge, 1, 2)}{layer(bed, 3, 0)}{seams}{plants && cells.map(([x, y]) => <g key={\`p\${x},\${y}\`} transform={\`translate(\${x * 40 + 20} \${y * 40 + 20}) scale(.92)\`}><Plant c={c} /></g>)}</g>
}
/** A piece by itself, its top left corner at 0,0. */
export const Piece = ({ piece, way = 0, c, plants }: { piece: number; way?: number; c: number; plants?: boolean }) => { const shape = PIECES[piece]![way]!; return <Beds cells={shape} c={c} has={(x, y) => shape.some((s) => s[0] === x && s[1] === y)} {...(plants === undefined ? {} : { plants })} /> }
/** The whole garden, 800 x 800. */
export const Garden = memo(({ grid }: { grid: readonly number[] }) => (
  <g>
    <rect width={N * 40} height={N * 40} fill={SOIL} />
    <path d={Array.from({ length: N + 1 }, (_, i) => \`M\${i * 40} 0 V\${N * 40} M0 \${i * 40} H\${N * 40}\`).join(' ')} stroke="#8a6342" strokeWidth="2.500" />
    {[0, 1, 2, 3].map((c) => <Beds key={c} c={c} cells={grid.flatMap((g, i): [number, number][] => (g === c ? [[i % N, Math.floor(i / N)]] : []))} has={(x, y) => x >= 0 && y >= 0 && x < N && y < N && grid[y * N + x] === c} />)}
  </g>
))
`;export{e as default};