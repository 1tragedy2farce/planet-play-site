var e=`/* The six-pointed board: 121 holes, listed row by row. Every hole has a column and a row; neighbours in a row are 2 columns apart. */
export interface Hole { x: number; y: number }
const WIDTHS = [1, 2, 3, 4, 13, 12, 11, 10, 9, 10, 11, 12, 13, 4, 3, 2, 1]
export const HOLES: Hole[] = WIDTHS.flatMap((w, y) => Array.from({ length: w }, (_, i) => ({ x: 1 - w + i * 2, y: y - 8 })))
const at = new Map(HOLES.map((h, i) => [\`\${h.x},\${h.y}\`, i]))
const WAYS = [[2, 0], [1, 1], [-1, 1], [-2, 0], [-1, -1], [1, -1]] as const
/** The hole one step away in each of the six directions, or -1. */
export const NEXT: number[][] = HOLES.map((h) => WAYS.map(([dx, dy]) => at.get(\`\${h.x + dx},\${h.y + dy}\`) ?? -1))

/** The six points of the star clockwise from the bottom, ten holes each. Point p and point p + 3 are opposite. */
export const POINTS: number[][] = [0, 1, 2, 3, 4, 5].map((p) => HOLES.flatMap((h, i) => {
  // Cube coordinates: each of the three is beyond 4 in exactly two of the points.
  const [a, b, c] = [h.y, (-h.x - h.y) / 2, (h.x - h.y) / 2]
  return [a > 4, c < -4, b > 4, a < -4, c > 4, b < -4][p] ? [i] : []
}))
/** Steps between two holes on an empty board. */
export const apart = (i: number, j: number) => { const dx = Math.abs(HOLES[i]!.x - HOLES[j]!.x), dy = Math.abs(HOLES[i]!.y - HOLES[j]!.y); return dy + Math.max(0, (dx - dy) / 2) }
/** The outermost hole of each point. */
export const TIPS = POINTS.map((p) => p.reduce((a, b) => (apart(b, 60) > apart(a, 60) ? b : a)))
`;export{e as default};