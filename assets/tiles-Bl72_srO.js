var e=`/* The 35 path tiles: every way to join eight points in pairs, counting tiles that only differ by a turn once. */

/** For each of the eight points of a tile, the point at the other end of its path. Points are numbered clockwise from the left one on the top side. */
export type Paths = number[]
export const turned = (t: Paths, r: number): Paths => { const out: Paths = []; t.forEach((to, from) => { out[(from + 2 * r) % 8] = (to + 2 * r) % 8 }); return out }
const pairings = (free: number[]): [number, number][][] => (free.length ? free.slice(1).flatMap((b) => pairings(free.filter((x) => x !== free[0] && x !== b)).map((rest) => [[free[0]!, b] as [number, number], ...rest])) : [[]])
const seen = new Set<string>()
export const TILES: Paths[] = pairings([0, 1, 2, 3, 4, 5, 6, 7]).flatMap((pairs) => {
  const t: Paths = []
  for (const [a, b] of pairs) { t[a] = b; t[b] = a }
  if ([0, 1, 2, 3].some((r) => seen.has(turned(t, r).join('')))) return []
  seen.add(t.join(''))
  return [t]
})
/** The smallest number of quarter turns that looks the same. */
export const least = (tile: number, turn: number) => { const want = turned(TILES[tile]!, turn).join(''); return [0, 1, 2, 3].find((r) => turned(TILES[tile]!, r).join('') === want)! }
/** The turns of a tile that look different. */
export const turnsOf = (tile: number) => [0, 1, 2, 3].filter((r) => least(tile, r) === r)
`;export{e as default};