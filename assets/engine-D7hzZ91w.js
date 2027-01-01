var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle, type Rng } from '../../../shared/rng'
import { highestStarts, judge, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { ANIMALS, BUILDINGS, COUNTS, DEPOTS, dieAt, ESTATES, GOODS, kindOf, landAt, LANDS, MIDDLE, NEAR, regionOf, tileName, type Land, type Tile } from './land'

export const ROUNDS = 5
export const STORE = 3
export const PHASE_BONUS = [10, 8, 6, 4, 2] as const
export const SIZE_POINTS = [0, 1, 3, 6, 10, 15, 21, 28, 36] as const
/** Points for a goods tile, and the large and small colour bonus, by number of players. */
export const byPlayers = (n: number) => { const p = Math.min(4, Math.max(2, n)); return { good: p, large: p + 3, small: p } }
export const BUY = 2

export const config = z.strictObject({ estates: z.enum(['same', 'own']), phases: z.union([z.literal(3), z.literal(5)]) })
export type Config = z.infer<typeof config>
export interface Farm {
  estate: number
  /** A tile, or null, for each of the 37 spaces. */
  land: (Tile | null)[]
  store: Tile[]
  goods: number[]
  sold: number[]
  silver: number
  workers: number
  points: number
  bonuses: { land: Land; large: boolean }[]
}
/** Something the last tile lets you do before your turn goes on. */
export type Todo = { do: 'ship' } | { do: 'castle' } | { do: 'sell' } | { do: 'place' } | { do: 'fetch'; kinds: Land[] }
export interface Final { goods: number; silver: number; workers: number; knowledge: number; before: number; total: number }
export interface State extends Seats {
  config: Config
  farms: Record<string, Farm>
  /** For choosing an estate: the two sides of everybody's board. */
  offers: Record<string, number[]>
  phase: 'estate' | 'turn' | 'done'
  letter: number
  round: number
  supply: Record<Land, Tile[]>
  black: Tile[]
  depots: { tiles: (Tile | null)[]; goods: number[] }[]
  market: Tile[]
  /** The goods of each phase, and those of this phase that are still to come. */
  piles: number[][]
  coming: number[]
  track: { id: string; at: number; stamp: number }[]
  stamp: number
  /** The order of this round. */
  row: string[]
  turn: string
  white: number
  dice: Record<string, { value: number; used: boolean }[]>
  bought: boolean
  todo: Todo[]
  claims: Record<Land, string[]>
  last: { id: string; n: number; text: string; space: number | null } | null
  start: string
  n: number
}
/** \`die\` is 0 or 1, or 2 for the free action of a castle. \`drop\` names a stored tile to throw away when the storage is full. */
export type Action =
  | { type: 'estate'; estate: number; at: number }
  | { type: 'take'; die: number; depot: number; tile: Tile; drop?: Tile } | { type: 'place'; die: number; tile: Tile; at: number } | { type: 'sell'; die: number; good: number } | { type: 'workers'; die: number }
  | { type: 'buy'; depot: number | null; tile: Tile; drop?: Tile } | { type: 'fetch'; depot: number; tile: Tile; drop?: Tile } | { type: 'goods'; depot: number; second: number | null; keep: number[] } | { type: 'skip' } | { type: 'end' }
export interface Public extends PanelInfo {
  config: Config; farms: Record<string, Farm>; phase: State['phase']; letter: number; round: number; depots: State['depots']; market: Tile[]; coming: number[]; later: number; track: string[][]; row: string[]; turn: string; active: string[]; white: number; dice: State['dice']; bought: boolean; todo: Todo | null; claims: State['claims']; offers: State['offers'] | null; final: Record<string, Final> | null; last: State['last']; n: number
}
export interface Private { offers: number[] | null }

const each = <T>(make: (l: Land) => T) => Object.fromEntries(LANDS.map((l) => [l, make(l)])) as Record<Land, T>
export const knows = (f: Farm, n: number) => f.land.includes(\`y\${n}\`)
/** How many workers it takes to turn one die value into another. */
export function workersFor(f: Farm, from: number, to: number, use: Land | 'take' | 'sell'): number {
  const far = Math.min(Math.abs(from - to), 6 - Math.abs(from - to))
  const free = (use === 'take' && knows(f, 12)) || (use === 'b' && knows(f, 9)) || ((use === 'r' || use === 'g') && knows(f, 10)) || ((use === 'c' || use === 'm' || use === 'y') && knows(f, 11))
  return Math.ceil(Math.max(0, far - (free ? 1 : 0)) / (knows(f, 8) ? 2 : 1))
}
/** Where a tile may go, whatever the dice say. */
export function spacesFor(f: Farm, tile: Tile): number[] {
  const kind = kindOf(tile)
  return f.land.flatMap((t, at) => (!t && landAt(f.estate, at) === kind && NEAR[at]!.some((n) => f.land[n]) && (kind !== 'b' || knows(f, 1) || !regionOf(f.estate, at).some((x) => f.land[x] === tile)) ? [at] : []))
}
const drops = (f: Farm): (Tile | undefined)[] => (f.store.length < STORE ? [undefined] : [...new Set(f.store)])
const withDrop = <T extends object>(f: Farm, a: T) => drops(f).map((drop) => (drop === undefined ? a : { ...a, drop }))
const neighbours = (d: number) => [(d + 5) % 6, (d + 1) % 6]
const together = (s: State, a: number, b: number | null) => { const n = [...s.depots[a]!.goods]; if (b !== null) s.depots[b]!.goods.forEach((k, i) => { n[i]! += k }); return n }
/** Which types of goods to keep when there is no room for all: every full choice. */
function keeps(f: Farm, on: number[]): number[][] {
  const known = on.flatMap((k, i) => (k && f.goods[i] ? [i] : []))
  const fresh = on.flatMap((k, i) => (k && !f.goods[i] ? [i] : []))
  const room = STORE - f.goods.filter(Boolean).length
  if (fresh.length <= room) return [[...known, ...fresh].sort((a, b) => a - b)]
  const pick = (from: number[], n: number): number[][] => (n === 0 ? [[]] : from.flatMap((x, i) => pick(from.slice(i + 1), n - 1).map((r) => [x, ...r])))
  return pick(fresh, room).map((r) => [...known, ...r].sort((a, b) => a - b))
}
export function scoreEnd(s: Pick<State, 'farms'>, id: string): Final {
  const f = s.farms[id]!
  let knowledge = 0
  if (knows(f, 15)) knowledge += 3 * f.sold.filter(Boolean).length
  for (const [k, b] of Object.entries(COUNTS)) if (knows(f, Number(k))) knowledge += 4 * f.land.filter((t) => t === \`b\${b}\`).length
  if (knows(f, 24)) knowledge += 4 * new Set(f.land.flatMap((t) => (t && kindOf(t) === 'g' ? [t[1]] : []))).size
  if (knows(f, 25)) knowledge += f.sold.reduce((a, b) => a + b, 0)
  if (knows(f, 26)) knowledge += 2 * f.bonuses.length
  const goods = f.goods.reduce((a, b) => a + b, 0), workers = Math.floor(f.workers / 2)
  return { goods, silver: f.silver, workers, knowledge, before: f.points, total: f.points + goods + f.silver + workers + knowledge }
}
const emptySpaces = (f: Farm) => f.land.filter((t) => !t).length

type Say = (kind: string, text: string, id?: string) => void
const inOrder = (s: State) => [...s.track].sort((a, b) => b.at - a.at || b.stamp - a.stamp).map((t) => t.id)
function setUpPhase(s: State) {
  const n = s.order.length
  const next = (l: Land) => s.supply[l].pop() ?? null
  s.depots.forEach((d, i) => {
    d.tiles = DEPOTS[i]!.flatMap(([l, from]) => { if (from > Math.max(2, n)) return []; const odd = i === 5 && l === 'c' && n === 3 && s.letter % 2 === 1; return [next(odd ? 'm' : l)] })
  })
  s.market = s.black.splice(0, Math.max(2, n) * 2)
  s.coming = s.piles[s.letter]!.slice()
  s.round = 0
}
function startRound(s: State, say: Say, rng: Rng) {
  s.round++
  s.row = inOrder(s)
  for (const id of s.order) s.dice[id] = [0, 1].map(() => ({ value: randomInt(rng, 1, 6), used: false }))
  s.white = randomInt(rng, 1, 6)
  const good = s.coming.shift()
  if (good !== undefined) { s.depots[s.white - 1]!.goods[good]!++; say('roll', \`Round \${s.round}: \${GOODS[good]} arrives at depot \${s.white}\`) }
  startTurn(s, s.row[0]!)
}
function startTurn(s: State, id: string) { s.turn = id; s.bought = false; s.todo = []; s.n++ }
function endTurn(s: State, say: Say, rng: Rng) {
  const next = s.row.slice(s.row.indexOf(s.turn) + 1).find((id) => s.order.includes(id))
  if (next) return startTurn(s, next)
  if (s.round < ROUNDS) return startRound(s, say, rng)
  for (const id of s.order) {
    const f = s.farms[id]!
    const mines = f.land.filter((t) => t === 'm').length
    if (!mines) continue
    f.silver += mines
    if (knows(f, 2)) f.workers += mines
    say('coin', \`\${s.names[id]}’s mines bring \${plural(mines, 'Silverling')}\`, id)
  }
  if (s.letter === s.config.phases - 1) { s.phase = 'done'; say('win', 'The last phase is over. Count your points.'); return }
  s.letter++
  setUpPhase(s)
  say('start', \`Phase \${'ABCDE'[s.letter]} begins\`)
  startRound(s, say, rng)
}
function sell(s: State, id: string, good: number, say: Say) {
  const f = s.farms[id]!
  const n = f.goods[good]!
  const won = n * byPlayers(s.order.length).good
  f.goods[good] = 0; f.sold[good]! += n; f.silver += knows(f, 3) ? 2 : 1; if (knows(f, 4)) f.workers++
  f.points += won
  say('coin', \`\${s.names[id]} sells \${n} \${GOODS[good]} for \${plural(won, 'point')}\`, id)
}
function store(f: Farm, tile: Tile, drop?: Tile) { if (drop !== undefined) f.store.splice(f.store.indexOf(drop), 1); f.store.push(tile) }
function pick(s: State, depot: number, tile: Tile) { const { tiles } = s.depots[depot]!; tiles[tiles.indexOf(tile)] = null }
function place(s: State, id: string, tile: Tile, at: number, say: Say) {
  const f = s.farms[id]!
  f.store.splice(f.store.indexOf(tile), 1)
  f.land[at] = tile
  const kind = kindOf(tile)
  const who = s.names[id]!
  say('place', \`\${who} adds \${kind === 'g' ? tileName(tile) : \`a \${tileName(tile)}\`}\`, id)
  s.last = { id, n: s.n, text: tileName(tile), space: at }
  const region = regionOf(f.estate, at)
  if (kind === 'g') {
    const same = region.flatMap((x) => (f.land[x]?.[1] === tile[1] ? [Number(f.land[x]![2])] : []))
    const won = same.reduce((a, b) => a + b + (knows(f, 7) ? 1 : 0), 0)
    f.points += won
    say('match', \`\${who} scores \${won} for \${ANIMALS[Number(tile[1])]}\`, id)
  }
  // Points for the space first, then the extra action, which may complete something else.
  if (region.every((x) => f.land[x])) {
    const won = SIZE_POINTS[region.length]! + PHASE_BONUS[s.letter]!
    f.points += won
    say('match', \`\${who} completes a region of \${region.length}: \${won} points\`, id)
    if (f.land.every((t, x) => t || landAt(f.estate, x) !== kind) && s.claims[kind].length < 2) {
      const large = !s.claims[kind].length
      const more = byPlayers(s.order.length)[large ? 'large' : 'small']
      s.claims[kind].push(id); f.bonuses.push({ land: kind, large }); f.points += more
      say('win', \`\${who} has filled every \${{ b: 'city', g: 'pasture', r: 'river', y: 'knowledge', c: 'castle', m: 'mine' }[kind]} space \${large ? 'first' : 'second'}: \${more} points\`, id)
    }
  }
  if (kind === 'r') { const t = s.track.find((x) => x.id === id)!; t.at++; t.stamp = ++s.stamp; s.todo.push({ do: 'ship' }) }
  if (kind === 'c') s.todo.push({ do: 'castle' })
  if (kind === 'b') {
    const b = Number(tile[1])
    if (b === 0) s.todo.push({ do: 'sell' })
    if (b === 1) s.todo.push({ do: 'fetch', kinds: ['b'] })
    if (b === 2) s.todo.push({ do: 'fetch', kinds: ['m', 'y', 'c'] })
    if (b === 3) s.todo.push({ do: 'fetch', kinds: ['r', 'g'] })
    if (b === 4) f.workers += 4
    if (b === 5) f.silver += 2
    if (b === 6) s.todo.push({ do: 'place' })
    if (b === 7) f.points += 4
  }
}
/** What can be done with a die, or with the free action of a castle (die 2). */
function dieActions(s: State, id: string, die: number): Action[] {
  const f = s.farms[id]!
  const value = die === 2 ? null : s.dice[id]![die]!.value
  const pays = (to: number, use: Land | 'take' | 'sell') => value === null || workersFor(f, value, to, use) <= f.workers
  return [
    ...s.depots.flatMap((d, depot) => (pays(depot + 1, 'take') ? [...new Set(d.tiles)].flatMap((tile) => (tile ? withDrop(f, { type: 'take' as const, die, depot, tile }) : [])) : [])),
    ...[...new Set(f.store)].flatMap((tile) => spacesFor(f, tile).flatMap((at): Action[] => (pays(dieAt(f.estate, at), kindOf(tile)) ? [{ type: 'place', die, tile, at }] : []))),
    ...f.goods.flatMap((n, good): Action[] => (n && pays(good + 1, 'sell') ? [{ type: 'sell', die, good }] : [])),
    { type: 'workers', die },
  ]
}
function todoActions(s: State, id: string, t: Todo): Action[] {
  const f = s.farms[id]!
  const skip: Action = { type: 'skip' }
  switch (t.do) {
    case 'castle': return dieActions(s, id, 2)
    case 'sell': return [...f.goods.flatMap((n, good): Action[] => (n ? [{ type: 'sell', die: 2, good }] : [])), skip]
    case 'place': return [...[...new Set(f.store)].flatMap((tile) => spacesFor(f, tile).map((at): Action => ({ type: 'place', die: 2, tile, at }))), skip]
    case 'fetch': return [...s.depots.flatMap((d, depot) => [...new Set(d.tiles)].flatMap((tile) => (tile && t.kinds.includes(kindOf(tile)) ? withDrop(f, { type: 'fetch' as const, depot, tile }) : []))), skip]
    case 'ship': {
      const out = s.depots.flatMap((d, depot): Action[] => {
        const one = d.goods.some(Boolean) ? keeps(f, together(s, depot, null)).filter((k) => k.length).map((keep): Action => ({ type: 'goods', depot, second: null, keep })) : []
        if (!knows(f, 5) || !d.goods.some(Boolean)) return one
        return [...one, ...neighbours(depot).flatMap((second) => (s.depots[second]!.goods.some(Boolean) && depot < second ? keeps(f, together(s, depot, second)).filter((k) => k.length).map((keep): Action => ({ type: 'goods', depot, second, keep })) : []))]
      })
      return [...out, skip]
    }
  }
}
const buys = (s: State, id: string): Action[] => {
  const f = s.farms[id]!
  if (s.bought || f.silver < BUY) return []
  return [...[...new Set(s.market)].flatMap((tile) => withDrop(f, { type: 'buy' as const, depot: null, tile })), ...(knows(f, 6) ? s.depots.flatMap((d, depot) => [...new Set(d.tiles)].flatMap((tile) => (tile ? withDrop(f, { type: 'buy' as const, depot, tile }) : []))) : [])]
}
/** Carries on until there is something to decide. */
function settle(s: State, say: Say, rng: Rng) {
  while (s.todo.length && todoActions(s, s.turn, s.todo.at(-1)!).length === 1 && s.todo.at(-1)!.do !== 'castle') { s.todo.pop(); say('pass', \`\${s.names[s.turn]} finds nothing to use here\`, s.turn) }
  if (!s.todo.length && s.dice[s.turn]!.every((d) => d.used) && !buys(s, s.turn).length) endTurn(s, say, rng)
}

export const engine: GameDefinition<State, Action, Config> = {
  id: 'estate-bottled',
  version: '1.0.0',
  title: 'Estate Bottled',
  tagline: 'Two dice, one estate, a hundred plans. Plays by the rules of The Castles of Burgundy.',
  description: 'It is the time of the great wine estates. Two dice a round decide which tiles you may take and where they fit on your land. Settle towns, fill the pastures, ship your goods, and finish every corner before the others do.',
  galaxy: 'Family Games',
  solarSystem: 'Tile Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [60, 100],
  difficulty: 'hard',
  ageGuidance: '12+',
  mechanics: ['Dice as actions', 'Tile laying', 'Set collection'],
  tags: ['strategy', 'dice', 'tiles'],
  components: ['Seven depots', '9 estates', '164 six-sided tiles', '42 goods tiles', '12 bonus tiles', 'Workers and Silverlings', '9 dice'],
  objective: 'Score the most points by filling your estate with the tiles your dice allow.',
  credits: 'Original edition with its own estates, tiles, art and wording. Plays by the rules of The Castles of Burgundy. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: \`Have the most points after \${c.phases} phases of five rounds.\${c.phases === 3 ? ' The original has five phases.' : ''}\` },
    { title: 'Setup', body: \`Everybody has an estate of 37 spaces with a castle on it, three random goods and 1 Silverling. The first player gets 1 worker, the next 2, and so on.\${c.estates === 'own' ? ' Choose one of two estates and the space for your first castle.' : ''}\` },
    { title: 'Each phase', body: 'The depots are cleared of tiles, and new ones are laid out. Goods stay. Five new goods are ready, one for each round.' },
    { title: 'Each round', body: 'Everybody rolls two dice. The white die sends one goods tile to a depot. Then the players take their turns in the order of the track.' },
    { title: 'Your turn', body: 'Do one action with each die, in any order: take a tile, add a tile, sell goods or take workers.' },
    { title: 'Workers', body: 'Pay a worker to change a die by one, up or down. From 6 you can go on to 1 and back. You may use several.' },
    { title: 'Take a tile', body: 'Take any tile from the depot with the number of your die. It goes into your storage, which holds three. If it is full, throw one away first.' },
    { title: 'Add a tile', body: 'Move a tile from your storage to an empty space on your estate with its colour and the number of your die, next to a tile that is already there. Most tiles then do something at once.' },
    { title: 'Sell goods', body: 'The die says which type. Sell all you have of it. You get 1 Silverling, and 2, 3 or 4 points a tile with 2, 3 or 4 players.' },
    { title: 'Take workers', body: 'Any die brings 2 workers.' },
    { title: 'Buying', body: \`Once a turn, at any time, you may pay \${BUY} Silverlings for a tile from the black depot in the middle.\` },
    { title: 'Ships', body: 'Take all goods from one depot of your choice, and move one step ahead on the turn order track, on top of anybody there. You can hold three types of goods. What does not fit stays behind.' },
    { title: 'Animals', body: 'Score the number of animals on the tile. All tiles with the same animal in the same pasture score again.' },
    { title: 'Castles', body: 'Do another action at once, with any die value you like.' },
    { title: 'Mines', body: 'Each brings 1 Silverling at the end of every phase.' },
    { title: 'Buildings', body: BUILDINGS.map((b) => \`\${b.name}: \${b.does}\`).join('. ') + '. A city may have only one building of each type.' },
    { title: 'Knowledge', body: 'The 26 yellow tiles change a rule for you, or score at the end. Your phone explains each one.' },
    { title: 'Finishing a region', body: \`A region of 1 to 8 spaces scores \${SIZE_POINTS.slice(1).join(', ')} points when it is full. Add \${PHASE_BONUS.slice(0, c.phases).join(', ')} points in phases \${[...'ABCDE'].slice(0, c.phases).join(', ')}.\` },
    { title: 'Finishing a colour', body: 'The first player to fill all spaces of one colour gets a large bonus tile (5, 6 or 7 points with 2, 3 or 4 players). The second gets a small one (2, 3 or 4).' },
    { title: 'The end', body: 'Add 1 point for every goods tile, 1 for every Silverling, 1 for every two workers, and your yellow tiles. If tied, fewest empty spaces wins, then whoever is later in turn order.' },
  ],
  defaultConfiguration: { estates: 'same', phases: 5 },
  configurationSchema: config,
  configurationFields: [
    { key: 'estates', type: 'choice', label: 'Estates', help: 'For a first game, everybody has the same one.', options: [{ value: 'same', label: 'Estate 1 for all' }, { value: 'own', label: 'Everybody chooses from two' }] },
    { key: 'phases', type: 'choice', label: 'Length', help: 'The original has five phases.', options: [{ value: 3, label: '3 phases, shorter' }, { value: 5, label: '5 phases' }] },
  ],
  artwork: { skin: 'estate-bottled', planet: 'banded', landscape: 'mesas', primary: '#6B1F33', secondary: '#5E7445', accent: '#C9A24B', sky: '#F1E8D6', ground: '#3A1A22' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const { order } = seats
    const { starter } = highestStarts(rng, order, 1)
    const first = order.indexOf(starter)
    const row = [...order.slice(first), ...order.slice(0, first)]
    // Six knowledge tiles, and one 2 and one 4 of every animal, have a black back.
    const know = shuffle(rng, Array.from({ length: 26 }, (_, i) => \`y\${i + 1}\`))
    const many = (t: Tile, n: number) => Array<Tile>(n).fill(t)
    const black = shuffle(rng, [...BUILDINGS.flatMap((_, b) => many(\`b\${b}\`, 2)), ...ANIMALS.flatMap((_, a) => [\`g\${a}2\`, \`g\${a}4\`]), ...know.splice(0, 6), ...many('c', 2), ...many('m', 2), ...many('r', 6)])
    const supply: Record<Land, Tile[]> = { b: shuffle(rng, BUILDINGS.flatMap((_, b) => many(\`b\${b}\`, 5))), g: shuffle(rng, ANIMALS.flatMap((_, a) => [\`g\${a}2\`, \`g\${a}3\`, \`g\${a}3\`, \`g\${a}3\`, \`g\${a}4\`])), y: know, c: many('c', 10), m: many('m', 10), r: many('r', 20) }
    const goods = shuffle(rng, GOODS.flatMap((_, i) => Array<number>(7).fill(i)))
    const sides = shuffle(rng, [1, 3, 5, 7])
    const farm = (i: number): Farm => { const g = GOODS.map(() => 0); for (const x of goods.splice(0, 3)) g[x]!++; return { estate: 0, land: ESTATES[0]!.land.split('').map((_, at) => (at === MIDDLE && config.estates === 'same' ? 'c' : null)), store: [], goods: g, sold: GOODS.map(() => 0), silver: 1, workers: i + 1, points: 0, bonuses: [] } }
    const farms = Object.fromEntries(row.map((id, i) => [id, farm(i)]))
    const s: State = {
      ...seats, config, farms, offers: config.estates === 'own' ? Object.fromEntries(order.map((id, i) => [id, [sides[i]!, sides[i]! + 1]])) : {}, phase: config.estates === 'own' ? 'estate' : 'turn', letter: 0, round: 0, supply, black,
      depots: DEPOTS.map(() => ({ tiles: [], goods: GOODS.map(() => 0) })), market: [], piles: Array.from({ length: 5 }, () => goods.splice(0, 5)), coming: [], track: row.map((id, i) => ({ id, at: 0, stamp: row.length - i })), stamp: row.length, row, turn: starter, white: 1, dice: {}, bought: false, todo: [], claims: each(() => []), last: null, start: starter, n: 0,
    }
    setUpPhase(s)
    if (s.phase === 'turn') startRound(s, () => {}, rng)
    return s
  },
  getActivePlayers: (s) => (s.phase === 'done' || s.order.length < 2 ? [] : s.phase === 'estate' ? s.order.filter((id) => !s.farms[id]!.land.some(Boolean)) : [s.turn]),
  getLegalActions(s, id): Action[] {
    if (!this.getActivePlayers(s).includes(id)) return []
    if (s.phase === 'estate') return s.offers[id]!.flatMap((estate) => [...ESTATES[estate]!.land].flatMap((l, at): Action[] => (l === 'c' ? [{ type: 'estate', estate, at }] : [])))
    if (s.todo.length) return todoActions(s, id, s.todo.at(-1)!)
    const dice = s.dice[id]!
    const open = [0, 1].filter((d) => !dice[d]!.used && !(d === 1 && !dice[0]!.used && dice[0]!.value === dice[1]!.value))
    return [...open.flatMap((d) => dieActions(s, id, d)), ...buys(s, id), ...(open.length ? [] : [{ type: 'end' } as Action])]
  },
  validateAction(s, id, action) { return judge(this, s, id, action, (a) => (a.type === 'place' ? 'That tile cannot go there with this die.' : a.type === 'buy' ? 'You cannot buy that now.' : a.type === 'end' ? 'Use both dice first.' : 'That is not possible now.')) },
  applyAction(prev, id, action, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const say: Say = (kind, text, playerId) => events.push({ kind, text, ...(playerId ? { playerId } : {}) })
    const f = s.farms[id]!
    const who = s.names[id]!
    if (action.type === 'estate') {
      f.estate = action.estate; f.land[action.at] = 'c'
      say('ready', \`\${who} moves into estate \${action.estate + 1}\`, id)
      if (!this.getActivePlayers(s).length) { s.phase = 'turn'; startRound(s, say, rng) }
      return { state: s, events }
    }
    if (action.type === 'end') { endTurn(s, say, rng); return { state: s, events } }
    /** Marks the die, and pays the workers it takes. */
    const spend = (die: number, to: number | null, use: Land | 'take' | 'sell') => { if (die === 2) { s.todo.pop(); return } const d = s.dice[id]![die]!; if (to !== null) f.workers -= workersFor(f, d.value, to, use); d.used = true }
    s.n++
    switch (action.type) {
      case 'take': spend(action.die, action.depot + 1, 'take'); pick(s, action.depot, action.tile); store(f, action.tile, action.drop); say('draw', \`\${who} takes \${tileName(action.tile)} from depot \${action.depot + 1}\`, id); break
      case 'place': spend(action.die, dieAt(f.estate, action.at), kindOf(action.tile)); place(s, id, action.tile, action.at, say); break
      case 'sell': spend(action.die, action.good + 1, 'sell'); sell(s, id, action.good, say); break
      case 'workers': spend(action.die, null, 'take'); f.workers += knows(f, 14) ? 4 : 2; if (knows(f, 13)) f.silver++; say('draw', \`\${who} takes workers\`, id); break
      case 'buy': f.silver -= BUY; s.bought = true; if (action.depot === null) s.market.splice(s.market.indexOf(action.tile), 1); else pick(s, action.depot, action.tile); store(f, action.tile, action.drop); say('coin', \`\${who} buys \${tileName(action.tile)}\`, id); break
      case 'fetch': s.todo.pop(); pick(s, action.depot, action.tile); store(f, action.tile, action.drop); say('draw', \`\${who} also takes \${tileName(action.tile)}\`, id); break
      case 'goods': {
        s.todo.pop()
        let n = 0
        for (const d of [action.depot, ...(action.second === null ? [] : [action.second])]) for (const g of action.keep) { const k = s.depots[d]!.goods[g]!; f.goods[g]! += k; n += k; s.depots[d]!.goods[g] = 0 }
        say('match', \`\${who} loads \${plural(n, 'goods tile')}\`, id)
        break
      }
      case 'skip': s.todo.pop()
    }
    settle(s, say, rng)
    return { state: s, events }
  },
  getPublicState(s): Public {
    const done = s.phase === 'done'
    const most = Math.max(...s.track.map((t) => t.at))
    return {
      config: s.config, order: s.order, farms: s.farms, phase: s.phase, letter: s.letter, round: s.round, depots: s.depots, market: s.market, coming: s.coming, later: s.config.phases - s.letter - 1, turn: s.turn, row: s.row, active: this.getActivePlayers(s), white: s.white, dice: s.dice, bought: s.bought, todo: s.todo.at(-1) ?? null, claims: s.claims, offers: s.phase === 'estate' ? s.offers : null,
      track: Array.from({ length: most + 1 }, (_, at) => s.track.filter((t) => t.at === at).sort((a, b) => b.stamp - a.stamp).map((t) => t.id)), last: s.last, n: s.n,
      final: done ? Object.fromEntries(s.order.map((id) => [id, scoreEnd(s, id)])) : null,
      tally: Object.fromEntries(s.order.map((id) => [id, \`\${done ? scoreEnd(s, id).total : s.farms[id]!.points} points\`])),
      progress: { label: \`Phase \${'ABCDE'[s.letter]}\`, text: \`Round \${Math.max(1, s.round)} of \${ROUNDS}\`, value: (s.letter * ROUNDS + Math.max(0, s.round - 1)) / (s.config.phases * ROUNDS) },
    }
  },
  getPlayerState: (s, id): Private => ({ offers: s.phase === 'estate' ? (s.offers[id] ?? null) : null }),
  getGameResult(s): GameResult | null {
    if (s.order.length === 1) return { outcome: 'win', winnerIds: [s.order[0]!], reason: 'Everybody else left', ranking: [{ playerId: s.order[0]!, rank: 1, score: s.farms[s.order[0]!]!.points, detail: '' }], stats: [] }
    if (s.phase !== 'done') return null
    const total = Object.fromEntries(s.order.map((id) => [id, scoreEnd(s, id)]))
    const late = inOrder(s)
    // Points, then fewest empty spaces, then later in turn order.
    const exact = (id: string) => total[id]!.total * 10_000 + (100 - emptySpaces(s.farms[id]!)) * 10 + late.indexOf(id)
    const winner = [...s.order].sort((a, b) => exact(b) - exact(a))[0]!
    return {
      outcome: 'win', winnerIds: [winner], reason: \`Best score: \${total[winner]!.total} points\`,
      ranking: rankBy(s.order, exact, (id) => { const t = total[id]!; return \`\${t.before} in play, \${t.total - t.before} at the end\` }).map((r) => ({ ...r, score: total[r.playerId]!.total })),
      stats: [{ label: 'Tiles placed', value: \`\${s.order.reduce((n, id) => n + 37 - emptySpaces(s.farms[id]!), 0)}\` }, { label: 'Goods sold', value: \`\${s.order.reduce((n, id) => n + s.farms[id]!.sold.reduce((a, b) => a + b, 0), 0)}\` }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events }
    const say: Say = (kind, text, playerId) => events.push({ kind, text, ...(playerId ? { playerId } : {}) })
    say('left', \`\${s.names[id]} left the game\`, id)
    s.order = s.order.filter((o) => o !== id)
    s.track = s.track.filter((t) => t.id !== id)
    if (s.order.length < 2) return { state: s, events }
    // Dice for the next round come from the game's own numbers, since nobody rolls here.
    let seed = s.n * 7919 + 17
    const rng: Rng = { ...({} as Rng), next: () => (seed = (seed * 16807) % 2147483647) / 2147483647 }
    if (s.phase === 'estate') { if (!this.getActivePlayers(s).length) { s.phase = 'turn'; startRound(s, say, rng) } return { state: s, events } }
    if (s.turn === id) endTurn(s, say, rng)
    return { state: s, events }
  },
}
`;export{e as default};