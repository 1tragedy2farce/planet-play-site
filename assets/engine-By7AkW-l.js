var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle } from '../../../shared/rng'
import { judge, rankBy, saves, seatsOf, TICK, tick, type Seats } from '../../kit/engine'
import { around, CENTRES, HOMES, isInland, LANDS, nameOf, POWER_NAMES, POWERS, provOf, START, type Kind, type Loc, type Power, type Prov } from './europe'
import { coastsFor, ordersFor, resolve, retreatsFor, type Order, type Result, type Unit } from './resolve'

export const config = z.strictObject({ minutes: z.union([z.literal(0), z.literal(5), z.literal(15)]), years: z.union([z.literal(0), z.literal(1), z.literal(4), z.literal(8)]) })
export type Config = z.infer<typeof config>
/** Who plays what with fewer than seven players. Countries that nobody plays only hold. */
export const TEAMS: Record<number, readonly (readonly Power[])[]> = {
  2: [['england', 'france', 'russia'], ['austria', 'germany', 'turkey']], 3: [['england', 'germany', 'austria'], ['russia', 'italy'], ['france', 'turkey']], 4: [['england'], ['austria', 'france'], ['germany', 'turkey'], ['italy', 'russia']],
  5: [['austria'], ['england'], ['france'], ['russia'], ['turkey']], 6: [['austria'], ['england'], ['france'], ['germany'], ['russia'], ['turkey']], 7: POWERS.map((p) => [p]),
}
export const goalFor = (players: number) => (players === 2 ? 24 : 18)
/** Seconds for retreats and for gaining and losing units when a clock is used. */
export const SHORT = 120

export interface Report { year: number; season: Season; results: Result[]; retreats: { unit: Unit; to: Loc | null }[]; builds: { power: Power; kind: Kind; at: Loc; gone: boolean }[] }
export type Season = 'spring' | 'fall'
export interface State extends Seats {
  config: Config
  /** The number of players at the start, which sets the goal. */
  seats: number
  powers: Record<string, Power[]>
  /** Countries that only hold. */
  idle: Power[]
  units: Unit[]
  owner: Partial<Record<Prov, Power>>
  year: number
  first: number
  season: Season
  phase: 'orders' | 'retreats' | 'units' | 'done'
  /** Written so far, by province. Secret. */
  orders: Partial<Record<Prov, Order>>
  ready: string[]
  draw: string[]
  /** Dislodged units and where they may go. */
  beaten: { unit: Unit; to: Loc[] }[]
  /** Secret until everybody has chosen. */
  retreats: { unit: Unit; to: Loc | null }[]
  builds: Report['builds']
  waived: Power[]
  /** With two players: who Italy joins in 1915. Secret until the coin is tossed. */
  coin: string | null
  italy: 'none' | 'closed' | 'open'
  report: Report | null
  /** Supply centres after every Fall, the start first. */
  chart: Record<Power, number>[]
  left: number
  won: string[] | null
  agreed: boolean
  n: number
}
export type Action =
  | { type: 'order'; at: Prov; order: Order } | { type: 'ready' } | { type: 'draw'; want: boolean }
  | { type: 'retreat'; at: Prov; to: Loc | null }
  | { type: 'build'; power: Power; kind: Kind; at: Loc } | { type: 'waive'; power: Power } | { type: 'disband'; at: Prov }
export interface Public extends PanelInfo {
  config: Config; goal: number; powers: Record<string, Power[]>; idle: Power[]; units: Unit[]; owner: State['owner']; year: number; season: Season; phase: State['phase']; ready: string[]; draw: string[]; active: string[]
  beaten: State['beaten']; report: Report | null; chart: State['chart']; count: Record<Power, number>; closed: boolean; left: number; n: number
}
/** What a country may still do after a Fall turn: positive is new units, negative is units to disband. */
export interface Change { power: Power; n: number; sites: Prov[] }
export interface Private { orders: State['orders']; choices: { at: Prov; list: Order[] }[]; changes: Change[]; chosen: Report['builds']; retreats: State['retreats'] }

const countOf = (s: Pick<State, 'owner'>) => Object.fromEntries(POWERS.map((p) => [p, CENTRES.filter((c) => s.owner[c] === p).length])) as Record<Power, number>
const playerOf = (s: State, power: Power) => s.order.find((id) => s.powers[id]!.includes(power)) ?? null
const shut = (s: State): ReadonlySet<Prov> => new Set(s.italy === 'closed' ? LANDS.italy : [])
const unitsOf = (s: State, id: string) => s.units.filter((u) => s.powers[id]!.includes(u.power))
/** The centres that count towards winning: one country's, or with two players all of a side's. */
export const bestOf = (s: Pick<State, 'owner' | 'powers' | 'seats'>, id: string) => { const n = countOf(s); const mine = s.powers[id]!.map((p) => n[p]); return s.seats === 2 ? mine.reduce((a, b) => a + b, 0) : Math.max(0, ...mine) }
function changeFor(s: State, power: Power): Change {
  const have = s.units.filter((u) => u.power === power).length
  const gone = s.builds.filter((b) => b.power === power && b.gone).length
  const made = s.builds.filter((b) => b.power === power && !b.gone)
  const due = countOf(s)[power] - have
  if (due < 0) return { power, n: due + gone, sites: s.units.filter((u) => u.power === power && !s.builds.some((b) => b.gone && b.at === u.at)).map((u) => provOf(u.at)) }
  if (s.waived.includes(power)) return { power, n: 0, sites: [] }
  const sites = HOMES[power].filter((p) => s.owner[p] === power && !s.units.some((u) => provOf(u.at) === p) && !made.some((b) => provOf(b.at) === p))
  return { power, n: Math.min(due - made.length, sites.length), sites }
}
const changesFor = (s: State, id: string) => s.powers[id]!.map((p) => changeFor(s, p)).filter((c) => c.n !== 0)
const mustRetreat = (s: State, id: string) => s.beaten.filter((b) => s.powers[id]!.includes(b.unit.power) && !s.retreats.some((r) => r.unit.at === b.unit.at))
/** Civil disorder: the unit farthest from home goes first, a Fleet before an Army, then by the alphabet. */
export function farthest(units: readonly Unit[], power: Power): Unit | undefined {
  const far = new Map<Prov, number>(HOMES[power].map((p) => [p, 0]))
  for (const p of far.keys()) for (const q of around(p)) if (!far.has(q)) far.set(q, far.get(p)! + 1)
  return units.filter((u) => u.power === power).sort((a, b) => far.get(provOf(b.at))! - far.get(provOf(a.at))! || (a.kind === b.kind ? 0 : a.kind === 'F' ? -1 : 1) || nameOf(a.at).localeCompare(nameOf(b.at)))[0]
}

type Say = (kind: string, text: string, id?: string) => void
const time = (s: State) => (s.config.minutes === 0 ? 0 : s.phase === 'orders' ? s.config.minutes * 60 * (s.year === s.first && s.season === 'spring' ? 2 : 1) : SHORT)
function newTurn(s: State) { s.phase = 'orders'; s.orders = {}; s.ready = []; s.draw = []; s.beaten = []; s.retreats = []; s.builds = []; s.waived = []; s.left = time(s); s.n++ }
const seasonName = (s: Pick<State, 'season' | 'year'>) => \`\${s.season === 'spring' ? 'Spring' : 'Fall'} \${s.year}\`

function carryOut(s: State, say: Say) {
  const orders = s.units.map((u): Order => (s.idle.includes(u.power) ? { do: 'hold' } : (s.orders[provOf(u.at)] ?? { do: 'hold' })))
  const { results, contested } = resolve(s.units, orders)
  s.report = { year: s.year, season: s.season, results, retreats: [], builds: [] }
  const after = results.filter((r) => r.dislodged === null).map((r): Unit => (r.ok && r.order.do === 'move' ? { ...r.unit, at: r.order.to } : r.unit))
  const beaten = results.filter((r) => r.dislodged !== null)
  const moves = results.filter((r) => r.order.do === 'move')
  say('reveal', \`The orders for \${seasonName(s)} are opened: \${plural(moves.filter((r) => r.ok).length, 'move')} succeed, \${moves.filter((r) => !r.ok).length} fail\`)
  for (const r of beaten) say('hit', \`\${POWER_NAMES[r.unit.power]}’s \${r.unit.kind === 'A' ? 'Army' : 'Fleet'} in \${nameOf(r.unit.at)} is dislodged from \${nameOf(r.dislodged!)}\`, playerOf(s, r.unit.power) ?? undefined)
  s.units = after
  s.beaten = beaten.map((r) => ({ unit: r.unit, to: s.idle.includes(r.unit.power) ? [] : retreatsFor(r, after, contested, shut(s)) }))
  s.retreats = s.beaten.filter((b) => !b.to.length).map((b) => ({ unit: b.unit, to: null }))
  s.phase = 'retreats'; s.left = time(s); s.n++
  if (!s.order.some((id) => mustRetreat(s, id).length)) endRetreats(s, say)
}
function endRetreats(s: State, say: Say) {
  for (const b of s.beaten) if (!s.retreats.some((r) => r.unit.at === b.unit.at)) s.retreats.push({ unit: b.unit, to: null })
  // Two units going to the same province are both disbanded.
  const crowd = s.retreats.map((r) => s.retreats.filter((o) => r.to && o.to && provOf(o.to) === provOf(r.to)).length)
  s.retreats = s.retreats.map((r, i) => (crowd[i]! > 1 ? { ...r, to: null } : r))
  for (const r of s.retreats) { if (r.to) s.units.push({ ...r.unit, at: r.to }); say(r.to ? 'move' : 'out', \`\${POWER_NAMES[r.unit.power]}’s \${r.unit.kind === 'A' ? 'Army' : 'Fleet'} from \${nameOf(r.unit.at)} \${r.to ? \`retreats to \${nameOf(r.to)}\` : 'is disbanded'}\`, playerOf(s, r.unit.power) ?? undefined) }
  s.report!.retreats = s.retreats
  s.beaten = []
  if (s.season === 'spring') { s.season = 'fall'; newTurn(s); return }
  // After Fall: who controls which supply centre.
  for (const u of s.units) { const p = provOf(u.at); if (CENTRES.includes(p) && s.owner[p] !== u.power) { say('claim', \`\${POWER_NAMES[u.power]} gains \${nameOf(p)}\`, playerOf(s, u.power) ?? undefined); s.owner[p] = u.power } }
  s.chart.push(countOf(s))
  if (s.coin && s.italy === 'closed') {
    s.italy = 'open'; s.powers[s.coin]!.push('italy'); s.idle = s.idle.filter((p) => p !== 'italy')
    say('coin', \`The coin is tossed. Italy joins \${s.names[s.coin]} in Spring \${s.year + 1}\`, s.coin)
  }
  const enough = s.order.filter((id) => bestOf(s, id) >= goalFor(s.seats))
  if (enough.length) { const top = Math.max(...enough.map((id) => bestOf(s, id))); return finish(s, enough.filter((id) => bestOf(s, id) === top), say) }
  s.phase = 'units'; s.builds = []; s.waived = []; s.left = time(s); s.n++
  endUnits(s, say)
}
/** Goes on when nobody has anything left to choose. With \`now\`, whatever is missing is done by the rules for civil disorder. */
function endUnits(s: State, say: Say, now = false) {
  if (!now && s.order.some((id) => changesFor(s, id).length)) return
  for (const power of POWERS) while (changeFor(s, power).n < 0) { const u = farthest(s.units.filter((x) => !s.builds.some((b) => b.gone && b.at === x.at)), power)!; s.builds.push({ power, kind: u.kind, at: u.at, gone: true }) }
  s.units = s.units.filter((u) => !s.builds.some((b) => b.gone && b.at === u.at))
  for (const b of s.builds) { if (!b.gone) s.units.push({ power: b.power, kind: b.kind, at: b.at }); say(b.gone ? 'out' : 'build', \`\${POWER_NAMES[b.power]} \${b.gone ? 'disbands' : 'builds'} \${b.kind === 'A' ? 'an Army' : 'a Fleet'} in \${nameOf(b.at)}\`, playerOf(s, b.power) ?? undefined) }
  s.report!.builds = s.builds
  if (s.config.years && s.year - s.first + 1 >= s.config.years) { const top = Math.max(...s.order.map((id) => bestOf(s, id))); return finish(s, s.order.filter((id) => bestOf(s, id) === top), say) }
  s.year++; s.season = 'spring'
  newTurn(s)
}
function finish(s: State, won: string[], say: Say) { s.won = won; s.phase = 'done'; say('win', won.length === 1 ? \`\${s.names[won[0]!]} controls the most of Europe\` : 'The game ends in a draw') }
/** With orders from everybody who has units, the envelopes are opened. */
const waitingFor = (s: State): string[] => (s.won || s.order.length < 2 ? [] : s.phase === 'orders' ? s.order.filter((id) => !s.ready.includes(id) && unitsOf(s, id).length) : s.phase === 'retreats' ? s.order.filter((id) => mustRetreat(s, id).length) : s.phase === 'units' ? s.order.filter((id) => changesFor(s, id).length) : [])
function goOn(s: State, say: Say) {
  if (s.won || s.order.length < 2 || waitingFor(s).length) return
  if (s.phase === 'orders') carryOut(s, say)
  else if (s.phase === 'retreats') endRetreats(s, say)
  else endUnits(s, say)
}

export const engine: GameDefinition<State, Action, Config> = {
  id: 'sealed-orders',
  version: '1.0.0',
  title: 'Sealed Orders',
  tagline: 'Promise everything, sign nothing. Plays by the rules of Diplomacy.',
  description: 'Seven Great Powers, one uneasy continent, no dice. Talk, promise and plot, then write your orders in secret. All envelopes are opened at the same moment, and only then will you know who your friends are.',
  galaxy: 'Strategy Games',
  solarSystem: 'Classic Strategy',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 7,
  engineLimits: { min: 2, max: 7 },
  estimatedDuration: [120, 360],
  difficulty: 'hard',
  ageGuidance: '12+',
  mechanics: ['Negotiation', 'Simultaneous orders', 'Area control'],
  tags: ['strategy', 'negotiation', 'war'],
  components: ['Map of Europe with 75 provinces', '34 supply centres', 'Armies and Fleets for seven Great Powers', 'Secret order sheets on the phones'],
  objective: 'Be the first Great Power to control 18 of the 34 supply centres.',
  credits: 'Original edition with its own map drawing, art and wording. Plays by the rules of Diplomacy. Unofficial. Not connected with the publisher. Coastlines from Natural Earth (public domain).',
  rules: (c) => [
    { title: 'Goal', body: \`The first Great Power with 18 supply centres after a Fall turn wins. With two players a side needs 24.\${c.years ? \` If nobody has them after \${plural(c.years, 'year')}, most centres wins. The original has no such limit.\` : ''} All players who still have units may also agree on a draw.\` },
    { title: 'Setup', body: 'The countries are dealt at random. Each starts with three supply centres and a unit on each. Russia has four.' },
    { title: 'Units', body: 'An Army goes on land, a Fleet on water and along coasts. All units are equally strong. A province holds one unit, never more.' },
    { title: 'A year', body: 'Spring and Fall each have talks, secret orders, and retreats. After Fall, count supply centres and gain or lose units.' },
    { title: 'Diplomacy', body: \`Talk with anyone, in the open or in the next room. Nothing you say is binding.\${c.minutes ? \` There are \${c.minutes} minutes for a turn, and twice that for the first. Units without orders then hold.\` : ''}\` },
    { title: 'Orders', body: 'Give each unit one order: Hold, Move, Support or Convoy. All orders are opened and carried out at the same time.' },
    { title: 'Move', body: 'Go to a neighbouring province. A Fleet on a coast moves along that coast. Bulgaria, Spain and St. Petersburg have two coasts, and a Fleet is on one of them.' },
    { title: 'Standoff', body: 'If equally strong units go to the same province, none of them enters. A unit that stays there is safe. Two units cannot swap places, but three or more can move in a circle.' },
    { title: 'Support', body: 'A unit can add its strength to another one, also to another country’s. It must be able to enter the province in question itself. Support a unit where it stands, or support one exact move.' },
    { title: 'Cutting support', body: 'Support is cut when the supporting unit is attacked from any province except the one it helps to attack. It is always cut when the unit is dislodged.' },
    { title: 'Dislodged', body: 'A stronger attack pushes a unit out. It has no effect on the province the attack came from, but may still cause a standoff elsewhere.' },
    { title: 'Your own units', body: 'You cannot dislodge your own unit, help others to do it, or cut your own support.' },
    { title: 'Convoy', body: 'Fleets at sea can carry one Army from coast to coast, also in a chain. Every Fleet must get the order. If one of them is dislodged, and there is no other route, the Army stays.' },
    { title: 'Swap by sea', body: 'Two units may trade places if one of them goes by convoy. An Army that could also walk uses the convoy if one of the Fleets is its own, or if you choose “via convoy”.' },
    { title: 'Retreat', body: 'A dislodged unit goes to a free neighbouring province, but not to where the attacker came from, and not where a standoff just happened. If it cannot, or if two choose the same province, it is disbanded.' },
    { title: 'Supply centres', body: 'After Fall, a centre belongs to the country whose unit stands on it. It stays yours after you leave, until somebody else is there after a Fall turn.' },
    { title: 'Gaining and losing units', body: 'With more centres than units, build new units on your own free home centres. With fewer, disband units of your choice.' },
    { title: 'Fewer players', body: 'With 6, Italy only holds. With 5, Germany too. With 4, one player has England, the others two countries each. With 3, everybody has two or three. Each country is counted by itself. With 2, England, France and Russia face Austria, Germany and Turkey from 1914. Italy is closed until a coin decides whom it joins in 1915.' },
    { title: 'Leaving', body: 'The units of a player who leaves hold, and get no new ones.' },
  ],
  defaultConfiguration: { minutes: 0, years: 0 },
  configurationSchema: config,
  configurationFields: [
    { key: 'minutes', type: 'choice', label: 'Time for each turn', help: 'The original has 15 minutes, and 30 for the first turn.', options: [{ value: 0, label: 'No clock' }, { value: 5, label: '5 minutes' }, { value: 15, label: '15 minutes' }] },
    { key: 'years', type: 'choice', label: 'Length', help: 'The original goes on until somebody wins or all agree on a draw.', options: [{ value: 0, label: 'Until it is decided' }, { value: 8, label: '8 years' }, { value: 4, label: '4 years' }, { value: 1, label: '1 year, to try it out' }] },
  ],
  artwork: { skin: 'sealed-orders', planet: 'banded', landscape: 'islands', primary: '#7A2A22', secondary: '#33526B', accent: '#B98B3E', sky: '#E9DFC8', ground: '#2B2A2E' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const n = seats.order.length
    const teams = shuffle(rng, [...(TEAMS[n] ?? TEAMS[7]!)])
    const first = n === 2 ? 1914 : 1901
    const s: State = {
      ...seats, config, seats: n, powers: Object.fromEntries(seats.order.map((id, i) => [id, [...teams[i]!]])), idle: POWERS.filter((p) => !teams.some((t) => t.includes(p))), units: POWERS.flatMap((power) => START[power].map(([kind, at]) => ({ power, kind, at }))),
      owner: Object.fromEntries(POWERS.flatMap((p) => HOMES[p].map((c) => [c, p]))), year: first, first, season: 'spring', phase: 'orders', orders: {}, ready: [], draw: [], beaten: [], retreats: [], builds: [], waived: [], coin: n === 2 ? seats.order[randomInt(rng, 0, 1)]! : null, italy: n === 2 ? 'closed' : 'none', report: null, chart: [], left: 0, won: null, agreed: false, n: 0,
    }
    s.chart.push(countOf(s)); s.left = time(s)
    return s
  },
  getActivePlayers: waitingFor,
  getLegalActions(s, id): Action[] {
    if (!waitingFor(s).includes(id)) return []
    if (s.phase === 'orders') {
      const orders = s.units.flatMap((u, i): Action[] => (s.powers[id]!.includes(u.power) ? ordersFor(s.units, i, shut(s)).map((order) => ({ type: 'order', at: provOf(u.at), order })) : []))
      return [{ type: 'ready' }, { type: 'draw', want: !s.draw.includes(id) }, ...orders]
    }
    if (s.phase === 'retreats') return mustRetreat(s, id).flatMap((b): Action[] => [...b.to, null].map((to) => ({ type: 'retreat', at: provOf(b.unit.at), to })))
    return changesFor(s, id).flatMap((c): Action[] => (c.n < 0 ? c.sites.map((at) => ({ type: 'disband', at })) : [...c.sites.flatMap((p): Action[] => [{ type: 'build', power: c.power, kind: 'A', at: p }, ...(isInland(p) ? [] : coastsFor('F', p).map((at): Action => ({ type: 'build', power: c.power, kind: 'F', at })))]), { type: 'waive', power: c.power }]))
  },
  validateAction(s, id, action) { return judge(this, s, id, action, (a) => (a.type === 'order' ? 'That unit cannot do that.' : a.type === 'retreat' ? 'It cannot retreat to that province.' : a.type === 'build' ? 'You cannot build there.' : 'That is not possible now.')) },
  applyAction(prev, id, action) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const say: Say = (kind, text, playerId) => events.push({ kind, text, ...(playerId ? { playerId } : {}) })
    switch (action.type) {
      case 'order': s.orders[action.at] = action.order; break
      case 'draw':
        s.draw = action.want ? [...s.draw, id] : s.draw.filter((x) => x !== id)
        say('vote', \`\${s.names[id]} \${action.want ? 'offers a draw' : 'no longer wants a draw'}\`, id)
        if (s.order.every((x) => s.draw.includes(x) || !unitsOf(s, x).length)) { s.agreed = true; finish(s, [...s.draw], say) }
        break
      case 'ready': s.ready.push(id); say('ready', \`\${s.names[id]} has sealed the orders\`, id); break
      case 'retreat': s.retreats.push({ unit: s.beaten.find((b) => provOf(b.unit.at) === action.at)!.unit, to: action.to }); break
      case 'build': s.builds.push({ power: action.power, kind: action.kind, at: action.at, gone: false }); break
      case 'waive': s.waived.push(action.power); break
      case 'disband': { const u = s.units.find((x) => provOf(x.at) === action.at)!; s.builds.push({ power: u.power, kind: u.kind, at: u.at, gone: true }) }
    }
    goOn(s, say)
    return { state: s, events }
  },
  getTimedStep: (s) => (s.config.minutes && waitingFor(s).length ? tick(s.left, \`\${s.n}-\${s.phase}\`) : null),
  applyTimedStep(prev) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const say: Say = (kind, text, playerId) => events.push({ kind, text, ...(playerId ? { playerId } : {}) })
    if (s.won) return { state: s, events }
    s.left = Math.max(0, s.left - TICK)
    if (s.left) return { state: s, events }
    say('time', 'Time is up')
    if (s.phase === 'orders') carryOut(s, say)
    else if (s.phase === 'retreats') endRetreats(s, say)
    else endUnits(s, say, true)
    return { state: s, events }
  },
  getPublicState(s): Public {
    const count = countOf(s)
    return {
      config: s.config, order: s.order, goal: goalFor(s.seats), powers: s.powers, idle: s.idle, units: s.units, owner: s.owner, year: s.year, season: s.season, phase: s.phase, ready: s.ready, draw: s.draw, active: waitingFor(s), beaten: s.beaten, report: s.report, chart: s.chart, count, closed: s.italy === 'closed', left: s.left, n: s.n,
      tally: Object.fromEntries(s.order.map((id) => [id, \`\${bestOf(s, id)} centres\`])),
      progress: { label: \`\${s.season === 'spring' ? 'Spring' : 'Fall'} \${s.year}\`, text: s.phase === 'retreats' ? 'Retreats' : s.phase === 'units' ? 'Gaining and losing units' : 'Talks and orders', value: Math.min(1, Math.max(...s.order.map((id) => bestOf(s, id))) / goalFor(s.seats)) },
    }
  },
  getPlayerState(s, id): Private {
    const mine = waitingFor(s).includes(id)
    const own = (p: Power) => s.powers[id]?.includes(p) ?? false
    return {
      orders: Object.fromEntries(s.units.flatMap((u) => { const o = s.orders[provOf(u.at)]; return own(u.power) && o && s.phase === 'orders' ? [[provOf(u.at), o]] : [] })),
      choices: mine && s.phase === 'orders' ? s.units.flatMap((u, i) => (own(u.power) ? [{ at: provOf(u.at), list: ordersFor(s.units, i, shut(s)) }] : [])) : [],
      changes: mine && s.phase === 'units' ? changesFor(s, id) : [], chosen: s.phase === 'units' ? s.builds.filter((b) => own(b.power)) : [], retreats: s.phase === 'retreats' ? s.retreats.filter((r) => own(r.unit.power)) : [],
    }
  },
  getGameResult(s): GameResult | null {
    const won = s.won ?? (s.order.length === 1 ? [s.order[0]!] : null)
    if (!won) return null
    const n = countOf(s)
    const lands = (id: string) => s.powers[id]!.map((p) => \`\${POWER_NAMES[p]} \${n[p]}\`).join(', ')
    const top = Math.max(...won.map((id) => bestOf(s, id)))
    return {
      outcome: won.length === 1 ? 'win' : 'draw', winnerIds: won.length === 1 ? won : [], reason: !s.won ? 'Everybody else left' : s.agreed ? 'A draw by agreement' : \`\${top} supply centres\`,
      ranking: rankBy(s.order, (id) => bestOf(s, id), (id) => \`Centres: \${lands(id)}\`, won).map((r) => (s.agreed && won.includes(r.playerId) ? { ...r, rank: 1 } : r)),
      stats: [{ label: 'Last turn', value: \`\${seasonName(s)}\` }, { label: 'Units on the map', value: \`\${s.units.length}\` }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    if (!s.order.includes(id) || s.won) return { state: s, events }
    const say: Say = (kind, text, playerId) => events.push({ kind, text, ...(playerId ? { playerId } : {}) })
    say('left', \`\${s.names[id]} left the game. \${s.powers[id]!.map((p) => POWER_NAMES[p]).join(' and ')} will only hold\`, id)
    s.order = s.order.filter((o) => o !== id)
    s.idle = [...s.idle, ...s.powers[id]!]
    s.ready = s.ready.filter((o) => o !== id); s.draw = s.draw.filter((o) => o !== id)
    if (s.coin === id && s.italy === 'closed') s.coin = null
    for (const b of s.beaten) if (s.powers[id]!.includes(b.unit.power) && !s.retreats.some((r) => r.unit.at === b.unit.at)) s.retreats.push({ unit: b.unit, to: null })
    s.waived.push(...s.powers[id]!)
    goOn(s, say)
    return { state: s, events }
  },
}
`;export{e as default};