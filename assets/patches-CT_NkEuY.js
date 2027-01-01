var e=`/** The 33 patches: price in buttons, time, button income, and the shape row by row. The first one is the smallest, where the neutral token starts. */
export interface Patch { cost: number; time: number; income: number; shape: string[] }
export const PATCHES: Patch[] = \`2 1 0 XX
2 2 0 XXX
3 3 1 XXXX
7 1 1 XXXXX
1 3 0 XX/X.
3 1 0 XX/X.
6 5 2 XX/XX
4 2 1 XXX/X..
4 6 2 XXX/X..
2 2 0 XXX/.X.
3 2 1 XX./.XX
7 6 3 XX./.XX
2 2 0 XXX/XX.
10 3 2 XXXX/X...
3 4 1 XXXX/.X..
2 3 1 XXX./..XX
1 2 0 XXX/X.X
5 5 2 XXX/.X./.X.
10 4 3 XX./.XX/..X
5 4 2 .X./XXX/.X.
8 6 3 XX./XXX/..X
7 4 2 XXXX/.XX.
5 3 1 XXXX/.XX.
10 5 3 XXXX/XX..
1 5 1 XXXX/X..X
3 6 2 .X./XXX/X.X
4 2 0 XXX./.XXX
1 2 0 X.../XXXX/...X
2 1 0 .X../XXXX/..X.
1 4 1 ..X../XXXXX/..X..
7 2 2 XXX/.X./.X./.X.
0 3 1 .X./XXX/.X./.X.
2 3 0 XXX/.X./XXX\`.split('\\n').map((l) => { const [cost, time, income, shape] = l.split(' '); return { cost: +cost!, time: +time!, income: +income!, shape: shape!.split('/') } })
export type Spot = readonly [number, number]
const cellsOf = (shape: string[]): Spot[] => shape.flatMap((row, y) => [...row].flatMap((c, x): Spot[] => (c === 'X' ? [[x, y]] : [])))
const settle = (l: Spot[]): Spot[] => { const x0 = Math.min(...l.map((c) => c[0])), y0 = Math.min(...l.map((c) => c[1])); return l.map(([x, y]): Spot => [x - x0, y - y0]).sort((a, b) => a[1] - b[1] || a[0] - b[0]) }
/** Cells of a patch after \`turn\` quarter turns clockwise, mirrored first if \`flip\`. The top left of the box is 0,0. */
export function laid(patch: number, turn: number, flip: boolean): Spot[] {
  let l = cellsOf(PATCHES[patch]!.shape)
  if (flip) l = l.map(([x, y]): Spot => [-x, y])
  for (let i = 0; i < turn; i++) l = l.map(([x, y]): Spot => [-y, x])
  return settle(l)
}
/** The ways to hold a patch that really look different. */
export const FACES: { turn: number; flip: boolean; cells: Spot[] }[][] = PATCHES.map((_, i) => { const seen = new Set<string>(); return [false, true].flatMap((flip) => [0, 1, 2, 3].flatMap((turn) => { const cells = laid(i, turn, flip), key = cells.join(' '); if (seen.has(key)) return []; seen.add(key); return [{ turn, flip, cells }] })) })
`;export{e as default};