var e=`import { shuffle, type Rng } from '../../../shared/rng'

/** Edges of a tile: 0 north, 1 east, 2 south, 3 west. Each edge has two halves for fields, clockwise: 0 and 1 in the north, 2 and 3 in the east, 4 and 5 in the south, 6 and 7 in the west. */
export type Side = 'field' | 'road' | 'city' | 'river'
export type Kind = 'city' | 'road' | 'field' | 'monastery' | 'garden'
export interface Feature { kind: Kind; /** Edges, or halves of edges for a field. */ at: number[]; shield?: boolean; /** Cities of this tile that a field touches. */ cities?: number[] }
export interface Tile { sides: [Side, Side, Side, Side]; features: Feature[]; /** The two edges a river runs through, or one for its ends. */ river?: number[] }

const SIDE: Record<string, Side> = { f: 'field', r: 'road', c: 'city', w: 'river' }
/** Reads "crfr|c0|r13|f27>0|f3456": the four edges, then the features. c = city, r = road, f = field, m = monastery, g = garden, w = river, s = coat of arms, >n = the cities a field touches, by their place in the list. */
function tile(text: string): Tile {
  const [sides, ...rest] = text.split('|').map((t) => t.trim()) as [string, ...string[]]
  const features = rest.filter((t) => t[0] !== 'w').map((t): Feature => {
    const at = [...(/^[crf](\\d*)/.exec(t)?.[1] ?? '')].map(Number)
    if (t[0] === 'm') return { kind: 'monastery', at: [] }
    if (t[0] === 'g') return { kind: 'garden', at: [] }
    if (t[0] === 'c') return { kind: 'city', at, ...(t.endsWith('s') ? { shield: true } : {}) }
    if (t[0] === 'r') return { kind: 'road', at }
    return { kind: 'field', at, cities: [...(t.split('>')[1] ?? '')].map(Number) }
  })
  const river = rest.find((t) => t[0] === 'w')
  return { sides: [...sides].map((c) => SIDE[c]!) as Tile['sides'], features, ...(river ? { river: [...river.slice(1)].map(Number) } : {}) }
}
/** The 24 kinds of tile, A to X, and how many there are of each. */
const KINDS: [letter: string, count: number, text: string][] = [
  ['A', 2, 'ffrf|m|r2|f01234567'], ['B', 4, 'ffff|m|f01234567'], ['C', 1, 'cccc|c0123s'], ['D', 4, 'crfr|c0|r13|f27>0|f3456'], ['E', 5, 'cfff|c0|f234567>0'],
  ['F', 2, 'fcfc|c13s|f01>0|f45>0'], ['G', 1, 'fcfc|c13|f01>0|f45>0'], ['H', 3, 'fcfc|c1|c3|f0145>01'], ['I', 2, 'ccff|c0|c1|f4567>01'], ['J', 3, 'crrf|c0|r12|f2567>0|f34'],
  ['K', 3, 'cfrr|c0|r23|f2347>0|f56'], ['L', 3, 'crrr|c0|r1|r2|r3|f27>0|f34|f56'], ['M', 2, 'cffc|c03s|f2345>0'], ['N', 3, 'cffc|c03|f2345>0'], ['O', 2, 'crrc|c03s|r12|f25>0|f34'],
  ['P', 3, 'crrc|c03|r12|f25>0|f34'], ['Q', 1, 'ccfc|c013s|f45>0'], ['R', 3, 'ccfc|c013|f45>0'], ['S', 2, 'ccrc|c013s|r2|f4>0|f5>0'], ['T', 1, 'ccrc|c013|r2|f4>0|f5>0'],
  ['U', 8, 'rfrf|r02|f1234|f5670'], ['V', 9, 'ffrr|r23|f56|f012347'], ['W', 4, 'frrr|r1|r2|r3|f0127|f34|f56'], ['X', 1, 'rrrr|r0|r1|r2|r3|f12|f34|f56|f70'],
]
/** Kinds with a garden on one of their copies, for the Abbot. */
const GARDENS = ['E', 'H', 'I', 'M', 'N', 'R', 'U', 'V']
/** The River: a spring, a lake and ten tiles between them. */
const RIVER: [name: string, text: string][] = [
  ['spring', 'ffwf|w2|f01234567'], ['lake', 'ffwf|w2|f01234567'], ['straight', 'wfwf|w02|f1234|f5670'], ['straight', 'wfwf|w02|f1234|f5670'], ['bend', 'ffww|w23|f56|f012347'], ['bend', 'ffww|w23|f56|f012347'],
  ['bend with a city', 'ccww|c01|w23|f56|f47>0'], ['bend with a road', 'rrww|r01|w23|f12|f56|f0347'], ['two cities', 'cwcw|c0|c2|w13|f27>0|f36>1'], ['bridge', 'rwrw|r02|w13|f12|f34|f56|f70'], ['city and road', 'cwrw|c0|r2|w13|f27>0|f34|f56'], ['monastery and road', 'wfwr|m|r3|w02|f1234|f56|f70'],
]
export const TILES: Tile[] = []
export const NAME: string[] = []
const add = (name: string, text: string) => { TILES.push(tile(text)); NAME.push(name); return TILES.length - 1 }
/** The 72 tiles of the game. */
export const LAND: number[] = KINDS.flatMap(([letter, count, text]) => Array.from({ length: count }, () => add(letter, text)))
export const START = NAME.indexOf('D')
export const STREAM: number[] = RIVER.map(([name, text]) => add(name, text))
export const [SPRING, LAKE] = STREAM as [number, number]
/** The same tiles again, with a garden: they take the place of one plain copy each. */
export const GARDEN: Record<string, number> = Object.fromEntries(GARDENS.map((k) => { const [letter, , text] = KINDS.find((x) => x[0] === k)!; return [k, add(letter, \`\${text}|g\`)] }))

export function stack(rng: Rng, o: { river: boolean; abbot: boolean }): { start: number; stack: number[] } {
  const swapped = new Map(o.abbot ? GARDENS.map((k) => [NAME.lastIndexOf(k, LAND.at(-1)!), GARDEN[k]!]) : [])
  const land = LAND.filter((t) => t !== START).map((t) => swapped.get(t) ?? t)
  const rest = shuffle(rng, land)
  return o.river ? { start: SPRING, stack: [...shuffle(rng, STREAM.slice(2)), LAKE, ...rest] } : { start: START, stack: rest }
}
/** A side or half edge after turning the tile clockwise by quarter turns. */
export const turn = (side: number, turns: number) => (side + turns) % 4
export const turnHalf = (half: number, turns: number) => (half + 2 * turns) % 8
export const sidesOf = (t: number, turns: number): Side[] => [0, 1, 2, 3].map((i) => TILES[t]!.sides[(i + 4 - turns) % 4]!)
/** The turns of a tile that look different from each other. */
export const spins = (t: number): number[] => {
  const seen = new Set<string>()
  return [0, 1, 2, 3].filter((n) => {
    const shape = JSON.stringify([sidesOf(t, n), TILES[t]!.features.map((f) => [f.kind, f.shield, f.at.map((a) => (f.kind === 'field' ? turnHalf(a, n) : turn(a, n))).sort((a, b) => a - b).join('')].join()).sort()])
    return !seen.has(shape) && seen.add(shape)
  })
}
`;export{e as default};