var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle, type Rng } from '../../../shared/rng'
import { judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { CARS, CITIES, ROUTES, TICKETS, type Car } from './network'

export const config = z.strictObject({ trains: z.union([z.literal(25), z.literal(35), z.literal(45)]) })
export type Config = z.infer<typeof config>
export type Card = Car | 'loco'
/** Points for a route of each length. */
export const POINTS = [0, 1, 2, 4, 7, 10, 15] as const
export const PATH_BONUS = 10
export const LOW = 2
export interface State extends Seats {
  config: Config
  deck: Card[]
  discard: Card[]
  open: Card[]
  hands: Record<string, Card[]>
  /** Tickets are numbers into TICKETS. */
  tickets: number[]
  mine: Record<string, number[]>
  /** Tickets somebody is looking at, and how many of them must stay. */
  offer: Record<string, { tickets: number[]; keep: number }>
  /** Who owns each track of each route. */
  owner: (string | null)[][]
  trains: Record<string, number>
  score: Record<string, number>
  turn: string
  phase: 'start' | 'turn' | 'second' | 'tickets' | 'over'
  /** Turns still to play once somebody runs out of trains. */
  finals: number | null
  last: { playerId: string; type: 'deck' | 'open' | 'claim' | 'tickets' | 'pass'; card?: Card; route?: number; track?: number; count?: number; n: number } | null
  turns: number
  end: { path: Record<string, number>; longest: string[]; done: Record<string, number[]>; tickets: Record<string, number> } | null
}
export type Action =
  | { type: 'draw'; from: 'deck' | number } | { type: 'claim'; route: number; track: number; colour: Car | null; locos: number }
  | { type: 'tickets' } | { type: 'keep'; tickets: number[] } | { type: 'pass' }
export interface Public extends PanelInfo { config: Config; deck: number; open: Card[]; cards: Record<string, number>; tickets: number; held: Record<string, number>; choosing: string[]; owner: State['owner']; trains: State['trains']; score: State['score']; turn: string; phase: State['phase']; finals: number | null; last: State['last']; turns: number; end: State['end']; shown: Record<string, number[]> | null }
export interface Private { hand: Card[]; tickets: { id: number; done: boolean }[]; offer: State['offer'][string] | null }

const count = (h: readonly Card[], c: Card) => h.filter((x) => x === c).length
/** Can this player still lay trains on this track? */
export function openTrack(s: State, id: string, route: number, track: number): boolean {
  const own = s.owner[route]!
  // With two or three players a second track closes as soon as the first is taken.
  return own[track] === null && !own.includes(id) && (s.order.length > 3 || own.every((o) => o === null)) && s.trains[id]! >= ROUTES[route]!.length
}
/** Every way to pay for a track: which colour, and how many Locomotives stand in. */
export function payments(hand: readonly Card[], colour: Car | null, length: number): { colour: Car | null; locos: number }[] {
  const locos = count(hand, 'loco'), out: { colour: Car | null; locos: number }[] = []
  for (const c of colour ? [colour] : CARS) for (let l = Math.max(0, length - count(hand, c)); l <= Math.min(locos, length - 1); l++) out.push({ colour: c, locos: l })
  if (locos >= length) out.push({ colour: null, locos: length })
  return out
}
const claims = (s: State, id: string): Action[] => ROUTES.flatMap((r, route) => r.tracks.flatMap((c, track) => (openTrack(s, id, route, track) ? payments(s.hands[id]!, c, r.length).map((p): Action => ({ type: 'claim', route, track, ...p })) : [])))
const draws = (s: State): Action[] => [...(s.deck.length || s.discard.length ? [{ type: 'draw', from: 'deck' } as const] : []), ...s.open.flatMap((c, from): Action[] => (s.phase === 'second' && c === 'loco' ? [] : [{ type: 'draw', from }]))]
const subsets = (l: number[], keep: number) => Array.from({ length: 2 ** l.length }, (_, m) => l.filter((_, i) => (m >> i) & 1)).filter((x) => x.length >= keep)

function take(s: State, rng: Rng): Card | null {
  if (!s.deck.length) { s.deck = shuffle(rng, s.discard); s.discard = [] }
  return s.deck.shift() ?? null
}
/** Fills the row of five. Three Locomotives in it sweep the row away. */
function refill(s: State, rng: Rng) {
  for (let guard = 0; guard < 50; guard++) {
    while (s.open.length < 5) { const c = take(s, rng); if (c === null) break; s.open.push(c) }
    if (count(s.open, 'loco') < 3) return
    // Too few coloured cards left anywhere: a new row could only look the same.
    if ([...s.open, ...s.deck, ...s.discard].filter((c) => c !== 'loco').length < 3) return
    s.discard.push(...s.open)
    s.open = []
  }
}
/** Which stations a player has joined together. */
function groups(s: Pick<State, 'owner'>, id: string): number[] {
  const g = CITIES.map((_, i) => i), top = (i: number): number => (g[i] === i ? i : top(g[i]!))
  ROUTES.forEach((r, i) => { if (s.owner[i]!.includes(id)) g[top(r.a)] = top(r.b) })
  return g.map((_, i) => top(i))
}
export const joined = (s: Pick<State, 'owner'>, id: string, ticket: number) => { const g = groups(s, id), t = TICKETS[ticket]!; return g[t.a] === g[t.b] }
/** The longest line of a player that uses no train twice. */
export function longest(s: Pick<State, 'owner'>, id: string): number {
  const at: { to: number; route: number; length: number }[][] = CITIES.map(() => [])
  ROUTES.forEach((r, i) => { if (s.owner[i]!.includes(id)) { at[r.a]!.push({ to: r.b, route: i, length: r.length }); at[r.b]!.push({ to: r.a, route: i, length: r.length }) } })
  const used = new Set<number>()
  const walk = (city: number): number => { let best = 0; for (const e of at[city]!) { if (used.has(e.route)) continue; used.add(e.route); best = Math.max(best, e.length + walk(e.to)); used.delete(e.route) } return best }
  return Math.max(0, ...CITIES.map((_, i) => walk(i)))
}
function finish(s: State) {
  const by = <T>(f: (id: string) => T) => Object.fromEntries(s.order.map((id) => [id, f(id)]))
  const path = by((id) => longest(s, id)), most = Math.max(...Object.values(path))
  const done = by((id) => s.mine[id]!.filter((t) => joined(s, id, t)))
  const tickets = by((id) => s.mine[id]!.reduce((n, t) => n + (done[id]!.includes(t) ? 1 : -1) * TICKETS[t]!.points, 0))
  s.end = { path, longest: most ? s.order.filter((id) => path[id] === most) : [], done, tickets }
  for (const id of s.order) s.score[id]! += tickets[id]! + (s.end.longest.includes(id) ? PATH_BONUS : 0)
  s.phase = 'over'
}
function pass(s: State, events: GameEvent[]) {
  const id = s.turn
  if (s.finals !== null) s.finals--
  else if (s.trains[id]! <= LOW) { s.finals = s.order.length; events.push({ kind: 'last', playerId: id, text: \`\${s.names[id]} is almost out of trains. One final turn each!\` }) }
  if (s.finals === 0) return finish(s)
  s.turn = nextAfter(s.order, id)
  s.phase = 'turn'
  s.turns++
}
/** Best first: points, then finished tickets, then the longest line. */
const better = (s: State, a: string, b: string) => s.score[b]! - s.score[a]! || s.end!.done[b]!.length - s.end!.done[a]!.length || Number(s.end!.longest.includes(b)) - Number(s.end!.longest.includes(a))
export const cardName = (c: Card) => (c === 'loco' ? 'Locomotive' : \`\${c[0]!.toUpperCase()}\${c.slice(1)} car\`)
export const line = (route: number) => \`\${CITIES[ROUTES[route]!.a]!.name} to \${CITIES[ROUTES[route]!.b]!.name}\`

export const engine: GameDefinition<State, Action, Config> = {
  id: 'sleeper-service',
  version: '1.0.0',
  title: 'Sleeper Service',
  tagline: 'Night trains, secret tickets, one map. Plays by the rules of Ticket to Ride.',
  description: 'Collect sets of Train Car cards, claim routes between stations and quietly join up the towns on your Destination Tickets before somebody else takes the only track.',
  galaxy: 'The Classics',
  solarSystem: 'Modern Classics',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 5,
  engineLimits: { min: 2, max: 5 },
  estimatedDuration: [30, 60],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Route building', 'Set collection', 'Hidden goals'],
  tags: ['family', 'strategy', 'trains'],
  components: ['A map of 36 stations', '110 Train Car cards', '30 Destination Tickets', '45 trains each'],
  objective: 'Score the most points with routes, finished Destination Tickets and the Longest Continuous Path.',
  credits: 'Original edition with its own map, art and wording. Plays by the rules of Ticket to Ride. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'Score the most points. Routes score at once. Destination Tickets and the Longest Continuous Path score at the end.' },
    { title: 'Start', body: \`Everybody has \${c.trains} trains and four Train Car cards. Look at three Destination Tickets and keep at least two. They stay secret.\` },
    { title: 'Your turn', body: 'Do one of three things: draw Train Car cards, claim a route, or draw Destination Tickets.' },
    { title: 'Draw Train Car cards', body: 'Take two cards, each from the five open cards or blind from the deck. An open Locomotive counts as both cards, so you may take it only as your first card, and then your turn is over. A blind Locomotive counts as one card.' },
    { title: 'Three Locomotives', body: 'When three of the five open cards are Locomotives, all five are replaced.' },
    { title: 'Claim a route', body: 'Discard as many cards of the route’s colour as it has spaces. Grey routes take any one colour. Locomotives stand in for any card. You may claim one route a turn, anywhere on the map.' },
    { title: 'Route points', body: 'Length 1 scores 1, 2 scores 2, 3 scores 4, 4 scores 7, 5 scores 10 and 6 scores 15.' },
    { title: 'Double routes', body: 'Nobody may own both tracks of a double route. With two or three players the second track closes once the first is claimed.' },
    { title: 'Draw Destination Tickets', body: 'Look at three new tickets and keep at least one. The others go under the pile.' },
    { title: 'The end', body: 'When somebody has two trains or fewer at the end of their turn, everybody gets one final turn, that player too.' },
    { title: 'Final scoring', body: 'A ticket scores its points if your own trains join both stations, and costs you the same if they do not. The Longest Continuous Path scores 10, for everyone who ties. It may cross itself, but uses each train once. Ties go to more finished tickets, then to the longest path.' },
  ],
  defaultConfiguration: { trains: 45 },
  configurationSchema: config,
  configurationFields: [{ key: 'trains', type: 'choice', label: 'Trains for each player', help: 'The original game uses 45. Fewer trains make a shorter game.', options: [{ value: 45, label: '45, the full game' }, { value: 35, label: '35, shorter' }, { value: 25, label: '25, short' }] }],
  artwork: { skin: 'sleeper-service', planet: 'banded', landscape: 'dunes', primary: '#E9B65A', secondary: '#141B3A', accent: '#F7E3B5', sky: '#2B2F63', ground: '#0B1026' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const deck = shuffle<Card>(rng, [...CARS.flatMap((c) => Array.from({ length: 12 }, () => c)), ...Array.from({ length: 14 }, () => 'loco' as const)])
    const tickets = shuffle(rng, TICKETS.map((_, i) => i))
    const by = <T>(f: () => T) => Object.fromEntries(seats.order.map((id) => [id, f()]))
    const s: State = {
      ...seats, config, hands: by(() => deck.splice(0, 4)), deck, discard: [], open: [], offer: by(() => ({ tickets: tickets.splice(0, 3), keep: 2 })), tickets, mine: by(() => []),
      owner: ROUTES.map((r) => r.tracks.map(() => null)), trains: by(() => config.trains), score: by(() => 0), turn: seats.order[randomInt(rng, 0, seats.order.length - 1)]!, phase: 'start', finals: null, last: null, turns: 1, end: null,
    }
    refill(s, rng)
    return s
  },
  simultaneous: true,
  getActivePlayers: (s) => (s.phase === 'over' ? [] : s.phase === 'start' ? s.order.filter((id) => s.offer[id]) : [s.turn]),
  getLegalActions(s, id) {
    if (s.phase === 'over' || !s.order.includes(id)) return []
    const offer = s.offer[id]
    if (offer) return subsets(offer.tickets, offer.keep).map((tickets) => ({ type: 'keep', tickets }))
    if (s.phase === 'start' || s.turn !== id) return []
    if (s.phase === 'second') return draws(s)
    const out: Action[] = [...draws(s), ...claims(s, id), ...(s.tickets.length ? [{ type: 'tickets' } as const] : [])]
    return out.length ? out : [{ type: 'pass' }]
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => {
      const offer = s.offer[id]
      if (offer) return \`Keep at least \${plural(offer.keep, 'ticket')} first.\`
      if (a.type === 'draw') return s.phase === 'second' && typeof a.from === 'number' && s.open[a.from] === 'loco' ? 'An open Locomotive can only be your first card.' : 'That card is not there.'
      if (s.phase === 'second') return 'Take your second card first.'
      if (a.type !== 'claim') return 'That is not a move in this game.'
      const r = ROUTES[Number(a.route)], own = s.owner[Number(a.route)], track = Number(a.track)
      if (!r || !own || own[track] === undefined) return 'There is no such route.'
      if (own[track] !== null) return 'That track is already taken.'
      if (own.includes(id)) return 'You cannot own both tracks of a double route.'
      if (!openTrack(s, id, Number(a.route), track)) return s.trains[id]! < r.length ? 'You do not have enough trains left.' : 'With two or three players only one track of a double route can be used.'
      return 'You do not have the cards for that route.'
    })
  },
  applyAction(prev, id, a, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const name = s.names[id]!, hand = s.hands[id]!
    const mark = (last: Omit<NonNullable<State['last']>, 'playerId' | 'n'>) => { s.last = { playerId: id, ...last, n: (s.last?.n ?? 0) + 1 } }
    switch (a.type) {
      case 'keep': {
        const offer = s.offer[id]!
        s.mine[id]!.push(...a.tickets)
        s.tickets.push(...offer.tickets.filter((t) => !a.tickets.includes(t)))
        delete s.offer[id]
        events.push({ kind: 'ready', playerId: id, text: \`\${name} keeps \${plural(a.tickets.length, 'ticket')}\` })
        if (s.phase === 'start') { if (!Object.keys(s.offer).length) s.phase = 'turn' } else { mark({ type: 'tickets', count: a.tickets.length }); pass(s, events) }
        break
      }
      case 'draw': {
        const first = s.phase === 'turn'
        const card = a.from === 'deck' ? take(s, rng)! : s.open.splice(a.from, 1)[0]!
        hand.push(card)
        // The new card takes the empty place, so that the others stay where they are.
        if (a.from !== 'deck') { const next = take(s, rng); if (next !== null) s.open.splice(a.from, 0, next) }
        refill(s, rng)
        mark(a.from === 'deck' ? { type: 'deck' } : { type: 'open', card })
        events.push({ kind: 'draw', playerId: id, text: a.from === 'deck' ? \`\${name} draws from the deck\` : \`\${name} takes a \${cardName(card)}\` })
        s.phase = 'second'
        if (!first || (a.from !== 'deck' && card === 'loco') || !draws(s).length) pass(s, events)
        break
      }
      case 'claim': {
        const r = ROUTES[a.route]!
        for (let i = 0; i < r.length; i++) { const c: Card = i < a.locos ? 'loco' : a.colour!; hand.splice(hand.indexOf(c), 1); s.discard.push(c) }
        s.owner[a.route]![a.track] = id
        s.trains[id]! -= r.length
        s.score[id]! += POINTS[r.length]!
        refill(s, rng)
        mark({ type: 'claim', route: a.route, track: a.track })
        events.push({ kind: 'place', playerId: id, text: \`\${name} claims \${line(a.route)} for \${plural(POINTS[r.length]!, 'point')}\` })
        pass(s, events)
        break
      }
      case 'tickets': s.offer[id] = { tickets: s.tickets.splice(0, 3), keep: 1 }; s.phase = 'tickets'; events.push({ kind: 'draw', playerId: id, text: \`\${name} looks at new tickets\` }); break
      case 'pass': mark({ type: 'pass' }); pass(s, events); break
    }
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, deck: s.deck.length + (s.deck.length ? 0 : s.discard.length), open: s.open, cards: Object.fromEntries(s.order.map((id) => [id, s.hands[id]!.length])), tickets: s.tickets.length, held: Object.fromEntries(s.order.map((id) => [id, s.mine[id]!.length])), choosing: Object.keys(s.offer), owner: s.owner, trains: s.trains, score: s.score, turn: s.turn, phase: s.phase, finals: s.finals, last: s.last, turns: s.turns, end: s.end, shown: s.end ? s.mine : null,
    tally: Object.fromEntries(s.order.map((id) => [id, \`\${s.score[id]} pts\`])), progress: { label: 'Fewest trains left', text: String(Math.min(...s.order.map((id) => s.trains[id]!))), value: 1 - Math.min(...s.order.map((id) => s.trains[id]!)) / s.config.trains },
  }),
  getPlayerState: (s, id): Private => ({ hand: s.hands[id] ?? [], tickets: (s.mine[id] ?? []).map((t) => ({ id: t, done: joined(s, id, t) })), offer: s.offer[id] ?? null }),
  getGameResult(s): GameResult | null {
    if (!s.end) return null
    const sorted = [...s.order].sort((a, b) => better(s, a, b)), winners = s.order.filter((id) => better(s, sorted[0]!, id) === 0)
    const place = (id: string) => 1 + s.order.filter((o) => better(s, id, o) > 0).length
    return {
      outcome: winners.length > 1 ? 'draw' : 'win', winnerIds: winners.length > 1 ? [] : winners, reason: winners.length > 1 ? \`Level on everything with \${plural(s.score[winners[0]!]!, 'point')}\` : \`Best score: \${plural(s.score[winners[0]!]!, 'point')}\`,
      ranking: rankBy(s.order, (id) => s.score[id]!, (id) => \`\${plural(s.score[id]!, 'point')}, \${s.end!.done[id]!.length} of \${s.mine[id]!.length} tickets\`).map((r) => ({ ...r, rank: place(r.playerId) })).sort((a, b) => a.rank - b.rank),
      stats: [{ label: 'Longest path', value: \`\${Math.max(...Object.values(s.end.path))} trains\` }, { label: 'Routes claimed', value: String(s.owner.flat().filter(Boolean).length) }, { label: 'Turns', value: String(s.turns) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (s.end || !s.order.includes(id)) return { state: s, events: [] }
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    const next = nextAfter(s.order, id)
    s.order = s.order.filter((x) => x !== id)
    s.discard.push(...s.hands[id]!)
    s.tickets.push(...s.mine[id]!, ...(s.offer[id]?.tickets ?? []))
    s.hands[id] = []; s.mine[id] = []
    delete s.offer[id]
    // The trains leave the map, so their tracks open up again.
    s.owner = s.owner.map((t) => t.map((o) => (o === id ? null : o)))
    if (s.last?.playerId === id) s.last = null
    if (s.order.length < 2) finish(s)
    else {
      if (s.turn === id) { s.turn = next; if (s.phase !== 'start') { s.phase = 'turn'; if (s.finals !== null && --s.finals <= 0) finish(s) } }
      if (s.phase === 'start' && !Object.keys(s.offer).length) s.phase = 'turn'
    }
    return { state: s, events }
  },
}
`;export{e as default};