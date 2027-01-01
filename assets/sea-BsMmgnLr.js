var e=`/* The board: six-sided spaces in 13 rows, with the island in the middle and a safe island in each corner.
   \`x\` counts half spaces, so spaces in one row are two apart and rows are shifted by one. */
export interface Space { x: number; r: number }
const WIDE = [12, 11, 12, 11, 10, 9, 6]
export const SPACES: Space[] = Array.from({ length: 13 }, (_, i) => i - 6).flatMap((r) => { const w = WIDE[Math.abs(r)]!; return Array.from({ length: w + 1 }, (_, i) => ({ x: 2 * i - w, r })) })
const INDEX = new Map(SPACES.map((s, i) => [\`\${s.x},\${s.r}\`, i]))
export const spaceAt = (x: number, r: number) => INDEX.get(\`\${x},\${r}\`)
/** Neighbours of every space. */
export const NEAR: number[][] = SPACES.map(({ x, r }) => [[2, 0], [1, 1], [-1, 1], [-2, 0], [-1, -1], [1, -1]].flatMap(([dx, dr]) => spaceAt(x + dx!, r + dr!) ?? []))
export const CENTER = spaceAt(0, 0)!
/** The 40 spaces of the island, round the one in the middle. */
export const ISLAND: number[] = SPACES.flatMap(({ x, r }, i) => (i !== CENTER && Math.abs(x) <= [6, 7, 4, 3][Math.abs(r)]! ? [i] : []))
/** The two sea spaces next to each safe island: top left, top right, bottom right, bottom left. */
export const LANDINGS: [number, number][] = [[spaceAt(-9, -5)!, spaceAt(-10, -4)!], [spaceAt(9, -5)!, spaceAt(10, -4)!], [spaceAt(9, 5)!, spaceAt(10, 4)!], [spaceAt(-9, 5)!, spaceAt(-10, 4)!]]
export const havenAt = (space: number) => { const i = LANDINGS.findIndex((l) => l.includes(space)); return i < 0 ? null : i }
/** Where the sea serpents begin: in the middle, and beside each safe island. */
export const LAIRS = [CENTER, LANDINGS[0]![0], LANDINGS[1]![1], LANDINGS[2]![0], LANDINGS[3]![1]]
/** Fewest steps from every space to a safe island over open water. */
export const TO_HAVEN: number[] = (() => { const d = SPACES.map(() => Infinity); let edge = LANDINGS.flat(); edge.forEach((s) => (d[s] = 0)); for (let n = 1; edge.length; n++) edge = edge.flatMap((s) => NEAR[s]!.filter((t) => d[t] === Infinity && ((d[t] = n), true))); return d })()
`;export{e as default};