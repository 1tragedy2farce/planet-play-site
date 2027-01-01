var e=`import { shuffle, type Rng } from '../../../shared/rng'

export const RES = ['brick', 'lumber', 'wool', 'grain', 'ore'] as const
export type Res = 0 | 1 | 2 | 3 | 4
export const DESERT = 5
/** Terrain by number: what it is called, in the order of RES, then the desert. */
export const TERRAIN = ['Hills', 'Forest', 'Pasture', 'Fields', 'Mountains', 'Desert']

/* A lattice: a hex spans two units across, and rows are three units apart. */
export interface Point { x: number; y: number }
const ROWS = [3, 4, 5, 4, 3]
export const HEXES: Point[] = ROWS.flatMap((n, r) => Array.from({ length: n }, (_, i) => ({ x: Math.abs(r - 2) + 2 * i, y: 3 * r })))
/** Corners of a hex: top, then clockwise. */
const CORNERS: Point[] = [{ x: 0, y: -2 }, { x: 1, y: -1 }, { x: 1, y: 1 }, { x: 0, y: 2 }, { x: -1, y: 1 }, { x: -1, y: -1 }]
export const VERTICES: Point[] = []
export const hexVertices: number[][] = HEXES.map((h) => CORNERS.map((c) => {
  const p = { x: h.x + c.x, y: h.y + c.y }
  const known = VERTICES.findIndex((v) => v.x === p.x && v.y === p.y)
  return known >= 0 ? known : VERTICES.push(p) - 1
}))
export const EDGES: [number, number][] = []
/** Side k of a hex runs from corner k to the next one: NE, E, SE, SW, W, NW. */
export const hexEdges: number[][] = hexVertices.map((vs) => vs.map((a, k) => {
  const b = vs[(k + 1) % 6]!
  const known = EDGES.findIndex(([x, y]) => (x === a && y === b) || (x === b && y === a))
  return known >= 0 ? known : EDGES.push([a, b]) - 1
}))
export const edgesAt: number[][] = VERTICES.map((_, v) => EDGES.flatMap((e, i) => (e.includes(v) ? [i] : [])))
export const beside: number[][] = VERTICES.map((_, v) => edgesAt[v]!.map((e) => EDGES[e]!.find((x) => x !== v)!))
export const hexesAt: number[][] = VERTICES.map((_, v) => hexVertices.flatMap((vs, h) => (vs.includes(v) ? [h] : [])))
export const hexNeighbours: number[][] = HEXES.map((h) => HEXES.flatMap((o, i) => (o !== h && ((o.y === h.y && Math.abs(o.x - h.x) === 2) || (Math.abs(o.y - h.y) === 3 && Math.abs(o.x - h.x) === 1)) ? [i] : [])))

/** Where the nine harbours lie: a hex and the side that faces the sea. */
export const HARBOURS: { hex: number; side: number; edge: number }[] = [[0, 5], [1, 0], [6, 0], [11, 1], [15, 2], [17, 2], [16, 3], [12, 4], [3, 4]].map(([hex, side]) => ({ hex: hex!, side: side!, edge: hexEdges[hex!]![side!]! }))
/** 5 is a generic harbour, 3 to 1. The others trade one resource 2 to 1. */
export const GENERIC = 5
const BEGINNER_HARBOURS = [5, 3, 4, 5, 2, 5, 5, 0, 1]

export interface Island { land: number[]; numbers: number[]; harbours: number[] }
/** The suggested map for a first game, as printed in the rulebook. */
export const BEGINNER: Island = {
  land: [4, 2, 1, 3, 0, 2, 0, 3, 1, 5, 1, 4, 1, 4, 3, 2, 0, 3, 2],
  numbers: [10, 2, 9, 12, 6, 4, 10, 9, 11, 0, 3, 8, 8, 3, 4, 5, 5, 6, 11],
  harbours: BEGINNER_HARBOURS,
}
/** Its starting places, as [hex, side the road lies on, which end of that side has the settlement]. The second of each pair pays the first resources. */
export const BEGINNER_STARTS: [number, number, 0 | 1][][] = [
  [[14, 1, 1], [16, 0, 0]], [[5, 0, 1], [17, 0, 0]], [[10, 1, 1], [3, 2, 0]], [[4, 0, 0], [12, 0, 0]],
]
/** The tokens in the order of the letters on their backs. */
export const TOKENS = [5, 2, 6, 3, 8, 10, 9, 12, 11, 4, 8, 10, 9, 4, 5, 6, 3, 11]
const OUTER = [0, 3, 7, 12, 16, 17, 18, 15, 11, 6, 2, 1]
const INNER = [4, 8, 13, 14, 10, 5]
/** Counterclockwise from one of the six corners towards the middle. */
export const spiral = (corner: number) => [...OUTER.slice(corner * 2), ...OUTER.slice(0, corner * 2), ...INNER.slice(corner), ...INNER.slice(0, corner), 9]
const TILES = [0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 5]
const hot = (n: number) => n === 6 || n === 8

export function randomIsland(rng: Rng, scatter: boolean): Island {
  const land = shuffle(rng, TILES)
  const harbours = shuffle(rng, BEGINNER_HARBOURS)
  const path = spiral(Math.floor(rng.next() * 6)).filter((h) => land[h] !== DESERT)
  for (;;) {
    const tokens = scatter ? shuffle(rng, TOKENS) : TOKENS
    const numbers = HEXES.map(() => 0)
    path.forEach((h, i) => { numbers[h] = tokens[i]! })
    // Laid at random, the red numbers may not touch.
    if (!scatter || !numbers.some((n, h) => hot(n) && hexNeighbours[h]!.some((o) => hot(numbers[o]!)))) return { land, numbers, harbours }
  }
}

/** The longest unbroken road. Forks do not count, and another player's building breaks it. */
export function longestRoad(mine: ReadonlySet<number>, blocked: (v: number) => boolean): number {
  let best = 0
  const walk = (v: number, used: Set<number>) => {
    best = Math.max(best, used.size)
    if (used.size && blocked(v)) return
    for (const e of edgesAt[v]!) if (mine.has(e) && !used.has(e)) { used.add(e); walk(EDGES[e]!.find((x) => x !== v)!, used); used.delete(e) }
  }
  for (const v of new Set([...mine].flatMap((e) => EDGES[e]!))) walk(v, new Set())
  return best
}
`;export{e as default};