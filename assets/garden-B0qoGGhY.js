var e=`export const COLOURS = ['green', 'yellow', 'pink'] as const
export type Colour = (typeof COLOURS)[number]
export const IMPROVEMENTS = ['enclosure', 'fertilizer', 'watershed'] as const
export type Improvement = (typeof IMPROVEMENTS)[number]
export const IMPROVEMENT: Record<Improvement, { name: string; does: string }> = {
  enclosure: { name: 'Enclosure', does: 'The panda cannot eat here.' }, fertilizer: { name: 'Fertilizer', does: 'Bamboo grows two sections at a time.' }, watershed: { name: 'Watershed', does: 'This plot is always irrigated.' },
}
export interface Kind { colour: Colour; built: Improvement | null }
const kinds = (colour: Colour, plain: number, e: number, f: number, w: number): Kind[] => [...Array<null>(plain).fill(null), ...Array<Improvement>(e).fill('enclosure'), ...Array<Improvement>(f).fill('fertilizer'), ...Array<Improvement>(w).fill('watershed')].map((built) => ({ colour, built }))
/** The 27 plots besides the pond: 11 green, 9 yellow and 7 pink. */
export const PLOTS: Kind[] = [...kinds('green', 5, 2, 2, 2), ...kinds('yellow', 6, 1, 1, 1), ...kinds('pink', 4, 1, 1, 1)]

/** A place in the garden, "q,r" in axial coordinates. The pond is POND. */
export type Key = string
export const POND: Key = '0,0'
export const DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]] as const
export const xy = (k: Key): [number, number] => { const i = k.indexOf(','); return [+k.slice(0, i), +k.slice(i + 1)] }
export const go = (k: Key, d: number, n = 1): Key => { const [q, r] = xy(k), [a, b] = DIRS[(d + 6) % 6]!; return \`\${q + a * n},\${r + b * n}\` }
export const around = (k: Key): Key[] => [0, 1, 2, 3, 4, 5].map((d) => go(k, d))
/** The edge between two neighbors, whichever comes first. */
export const edge = (a: Key, b: Key) => (a < b ? \`\${a}|\${b}\` : \`\${b}|\${a}\`)
/** The two corners an edge runs between. A corner is where three places meet. */
export function corners(e: string): string[] { const [a, b] = e.split('|') as [Key, Key], d = [0, 1, 2, 3, 4, 5].find((x) => go(a, x) === b)!; return [d - 1, d + 1].map((x) => [a, b, go(a, x)].sort().join(' ')) }

export type Shape = 'triangle' | 'line' | 'curve' | 'diamond'
export type Objective =
  | { kind: 'plot'; points: number; shape: Shape; colours: [Colour] | [Colour, Colour] }
  | { kind: 'gardener'; points: number; colour: Colour; on: Improvement | 'none' } | { kind: 'gardener'; points: number; colour: Colour; group: number }
  | { kind: 'panda'; points: number; eat: Record<Colour, number> }
export type Deck = Objective['kind']
export const DECKS: { kind: Deck; name: string }[] = [{ kind: 'plot', name: 'Plots' }, { kind: 'gardener', name: 'Gardener' }, { kind: 'panda', name: 'Panda' }]
const plot = (points: number, shape: Shape, ...colours: [Colour] | [Colour, Colour]): Objective => ({ kind: 'plot', points, shape, colours })
const grow = (points: number, colour: Colour, on: Improvement | 'none'): Objective => ({ kind: 'gardener', points, colour, on })
const eat = (n: number, points: number, green: number, yellow: number, pink: number): Objective[] => Array.from({ length: n }, () => ({ kind: 'panda', points, eat: { green, yellow, pink } }))
/** The 45 objectives, 15 of each kind. */
export const OBJECTIVES: Objective[] = [
  ...(['triangle', 'line', 'curve'] as const).flatMap((s) => [plot(2, s, 'green'), plot(3, s, 'yellow'), plot(4, s, 'pink')]), plot(3, 'diamond', 'green'), plot(4, 'diamond', 'yellow'), plot(5, 'diamond', 'pink'), plot(3, 'diamond', 'yellow', 'green'), plot(4, 'diamond', 'pink', 'green'), plot(5, 'diamond', 'yellow', 'pink'),
  ...([['green', 3], ['yellow', 4], ['pink', 5]] as const).flatMap(([c, p]) => [grow(p, c, 'fertilizer'), grow(p + 1, c, 'enclosure'), grow(p + 1, c, 'watershed'), grow(p + 2, c, 'none')]),
  { kind: 'gardener', points: 8, colour: 'green', group: 4 }, { kind: 'gardener', points: 7, colour: 'yellow', group: 3 }, { kind: 'gardener', points: 6, colour: 'pink', group: 2 },
  ...eat(5, 3, 2, 0, 0), ...eat(4, 4, 0, 2, 0), ...eat(3, 5, 0, 0, 2), ...eat(3, 6, 1, 1, 1),
]
/** Cells of each shape. With two colors the first half has the first one. */
export const SHAPES: Record<Shape, [number, number][]> = { triangle: [[0, 0], [1, 0], [0, 1]], line: [[0, 0], [1, 0], [2, 0]], curve: [[0, 0], [1, 0], [1, 1]], diamond: [[0, 0], [0, 1], [-1, 1], [-1, 2]] }
export const turned = (shape: Shape, n: number): [number, number][] => { let l = SHAPES[shape]; for (let i = 0; i < n; i++) l = l.map(([q, r]): [number, number] => [-r, q + r]); return l }
export function describe(o: Objective): string {
  if (o.kind === 'plot') { const c = o.colours.length > 1 ? \`2 \${o.colours[0]} and 2 \${o.colours[1]}\` : \`\${o.shape === 'diamond' ? 4 : 3} \${o.colours[0]}\`; return \`\${c} plots in a \${o.shape}, all irrigated\` }
  if (o.kind === 'gardener') return 'group' in o ? \`\${o.group} \${o.colour} bamboo of exactly 3 sections\` : \`\${o.colour[0]!.toUpperCase()}\${o.colour.slice(1)} bamboo of 4 sections \${o.on === 'none' ? 'without an Improvement' : \`with \${o.on === 'enclosure' ? 'an Enclosure' : \`a \${IMPROVEMENT[o.on].name}\`}\`}\`
  return \`Eat \${COLOURS.filter((c) => o.eat[c]).map((c) => \`\${o.eat[c]} \${c}\`).join(', ')}\`
}
`;export{e as default};