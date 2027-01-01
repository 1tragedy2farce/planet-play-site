var e=`export const N = 20
export type Cell = [number, number]
/** The 21 shapes, smallest first, each drawn as rows of text. */
const DRAWN = [
  'X', 'XX', 'XXX', 'XX/X.', 'XXXX', 'XXX/X..', 'XXX/.X.', 'XX/XX', 'XX./.XX',
  'XXXXX', 'XXXX/X...', 'XXXX/.X..', 'XXX./..XX', 'XXX/XX.', 'XXX/X.X', 'XXX/X../X..', 'XXX/.X./.X.', 'XX./.XX/.X.', '.X./XXX/.X.', 'XX./.X./.XX', 'XX./.XX/..X',
]
export const NAMES = ['one', 'two', 'straight three', 'corner three', 'straight four', 'L of four', 'T of four', 'square', 'step of four', 'straight five', 'L of five', 'Y', 'long step', 'P', 'U', 'V', 'T of five', 'F', 'plus', 'Z', 'W']
const cellsOf = (d: string): Cell[] => d.split('/').flatMap((row, y) => [...row].flatMap((c, x): Cell[] => (c === 'X' ? [[x, y]] : [])))
const settle = (cells: Cell[]): Cell[] => {
  const [mx, my] = [Math.min(...cells.map((c) => c[0])), Math.min(...cells.map((c) => c[1]))]
  return cells.map(([x, y]): Cell => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0])
}
export const turned = (cells: Cell[]) => settle(cells.map(([x, y]): Cell => [-y, x]))
export const flipped = (cells: Cell[]) => settle(cells.map(([x, y]): Cell => [-x, y]))
export const key = (cells: Cell[]) => cells.join(';')
/** Every different way a piece can lie: up to eight. */
export const PIECES: Cell[][][] = DRAWN.map((d) => {
  const all: Cell[][] = []
  let c = settle(cellsOf(d))
  for (let f = 0; f < 2; f++) { for (let r = 0; r < 4; r++) { if (!all.some((a) => key(a) === key(c))) all.push(c); c = turned(c) } c = flipped(c) }
  return all
})
export const SIZE = PIECES.map((p) => p[0]!.length)
/** The number of the way a piece lies after a quarter turn or a flip. */
export const after = (piece: number, way: number, how: 'turn' | 'flip') => { const k = key((how === 'turn' ? turned : flipped)(PIECES[piece]![way]!)); return PIECES[piece]!.findIndex((p) => key(p) === k) }

const CORNERS = [0, N - 1, N * (N - 1), N * N - 1]
const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < N && y < N
const EDGES: Cell[] = [[1, 0], [-1, 0], [0, 1], [0, -1]]
const DIAGONALS: Cell[] = [[1, 1], [-1, 1], [1, -1], [-1, -1]]
/** The board squares a placement covers, or null when part of it hangs over the edge. */
export function covers(piece: number, way: number, cell: number): number[] | null {
  const shape = PIECES[piece]?.[way]
  if (!shape || cell < 0 || cell >= N * N) return null
  const [ox, oy] = [cell % N, Math.floor(cell / N)]
  return shape.every(([x, y]) => inside(ox + x, oy + y)) ? shape.map(([x, y]) => (oy + y) * N + ox + x) : null
}
const near = (grid: readonly number[], cell: number, colour: number, dirs: Cell[]) => dirs.some(([dx, dy]) => { const [x, y] = [(cell % N) + dx, Math.floor(cell / N) + dy]; return inside(x, y) && grid[y * N + x] === colour })
/** Squares from which a colour may grow: free, touching its own pieces at a corner but never along an edge. */
export function buds(grid: readonly number[], colour: number): number[] {
  if (!grid.includes(colour)) return CORNERS.filter((c) => grid[c]! < 0)
  return grid.flatMap((g, c) => (g < 0 && near(grid, c, colour, DIAGONALS) && !near(grid, c, colour, EDGES) ? [c] : []))
}
export type Fault = 'edge' | 'taken' | 'side' | 'corner'
export function fault(grid: readonly number[], colour: number, piece: number, way: number, cell: number): Fault | null {
  const cells = covers(piece, way, cell)
  if (!cells) return 'edge'
  if (cells.some((c) => grid[c]! >= 0)) return 'taken'
  if (cells.some((c) => near(grid, c, colour, EDGES))) return 'side'
  const first = !grid.includes(colour)
  return cells.some((c) => (first ? CORNERS.includes(c) : near(grid, c, colour, DIAGONALS))) ? null : 'corner'
}
export interface Spot { piece: number; way: number; cell: number }
/** Every way a colour can place one piece. With \`one\`, stops at the first. */
export function spots(grid: readonly number[], colour: number, piece: number, from = buds(grid, colour), one = false): Spot[] {
  const seen = new Set<number>()
  const out: Spot[] = []
  for (const bud of from) for (let way = 0; way < PIECES[piece]!.length; way++) for (const [x, y] of PIECES[piece]![way]!) {
    const [ox, oy] = [(bud % N) - x, Math.floor(bud / N) - y]
    if (ox < 0 || oy < 0) continue
    const cell = oy * N + ox
    const k = way * 1000 + cell
    if (seen.has(k)) continue
    seen.add(k)
    if (fault(grid, colour, piece, way, cell)) continue
    out.push({ piece, way, cell })
    if (one) return out
  }
  return out
}
`;export{e as default};