var e=`import { z } from 'zod'
import type { GameDefinition, GameEvent, GameResult, PanelInfo } from '../../../shared/game'
import { plural } from '../../../shared/game'
import { seededRng, shuffle, type Rng } from '../../../shared/rng'
import { judge, newSeed, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { AREAS, CITIES, LINES } from './map'
import { bestRun, burnt, BY_PLAYERS, capacity, FIRST_MARKET, fits, FUELS, overflow, payFor, PLANTS, priceOf, room, runs, STEP3, SUPPLY, TOKENS, type Fuel, type Run, type Stock } from './plants'

export const config = z.strictObject({ areas: z.enum(['chance', 'choose']), finish: z.enum(['full', 'short']) })
export type Config = z.infer<typeof config>
export const START_MONEY = 50
export const HOUSES = 22
export const SLOT_COST = [10, 15, 20] as const

export interface Auction { plant: number; by: string; high: { id: string; amount: number } | null; turn: string; out: string[] }
export interface State extends Seats {
  config: Config
  /** Player order: the one with the most cities first. */
  rank: string[]
  areas: number[]
  money: Record<string, number>
  plants: Record<string, number[]>
  stock: Record<string, Stock>
  /** The houses in each city, in the order they were built. */
  houses: string[][]
  /** Plants for sale, lowest first. The card for Step 3 is 99. */
  market: number[]
  deck: number[]
  fuel: Stock
  step: 1 | 2 | 3
  /** The card for Step 3 is out, and the step begins with the next phase. */
  step3: boolean
  phase: 'areas' | 'plants' | 'lose' | 'trim' | 'fuel' | 'build' | 'power' | 'done'
  round: number
  turn: string
  auction: Auction | null
  /** In this round's auctions: who has bought, and who has passed. */
  bought: string[]
  passed: string[]
  /** Tokens bought in this turn, which can still be put back. */
  cart: Stock
  ready: string[]
  pay: Record<string, { cities: number; money: number } | null>
  /** Who got what in the latest round of payments, for the TV. */
  last: { text: string; id: string | null; n: number }
  lit: Record<string, number> | null
  /** The plant that was just bought. It may not be given up at once. */
  fresh: number
  /** For the shuffle that may be needed when somebody leaves. */
  seed: number
}
export type Action =
  | { type: 'area'; area: number } | { type: 'offer'; plant: number; amount: number } | { type: 'bid'; amount: number } | { type: 'pass' } | { type: 'lose'; plant: number } | { type: 'drop'; fuel: 'coal' | 'oil' }
  | { type: 'buy'; fuel: Fuel } | { type: 'back'; fuel: Fuel } | { type: 'build'; city: number } | { type: 'done' } | { type: 'power'; plants: number[]; coal: number }
export interface Public extends PanelInfo {
  config: Config; rank: string[]; areas: number[]; money: Record<string, number>; plants: Record<string, number[]>; stock: Record<string, Stock>; houses: string[][]; market: number[]; deck: number; fuel: Stock; step: State['step']; step3: boolean
  phase: State['phase']; round: number; turn: string; active: string[]; auction: Auction | null; bought: string[]; passed: string[]; cart: Stock; ready: string[]; pay: State['pay']; last: State['last']; lit: State['lit']; goal: number; step2: number; keep: number; open: number[]
}
export interface Private { run: Run; costs: Record<number, number> }

type Say = (kind: string, text: string, id?: string) => void
const none = (): Stock => ({ coal: 0, oil: 0, garbage: 0, uranium: 0 })
type Map1 = Pick<State, 'houses' | 'areas' | 'step'>
export const citiesOf = (s: Pick<State, 'houses'>, id: string) => s.houses.reduce((n, h) => n + (h.includes(id) ? 1 : 0), 0)
const rulesFor = (s: State) => BY_PLAYERS[Math.max(2, Object.keys(s.money).length)]!
/** Cities that end the game. The short game is an extra. */
export const goalOf = (s: State) => rulesFor(s).end - (s.config.finish === 'short' ? 7 : 0)
const step2Of = (s: State) => (s.config.finish === 'short' ? Math.min(5, rulesFor(s).step2) : rulesFor(s).step2)
/** The plants that can be auctioned now. */
export const openPlants = (s: Pick<State, 'market' | 'step'>) => (s.step === 3 ? s.market : s.market.slice(0, 4)).filter((p) => p !== STEP3)
const biggest = (s: State, id: string) => Math.max(0, ...s.plants[id]!)

const ROADS: { to: number; cost: number }[][] = CITIES.map((_, i) => LINES.flatMap(([a, b, cost]) => (a === i ? [{ to: b, cost }] : b === i ? [{ to: a, cost }] : [])))
const inPlay = (s: Pick<State, 'areas'>, city: number) => s.areas.includes(CITIES[city]![1])
/** What each city would cost this player now, lines and house together. Cities without a free space are left out. */
export function costs(s: Map1, id: string): Record<number, number> {
  const mine = CITIES.flatMap((_, i) => (s.houses[i]!.includes(id) ? [i] : []))
  const open = (i: number) => inPlay(s, i) && s.houses[i]!.length < s.step && !s.houses[i]!.includes(id)
  const slot = (i: number) => SLOT_COST[s.houses[i]!.length]!
  const all = CITIES.map((_, i) => i).filter(open)
  if (!mine.length) { const empty = all.filter((i) => !s.houses[i]!.length); return Object.fromEntries((empty.length ? empty : all).map((i) => [i, slot(i)])) }
  const far = CITIES.map(() => Infinity), todo = new Set(CITIES.keys())
  for (const i of mine) far[i] = 0
  while (todo.size) {
    let at = -1
    for (const i of todo) if (at < 0 || far[i]! < far[at]!) at = i
    todo.delete(at)
    if (far[at] === Infinity) break
    for (const { to, cost } of ROADS[at]!) if (inPlay(s, to)) far[to] = Math.min(far[to]!, far[at]! + cost)
  }
  return Object.fromEntries(all.filter((i) => far[i]! < Infinity).map((i) => [i, far[i]! + slot(i)]))
}
/** Areas that touch each other. */
export const touching = (a: number, b: number) => LINES.some(([i, j]) => (CITIES[i]![1] === a && CITIES[j]![1] === b) || (CITIES[i]![1] === b && CITIES[j]![1] === a))
const moreAreas = (areas: number[]) => AREAS.map((_, i) => i).filter((i) => !areas.includes(i) && (!areas.length || areas.some((a) => touching(a, i))))

/** Brings the market back to its size. Returns whether the card for Step 3 turned up. */
function refill(s: State, rng: Rng): boolean {
  let found = false
  const size = s.step === 3 || (s.step3 && !s.market.includes(STEP3)) ? 6 : 8
  while (s.market.length < size && s.deck.length) {
    const card = s.deck.pop()!
    s.market = [...s.market, card].sort((a, b) => a - b)
    if (card === STEP3) { found = true; s.step3 = true; s.deck = shuffle(rng, s.deck) }
  }
  return found
}
/** The card for Step 3 and the smallest plant leave, and nothing replaces them. */
function toSix(s: State) { s.market = s.market.filter((p) => p !== STEP3).slice(1) }
/** Takes plants away that are no bigger than somebody's network. \`during\` says what happens if Step 3 turns up. */
function outdated(s: State, rng: Rng, say: Say, during: 'plants' | 'later') {
  const most = Math.max(0, ...s.order.map((id) => citiesOf(s, id)))
  for (;;) {
    const old = openPlants(s).find((p) => p <= most)
    if (old === undefined) return
    s.market = s.market.filter((p) => p !== old)
    say('out', \`Plant \${old} is too small now and goes\`)
    if (refill(s, rng) && during === 'later') { toSix(s); say('step', 'The card for Step 3 turns up') }
  }
}
function note(s: State, text: string, id: string | null, say: Say, kind: string) { s.last = { text, id, n: s.last.n + 1 }; say(kind, text, id ?? undefined) }
function beginStep(s: State, step: 2 | 3, say: Say) { s.step = step; note(s, step === 2 ? 'Step 2 begins: two houses in a city' : 'Step 3 begins: three houses in a city', null, say, 'step') }

function setOrder(s: State) { s.rank = [...s.rank].sort((a, b) => citiesOf(s, b) - citiesOf(s, a) || biggest(s, b) - biggest(s, a)) }
function startRound(s: State, rng: Rng, say: Say) {
  if (s.step3 && s.step < 3) beginStep(s, 3, say)
  s.round++
  if (s.round > 1) setOrder(s)
  s.phase = 'plants'; s.turn = s.rank[0]!; s.bought = []; s.passed = []; s.auction = null; s.ready = []
  say('round', \`Round \${s.round}\`)
  // Late in Step 3 there may be no plants left at all.
  if (!openPlants(s).length) nextSale(s, rng, say)
}
/** Who may put up the next plant. */
function seller(s: State) { return s.rank.find((id) => !s.bought.includes(id) && !s.passed.includes(id)) }
function nextSale(s: State, rng: Rng, say: Say) {
  const next = openPlants(s).length ? seller(s) : undefined
  if (next) { s.turn = next; s.phase = 'plants'; return }
  if (!s.bought.length && s.market.length) {
    const low = s.market[0]!
    s.market = s.market.slice(1)
    note(s, \`Nobody buys a plant. Plant \${low} goes\`, null, say, 'out')
    refill(s, rng)
  }
  if (s.step3 && s.step < 3) { toSix(s); beginStep(s, 3, say) }
  outdated(s, rng, say, 'later')
  if (s.round === 1) setOrder(s)
  s.phase = 'fuel'; s.turn = s.rank.at(-1)!; s.cart = none()
}
/** Everybody who can still raise the bid. */
const inAuction = (s: State) => { const a = s.auction!; return s.order.filter((id) => !s.bought.includes(id) && !s.passed.includes(id) && !a.out.includes(id)) }
function sold(s: State, rng: Rng, say: Say) {
  const { plant, high } = s.auction!
  const { id, amount } = high!
  s.auction = null
  s.money[id]! -= amount
  s.plants[id] = [...s.plants[id]!, plant].sort((a, b) => a - b)
  s.bought.push(id)
  s.fresh = plant
  s.market = s.market.filter((p) => p !== plant)
  note(s, \`\${s.names[id]} buys plant \${plant} for \${amount}\`, id, say, 'match')
  // Once Step 3 has turned up in the auctions, the market is still filled up from the shuffled pile.
  refill(s, rng)
  outdated(s, rng, say, 'plants')
  s.turn = id
  if (s.plants[id]!.length > rulesFor(s).plants) { s.phase = 'lose'; return }
  nextSale(s, rng, say)
}
/** Fuel that no longer has a place goes back to the supply. Only a mix of coal and oil leaves a choice. */
function trim(s: State, id: string, rng: Rng, say: Say) {
  const stock = s.stock[id]!, r = room(s.plants[id]!)
  stock.garbage = Math.min(stock.garbage, r.garbage); stock.uranium = Math.min(stock.uranium, r.uranium)
  for (;;) {
    const o = overflow(s.plants[id]!, stock)
    if (!o.shared) break
    if (o.coal && o.oil) { s.phase = 'trim'; return }
    stock[o.coal ? 'coal' : 'oil']--
  }
  nextSale(s, rng, say)
}
function afterFuel(s: State) {
  const i = s.rank.indexOf(s.turn)
  s.cart = none()
  if (i > 0) { s.turn = s.rank[i - 1]!; return }
  s.phase = 'build'; s.turn = s.rank.at(-1)!
}
function afterBuild(s: State, rng: Rng, say: Say) {
  const i = s.rank.indexOf(s.turn)
  if (i > 0) { s.turn = s.rank[i - 1]!; return }
  endBuild(s, rng, say)
}
const most = (s: State) => Math.max(0, ...s.order.map((id) => citiesOf(s, id)))
function endBuild(s: State, rng: Rng, say: Say) {
  if (most(s) >= goalOf(s)) {
    s.phase = 'done'
    s.lit = Object.fromEntries(s.order.map((id) => { const run = bestRun(s.plants[id]!, s.stock[id]!, citiesOf(s, id)); return [id, Math.min(citiesOf(s, id), capacity(run.plants))] }))
    note(s, 'The last house is built. Who can light the most cities?', null, say, 'win')
    return
  }
  if (s.step === 1 && most(s) >= step2Of(s)) {
    if (!s.step3) { s.market = s.market.slice(1); if (refill(s, rng)) toSix(s) }
    if (!s.step3) beginStep(s, 2, say)
  }
  if (s.step3 && s.step < 3) beginStep(s, 3, say)
  outdated(s, rng, say, 'later')
  s.phase = 'power'; s.ready = []; s.pay = Object.fromEntries(s.order.map((id) => [id, null]))
}
/** The end of phase 5: new fuel, and one plant leaves the market. */
function endRound(s: State, rng: Rng, say: Say) {
  const supply = SUPPLY[Math.max(2, Object.keys(s.money).length)]!
  for (const f of FUELS) {
    const held = s.order.reduce((n, id) => n + s.stock[id]![f], 0)
    const limit = f === 'uranium' ? 12 : 24
    s.fuel[f] += Math.max(0, Math.min(supply[f][s.step - 1]!, TOKENS[f] - s.fuel[f] - held, limit - s.fuel[f]))
  }
  if (s.step === 3) { s.market = s.market.slice(1); refill(s, rng) } else {
    s.deck.unshift(s.market.pop()!)
    if (refill(s, rng)) { toSix(s); say('step', 'The card for Step 3 turns up') }
  }
  outdated(s, rng, say, 'later')
  startRound(s, rng, say)
}

const MORE = 'Once a city has as many houses as the step allows, you can only pass through it.'
export const engine: GameDefinition<State, Action, Config> = {
  id: 'bright-sparks',
  version: '1.0.0',
  title: 'Bright Sparks',
  tagline: 'Outbid, outbuild, and keep the lights on. Plays by the rules of Power Grid.',
  description: 'You run a power company. Bid for power plants, buy fuel before the price climbs, and string your lines from city to city. The richest network is worth nothing if you cannot light it up.',
  galaxy: 'The Classics',
  solarSystem: 'Strategy Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 6,
  engineLimits: { min: 2, max: 6 },
  estimatedDuration: [90, 150],
  difficulty: 'hard',
  ageGuidance: '12+',
  mechanics: ['Auction', 'Network building', 'Market'],
  tags: ['strategy', 'money', 'auction', 'network'],
  components: ['Map with 42 cities in six areas', '42 power plants', '84 resource tokens', '22 houses for each player', 'Money in Elektro'],
  objective: 'Supply more cities with power than anybody else when the game ends.',
  credits: 'Original edition with its own country, power plants, art and wording. Plays by the rules of Power Grid. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'When somebody has enough cities, the game ends, and whoever can supply the most cities with power wins. That is not always the player with the most cities.' },
    { title: 'Setup', body: \`Everybody starts with \${START_MONEY} Elektro. Only some areas of the map are used: 3 with two or three players, 4 with four, 5 with more. \${c.areas === 'choose' ? 'You choose them in turn, and they have to touch.' : 'Chance picks areas that touch.'}\` },
    { title: 'A round', body: 'Five phases: player order, power plants, resources, building, and bureaucracy, where you get paid.' },
    { title: 'Player order', body: 'The player with the most cities is first. If tied, the bigger power plant counts. Being first is a burden: you buy resources and build last.' },
    { title: 'Power plants', body: 'In player order, put up a plant from the actual market, or pass and buy none this round. The number on the plant is the lowest bid. Clockwise, the others raise or drop out. Everybody can buy one plant a round. In the first round you must buy one.' },
    { title: 'How many plants', body: 'You can own 3 plants, or 4 in a game for two. If you buy one more, one of the others goes. Resources that fit nowhere go too.' },
    { title: 'Resources', body: 'The last player buys first. The cheapest tokens go first, so prices climb. You may only buy what your own plants burn, and each can store twice what it needs.' },
    { title: 'Building', body: 'The last player builds first. Start in any empty city. After that, pay for the cheapest line from your network, plus the house: 10 for the first in a city, 15 for the second, 20 for the third. You may pass through cities. You can build as often as you can pay.' },
    { title: 'Old plants', body: 'A plant on sale whose number is no higher than somebody’s number of cities is taken away at once.' },
    { title: 'Bureaucracy', body: 'Choose which plants to run. Each needs exactly its resources and lights its number of cities. You are paid for your own cities that are lit, from 10 Elektro for none to 150 for twenty. Then new resources arrive, and the biggest plant on sale goes under the pile.' },
    { title: 'The three steps', body: \`In Step 1 a city holds one house, in Step 2 two, in Step 3 three. Step 2 begins when somebody has \${c.finish === 'short' ? '5' : '7'} cities\${c.finish === 'short' ? '' : ' (10 with two players, 6 with six)'}. Step 3 begins when its card turns up in the pile. Then all six plants on sale can be bought. \${MORE}\` },
    { title: 'The end', body: \`After a building phase in which somebody has \${c.finish === 'short' ? 'enough cities: 14 with two players, 10 with three or four, 8 with five, 7 with six. The original needs 7 more' : '17 cities, or 21 with two players, 15 with five, 14 with six'}. If tied, the most money wins, then the most cities.\` },
  ],
  defaultConfiguration: { areas: 'chance', finish: 'full' },
  configurationSchema: config,
  configurationFields: [
    { key: 'areas', type: 'choice', label: 'Areas of the map', help: 'Which areas are used in this game.', options: [{ value: 'chance', label: 'Picked by chance' }, { value: 'choose', label: 'Chosen by the players' }] },
    { key: 'finish', type: 'choice', label: 'Length', help: 'In a short game, 7 cities fewer end it. The original has the full length.', options: [{ value: 'short', label: 'Short' }, { value: 'full', label: 'Full' }] },
  ],
  artwork: { skin: 'bright-sparks', planet: 'banded', landscape: 'mesas', primary: '#E8A21C', secondary: '#2C4A44', accent: '#D6402B', sky: '#CFE0CC', ground: '#1B2422' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players), { order } = seats
    const by = BY_PLAYERS[order.length]!
    const each = <T>(make: () => T) => Object.fromEntries(order.map((id) => [id, make()])) as Record<string, T>
    const rest = shuffle(rng, PLANTS.map((p) => p.no).filter((no) => no > 10 && no !== 13)).slice(by.out)
    const areas: number[] = []
    if (config.areas === 'chance') while (areas.length < by.areas) areas.push(shuffle(rng, moreAreas(areas))[0]!)
    const rank = shuffle(rng, order)
    const s: State = {
      ...seats, config, rank, areas, money: each(() => START_MONEY), plants: each(() => []), stock: each(none), houses: CITIES.map(() => []), market: [3, 4, 5, 6, 7, 8, 9, 10], deck: [STEP3, ...rest, 13], fuel: { ...FIRST_MARKET },
      step: 1, step3: false, phase: 'areas', round: 0, turn: rank[0]!, auction: null, bought: [], passed: [], cart: none(), ready: [], pay: each(() => null), last: { text: 'Who lights up the country?', id: null, n: 0 }, lit: null, fresh: 0, seed: newSeed(rng),
    }
    if (areas.length) startRound(s, rng, () => {})
    return s
  },
  getActivePlayers(s) {
    if (s.phase === 'done' || s.order.length < 2) return []
    if (s.phase === 'power') return s.order.filter((id) => !s.ready.includes(id))
    if (s.auction) return [s.auction.turn]
    return [s.turn]
  },
  getLegalActions(s, id): Action[] {
    if (!this.getActivePlayers(s).includes(id)) return []
    const money = s.money[id]!
    switch (s.phase) {
      case 'areas': return moreAreas(s.areas).map((area) => ({ type: 'area', area }))
      case 'plants': {
        const bids = (from: number) => Array.from({ length: Math.max(0, money - from + 1) }, (_, i) => from + i)
        if (s.auction) return [{ type: 'pass' }, ...bids(s.auction.high!.amount + 1).map((amount): Action => ({ type: 'bid', amount }))]
        const offers = openPlants(s).flatMap((plant) => bids(plant).map((amount): Action => ({ type: 'offer', plant, amount })))
        return s.round === 1 && offers.length ? offers : [{ type: 'pass' }, ...offers]
      }
      // The new plant stays. One of the others goes.
      case 'lose': return s.plants[id]!.filter((p) => p !== s.fresh).map((plant) => ({ type: 'lose', plant }))
      case 'trim': return [{ type: 'drop', fuel: 'coal' }, { type: 'drop', fuel: 'oil' }]
      case 'fuel': return [
        { type: 'done' },
        ...FUELS.filter((f) => s.fuel[f] > 0 && priceOf(f, s.fuel[f]) <= money && fits(s.plants[id]!, { ...s.stock[id]!, [f]: s.stock[id]![f] + 1 }) && (room(s.plants[id]!)[f] > 0 || ((f === 'coal' || f === 'oil') && room(s.plants[id]!).hybrid > 0))).map((fuel): Action => ({ type: 'buy', fuel })),
        ...FUELS.filter((f) => s.cart[f] > 0).map((fuel): Action => ({ type: 'back', fuel })),
      ]
      case 'build': return [{ type: 'done' }, ...(citiesOf(s, id) < HOUSES ? Object.entries(costs(s, id)).filter(([, c]) => c <= money).map(([city]): Action => ({ type: 'build', city: Number(city) })) : [])]
      case 'power': return runs(s.plants[id]!, s.stock[id]!).map((r) => ({ type: 'power', ...r }))
      default: return []
    }
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => {
      if ((a.type === 'bid' || a.type === 'offer') && typeof a.amount === 'number') {
        if (a.amount > s.money[id]!) return \`You only have \${s.money[id]} Elektro.\`
        if (a.type === 'bid' && s.auction) return \`Bid more than \${s.auction.high!.amount}.\`
        if (typeof a.plant === 'number' && a.amount < a.plant) return \`The lowest bid for this plant is \${a.plant}.\`
      }
      if (a.type === 'pass' && s.round === 1 && !s.auction) return 'In the first round everybody has to buy a plant.'
      if (a.type === 'build' && typeof a.city === 'number' && s.houses[a.city]) { const c = costs(s, id)[a.city]; return c === undefined ? 'There is no room for you in that city.' : \`That costs \${c} Elektro.\` }
      if (a.type === 'buy') return 'You cannot pay for it, or none of your plants can store it.'
      return 'That is not possible now.'
    })
  },
  applyAction(prev, id, action, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const say: Say = (kind, text, playerId) => events.push({ kind, text, ...(playerId ? { playerId } : {}) })
    const who = s.names[id]!
    switch (action.type) {
      case 'area':
        s.areas.push(action.area)
        note(s, \`\${who} picks \${AREAS[action.area]}\`, id, say, 'place')
        if (s.areas.length >= rulesFor(s).areas) startRound(s, rng, say); else s.turn = nextAfter(s.rank, id)
        break
      case 'offer': {
        s.auction = { plant: action.plant, by: id, high: { id, amount: action.amount }, turn: id, out: [] }
        note(s, \`\${who} puts up plant \${action.plant} for \${action.amount}\`, id, say, 'auction')
        raise(s, rng, say)
        break
      }
      case 'bid': s.auction!.high = { id, amount: action.amount }; note(s, \`\${who} bids \${action.amount}\`, id, say, 'bid'); raise(s, rng, say); break
      case 'pass':
        if (s.auction) { s.auction.out.push(id); say('pass', \`\${who} drops out\`, id); raise(s, rng, say) } else { s.passed.push(id); note(s, \`\${who} buys no plant this round\`, id, say, 'pass'); nextSale(s, rng, say) }
        break
      case 'lose': s.plants[id] = s.plants[id]!.filter((p) => p !== action.plant); note(s, \`\${who} gives up plant \${action.plant}\`, id, say, 'out'); trim(s, id, rng, say); break
      case 'drop': s.stock[id]![action.fuel]--; trim(s, id, rng, say); break
      case 'buy': s.money[id]! -= priceOf(action.fuel, s.fuel[action.fuel]); s.fuel[action.fuel]--; s.stock[id]![action.fuel]++; s.cart[action.fuel]++; break
      case 'back': s.fuel[action.fuel]++; s.money[id]! += priceOf(action.fuel, s.fuel[action.fuel]); s.stock[id]![action.fuel]--; s.cart[action.fuel]--; break
      case 'build': {
        const cost = costs(s, id)[action.city]!
        s.money[id]! -= cost
        s.houses[action.city]!.push(id)
        note(s, \`\${who} connects \${CITIES[action.city]![0]} for \${cost}\`, id, say, 'build')
        outdated(s, rng, say, 'later')
        break
      }
      case 'done':
        if (s.phase === 'fuel') {
          const got = FUELS.filter((f) => s.cart[f]).map((f) => \`\${s.cart[f]} \${f}\`)
          note(s, \`\${who} buys \${got.length ? got.join(', ') : 'nothing'}\`, id, say, got.length ? 'coin' : 'pass')
          afterFuel(s)
        } else { say('pass', \`\${who} has finished building\`, id); afterBuild(s, rng, say) }
        break
      case 'power': {
        const used = burnt(action)
        for (const f of FUELS) s.stock[id]![f] -= used[f]
        const cities = Math.min(citiesOf(s, id), capacity(action.plants))
        s.money[id]! += payFor(cities)
        s.pay[id] = { cities, money: payFor(cities) }
        s.ready.push(id)
        note(s, \`\${who} lights \${plural(cities, 'city', 'cities')} and earns \${payFor(cities)}\`, id, say, 'coin')
        if (s.order.every((o) => s.ready.includes(o))) endRound(s, rng, say)
      }
    }
    return { state: s, events }
  },
  getPublicState(s): Public {
    const goal = goalOf(s), top = most(s)
    return {
      config: s.config, order: s.order, rank: s.rank, areas: s.areas, money: s.money, plants: s.plants, stock: s.stock, houses: s.houses, market: s.market, deck: s.deck.length, fuel: s.fuel, step: s.step, step3: s.step3, phase: s.phase, round: s.round, turn: s.turn, active: this.getActivePlayers(s),
      auction: s.auction, bought: s.bought, passed: s.passed, cart: s.cart, ready: s.ready, pay: s.pay, last: s.last, lit: s.lit, goal, step2: step2Of(s), keep: rulesFor(s).plants, open: openPlants(s),
      tally: Object.fromEntries(s.order.map((id) => [id, plural(citiesOf(s, id), 'city', 'cities')])),
      progress: { label: \`Round \${Math.max(1, s.round)}, Step \${s.step}\`, text: \`\${top} of \${goal} cities\`, value: Math.min(1, top / goal) },
    }
  },
  getPlayerState: (s, id): Private => (s.plants[id] ? { run: bestRun(s.plants[id]!, s.stock[id]!, citiesOf(s, id)), costs: s.phase === 'build' ? costs(s, id) : {} } : { run: { plants: [], coal: 0 }, costs: {} }),
  getGameResult(s): GameResult | null {
    if (s.order.length === 1) return { outcome: 'win', winnerIds: [s.order[0]!], reason: 'The last company left', ranking: [{ playerId: s.order[0]!, rank: 1, score: null, detail: plural(citiesOf(s, s.order[0]!), 'city', 'cities') }], stats: [] }
    if (s.phase !== 'done') return null
    const score = (id: string) => s.lit![id]! * 1e7 + s.money[id]! * 100 + citiesOf(s, id)
    const best = Math.max(...s.order.map(score)), winnerIds = s.order.filter((id) => score(id) === best)
    return {
      outcome: 'win', winnerIds, reason: \`\${plural(s.lit![winnerIds[0]!]!, 'city', 'cities')} lit\`,
      ranking: rankBy(s.order, score, (id) => \`\${s.lit![id]} lit of \${citiesOf(s, id)}, \${s.money[id]} left\`).map((r) => ({ ...r, score: null })),
      stats: [{ label: 'Rounds', value: \`\${s.round}\` }, { label: 'Step', value: \`\${s.step}\` }, { label: 'Houses built', value: \`\${s.houses.flat().length}\` }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev), rng = seededRng(s.seed)
    const events: GameEvent[] = []
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events }
    const say: Say = (kind, text, playerId) => events.push({ kind, text, ...(playerId ? { playerId } : {}) })
    say('left', \`\${s.names[id]} left the game\`, id)
    const i = s.rank.indexOf(id), mine = s.turn === id, next = nextAfter(s.order, id)
    s.order = s.order.filter((o) => o !== id); s.rank = s.rank.filter((o) => o !== id)
    // The houses come down, the plants are gone, and the tokens return to the supply.
    s.houses = s.houses.map((h) => h.filter((o) => o !== id))
    s.plants[id] = []; s.stock[id] = none()
    s.bought = s.bought.filter((o) => o !== id); s.passed = s.passed.filter((o) => o !== id); s.ready = s.ready.filter((o) => o !== id)
    if (s.order.length < 2) { s.turn = s.order[0] ?? id; return { state: s, events } }
    if (s.phase === 'areas') { if (mine) s.turn = s.rank[i % s.rank.length]!; return { state: s, events } }
    if (s.phase === 'power') { if (s.order.every((o) => s.ready.includes(o))) endRound(s, rng, say); return { state: s, events } }
    if (s.auction) {
      const a = s.auction
      // Without its bidder the plant goes back to the market, and the next player puts one up.
      if (a.high!.id === id) { s.auction = null; nextSale(s, rng, say); return { state: s, events } }
      if (a.turn === id) { a.turn = s.order[(s.order.indexOf(next) - 1 + s.order.length) % s.order.length]!; raise(s, rng, say) } else if (inAuction(s).length < 2) sold(s, rng, say)
      return { state: s, events }
    }
    if (!mine) return { state: s, events }
    if (s.phase === 'fuel' || s.phase === 'build') {
      s.cart = none()
      if (i > 0) s.turn = s.rank[i - 1]!
      else if (s.phase === 'fuel') { s.phase = 'build'; s.turn = s.rank.at(-1)! } else endBuild(s, rng, say)
    } else nextSale(s, rng, say)
    return { state: s, events }
  },
}
/** Passes the bidding on clockwise, or sells the plant when nobody else is left. */
function raise(s: State, rng: Rng, say: Say) {
  const a = s.auction!
  for (;;) {
    const left = inAuction(s)
    if (left.every((o) => o === a.high!.id)) return sold(s, rng, say)
    a.turn = nextAfter(s.order, a.turn, (o) => left.includes(o) && o !== a.high!.id)
    if (s.money[a.turn]! > a.high!.amount) return
    a.out.push(a.turn)
  }
}
`;export{e as default};