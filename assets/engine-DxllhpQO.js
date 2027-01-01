var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle, type Rng } from '../../../shared/rng'
import { judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { BUILDINGS, GOOD, GOODS, ROLE, ROLES, SETUP, type Good, type Job, type Role, type Tile } from './town'

export const config = z.strictObject({ open: z.boolean(), short: z.boolean() })
export type Config = z.infer<typeof config>
export const SPACES = 12, HOUSE = 4, QUARRIES = 8
export interface Estate {
  coins: number
  points: number
  /** Barrels, in the order of GOODS. */
  goods: number[]
  island: { tile: Tile; on: boolean }[]
  city: { b: number; on: number }[]
  /** Colonists without work, waiting at the quay. */
  quay: number
}
export interface Ship { size: number; good: Good | null; n: number }
export interface State extends Seats {
  config: Config
  estates: Record<string, Estate>
  roles: { role: Role; coins: number; by: string | null }[]
  governor: string
  /** Whose turn it is to choose a role. */
  picker: string
  phase: 'role' | 'settler' | 'mayor' | 'builder' | 'craftsman' | 'trader' | 'captain' | 'store' | 'over'
  role: Role | null
  /** Players still to act in this phase, in order. In the mayor phase all of them at once. */
  queue: string[]
  row: Good[]
  tiles: Good[]
  usedTiles: Good[]
  quarries: number
  supply: number[]
  left: number[]
  colonists: number
  ship: number
  chips: number
  house: Good[]
  ships: Ship[]
  hidden: boolean
  boats: string[]
  refused: string[]
  bonus: boolean
  produced: Record<string, number[]>
  ending: string | null
  round: number
  last: { playerId: string; type: string; role?: Role; tile?: Tile; b?: number; good?: Good; n?: number; ship?: number; coins?: number; count: number } | null
  end: Record<string, Tally> | null
}
export interface Tally { shipped: number; buildings: number; large: number }
export type Action =
  | { type: 'role'; role: Role } | { type: 'hidden' } | { type: 'tile'; i: number } | { type: 'quarry' } | { type: 'pass' }
  | { type: 'man' | 'lift'; where: 'island' | 'city'; i: number } | { type: 'fill' } | { type: 'done' }
  | { type: 'build'; b: number } | { type: 'bonus'; good: Good } | { type: 'sell'; good: Good } | { type: 'load'; good: Good; ship: number } | { type: 'boat'; good: Good } | { type: 'keep'; kinds: Good[]; one: Good | null }
export interface Public extends PanelInfo {
  config: Config; estates: Record<string, Omit<Estate, 'points'> & { points: number | null }>; roles: State['roles']; governor: string; picker: string; phase: State['phase']; role: Role | null; queue: string[]; row: Good[]; tiles: number; quarries: number; supply: number[]; left: number[]; colonists: number; ship: number; chips: number; house: Good[]; ships: Ship[]; produced: State['produced']; ending: string | null; round: number; last: State['last']; end: State['end']
}
export interface Private { points: number }

const G = (g: Good) => GOODS.indexOf(g)
const sum = (l: readonly number[]) => l.reduce((a, b) => a + b, 0)
/** Is this building there with somebody working in it? */
export const works = (e: Pick<Estate, 'city'>, job: Job) => e.city.some((c) => BUILDINGS[c.b]!.job === job && c.on > 0)
export const citySpaces = (e: Pick<Estate, 'city'>) => e.city.reduce((n, c) => n + (BUILDINGS[c.b]!.large ? 2 : 1), 0)
const has = (e: Estate, b: number) => e.city.some((c) => c.b === b)
export const colonistsOf = (e: Omit<Estate, 'points'>) => e.quay + e.island.filter((t) => t.on).length + sum(e.city.map((c) => c.on))
export const price = (e: Pick<Estate, 'island'>, b: number, builder: boolean) => { const x = BUILDINGS[b]!; return Math.max(0, x.cost - Math.min(x.column, e.island.filter((t) => t.tile === 'quarry' && t.on).length) - (builder ? 1 : 0)) }
/** Barrels an estate could make, before the supply is checked. */
export const output = (e: Pick<Estate, 'island' | 'city'>) => GOODS.map((g) => { const fields = e.island.filter((t) => t.tile === g && t.on).length; return g === 'corn' ? fields : Math.min(fields, sum(e.city.map((c) => (BUILDINGS[c.b]!.makes === g ? c.on : 0)))) })
const slots = (e: Estate) => [...e.island.flatMap((t, i) => (t.on ? [] : [{ where: 'island' as const, i }])), ...e.city.flatMap((c, i) => (c.on < BUILDINGS[c.b]!.circles ? [{ where: 'city' as const, i }] : []))]
const emptyCircles = (e: Estate) => e.city.reduce((n, c) => n + BUILDINGS[c.b]!.circles - c.on, 0)
const from = (order: readonly string[], id: string) => { const i = order.indexOf(id); return order.map((_, k) => order[(i + k) % order.length]!) }

const canSell = (s: State, id: string) => { const e = s.estates[id]!; return s.house.length >= HOUSE ? [] : GOODS.filter((g) => e.goods[G(g)]! > 0 && (!s.house.includes(g) || works(e, 'broker'))) }
export function loads(s: Pick<State, 'ships'>, goods: readonly number[]): { good: Good; ship: number }[] {
  return GOODS.flatMap((good) => {
    const n = goods[G(good)]!
    if (!n) return []
    const on = s.ships.findIndex((x) => x.good === good)
    if (on >= 0) return s.ships[on]!.n < s.ships[on]!.size ? [{ good, ship: on }] : []
    // On an empty ship as much as possible has to go along.
    const free = s.ships.flatMap((x, ship) => (x.good === null ? [{ ship, n: Math.min(n, x.size) }] : [])), most = Math.max(0, ...free.map((f) => f.n))
    return free.filter((f) => f.n === most).map((f) => ({ good, ship: f.ship }))
  })
}
const boat = (s: State, id: string) => (works(s.estates[id]!, 'boatyard') && !s.boats.includes(id) ? GOODS.filter((g) => s.estates[id]!.goods[G(g)]! > 0) : [])
const canShip = (s: State, id: string) => loads(s, s.estates[id]!.goods).length > 0 || (!s.refused.includes(id) && boat(s, id).length > 0)
const kindsKept = (e: Estate) => (works(e, 'shed') ? 1 : 0) + (works(e, 'granary') ? 2 : 0)
function pick<T>(l: T[], n: number): T[][] { return n <= 0 ? [[]] : l.flatMap((x, i) => pick(l.slice(i + 1), n - 1).map((r) => [x, ...r])) }
/** Ways to store goods after shipping: whole kinds in the stores, and one single barrel outside. */
export function keeps(e: Estate): { kinds: Good[]; one: Good | null }[] {
  const held = GOODS.filter((g) => e.goods[G(g)]! > 0)
  return pick(held, Math.min(held.length, kindsKept(e))).flatMap((kinds): { kinds: Good[]; one: Good | null }[] => { const rest = held.filter((g) => !kinds.includes(g)); return rest.length ? rest.map((one) => ({ kinds, one })) : [{ kinds, one: null }] })
}
const loses = (e: Estate, k: { kinds: Good[]; one: Good | null }) => sum(e.goods.map((n, i) => (k.kinds.includes(GOODS[i]!) ? 0 : n - (k.one === GOODS[i] && n ? 1 : 0))))

function colonist(s: State): boolean { if (s.colonists) { s.colonists--; return true } if (s.ship) { s.ship--; return true } return false }
function refillRow(s: State, rng: Rng) {
  s.usedTiles.push(...s.row)
  s.row = []
  while (s.row.length <= s.order.length) {
    if (!s.tiles.length) { if (!s.usedTiles.length) break; s.tiles = shuffle(rng, s.usedTiles); s.usedTiles = [] }
    s.row.push(s.tiles.shift()!)
  }
}
export function finalTally(e: Estate): Tally {
  const b = e.city.map((c) => BUILDINGS[c.b]!), n = e.island.length
  const large = (works(e, 'guild') ? sum(b.map((x) => (x.makes ? (x.circles > 1 ? 2 : 1) : 0))) : 0) + (works(e, 'manor') ? Math.max(4, n - 5) : 0) + (works(e, 'barracks') ? Math.floor(colonistsOf(e) / 3) : 0) + (works(e, 'exchange') ? Math.floor(e.points / 4) : 0) + (works(e, 'assembly') ? b.filter((x) => !x.makes).length : 0)
  return { shipped: e.points, buildings: sum(b.map((x) => x.points)), large }
}
function finish(s: State) { s.end = Object.fromEntries(s.order.map((id) => [id, finalTally(s.estates[id]!)])); s.phase = 'over'; s.queue = [] }
const score = (s: State, id: string) => { const t = s.end?.[id] ?? finalTally(s.estates[id]!); return t.shipped + t.buildings + t.large }
const wealth = (s: State, id: string) => s.estates[id]!.coins + sum(s.estates[id]!.goods)
const better = (s: State, a: string, b: string) => score(s, b) - score(s, a) || wealth(s, b) - wealth(s, a)

type Log = (kind: string, text: string, id?: string) => void
function award(s: State, id: string, n: number) { s.estates[id]!.points += n; s.chips = Math.max(0, s.chips - n); if (!s.chips) s.ending ??= 'The last victory point chip is gone' }
/** The next player chooses a role, or the round ends. */
function closeRole(s: State) {
  s.role = null
  s.queue = []
  const next = nextAfter(s.order, s.picker)
  if (s.roles.filter((r) => r.by).length < s.order.length) { s.picker = next; s.phase = 'role'; return }
  if (s.ending) return finish(s)
  for (const r of s.roles) { if (!r.by) r.coins++; r.by = null }
  s.governor = nextAfter(s.order, s.governor)
  s.picker = s.governor
  s.phase = 'role'
  s.round++
}
/** Drops everybody from the front of the queue who has nothing to decide, and ends the phase when nobody is left. */
function roll(s: State, rng: Rng | null, log: Log) {
  const skip = (id: string): boolean => {
    const e = s.estates[id]!
    if (s.phase === 'settler') return e.island.length >= SPACES || (!s.row.length && !(s.quarries && mayQuarry(s, id)) && !(works(e, 'homestead') && !s.hidden && s.tiles.length > 0))
    if (s.phase === 'builder') return !buildable(s, id).length
    if (s.phase === 'trader') return !canSell(s, id).length
    if (s.phase === 'store') { const all = keeps(e); if (all.length > 1 && all.some((k) => loses(e, k))) return false; store(s, id, all[0]!); return true }
    return false
  }
  if (s.phase === 'captain') {
    // Round and round until nobody can load any more.
    if (!s.queue.length) return
    const next = s.queue.find((id) => canShip(s, id))
    if (next) { s.queue = from(s.queue, next); return }
    s.phase = 'store'
    s.queue = from(s.order, s.picker)
  }
  if (s.phase === 'mayor' || s.phase === 'craftsman') return
  while (s.queue.length && skip(s.queue[0]!)) { s.queue.shift(); s.hidden = false }
  if (s.queue.length) return
  if (s.phase === 'settler') { if (rng) refillRow(s, rng); else if (!s.row.length) s.row = s.tiles.splice(0, s.order.length + 1) }
  if (s.phase === 'trader' && s.house.length >= HOUSE) { for (const g of s.house) s.supply[G(g)]!++; s.house = []; log('shuffle', 'The trading house is emptied') }
  if (s.phase === 'store') for (const x of s.ships) if (x.good && x.n >= x.size) { s.supply[G(x.good)]! += x.n; x.good = null; x.n = 0; log('move', 'A full ship sails') }
  closeRole(s)
}
const mayQuarry = (s: State, id: string) => id === s.picker || works(s.estates[id]!, 'stonecutter')
const buildable = (s: State, id: string) => { const e = s.estates[id]!, room = SPACES - citySpaces(e); return BUILDINGS.flatMap((x, b) => (s.left[b]! > 0 && !has(e, b) && room >= (x.large ? 2 : 1) && price(e, b, id === s.picker) <= e.coins ? [b] : [])) }
function store(s: State, id: string, k: { kinds: Good[]; one: Good | null }) { const e = s.estates[id]!; e.goods = e.goods.map((n, i) => { const g = GOODS[i]!, keep = k.kinds.includes(g) ? n : k.one === g ? Math.min(1, n) : 0; s.supply[i]! += n - keep; return keep }) }
function boardShip(s: State) {
  const want = Math.max(s.order.length, sum(s.order.map((id) => emptyCircles(s.estates[id]!)))), n = Math.min(want, s.colonists)
  if (n < want) s.ending ??= 'There are not enough colonists for the ship'
  s.colonists -= n
  s.ship = n
}
/** Fills empty circles: plants that then produce first, then the rest. */
function fill(e: Estate) {
  while (e.quay) {
    const free = slots(e)
    if (!free.length) return
    const gain = (x: (typeof free)[number]) => {
      if (x.where === 'island') { const t = e.island[x.i]!.tile; if (t === 'quarry') return 3; if (t === 'corn') return 6; const fields = e.island.filter((q) => q.tile === t && q.on).length, room = sum(e.city.map((c) => (BUILDINGS[c.b]!.makes === t ? c.on : 0))); return fields < room ? 9 : sum(e.city.map((c) => (BUILDINGS[c.b]!.makes === t ? BUILDINGS[c.b]!.circles : 0))) > fields ? 5 : 1 }
      const b = BUILDINGS[e.city[x.i]!.b]!
      if (!b.makes) return b.large ? 8 : 7
      const fields = e.island.filter((q) => q.tile === b.makes && q.on).length, on = sum(e.city.map((c) => (BUILDINGS[c.b]!.makes === b.makes ? c.on : 0)))
      return on < fields ? 9 : e.island.filter((q) => q.tile === b.makes).length > on ? 5.5 : 0.5
    }
    const best = free.reduce((a, b) => (gain(b) > gain(a) ? b : a))
    if (best.where === 'island') e.island[best.i]!.on = true
    else e.city[best.i]!.on++
    e.quay--
  }
}

/** Colonists and chips at the start. The shorter game has half of them. */
const stock = (n: number, c: Config) => (c.short ? Math.ceil(n / 2) : n)

export const engine: GameDefinition<State, Action, Config> = {
  id: 'windward',
  version: '1.0.0',
  title: 'Windward',
  tagline: 'Pick a role and everybody plays it. Plays by the rules of Puerto Rico.',
  description: 'Plant, build, produce and ship on a trading island. Each role you choose helps everyone at the table, but it should help you a little more.',
  galaxy: 'The Classics',
  solarSystem: 'Modern Classics',
  parentGameId: null,
  minPlayers: 3,
  maxPlayers: 5,
  engineLimits: { min: 3, max: 5 },
  estimatedDuration: [70, 120],
  difficulty: 'hard',
  ageGuidance: '12+',
  mechanics: ['Role selection', 'Engine building', 'Shipping'],
  tags: ['strategy', 'economy', 'expert'],
  components: ['8 role cards', '49 buildings', '58 island tiles', '50 barrels', 'Colonists', 'Doubloons', 'Three cargo ships'],
  objective: 'Earn the most victory points with shipped goods and buildings.',
  credits: 'Original edition with its own island, building names, art and wording. Plays by the rules of Puerto Rico. Unofficial. Not connected with the publisher.',
  simultaneous: true,
  rules: (c) => [
    { title: 'Goal', body: 'Have the most victory points from shipped goods and buildings.' },
    { title: 'A round', body: 'The governor starts. In turn, each player takes one role that is still free. Everybody then does what the role says, starting with the player who took it. Only that player also gets its privilege. A role nobody took gets 1 doubloon for whoever takes it later.' },
    { title: 'Settler', body: 'Take one open plantation for your island. The settler may take a quarry instead. An island holds 12 tiles.' },
    { title: 'Mayor', body: 'The mayor gets one colonist, then the ship is shared out one by one. Put your colonists on the circles of your tiles and buildings. Only tiles with a colonist work. Then the ship is filled for next time: one for every empty circle on buildings, and at least one for each player.' },
    { title: 'Builder', body: 'Buy one building. The builder pays 1 less. Each working quarry takes off 1 more, but only as many as the column of the building allows. You may own each building once. A city has 12 spaces, and large buildings take two.' },
    { title: 'Craftsman', body: 'Corn grows by itself. Every other kind needs a working plantation and a working circle in its works for each barrel. The craftsman gets one more barrel of a kind they made.' },
    { title: 'Trader', body: 'Sell one barrel: corn brings 0, indigo 1, sugar 2, tobacco 3 and coffee 4 doubloons. The trader gets 1 more. The trading house has four places and takes each kind only once. When it is full it closes and is emptied.' },
    { title: 'Captain', body: 'In turn, load goods until nobody can. You must load if you can, and all you have of that kind that fits. Each ship carries one kind, and no two ships the same kind. Each barrel scores 1 point, and the captain gets 1 more. Afterwards you may keep one barrel, and more only with a Shed or Granary. Full ships sail.' },
    { title: 'Prospector', body: 'Take 1 doubloon. Nobody else does anything. There is one with four players and there are two with five.' },
    { title: 'Buildings', body: BUILDINGS.map((b) => \`\${b.name} (\${b.cost}): \${b.text}\`).join(' ') },
    { title: 'The end', body: \`The game ends after the round in which the colonist ship cannot be filled, somebody fills all 12 city spaces, or the last victory point chip is taken.\${c.short ? ' This shorter game has half the colonists and chips.' : ''}\` },
    { title: 'Final scoring', body: 'Add your shipped points, the points on all your buildings, and the extra points of large buildings that have a colonist. Ties go to more doubloons and barrels together.' },
  ],
  defaultConfiguration: { open: false, short: false },
  configurationSchema: config,
  configurationFields: [{ key: 'open', type: 'boolean', label: 'Show victory points', help: 'In the rulebook shipped points stay secret until the end.' }, { key: 'short', type: 'boolean', label: 'Shorter game', help: 'About half of the colonists and victory point chips, so the end comes sooner.' }],
  artwork: { skin: 'windward', planet: 'banded', landscape: 'islands', primary: '#EE7B5B', secondary: '#0E4A56', accent: '#FCE7C3', sky: '#2BA6A4', ground: '#08303A' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players), n = seats.order.length, set = SETUP[n]!, governor = seats.order[randomInt(rng, 0, n - 1)]!
    const seat = from(seats.order, governor), tiles = GOODS.flatMap((g) => Array.from({ length: GOOD[g].tiles - (g === 'indigo' ? set.indigo : g === 'corn' ? n - set.indigo : 0) }, () => g))
    const deck = shuffle(rng, tiles)
    return {
      ...seats, config, estates: Object.fromEntries(seats.order.map((id): [string, Estate] => [id, { coins: set.coins, points: 0, goods: [0, 0, 0, 0, 0], island: [{ tile: seat.indexOf(id) < set.indigo ? 'indigo' : 'corn', on: false }], city: [], quay: 0 }])),
      roles: ROLES.slice(0, 6 + set.prospectors).map((role) => ({ role, coins: 0, by: null })), governor, picker: governor, phase: 'role', role: null, queue: [], row: deck.splice(0, n + 1), tiles: deck, usedTiles: [], quarries: QUARRIES, supply: GOODS.map((g) => GOOD[g].barrels), left: BUILDINGS.map((b) => b.count),
      colonists: stock(set.colonists, config), ship: n, chips: stock(set.points, config), house: [], ships: set.ships.map((size) => ({ size, good: null, n: 0 })), hidden: false, boats: [], refused: [], bonus: false, produced: {}, ending: null, round: 1, last: null, end: null,
    }
  },
  getActivePlayers: (s) => (s.phase === 'over' ? [] : s.phase === 'role' ? [s.picker] : s.phase === 'mayor' ? s.queue : s.queue.slice(0, 1)),
  getLegalActions(s, id) {
    if (s.phase === 'over' || !s.estates[id] || !this.getActivePlayers(s).includes(id)) return []
    const e = s.estates[id]!
    switch (s.phase) {
      case 'role': return s.roles.flatMap((r): Action[] => (r.by ? [] : [{ type: 'role', role: r.role }]))
      case 'settler': return [...(works(e, 'homestead') && !s.hidden && s.tiles.length ? [{ type: 'hidden' } as const] : []), ...(e.island.length < SPACES ? [...s.row.map((_, i): Action => ({ type: 'tile', i })), ...(s.quarries && mayQuarry(s, id) ? [{ type: 'quarry' } as const] : [])] : []), { type: 'pass' }]
      case 'mayor': {
        const free = slots(e)
        return [...(e.quay ? free.map((x): Action => ({ type: 'man', ...x })) : []), ...e.island.flatMap((t, i): Action[] => (t.on ? [{ type: 'lift', where: 'island', i }] : [])), ...e.city.flatMap((c, i): Action[] => (c.on ? [{ type: 'lift', where: 'city', i }] : [])), ...(e.quay && free.length ? [{ type: 'fill' } as const] : [{ type: 'done' } as const])]
      }
      case 'builder': return [...buildable(s, id).map((b): Action => ({ type: 'build', b })), { type: 'pass' }]
      case 'craftsman': return GOODS.filter((g) => s.produced[id]![G(g)]! > 0 && s.supply[G(g)]! > 0).map((good) => ({ type: 'bonus', good }))
      case 'trader': return [...canSell(s, id).map((good): Action => ({ type: 'sell', good })), { type: 'pass' }]
      case 'captain': { const l = loads(s, e.goods); return [...l.map((x): Action => ({ type: 'load', ...x })), ...boat(s, id).map((good): Action => ({ type: 'boat', good })), ...(l.length ? [] : [{ type: 'pass' } as const])] }
      case 'store': return keeps(e).map((k) => ({ type: 'keep', ...k }))
    }
    return []
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => {
      if (s.phase === 'role') return a.type === 'role' ? 'That role is already taken this round.' : 'Choose a role first.'
      if (a.type === 'quarry') return s.quarries ? 'Only the settler or a Stonecutter may take a quarry.' : 'There are no quarries left.'
      if (s.phase === 'mayor') return a.type === 'done' ? 'Every colonist who can work has to.' : 'That circle is not free.'
      if (a.type === 'build') { const b = Number(a.b); return !BUILDINGS[b] ? 'There is no such building.' : has(s.estates[id]!, b) ? 'You already have that building.' : !s.left[b] ? 'That building is sold out.' : price(s.estates[id]!, b, id === s.picker) > s.estates[id]!.coins ? 'You do not have enough doubloons.' : 'Your city has no room for that.' }
      if (a.type === 'sell') return 'The trading house does not take that.'
      if (s.phase === 'captain') return a.type === 'pass' ? 'You have to load if you can.' : 'You cannot load that there.'
      return 'That is not a move in this game.'
    })
  },
  applyAction(prev, id, a, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const log: Log = (kind, text, who) => events.push({ kind, text, ...(who ? { playerId: who } : {}) })
    const e = s.estates[id]!, name = s.names[id]!
    const mark = (last: Omit<NonNullable<State['last']>, 'playerId' | 'count'>) => { s.last = { playerId: id, ...last, count: (s.last?.count ?? 0) + 1 } }
    const next = () => { s.queue.shift(); s.hidden = false }
    switch (a.type) {
      case 'role': {
        const r = s.roles.find((x) => x.role === a.role)!
        r.by = id
        e.coins += r.coins
        mark({ type: 'role', role: a.role, coins: r.coins })
        log('card', \`\${name} is the \${ROLE[a.role].name}\${r.coins ? \` and takes \${plural(r.coins, 'doubloon')}\` : ''}\`, id)
        r.coins = 0
        s.role = a.role
        s.queue = from(s.order, id)
        Object.assign(s, { hidden: false, boats: [], refused: [], bonus: false, produced: {} })
        if (a.role === 'prospector' || a.role === 'prospector2') { e.coins++; closeRole(s); return { state: s, events } }
        s.phase = a.role
        if (a.role === 'mayor') {
          if (s.colonists) { s.colonists--; e.quay++ }
          for (let i = 0; s.ship; i++, s.ship--) s.estates[s.queue[i % s.queue.length]!]!.quay++
        }
        if (a.role === 'craftsman') {
          for (const o of s.queue) {
            const x = s.estates[o]!, got = output(x).map((n, i) => Math.min(n, s.supply[i]!)), kinds = got.filter(Boolean).length
            got.forEach((n, i) => { s.supply[i]! -= n; x.goods[i]! += n })
            s.produced[o] = got
            if (kinds > 1 && works(x, 'workshop')) x.coins += kinds === 5 ? 5 : kinds - 1
            if (kinds) log('draw', \`\${s.names[o]} makes \${got.flatMap((n, i) => (n ? [\`\${n} \${GOODS[i]}\`] : [])).join(', ')}\`, o)
          }
          s.queue = [id]
          if (!GOODS.some((_, i) => s.produced[id]![i]! > 0 && s.supply[i]! > 0)) { closeRole(s); return { state: s, events } }
        }
        break
      }
      case 'hidden': { const tile = s.tiles.shift()!; e.island.push({ tile, on: false }); s.hidden = true; mark({ type: 'tile', tile }); log('place', \`\${name} draws \${GOOD[tile].name.toLowerCase()} unseen\`, id); break }
      case 'tile': case 'quarry': {
        const tile: Tile = a.type === 'quarry' ? 'quarry' : s.row.splice(a.i, 1)[0]!
        if (tile === 'quarry') s.quarries--
        e.island.push({ tile, on: works(e, 'lodge') && colonist(s) })
        mark({ type: 'tile', tile })
        log('place', \`\${name} takes \${tile === 'quarry' ? 'a quarry' : tile}\`, id)
        next()
        break
      }
      case 'pass': if (s.phase === 'captain') s.refused.push(id); else next(); mark({ type: 'pass' }); break
      case 'man': if (a.where === 'island') e.island[a.i]!.on = true; else e.city[a.i]!.on++; e.quay--; break
      case 'lift': if (a.where === 'island') e.island[a.i]!.on = false; else e.city[a.i]!.on--; e.quay++; break
      case 'fill': fill(e); break
      case 'done':
        s.queue = s.queue.filter((x) => x !== id)
        log('ready', \`\${name} has sent everybody to work\`, id)
        if (!s.queue.length) { boardShip(s); closeRole(s) }
        break
      case 'build': {
        e.coins -= price(e, a.b, id === s.picker)
        const school = works(e, 'school')
        s.left[a.b]!--
        e.city.push({ b: a.b, on: school && colonist(s) ? 1 : 0 })
        mark({ type: 'build', b: a.b })
        log('build', \`\${name} builds the \${BUILDINGS[a.b]!.name}\`, id)
        if (citySpaces(e) >= SPACES) s.ending ??= \`The city of \${name} is full\`
        next()
        break
      }
      case 'bonus': e.goods[G(a.good)]!++; s.supply[G(a.good)]!--; mark({ type: 'bonus', good: a.good }); log('draw', \`\${name} makes one more \${a.good}\`, id); closeRole(s); return { state: s, events }
      case 'sell': {
        const coins = GOOD[a.good].price + (id === s.picker ? 1 : 0) + (works(e, 'stall') ? 1 : 0) + (works(e, 'arcade') ? 2 : 0)
        e.goods[G(a.good)]!--
        e.coins += coins
        s.house.push(a.good)
        mark({ type: 'sell', good: a.good, coins })
        log('coin', \`\${name} sells \${a.good} for \${plural(coins, 'doubloon')}\`, id)
        next()
        break
      }
      case 'load': case 'boat': {
        const i = G(a.good), ship = a.type === 'load' ? s.ships[a.ship]! : null, n = ship ? Math.min(e.goods[i]!, ship.size - ship.n) : e.goods[i]!
        e.goods[i]! -= n
        if (ship) { ship.good = a.good; ship.n += n } else { s.supply[i]! += n; s.boats.push(id) }
        const extra = (works(e, 'lighthouse') ? 1 : 0) + (id === s.picker && !s.bonus ? 1 : 0)
        if (id === s.picker) s.bonus = true
        award(s, id, n + extra)
        mark({ type: a.type, good: a.good, n, ...(a.type === 'load' ? { ship: a.ship } : {}) })
        log('score', \`\${name} ships \${n} \${a.good}\`, id)
        s.queue = [...s.queue.slice(1), s.queue[0]!]
        break
      }
      case 'keep': store(s, id, a); mark({ type: 'keep' }); next(); break
    }
    if (s.phase !== 'role' && s.phase !== 'over') roll(s, rng, log)
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, estates: Object.fromEntries(s.order.map((id) => [id, { ...s.estates[id]!, points: s.config.open || s.end ? s.estates[id]!.points : null }])), roles: s.roles, governor: s.governor, picker: s.picker, phase: s.phase, role: s.role, queue: s.phase === 'role' ? [s.picker] : s.queue, row: s.row, tiles: s.tiles.length, quarries: s.quarries, supply: s.supply, left: s.left, colonists: s.colonists, ship: s.ship, chips: s.chips, house: s.house, ships: s.ships, produced: s.produced, ending: s.ending, round: s.round, last: s.last, end: s.end,
    tally: Object.fromEntries(s.order.map((id) => [id, plural(s.estates[id]!.coins, 'doubloon')])), progress: { label: 'Round', text: String(s.round), value: Math.min(1, Math.max(...s.order.map((id) => citySpaces(s.estates[id]!) / SPACES), 1 - s.colonists / stock(SETUP[Math.max(3, s.order.length)]!.colonists, s.config))) },
  }),
  getPlayerState: (s, id): Private => ({ points: s.estates[id]?.points ?? 0 }),
  getGameResult(s): GameResult | null {
    if (!s.end) return null
    const sorted = [...s.order].sort((x, y) => better(s, x, y)), winners = s.order.filter((id) => better(s, sorted[0]!, id) === 0)
    const place = (id: string) => 1 + s.order.filter((o) => better(s, id, o) > 0).length
    return {
      outcome: winners.length > 1 ? 'draw' : 'win', winnerIds: winners.length > 1 ? [] : winners, reason: \`Best score: \${plural(score(s, sorted[0]!), 'victory point')}\${s.ending ? \`. \${s.ending}\` : ''}\`,
      ranking: rankBy(s.order, (id) => score(s, id), (id) => { const t = s.end![id]!; return \`\${plural(score(s, id), 'point')}, \${t.shipped} of them shipped\` }).map((r) => ({ ...r, rank: place(r.playerId) })).sort((x, y) => x.rank - y.rank),
      stats: [{ label: 'Rounds', value: String(s.round) }, { label: 'Buildings', value: String(sum(s.order.map((id) => s.estates[id]!.city.length))) }, { label: 'Points shipped', value: String(sum(s.order.map((id) => s.estates[id]!.points))) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (s.phase === 'over' || !s.order.includes(id)) return { state: s, events: [] }
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    const e = s.estates[id]!, next = nextAfter(s.order, id), before = s.order[(s.order.indexOf(id) + s.order.length - 1) % s.order.length]!
    s.supply = s.supply.map((n, i) => n + e.goods[i]!)
    for (const c of e.city) s.left[c.b]!++
    s.colonists += colonistsOf(e)
    e.goods = [0, 0, 0, 0, 0]
    s.order = s.order.filter((x) => x !== id)
    s.queue = s.queue.filter((x) => x !== id)
    s.roles = s.roles.map((r) => (r.by === id ? { ...r, by: null } : r))
    if (s.last?.playerId === id) s.last = null
    if (s.governor === id) s.governor = next
    if (s.order.length < 2) { finish(s); return { state: s, events } }
    const log: Log = (kind, text) => events.push({ kind, text })
    if (s.picker === id) {
      // Their role is broken off, and the next player chooses.
      const open = s.phase !== 'role'
      s.picker = open ? before : next
      if (open) { if (s.phase === 'mayor') { for (const o of s.order) fill(s.estates[o]!); boardShip(s) } closeRole(s) }
    } else if (s.phase === 'mayor') { if (!s.queue.length) { boardShip(s); closeRole(s) } } else if (s.phase !== 'role') roll(s, null, log)
    return { state: s, events }
  },
}
`;export{e as default};