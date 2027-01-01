var e=`/* Our own sets of Building tiles and Civilization cards. Same jobs as in the original, other pictures and mixes. */
export const RESOURCES = ['wood', 'clay', 'stone', 'gold'] as const
export type Resource = (typeof RESOURCES)[number]
/** How many of each resource, in the order wood, clay, stone, gold. */
export type Pay = [number, number, number, number]
/** What the dice are divided by, and what one piece is worth in a building. */
export const WORTH: Record<Resource | 'food', number> = { food: 2, wood: 3, clay: 4, stone: 5, gold: 6 }
export const NAME: Record<Resource, string> = { wood: 'Wood', clay: 'Clay', stone: 'Stone', gold: 'Gold' }
export const total = (p: readonly number[]) => p.reduce((a, b) => a + b, 0)
export const value = (p: readonly number[]) => p.reduce((n, k, i) => n + k * WORTH[RESOURCES[i]!], 0)
export type Building = { kind: 'fixed'; pay: Pay } | { kind: 'mix'; count: number; types: number } | { kind: 'free'; most: number }
const fixed = (key: string): Building => ({ kind: 'fixed', pay: ['w', 'c', 's', 'g'].map((k) => [...key].filter((x) => x === k).length) as Pay })
export const BUILDINGS: Building[] = [
  ...['wwc', 'wwc', 'wws', 'wwg', 'wcc', 'wcs', 'wcs', 'wcg', 'wss', 'wsg', 'wgg', 'ccs', 'ccg', 'css', 'csg', 'ssg', 'sgg'].map(fixed),
  ...[4, 5].flatMap((count) => [1, 2, 3, 4].map((types): Building => ({ kind: 'mix', count, types }))),
  ...[7, 7, 7].map((most): Building => ({ kind: 'free', most })),
]
export const SIGNS = ['painting', 'pottery', 'music', 'healing', 'weaving', 'boats', 'stars', 'writing'] as const
export type Sign = (typeof SIGNS)[number]
export const PEOPLE = ['farmer', 'toolmaker', 'builder', 'shaman'] as const
export type Person = (typeof PEOPLE)[number]
export type Gift =
  | { kind: 'food'; n: number } | { kind: 'resource'; of: Resource; n: number } | { kind: 'roll'; of: Resource } | { kind: 'points'; n: number }
  | { kind: 'tool' } | { kind: 'field' } | { kind: 'any' } | { kind: 'once'; n: number } | { kind: 'card' } | { kind: 'all' }
export interface Civ { gift: Gift; end: { sign: Sign } | { person: Person; n: number } }
const all: Gift = { kind: 'all' }, food = (n: number): Gift => ({ kind: 'food', n }), res = (of: Resource, n: number): Gift => ({ kind: 'resource', of, n }), roll = (of: Resource): Gift => ({ kind: 'roll', of }), once = (n: number): Gift => ({ kind: 'once', n }), pts: Gift = { kind: 'points', n: 3 }
const sign = (s: Sign) => ({ sign: s }), who = (person: Person, n: number) => ({ person, n })
export const CARDS: Civ[] = ([
  [food(7), sign('painting')], [all, sign('painting')], [food(3), sign('pottery')], [res('stone', 2), sign('pottery')], [pts, sign('music')], [pts, sign('music')], [food(5), sign('healing')], [{ kind: 'any' }, sign('healing')],
  [food(1), sign('weaving')], [food(4), sign('weaving')], [all, sign('boats')], [all, sign('boats')], [{ kind: 'card' }, sign('stars')], [{ kind: 'field' }, sign('stars')], [{ kind: 'card' }, sign('writing')], [all, sign('writing')],
  [res('stone', 1), who('farmer', 1)], [all, who('farmer', 1)], [food(3), who('farmer', 1)], [{ kind: 'field' }, who('farmer', 2)], [all, who('farmer', 2)],
  [once(3), who('toolmaker', 1)], [once(4), who('toolmaker', 1)], [{ kind: 'tool' }, who('toolmaker', 1)], [all, who('toolmaker', 2)], [once(2), who('toolmaker', 2)],
  [food(2), who('builder', 1)], [res('clay', 2), who('builder', 1)], [pts, who('builder', 1)], [{ kind: 'tool' }, who('builder', 2)], [all, who('builder', 2)],
  [res('stone', 1), who('shaman', 1)], [res('gold', 1), who('shaman', 1)], [roll('stone'), who('shaman', 1)], [roll('wood'), who('shaman', 2)], [roll('gold'), who('shaman', 2)],
] as [Gift, Civ['end']][]).map(([gift, end]) => ({ gift, end }))
/** Everybody takes one of these dice: a 1 is wood, and so on. */
export const PRESENT = ['wood', 'clay', 'stone', 'gold', 'tool', 'field'] as const
`;export{e as default};