var e=`import { z } from 'zod'
import { no, ok, plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle } from '../../../shared/rng'
import { highestStarts, judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { BEGINNER, BEGINNER_STARTS, beside, DESERT, EDGES, edgesAt, GENERIC, HARBOURS, HEXES, hexEdges, hexesAt, hexVertices, longestRoad, randomIsland, RES, TERRAIN, VERTICES, type Island } from './island'

export const config = z.strictObject({ map: z.enum(['beginner', 'variable', 'scattered']), points: z.union([z.literal(6), z.literal(8), z.literal(10), z.literal(12)]) })
export type Config = z.infer<typeof config>
export type Hand = number[]
export type Dev = 'knight' | 'roads' | 'plenty' | 'monopoly' | 'point'
export const DEV_NAME: Record<Dev, string> = { knight: 'Knight', roads: 'Road Building', plenty: 'Year of Plenty', monopoly: 'Monopoly', point: 'Victory Point' }
const DECK: Dev[] = [...Array<Dev>(14).fill('knight'), 'roads', 'roads', 'plenty', 'plenty', 'monopoly', 'monopoly', ...Array<Dev>(5).fill('point')]
/** Brick, lumber, wool, grain, ore. */
export const COST = { road: [1, 1, 0, 0, 0], settlement: [1, 1, 1, 1, 0], city: [0, 0, 0, 2, 3], card: [0, 0, 1, 1, 1] } satisfies Record<string, Hand>
export const LIMIT = { road: 15, settlement: 5, city: 4 }
const SUPPLY = 19
const OFFERS = 4
export interface Terms { give: Hand; want: Hand }
/** Seen from the side of the player whose turn it is, counter-offers too. */
export interface Offer extends Terms { answers: Record<string, 'yes' | 'no' | Terms> }
export interface State extends Seats, Island {
  config: Config
  /** Buildings by corner and roads by path. */
  towns: ({ owner: string; city: boolean } | null)[]
  roads: (string | null)[]
  robber: number
  bank: Hand
  hands: Record<string, Hand>
  /** Development cards still face down. */
  deck: Dev[]
  /** Cards held, with the turn they were bought. */
  cards: Record<string, { kind: Dev; turn: number }[]>
  knights: Record<string, number>
  phase: 'setup' | 'roll' | 'discard' | 'robber' | 'roads' | 'main' | 'offer' | 'done'
  /** Who places next while setting up: once round, then back again. */
  queue: string[]
  /** The settlement that needs its first road. */
  fresh: number | null
  turn: string
  turns: number
  dice: [number, number] | null
  /** How many cards each player still has to give back after a 7. */
  owe: Record<string, number>
  /** Where a Knight or Road Building card was played from. */
  back: 'roll' | 'main'
  free: number
  played: boolean
  offers: number
  offer: Offer | null
  road: { holder: string | null; lengths: Record<string, number> }
  army: string | null
  gains: Record<string, Hand>
  last: { playerId: string | null; text: string; n: number } | null
  rolls: number[]
  winner: string | null
  walkover: boolean
}
export type Action =
  | { type: 'settle'; at: number } | { type: 'road'; at: number } | { type: 'city'; at: number } | { type: 'roll' } | { type: 'end' } | { type: 'buy' }
  | { type: 'discard'; cards: Hand } | { type: 'rob'; hex: number; from: string | null }
  | { type: 'knight' } | { type: 'roads' } | { type: 'plenty'; a: number; b: number } | { type: 'monopoly'; res: number }
  | { type: 'bank'; give: number; get: number } | ({ type: 'offer' } & Terms) | { type: 'yes' } | { type: 'no' } | ({ type: 'counter' } & Terms) | { type: 'deal'; with: string } | { type: 'cancel' }
export interface Public extends PanelInfo, Island {
  config: Config; towns: State['towns']; roads: State['roads']; robber: number; bank: Hand; counts: Record<string, number>; cards: Record<string, number>; deck: number; knights: Record<string, number>
  phase: State['phase']; turn: string; turns: number; actor: string; fresh: number | null; dice: State['dice']; owe: Record<string, number>; free: number; offers: number; offer: Offer | null
  road: State['road']; army: string | null; points: Record<string, number>; gains: Record<string, Hand>; last: State['last']; winner: string | null; left: Record<string, { road: number; settlement: number; city: number }>
}
export interface Private { hand: Hand; cards: { kind: Dev; ready: boolean }[]; points: number; rates: Hand }

const none = (): Hand => [0, 0, 0, 0, 0]
export const total = (h: readonly number[]) => h.reduce((a, b) => a + b, 0)
export const covers = (h: readonly number[], cost: readonly number[]) => cost.every((c, i) => h[i]! >= c)
const pay = (from: Hand, to: Hand, cards: readonly number[]) => cards.forEach((n, i) => { from[i]! -= n; to[i]! += n })
const count = <T,>(xs: readonly T[], f: (x: T) => boolean) => xs.filter(f).length
export const listOf = (h: readonly number[]) => h.flatMap((n, i) => (n ? [\`\${n} \${RES[i]}\`] : [])).join(', ')

type Map_ = Pick<State, 'towns' | 'roads'>
const spare = (s: Map_, id: string) => ({ road: LIMIT.road - count(s.roads, (r) => r === id), settlement: LIMIT.settlement - count(s.towns, (t) => t?.owner === id && !t.city), city: LIMIT.city - count(s.towns, (t) => t?.owner === id && t.city) })
/** The Distance Rule: the corner and all its neighbours must be empty. */
const roomy = (s: Map_, v: number) => !s.towns[v] && beside[v]!.every((n) => !s.towns[n])
export const settleSpots = (s: Map_, id: string, setup = false) => VERTICES.flatMap((_, v) => (roomy(s, v) && (setup || edgesAt[v]!.some((e) => s.roads[e] === id)) ? [v] : []))
/** A road joins your own road, settlement or city, but not through somebody else's building. */
export const roadSpots = (s: Map_, id: string) => EDGES.flatMap((ends, e) => (!s.roads[e] && ends.some((v) => s.towns[v]?.owner === id || (!s.towns[v] && edgesAt[v]!.some((o) => s.roads[o] === id))) ? [e] : []))
export const citySpots = (s: Map_, id: string) => s.towns.flatMap((t, v) => (t?.owner === id && !t.city ? [v] : []))
/** How many cards of each kind the Bank wants for one. */
export function rates(s: Pick<State, 'towns' | 'harbours'>, id: string): Hand {
  const mine = HARBOURS.flatMap((h, i) => (EDGES[h.edge]!.some((v) => s.towns[v]?.owner === id) ? [s.harbours[i]!] : []))
  return RES.map((_, r) => (mine.includes(r) ? 2 : mine.includes(GENERIC) ? 3 : 4))
}
const publicPoints = (s: State, id: string) => s.towns.reduce((n, t) => n + (t?.owner === id ? (t.city ? 2 : 1) : 0), 0) + (s.road.holder === id ? 2 : 0) + (s.army === id ? 2 : 0)
export const pointsOf = (s: State, id: string) => publicPoints(s, id) + count(s.cards[id] ?? [], (c) => c.kind === 'point')
const ready = (s: State, id: string, kind: Dev) => !s.played && s.cards[id]!.some((c) => c.kind === kind && c.turn < s.turns)
const victims = (s: State, hex: number, id: string) => [...new Set(hexVertices[hex]!.flatMap((v) => (s.towns[v] && s.towns[v]!.owner !== id && s.order.includes(s.towns[v]!.owner) ? [s.towns[v]!.owner] : [])))].filter((o) => total(s.hands[o]!) > 0)

const hand = z.array(z.number().int().min(0).max(SUPPLY)).length(5)
const terms = { give: hand, want: hand }
const free = z.discriminatedUnion('type', [z.strictObject({ type: z.literal('discard'), cards: hand }), z.strictObject({ type: z.literal('offer'), ...terms }), z.strictObject({ type: z.literal('counter'), ...terms })])
const fair = (t: Terms) => total(t.give) > 0 && total(t.want) > 0 && !t.give.some((n, i) => n && t.want[i])

export const engine: GameDefinition<State, Action, Config> = {
  id: 'isle-of-glass',
  version: '1.0.0',
  title: 'Isle of Glass',
  tagline: 'Wool for ore, anyone? Plays by the rules of Catan.',
  description: 'An island of coloured glass, lit from behind. Settle its corners, collect what the dice bring, and talk the others into trades they will regret.',
  galaxy: 'The Classics',
  solarSystem: 'Strategy Games',
  parentGameId: null,
  minPlayers: 3,
  maxPlayers: 4,
  engineLimits: { min: 3, max: 4 },
  estimatedDuration: [60, 90],
  difficulty: 'medium',
  ageGuidance: '10+',
  mechanics: ['Trading', 'Building', 'Dice'],
  tags: ['family', 'strategy'],
  components: ['19 terrain hexes', '95 resource cards', '25 development cards', 'Roads, settlements and cities', 'The robber'],
  objective: 'Be the first to have 10 victory points on your own turn.',
  credits: 'Played to the rules of Catan (2015 edition). Stained glass artwork made for Planet Play. Unofficial. Not connected with the publisher.',
  simultaneous: true,
  rules: (c) => [
    { title: 'Goal', body: \`Have \${c.points} victory points on your own turn. A settlement is worth 1 and a city 2. Longest Road and Largest Army are worth 2 each, and some development cards 1.\` },
    { title: 'Setting up', body: \`\${c.map === 'beginner' ? 'This is the beginners’ island. Everyone starts with two settlements and two roads in place, and the resources around one of them.' : \`The island is different every time.\${c.map === 'scattered' ? ' The numbers are laid at random, but red numbers never touch.' : ''} Going round once, everyone places a settlement and a road beside it. Then, going back the other way, everyone places a second pair and takes one resource for each hex around it.\`} The highest throw goes first.\` },
    { title: 'Resources', body: 'Throw both dice. Every hex with that number pays everyone beside it: one card for a settlement, two for a city. Hills give brick, forest lumber, pasture wool, fields grain and mountains ore. The desert gives nothing. If the bank cannot pay everybody a resource, nobody gets that one, unless only one player is owed.' },
    { title: 'Building', body: 'Road: brick, lumber\\nSettlement: brick, lumber, wool, grain\\nCity: 3 ore, 2 grain, on top of a settlement\\nDevelopment card: ore, wool, grain\\nYou have 15 roads, 5 settlements and 4 cities.' },
    { title: 'Where to build', body: 'Roads join your own roads and buildings. A settlement needs one of your roads, and all neighbouring corners must be empty.' },
    { title: 'Trading', body: \`On your turn you may trade with the others, who can accept, refuse or suggest something else. You must both give something, and not the same kind. You may also trade 4 of a kind with the bank for 1 of your choice, 3 with a generic harbour, or 2 of the kind shown at a special harbour. Up to \${OFFERS} offers a turn. Trade and build in any order.\` },
    { title: 'Rolling a 7', body: 'Nobody gets anything. Everyone with more than 7 cards gives back half, rounded down. Then you must move the robber to another hex. That hex pays nothing while the robber is there, and you steal one card from a player beside it.' },
    { title: 'Development cards', body: 'Play one on your turn, even before the dice, but not on the turn you bought it.\\nKnight: move the robber and steal.\\nRoad Building: two free roads.\\nYear of Plenty: any two resources from the bank.\\nMonopoly: name a resource and take everyone’s.\\nVictory Point: stays hidden and counts by itself.' },
    { title: 'Longest Road', body: 'For the first unbroken road of 5 or more. Forks do not count, and a rival’s building breaks it. Somebody must build a longer one to take it. If several are level after a road is broken, nobody holds it.' },
    { title: 'Largest Army', body: 'For the first to play 3 Knights. Playing more takes it away.' },
  ],
  defaultConfiguration: { map: 'variable', points: 10 },
  configurationSchema: config,
  configurationFields: [
    { key: 'map', type: 'choice', label: 'Island', help: 'The beginners’ island comes with your first settlements in place.', options: [{ value: 'beginner', label: 'For beginners' }, { value: 'variable', label: 'Different each time' }, { value: 'scattered', label: 'Numbers at random too' }] },
    { key: 'points', type: 'choice', label: 'Victory points', help: 'The rulebook plays to 10.', options: [{ value: 6, label: '6, quick' }, { value: 8, label: '8, shorter' }, { value: 10, label: '10' }, { value: 12, label: '12, longer' }] },
  ],
  artwork: { skin: 'isle-of-glass', planet: 'banded', landscape: 'mesas', primary: '#F4B63F', secondary: '#2F7F8F', accent: '#FBEFD2', sky: '#141B33', ground: '#3B2B4F' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const each = <T,>(make: () => T) => Object.fromEntries(seats.order.map((id) => [id, make()]))
    const { starter, total: thrown } = highestStarts(rng, seats.order, 2)
    const at = seats.order.indexOf(starter)
    const round = [...seats.order.slice(at), ...seats.order.slice(0, at)]
    const island = config.map === 'beginner' ? structuredClone(BEGINNER) : randomIsland(rng, config.map === 'scattered')
    const s: State = {
      ...seats, config, ...island, towns: VERTICES.map(() => null), roads: EDGES.map(() => null), robber: island.land.indexOf(DESERT), bank: Array<number>(5).fill(SUPPLY), hands: each(none), deck: shuffle(rng, DECK), cards: each(() => []), knights: each(() => 0),
      phase: 'setup', queue: [...round, ...[...round].reverse()], fresh: null, turn: starter, turns: 1, dice: null, owe: {}, back: 'main', free: 0, played: false, offers: 0, offer: null, road: { holder: null, lengths: each(() => 0) }, army: null, gains: {},
      last: { playerId: starter, text: \`\${seats.names[starter]} threw \${thrown} and goes first\`, n: 0 }, rolls: [], winner: null, walkover: false,
    }
    if (config.map === 'beginner') {
      seats.order.forEach((id, i) => BEGINNER_STARTS[i]!.forEach(([hex, side, end], k) => {
        const v = hexVertices[hex]![(side + end) % 6]!
        s.towns[v] = { owner: id, city: false }
        s.roads[hexEdges[hex]![side]!] = id
        if (k) endow(s, id, v)
      }))
      Object.assign(s, { queue: [], phase: 'roll' })
      measure(s)
    }
    return s
  },
  getActivePlayers(s) {
    if (s.phase === 'done') return []
    if (s.phase === 'setup') return [s.queue[0]!]
    if (s.phase === 'discard') return s.order.filter((id) => s.owe[id])
    if (s.phase === 'offer') return [s.turn, ...s.order.filter((id) => id !== s.turn && !s.offer!.answers[id])]
    return [s.turn]
  },
  getLegalActions(s, id) {
    if (!this.getActivePlayers(s).includes(id)) return []
    const mine = s.hands[id]!
    switch (s.phase) {
      case 'setup': return s.fresh === null ? settleSpots(s, id, true).map((at) => ({ type: 'settle', at })) : edgesAt[s.fresh]!.filter((e) => !s.roads[e]).map((at) => ({ type: 'road', at }))
      case 'discard': {
        // A few examples. The phone lets you choose any half.
        const seen = new Map<string, Action>()
        for (let first = 0; first < 5; first++) {
          const cards = none()
          for (let k = 0, owed = s.owe[id]!; k < 5; k++) { const r = (first + k) % 5; cards[r] = Math.min(mine[r]!, owed); owed -= cards[r]! }
          seen.set(cards.join(), { type: 'discard', cards })
        }
        return [...seen.values()]
      }
      case 'robber': return HEXES.flatMap((_, hex): Action[] => { if (hex === s.robber) return []; const v = victims(s, hex, id); return v.length ? v.map((from) => ({ type: 'rob', hex, from })) : [{ type: 'rob', hex, from: null }] })
      case 'roads': return roadSpots(s, id).map((at) => ({ type: 'road', at }))
      case 'offer': {
        if (id === s.turn) return [{ type: 'cancel' }, ...s.order.flatMap((o): Action[] => { const a = s.offer!.answers[o]; return a && a !== 'no' && canDeal(s, o, a === 'yes' ? s.offer! : a) ? [{ type: 'deal', with: o }] : [] })]
        return [{ type: 'no' }, ...(covers(mine, s.offer!.want) ? [{ type: 'yes' } as const] : [])]
      }
    }
    const cards: Action[] = [
      ...(ready(s, id, 'knight') ? [{ type: 'knight' } as const] : []),
      ...(ready(s, id, 'roads') && spare(s, id).road && roadSpots(s, id).length ? [{ type: 'roads' } as const] : []),
      ...(ready(s, id, 'plenty') ? RES.flatMap((_, a) => RES.flatMap((__, b): Action[] => (b >= a && s.bank[a]! >= (a === b ? 2 : 1) && s.bank[b]! >= 1 ? [{ type: 'plenty', a, b }] : []))) : []),
      ...(ready(s, id, 'monopoly') ? RES.map((_, res): Action => ({ type: 'monopoly', res })) : []),
    ]
    if (s.phase === 'roll') return [{ type: 'roll' }, ...cards]
    const left = spare(s, id)
    const rate = rates(s, id)
    return [
      { type: 'end' }, ...cards,
      ...(left.road && covers(mine, COST.road) ? roadSpots(s, id).map((at): Action => ({ type: 'road', at })) : []),
      ...(left.settlement && covers(mine, COST.settlement) ? settleSpots(s, id).map((at): Action => ({ type: 'settle', at })) : []),
      ...(left.city && covers(mine, COST.city) ? citySpots(s, id).map((at): Action => ({ type: 'city', at })) : []),
      ...(s.deck.length && covers(mine, COST.card) ? [{ type: 'buy' } as const] : []),
      ...RES.flatMap((_, give) => RES.flatMap((__, get): Action[] => (give !== get && mine[give]! >= rate[give]! && s.bank[get] ? [{ type: 'bank', give, get }] : []))),
      // One card for one. The phone can offer any mixture.
      ...(s.offers < OFFERS ? RES.flatMap((_, g) => RES.flatMap((__, w): Action[] => (g !== w && mine[g] ? [{ type: 'offer', give: one(g), want: one(w) }] : []))) : []),
    ]
  },
  validateAction(s, id, action) {
    const p = free.safeParse(action)
    if (p.success && this.getActivePlayers(s).includes(id)) {
      const a = p.data
      const mine = s.hands[id]!
      if (a.type === 'discard') {
        if (s.phase !== 'discard') return no('There is nothing to give back.')
        return !covers(mine, a.cards) ? no('You do not have those cards.') : total(a.cards) !== s.owe[id] ? no(\`Choose \${plural(s.owe[id]!, 'card')}.\`) : ok
      }
      const mover = a.type === 'offer'
      if (mover ? s.phase !== 'main' : s.phase !== 'offer' || id === s.turn) return no('You cannot trade now.')
      if (mover && s.offers >= OFFERS) return no(\`You have made \${OFFERS} offers this turn.\`)
      if (!fair(a)) return no('Both sides must give something, and not the same kind.')
      return covers(mine, mover ? a.give : a.want) ? ok : no('You do not have those cards.')
    }
    return judge(this, s, id, action, (a) => ({
      settle: 'You cannot build a settlement there.', road: 'You cannot build a road there.', city: 'You cannot build a city there.', buy: 'You cannot buy a card now.', bank: 'You do not have enough for that trade.', yes: 'You do not have those cards.', deal: 'That trade is not possible any more.',
      rob: 'The robber must move to another hex.', end: s.phase === 'roll' ? 'Throw the dice first.' : 'Finish this first.', knight: CARD, roads: CARD, plenty: CARD, monopoly: CARD,
    } as Record<string, string>)[String(a.type)] ?? 'That is not a move in this game.')
  },
  applyAction(prev, id, action, rng) {
    const s = structuredClone(prev)
    const me = s.names[id]!
    const mine = s.hands[id]!
    const events: GameEvent[] = []
    const say = (kind: string, text: string, who = id) => { events.push({ kind, playerId: who, text }); s.last = { playerId: who, text, n: (s.last?.n ?? 0) + 1 } }
    const use = (kind: Dev) => { const i = s.cards[id]!.findIndex((c) => c.kind === kind && c.turn < s.turns); s.cards[id]!.splice(i, 1); s.played = true; if (s.phase !== 'robber') s.back = s.phase === 'roll' ? 'roll' : 'main' }
    switch (action.type) {
      case 'settle': {
        s.towns[action.at] = { owner: id, city: false }
        say('place', \`\${me} built a settlement\`)
        if (s.phase === 'setup') {
          s.fresh = action.at
          if (s.queue.length <= s.order.length) endow(s, id, action.at)
        } else pay(mine, s.bank, COST.settlement)
        break
      }
      case 'road': {
        s.roads[action.at] = id
        if (s.phase === 'setup') {
          s.queue.shift()
          s.fresh = null
          if (!s.queue.length) { s.phase = 'roll'; events.push({ kind: 'start', text: \`\${s.names[s.turn]} throws first\` }) }
        } else {
          say('place', \`\${me} built a road\`)
          if (s.phase === 'roads') { if (!--s.free || !spare(s, id).road || !roadSpots(s, id).length) { s.phase = s.back; s.free = 0 } } else pay(mine, s.bank, COST.road)
        }
        break
      }
      case 'city': s.towns[action.at]!.city = true; pay(mine, s.bank, COST.city); say('crown', \`\${me} built a city\`); break
      case 'buy': pay(mine, s.bank, COST.card); s.cards[id]!.push({ kind: s.deck.pop()!, turn: s.turns }); say('peek', \`\${me} bought a development card\`); break
      case 'roll': {
        s.dice = [randomInt(rng, 1, 6), randomInt(rng, 1, 6)]
        const n = s.dice[0] + s.dice[1]
        s.rolls.push(n)
        if (n === 7) {
          say('hazard', \`\${me} threw a 7. The robber is coming\`)
          s.gains = {}
          s.owe = Object.fromEntries(s.order.flatMap((o) => (total(s.hands[o]!) > 7 ? [[o, Math.floor(total(s.hands[o]!) / 2)]] : [])))
          s.phase = Object.keys(s.owe).length ? 'discard' : 'robber'
          s.back = 'main'
        } else {
          s.gains = produce(s, n)
          say('roll', \`\${me} threw \${n}\${Object.keys(s.gains).length ? '' : '. Nobody gets anything'}\`)
          s.phase = 'main'
        }
        break
      }
      case 'discard': {
        pay(mine, s.bank, action.cards)
        delete s.owe[id]
        say('miss', \`\${me} gave back \${plural(total(action.cards), 'card')}\`)
        if (!Object.keys(s.owe).length) s.phase = 'robber'
        break
      }
      case 'rob': {
        s.robber = action.hex
        const place = \`the \${TERRAIN[s.land[action.hex]!]!.toLowerCase()}\`
        if (action.from) {
          const theirs = s.hands[action.from]!
          let k = randomInt(rng, 1, total(theirs))
          const r = theirs.findIndex((n) => (k -= n) <= 0)
          pay(theirs, mine, one(r))
          say('capture', \`\${me} sent the robber to \${place} and stole a card from \${s.names[action.from]}\`)
        } else say('capture', \`\${me} sent the robber to \${place}\`)
        s.phase = s.back
        break
      }
      case 'knight': {
        use('knight')
        s.knights[id]!++
        s.phase = 'robber'
        say('flip', \`\${me} played a Knight\`)
        if (s.knights[id]! >= 3 && s.army !== id && (!s.army || s.knights[id]! > s.knights[s.army]!)) { s.army = id; events.push({ kind: 'crown', playerId: id, text: \`\${me} has the Largest Army\` }) }
        break
      }
      case 'roads': use('roads'); s.free = 2; s.phase = 'roads'; say('flip', \`\${me} played Road Building\`); break
      case 'plenty': { use('plenty'); const got = none(); got[action.a]!++; got[action.b]!++; pay(s.bank, mine, got); say('flip', \`\${me} played Year of Plenty: \${listOf(got)}\`); break }
      case 'monopoly': {
        use('monopoly')
        let n = 0
        for (const o of s.order) if (o !== id) { const h = s.hands[o]!; n += h[action.res]!; mine[action.res]! += h[action.res]!; h[action.res] = 0 }
        say('flip', \`\${me} played Monopoly and took \${n} \${RES[action.res]}\`)
        break
      }
      case 'bank': {
        const rate = rates(s, id)[action.give]!
        pay(mine, s.bank, one(action.give, rate))
        pay(s.bank, mine, one(action.get))
        say('match', \`\${me} traded \${rate} \${RES[action.give]} for 1 \${RES[action.get]}\`)
        break
      }
      case 'offer': s.offer = { give: action.give, want: action.want, answers: {} }; s.offers++; s.phase = 'offer'; say('peek', \`\${me} offers \${listOf(action.give)} for \${listOf(action.want)}\`); break
      case 'yes': case 'no': case 'counter': {
        s.offer!.answers[id] = action.type === 'counter' ? { give: action.give, want: action.want } : action.type
        if (action.type === 'counter') events.push({ kind: 'peek', playerId: id, text: \`\${me} suggests \${listOf(action.want)} for \${listOf(action.give)}\` })
        settle(s, events)
        break
      }
      case 'cancel': s.offer = null; s.phase = 'main'; break
      case 'deal': {
        const a = s.offer!.answers[action.with]!
        const t = typeof a === 'string' ? s.offer! : a
        pay(mine, s.hands[action.with]!, t.give)
        pay(s.hands[action.with]!, mine, t.want)
        say('match', \`\${me} gave \${s.names[action.with]} \${listOf(t.give)} for \${listOf(t.want)}\`)
        s.offer = null
        s.phase = 'main'
        break
      }
      case 'end': newTurn(s, nextAfter(s.order, id)); break
    }
    if (action.type === 'road' || action.type === 'settle') { const was = s.road.holder; measure(s); if (s.road.holder && s.road.holder !== was) events.push({ kind: 'crown', playerId: s.road.holder, text: \`\${s.names[s.road.holder]} has the Longest Road\` }) }
    check(s, events)
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, land: s.land, numbers: s.numbers, harbours: s.harbours, towns: s.towns, roads: s.roads, robber: s.robber, bank: s.bank, counts: Object.fromEntries(s.order.map((id) => [id, total(s.hands[id]!)])), cards: Object.fromEntries(s.order.map((id) => [id, s.cards[id]!.length])), deck: s.deck.length, knights: s.knights,
    phase: s.phase, turn: s.turn, turns: s.turns, actor: s.phase === 'setup' ? s.queue[0]! : s.turn, fresh: s.fresh, dice: s.dice, owe: s.owe, free: s.free, offers: OFFERS - s.offers, offer: s.offer, road: s.road, army: s.army,
    // Hidden victory points come out when the game ends.
    points: Object.fromEntries(s.order.map((id) => [id, s.phase === 'done' ? pointsOf(s, id) : publicPoints(s, id)])), gains: s.gains, last: s.last, winner: s.winner, left: Object.fromEntries(s.order.map((id) => [id, spare(s, id)])),
    tally: Object.fromEntries(s.order.map((id) => [id, plural(s.phase === 'done' ? pointsOf(s, id) : publicPoints(s, id), 'point')])),
    progress: (() => { const top = Math.max(...s.order.map((id) => publicPoints(s, id))); return { label: 'Leader', text: \`\${top} of \${s.config.points}\`, value: Math.min(1, top / s.config.points) } })(),
  }),
  getPlayerState: (s, id): Private => ({ hand: s.hands[id] ?? none(), cards: (s.cards[id] ?? []).map((c) => ({ kind: c.kind, ready: c.turn < s.turns })), points: s.cards[id] ? pointsOf(s, id) : 0, rates: rates(s, id) }),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const w = s.winner!
    const often = [2, 3, 4, 5, 6, 8, 9, 10, 11, 12].map((n) => ({ n, c: count(s.rolls, (r) => r === n) })).sort((a, b) => b.c - a.c)[0]!
    return {
      outcome: 'win', winnerIds: [w], reason: s.walkover ? 'Everybody else left' : \`\${pointsOf(s, w)} victory points\`, ranking: rankBy(s.order, (id) => pointsOf(s, id), (id) => plural(pointsOf(s, id), 'point'), [w]),
      stats: [{ label: 'Turns', value: String(s.turns) }, { label: 'Sevens thrown', value: String(count(s.rolls, (r) => r === 7)) }, { label: 'Luckiest number', value: often.c ? \`\${often.n}, \${plural(often.c, 'time')}\` : 'None' }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    const next = nextAfter(s.order, id)
    s.order = s.order.filter((x) => x !== id)
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    // Cards go back to the bank. What they built stays on the island.
    pay(s.hands[id]!, s.bank, [...s.hands[id]!])
    delete s.owe[id]
    if (s.offer) delete s.offer.answers[id]
    if (s.army === id) { s.army = null; const best = Math.max(...s.order.map((o) => s.knights[o]!)); const top = s.order.filter((o) => s.knights[o] === best); if (best >= 3 && top.length === 1) s.army = top[0]! }
    if (s.order.length === 1) { Object.assign(s, { phase: 'done', winner: s.order[0]!, walkover: true }); return { state: s, events } }
    if (s.phase === 'setup') {
      if (s.queue[0] === id) s.fresh = null
      s.queue = s.queue.filter((x) => x !== id)
      if (s.turn === id) s.turn = next
      if (!s.queue.length) s.phase = 'roll'
    } else if (s.turn === id) newTurn(s, next)
    else if (s.phase === 'discard' && !Object.keys(s.owe).length) s.phase = 'robber'
    else if (s.phase === 'offer') settle(s, events)
    measure(s)
    check(s, events)
    return { state: s, events }
  },
}
const CARD = 'You cannot play that card now.'
const one = (r: number, n = 1): Hand => none().map((_, i) => (i === r ? n : 0))
const canDeal = (s: State, other: string, t: Terms) => covers(s.hands[s.turn]!, t.give) && covers(s.hands[other]!, t.want)

function newTurn(s: State, id: string) { Object.assign(s, { turn: id, turns: s.turns + 1, phase: 'roll', dice: null, played: false, offers: 0, offer: null, free: 0, owe: {}, gains: {} }) }
/** The first resources: one for every hex around the second settlement. */
function endow(s: State, id: string, v: number) { for (const h of hexesAt[v]!) if (s.land[h] !== DESERT) pay(s.bank, s.hands[id]!, one(s.land[h]!)) }
function produce(s: State, n: number): Record<string, Hand> {
  const due: Record<string, Hand> = {}
  s.numbers.forEach((num, h) => {
    if (num !== n || h === s.robber) return
    for (const v of hexVertices[h]!) { const t = s.towns[v]; if (t && s.order.includes(t.owner)) (due[t.owner] ??= none())[s.land[h]!]! += t.city ? 2 : 1 }
  })
  for (let r = 0; r < 5; r++) {
    const owed = Object.keys(due).filter((id) => due[id]![r])
    if (owed.reduce((k, id) => k + due[id]![r]!, 0) <= s.bank[r]!) continue
    // Too few cards for everybody: nobody gets any, unless only one player is owed.
    for (const id of owed) due[id]![r] = owed.length === 1 ? s.bank[r]! : 0
  }
  for (const [id, h] of Object.entries(due)) { if (total(h)) pay(s.bank, s.hands[id]!, h); else delete due[id] }
  return due
}
function measure(s: State) {
  s.road.lengths = Object.fromEntries(s.order.map((id) => [id, longestRoad(new Set(s.roads.flatMap((r, e) => (r === id ? [e] : []))), (v) => !!s.towns[v] && s.towns[v]!.owner !== id)]))
  const best = Math.max(...Object.values(s.road.lengths))
  const top = s.order.filter((id) => s.road.lengths[id] === best)
  s.road.holder = best < 5 ? null : s.road.holder && top.includes(s.road.holder) ? s.road.holder : top.length === 1 ? top[0]! : null
}
/** Once everyone has refused, there is nothing left to decide. */
function settle(s: State, events: GameEvent[]) {
  const others = s.order.filter((o) => o !== s.turn)
  if (others.every((o) => s.offer!.answers[o] === 'no')) { s.offer = null; s.phase = 'main'; events.push({ kind: 'miss', text: 'No takers' }) }
}
/** You can only win on your own turn. */
function check(s: State, events: GameEvent[]) {
  if (s.phase === 'setup' || s.phase === 'done' || pointsOf(s, s.turn) < s.config.points) return
  Object.assign(s, { phase: 'done', winner: s.turn, offer: null })
  events.push({ kind: 'round-win', playerId: s.turn, text: \`\${s.names[s.turn]} has \${pointsOf(s, s.turn)} victory points\` })
}
`;export{e as default};