var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { shuffle, type Rng } from '../../../shared/rng'
import { judge, nextAfter, saves, seatsOf, type Seats } from '../../kit/engine'
import { DISEASE, DISEASES, HOME, NEAR, TOWNS, type Disease } from './islands'

export const config = z.strictObject({ epidemics: z.union([z.literal(4), z.literal(5), z.literal(6)]), open: z.boolean() })
export type Config = z.infer<typeof config>
export const ROLES = ['planner', 'dispatcher', 'medic', 'operations', 'quarantine', 'researcher', 'scientist'] as const
export type Role = (typeof ROLES)[number]
export const ROLE: Record<Role, { name: string; power: string }> = {
  planner: { name: 'Contingency Planner', power: 'As an action, take a discarded Event card and store it. Once you play it, it is gone.' },
  dispatcher: { name: 'Dispatcher', power: 'Move other pawns as if they were yours, or move any pawn to a town with another pawn.' },
  medic: { name: 'Medic', power: 'Treat Disease clears a whole colour. Cured diseases vanish wherever you stand.' },
  operations: { name: 'Operations Expert', power: 'Build a research station without a card. Once a turn, go from a station to any town for any City card.' },
  quarantine: { name: 'Quarantine Specialist', power: 'No new cubes and no outbreaks in your town or in the towns next to it.' },
  researcher: { name: 'Researcher', power: 'When you Share Knowledge you may give any City card. It need not match your town.' },
  scientist: { name: 'Scientist', power: 'You need only four cards of one colour to Discover a Cure.' },
}
export const EVENTS = ['flight', 'calm', 'hardy', 'forecast', 'grant'] as const
export type EventCard = (typeof EVENTS)[number]
export const EVENT: Record<EventCard, { name: string; text: string }> = {
  flight: { name: 'Mercy Flight', text: 'Move any one pawn to any town.' },
  calm: { name: 'A Calm Night', text: 'Skip the next time towns are infected.' },
  hardy: { name: 'Hardy Folk', text: 'Take one card out of the Infection discard pile, for good.' },
  forecast: { name: 'Fever Forecast', text: 'Look at the top six Infection cards and put them back in any order.' },
  grant: { name: 'Town Grant', text: 'Put a research station in any town, without a card.' },
}
/** Player cards are numbers: 0 to 47 are the towns, then the five events, then Epidemic. */
export const FIRST_EVENT = TOWNS.length
export const EPIDEMIC = FIRST_EVENT + EVENTS.length
export const eventOf = (card: number): EventCard | null => EVENTS[card - FIRST_EVENT] ?? null
export const cardOf = (e: EventCard) => FIRST_EVENT + EVENTS.indexOf(e)
export const RATE = [2, 2, 2, 3, 3, 4, 4] as const
export const CUBES = 24, STATIONS = 6, HAND = 7, ACTIONS = 4, OUTBREAKS = 8
export const cardName = (c: number) => (c < FIRST_EVENT ? TOWNS[c]!.name : c === EPIDEMIC ? 'Epidemic' : EVENT[eventOf(c)!].name)

export type By = 'drive' | 'direct' | 'charter' | 'shuttle' | 'expert' | 'join'
export interface State extends Seats {
  config: Config
  roles: Record<string, Role>
  at: Record<string, number>
  hands: Record<string, number[]>
  deck: number[]
  discard: number[]
  infection: number[]
  infected: number[]
  /** Cubes in every town, in the order of DISEASES. */
  cubes: number[][]
  stations: number[]
  /** Steps along the Infection Rate Track. */
  rate: number
  outbreaks: number
  cured: Disease[]
  eradicated: Disease[]
  /** The Event card on the Contingency Planner. */
  stored: EventCard | null
  turn: string
  phase: 'act' | 'draw' | 'infect' | 'over'
  actions: number
  /** The Operations Expert's flight for a card, once a turn. */
  flown: boolean
  /** Epidemics that came up and wait: 'new' still to be resolved, 'shuffle' waits for Intensify. */
  epidemics: ('new' | 'shuffle')[]
  toInfect: number
  calm: boolean
  /** Fever Forecast: the cards still to be put back, and those already in order. */
  peek: { who: string; cards: number[]; order: number[] } | null
  last: { playerId: string; type: string; who?: string; from?: number; town?: number; card?: number; disease?: Disease; by?: By; n: number } | null
  /** Towns infected this turn, and those where a disease broke out. */
  news: { town: number; cubes: number; outbreak: boolean; safe: boolean }[]
  drawn: number[]
  turns: number
  end: { won: boolean; reason: string } | null
}
export type Action =
  | { type: 'go'; who: string; to: number; by: By; card: number | null }
  | { type: 'build'; from: number | null } | { type: 'treat'; disease: Disease } | { type: 'share'; who: string; card: number; give: boolean } | { type: 'cure'; cards: number[] } | { type: 'store'; event: EventCard } | { type: 'rest' }
  | { type: 'draw' } | { type: 'epidemic' } | { type: 'infect' } | { type: 'discard'; card: number }
  | { type: 'flight'; who: string; to: number } | { type: 'calm' } | { type: 'hardy'; town: number } | { type: 'forecast' } | { type: 'grant'; to: number; from: number | null } | { type: 'put'; town: number }
export interface Public extends PanelInfo {
  config: Config; roles: State['roles']; at: State['at']; hands: Record<string, number[]> | null; count: Record<string, number>; deck: number; discard: number[]; infection: number; infected: number[]; cubes: number[][]; stations: number[]; rate: number; perTurn: number; outbreaks: number; cured: Disease[]; eradicated: Disease[]; stored: EventCard | null
  turn: string; waiting: string; over7: string | null; phase: State['phase']; actions: number; epidemics: State['epidemics']; toInfect: number; calm: boolean; peeking: string | null; last: State['last']; news: State['news']; drawn: number[]; turns: number; end: State['end']
}
export interface Private { hand: number[]; peek: { cards: number[]; order: number[] } | null }

const D = (d: Disease) => DISEASES.indexOf(d)
export const supply = (s: Pick<State, 'cubes'>, d: Disease) => CUBES - s.cubes.reduce((n, c) => n + c[D(d)]!, 0)
const isTown = (c: number) => c < FIRST_EVENT
const tooMany = (s: State) => s.order.find((id) => s.hands[id]!.length > HAND) ?? null
const waiting = (s: State) => s.peek?.who ?? (s.epidemics.length ? s.turn : tooMany(s) ?? s.turn)
const other = (s: State, id: string) => s.order.filter((o) => o !== id)
const has = (s: State, role: Role) => s.order.find((id) => s.roles[id] === role)
/** A station can only be built from the six pieces: when all are out, one has to move. */
const sources = (s: State, to: number): (number | null)[] => (s.stations.includes(to) ? [] : s.stations.length < STATIONS ? [null] : [...s.stations])
const holds = (s: State, id: string, e: EventCard) => s.hands[id]!.includes(cardOf(e)) || (s.stored === e && s.roles[id] === 'planner')

function events(s: State, id: string): Action[] {
  const out: Action[] = []
  if (s.peek) return out
  // Nothing comes between drawing an Epidemic and resolving it. After the first of two there is time again.
  if (s.epidemics[0] === 'new' && s.epidemics.length === s.drawn.filter((c) => c === EPIDEMIC).length) return out
  if (holds(s, id, 'hardy')) for (const town of s.infected) out.push({ type: 'hardy', town })
  // Between the steps of an epidemic only Hardy Folk may be played.
  if (s.epidemics[0] === 'shuffle') return out
  if (holds(s, id, 'flight')) for (const who of s.order) TOWNS.forEach((_, to) => { if (s.at[who] !== to) out.push({ type: 'flight', who, to }) })
  if (holds(s, id, 'calm') && !s.calm) out.push({ type: 'calm' })
  if (holds(s, id, 'forecast') && s.infection.length) out.push({ type: 'forecast' })
  if (holds(s, id, 'grant')) TOWNS.forEach((_, to) => out.push(...sources(s, to).map((from): Action => ({ type: 'grant', to, from }))))
  return out
}
function choose(list: number[], n: number): number[][] {
  if (!n) return [[]]
  return list.flatMap((x, i) => choose(list.slice(i + 1), n - 1).map((r) => [x, ...r]))
}
function duties(s: State, id: string): Action[] {
  const hand = s.hands[id]!, at = s.at[id]!, role = s.roles[id]!
  if (s.peek) return s.peek.cards.map((town) => ({ type: 'put', town }))
  if (s.epidemics.length) return [{ type: 'epidemic' }]
  if (hand.length > HAND) return hand.map((card) => ({ type: 'discard', card }))
  if (s.phase === 'draw') return [{ type: 'draw' }]
  if (s.phase === 'infect') return [{ type: 'infect' }]
  const out: Action[] = [{ type: 'rest' }], towns = hand.filter(isTown)
  if (!s.actions) return out
  for (const who of role === 'dispatcher' ? s.order : [id]) {
    const from = s.at[who]!, near = NEAR[from]!, done = new Set([from, ...near])
    out.push(...near.map((to): Action => ({ type: 'go', who, to, by: 'drive', card: null })))
    if (s.stations.includes(from)) for (const to of s.stations) if (!done.has(to)) { done.add(to); out.push({ type: 'go', who, to, by: 'shuttle', card: null }) }
    if (role === 'dispatcher') for (const o of other(s, who)) { const to = s.at[o]!; if (!done.has(to)) { done.add(to); out.push({ type: 'go', who, to, by: 'join', card: null }) } }
    // Paying is only offered where no free way leads.
    for (const to of towns) if (!done.has(to)) out.push({ type: 'go', who, to, by: 'direct', card: to })
    if (towns.includes(from)) TOWNS.forEach((_, to) => { if (!done.has(to)) out.push({ type: 'go', who, to, by: 'charter', card: from }) })
    if (who === id && role === 'operations' && !s.flown && s.stations.includes(at)) for (const card of towns) TOWNS.forEach((_, to) => { if (!done.has(to) && card !== to && card !== at) out.push({ type: 'go', who, to, by: 'expert', card }) })
  }
  if (role === 'operations' || hand.includes(at)) out.push(...sources(s, at).map((from): Action => ({ type: 'build', from })))
  DISEASES.forEach((disease, i) => { if (s.cubes[at]![i]) out.push({ type: 'treat', disease }) })
  for (const who of other(s, id)) if (s.at[who] === at) {
    for (const card of towns) if (card === at || role === 'researcher') out.push({ type: 'share', who, card, give: true })
    for (const card of s.hands[who]!.filter(isTown)) if (card === at || s.roles[who] === 'researcher') out.push({ type: 'share', who, card, give: false })
  }
  if (s.stations.includes(at)) for (const d of DISEASES) if (!s.cured.includes(d)) out.push(...choose(towns.filter((c) => TOWNS[c]!.colour === d), role === 'scientist' ? 4 : 5).map((cards): Action => ({ type: 'cure', cards })))
  if (role === 'planner' && !s.stored) for (const c of s.discard) { const event = eventOf(c); if (event) out.push({ type: 'store', event }) }
  return out
}
type Say = (kind: string, text: string, id?: string) => void
function end(s: State, won: boolean, reason: string, say: Say) { if (s.end) return; s.end = { won, reason }; s.phase = 'over'; s.epidemics = []; s.peek = null; say(won ? 'win' : 'lose', reason) }
/** Does somebody keep new cubes of this colour out of the town? */
function guarded(s: State, town: number, d: Disease): boolean {
  const q = has(s, 'quarantine'), m = has(s, 'medic')
  return (!!q && (s.at[q] === town || NEAR[s.at[q]!]!.includes(town))) || (!!m && s.at[m] === town && s.cured.includes(d))
}
function put(s: State, town: number, d: Disease, n: number, say: Say): boolean {
  if (supply(s, d) < n) { end(s, false, \`There are no \${DISEASE[d].name} cubes left\`, say); return false }
  s.cubes[town]![D(d)]! += n
  return true
}
function outbreak(s: State, first: number, d: Disease, say: Say) {
  const done = new Set<number>(), queue = [first]
  while (queue.length && !s.end) {
    const town = queue.shift()!
    if (done.has(town)) continue
    done.add(town)
    s.outbreaks++
    s.news.push({ town, cubes: 0, outbreak: true, safe: false })
    say('bomb', \`Outbreak in \${TOWNS[town]!.name}\`)
    if (s.outbreaks >= OUTBREAKS) return end(s, false, \`The \${OUTBREAKS}th outbreak starts a panic\`, say)
    for (const n of NEAR[town]!) {
      if (done.has(n) || guarded(s, n, d)) continue
      if (s.cubes[n]![D(d)]! >= 3) queue.push(n)
      else if (!put(s, n, d, 1, say)) return
    }
  }
}
function infect(s: State, town: number, n: number, say: Say) {
  const d = TOWNS[town]!.colour
  if (s.eradicated.includes(d) || guarded(s, town, d)) { s.news.push({ town, cubes: 0, outbreak: false, safe: true }); say('miss', \`\${TOWNS[town]!.name} stays safe\`); return }
  const add = Math.min(n, 3 - s.cubes[town]![D(d)]!)
  if (add && !put(s, town, d, add, say)) return
  if (add) { s.news.push({ town, cubes: add, outbreak: false, safe: false }); say('hit', \`\${plural(add, 'cube')} in \${TOWNS[town]!.name}\`) }
  if (add < n) outbreak(s, town, d, say)
}
/** What happens by itself: the Medic clears cured diseases, and a cured disease without cubes is eradicated. */
function settle(s: State, say: Say) {
  const m = has(s, 'medic')
  if (m) for (const d of s.cured) s.cubes[s.at[m]!]![D(d)] = 0
  for (const d of s.cured) if (!s.eradicated.includes(d) && supply(s, d) === CUBES) { s.eradicated.push(d); say('win', \`\${DISEASE[d].name} is eradicated\`) }
}
function begin(s: State, id: string) { s.turn = id; s.phase = 'act'; s.actions = ACTIONS; s.flown = false; s.news = []; s.drawn = []; s.turns++ }
const move = (list: number[], c: number) => list.splice(list.indexOf(c), 1)

export const engine: GameDefinition<State, Action, Config> = {
  id: 'fever-chart',
  version: '1.0.0',
  title: 'Fever Chart',
  tagline: 'Four diseases, one small team, no time to lose. Plays by the rules of Pandemic.',
  description: 'You all play together. Hurry between the towns of an archipelago, treat diseases before they break out, trade what you know and discover four cures before the cards run out.',
  galaxy: 'The Classics',
  solarSystem: 'Modern Classics',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [35, 60],
  difficulty: 'medium',
  ageGuidance: '8+',
  mechanics: ['Cooperation', 'Set collection', 'Special roles'],
  tags: ['cooperative', 'strategy', 'medical'],
  components: ['A map of 48 towns', '59 Player cards', '48 Infection cards', '96 disease cubes', '7 roles', '6 research stations'],
  objective: 'Discover the cures for all four diseases together.',
  credits: 'Original edition with its own map, art and wording. Plays by the rules of Pandemic. Unofficial. Not connected with the publisher.',
  simultaneous: true,
  rules: (c) => [
    { title: 'Goal', body: 'You win or lose together. Discover the cures for all four diseases. You need not remove every cube.' },
    { title: 'Your turn', body: 'Do up to four actions, draw two Player cards, then infect towns.' },
    { title: 'Moving', body: 'Drive / Ferry: go to a town joined by a line. Direct Flight: discard a City card and go to that town. Charter Flight: discard the card of the town you are in and go anywhere. Shuttle Flight: go from one research station to another.' },
    { title: 'Other actions', body: 'Build a Research Station: discard the card of the town you are in. Treat Disease: remove one cube here, or all of one colour once it is cured. Share Knowledge: give or take the card of the town you are both in. Discover a Cure: at a research station, discard five City cards of one colour.' },
    { title: 'Roles', body: ROLES.map((r) => \`\${ROLE[r].name}: \${ROLE[r].power}\`).join(' ') },
    { title: 'Epidemics', body: \`There are \${c.epidemics} in the deck. Increase: the infection rate goes up a step. Infect: the bottom Infection card gets three cubes. Intensify: the Infection discard pile is shuffled and goes back on top, so the same towns are in danger again.\` },
    { title: 'Infecting towns', body: 'Turn over as many Infection cards as the infection rate shows. Each town gets one cube of its colour. An eradicated disease adds no more cubes.' },
    { title: 'Outbreaks', body: 'A town never holds more than three cubes of one colour. Instead it breaks out: every neighbour gets a cube, which can start a chain. Each town breaks out only once for one card.' },
    { title: 'Event cards', body: \`\${EVENTS.map((e) => \`\${EVENT[e].name}: \${EVENT[e].text}\`).join(' ')} Play them at any time, also in the turn of somebody else, for no action.\` },
    { title: 'Hand limit', body: 'You may hold seven cards. Discard or play the rest at once.' },
    { title: 'You lose', body: 'at the eighth outbreak, when a cube is needed and none is left, or when you cannot draw two Player cards.' },
    { title: 'Talk', body: \`\${c.open ? 'All hands lie open.' : 'Hands are private, but you may tell each other anything.'} Agree on it before you move a friend’s pawn or take a card.\` },
  ],
  defaultConfiguration: { epidemics: 4, open: true },
  configurationSchema: config,
  configurationFields: [
    { key: 'epidemics', type: 'choice', label: 'Epidemic cards', help: 'Start with four. More make it harder.', options: [{ value: 4, label: '4, Introductory' }, { value: 5, label: '5, Standard' }, { value: 6, label: '6, Heroic' }] },
    { key: 'open', type: 'boolean', label: 'Hands lie open', help: 'Everybody sees all cards. The rulebook asks for this in an Introductory game only.' },
  ],
  artwork: { skin: 'fever-chart', planet: 'ice', landscape: 'islands', primary: '#D9534F', secondary: '#12363B', accent: '#F4EBD3', sky: '#3E7F80', ground: '#0C2529' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const by = <T>(f: (id: string, i: number) => T) => Object.fromEntries(seats.order.map((id, i) => [id, f(id, i)]))
    const roles = shuffle(rng, ROLES), infection = shuffle(rng, TOWNS.map((_, i) => i)), infected: number[] = []
    const cubes = TOWNS.map(() => [0, 0, 0, 0])
    for (const n of [3, 3, 3, 2, 2, 2, 1, 1, 1]) { const t = infection.shift()!; infected.unshift(t); cubes[t]![D(TOWNS[t]!.colour)] = n }
    const cards = shuffle(rng, Array.from({ length: EPIDEMIC }, (_, i) => i)), hands = by(() => cards.splice(0, 6 - seats.order.length))
    // One Epidemic in each of the equal piles. The bigger piles lie on top.
    const deck: number[] = []
    for (let i = 0, left = config.epidemics; left; i++, left--) deck.push(...shuffle(rng, [...cards.splice(0, Math.ceil(cards.length / left)), EPIDEMIC]))
    const biggest = (id: string) => Math.max(-1, ...hands[id]!.filter(isTown).map((c) => TOWNS[c]!.people))
    const s: State = { ...seats, config, roles: by((_, i) => roles[i]!), at: by(() => HOME), hands, deck, discard: [], infection, infected, cubes, stations: [HOME], rate: 0, outbreaks: 0, cured: [], eradicated: [], stored: null, turn: '', phase: 'act', actions: ACTIONS, flown: false, epidemics: [], toInfect: 0, calm: false, peek: null, last: null, news: [], drawn: [], turns: 0, end: null }
    begin(s, [...seats.order].sort((a, b) => biggest(b) - biggest(a))[0]!)
    return s
  },
  getActivePlayers: (s) => (s.end ? [] : [waiting(s)]),
  getLegalActions: (s, id) => (s.end || !s.order.includes(id) ? [] : [...(waiting(s) === id ? duties(s, id) : []), ...events(s, id)]),
  validateAction(s, id, action) {
    const type = action && typeof action === 'object' ? (action as { type?: unknown }).type : null
    const anyone = !s.end && s.order.includes(id) && EVENTS.includes(type as EventCard)
    return judge(anyone ? { ...this, getActivePlayers: () => [id] } : this, s, id, action, (a) => {
      if (EVENTS.includes(a.type as EventCard)) return s.epidemics.length ? 'Finish the epidemic first. Only Hardy Folk may come in between.' : 'You cannot play that card like that.'
      if (s.peek) return 'Put the Infection cards back first.'
      if (s.epidemics.length) return 'Resolve the epidemic first.'
      if (s.hands[id]!.length > HAND) return 'Discard down to seven cards first.'
      if (s.phase !== 'act') return 'Your actions are over.'
      if (!s.actions) return 'You have used your four actions.'
      if (a.type === 'go') return 'You cannot travel like that.'
      if (a.type === 'build') return s.stations.includes(s.at[id]!) ? 'There is a research station here already.' : 'You need the City card of the town you are in.'
      if (a.type === 'treat') return 'There are no cubes of that colour here.'
      if (a.type === 'share') return 'You can only share the card of the town you are both in.'
      if (a.type === 'cure') return s.stations.includes(s.at[id]!) ? \`You need \${s.roles[id] === 'scientist' ? 'four' : 'five'} City cards of one colour.\` : 'You need a research station here.'
      return 'That is not a move in this game.'
    })
  },
  applyAction(prev, id, a, rng: Rng) {
    const s = structuredClone(prev)
    const evs: GameEvent[] = []
    const say: Say = (kind, text, who) => evs.push({ kind, text, ...(who ? { playerId: who } : {}) })
    const name = s.names[id]!, hand = s.hands[id]!, at = s.at[id]!, town = (t: number) => TOWNS[t]!.name
    const mark = (last: Omit<NonNullable<State['last']>, 'playerId' | 'n'>) => { s.last = { playerId: id, ...last, n: (s.last?.n ?? 0) + 1 } }
    const spend = (c: number) => { move(hand, c); s.discard.push(c) }
    // An Event card from the Contingency Planner's store leaves the game.
    const play = (e: EventCard) => { if (hand.includes(cardOf(e))) spend(cardOf(e)); else s.stored = null; say('card', \`\${name} plays \${EVENT[e].name}\`, id) }
    switch (a.type) {
      case 'go': {
        const from = s.at[a.who]!
        if (a.card !== null) spend(a.card)
        if (a.by === 'expert') s.flown = true
        s.at[a.who] = a.to
        s.actions--
        mark({ type: 'go', who: a.who, from, town: a.to, by: a.by })
        say('move', a.who === id ? \`\${name} goes to \${town(a.to)}\` : \`\${name} sends \${s.names[a.who]} to \${town(a.to)}\`, id)
        break
      }
      case 'build': if (s.roles[id] !== 'operations') spend(at); if (a.from !== null) move(s.stations, a.from); s.stations.push(at); s.actions--; mark({ type: 'build', town: at }); say('build', \`\${name} builds a research station in \${town(at)}\`, id); break
      case 'treat': {
        const c = s.cubes[at]!, all = s.roles[id] === 'medic' || s.cured.includes(a.disease)
        c[D(a.disease)]! -= all ? c[D(a.disease)]! : 1
        s.actions--
        mark({ type: 'treat', town: at, disease: a.disease })
        say('heal', \`\${name} treats \${DISEASE[a.disease].name} in \${town(at)}\`, id)
        break
      }
      case 'share': { const [from, to] = a.give ? [id, a.who] : [a.who, id]; move(s.hands[from]!, a.card); s.hands[to]!.push(a.card); s.actions--; mark({ type: 'share', who: a.who, card: a.card, town: at }); say('swap', \`\${s.names[from]} gives \${s.names[to]} the \${town(a.card)} card\`, id); break }
      case 'cure': { const d = TOWNS[a.cards[0]!]!.colour; a.cards.forEach(spend); s.cured.push(d); s.actions--; mark({ type: 'cure', disease: d, town: at }); say('win', \`\${name} discovers the cure for \${DISEASE[d].name}\`, id); break }
      case 'store': move(s.discard, cardOf(a.event)); s.stored = a.event; s.actions--; mark({ type: 'store', card: cardOf(a.event) }); say('draw', \`\${name} stores \${EVENT[a.event].name}\`, id); break
      case 'rest': s.actions = 0; break
      case 'draw': {
        if (s.deck.length < 2) { end(s, false, 'The Player cards have run out', say); break }
        s.drawn = s.deck.splice(0, 2)
        for (const c of s.drawn) if (c === EPIDEMIC) s.epidemics.push('new'); else hand.push(c)
        mark({ type: 'draw' })
        say(s.epidemics.length ? 'bomb' : 'draw', \`\${name} draws \${s.drawn.map(cardName).join(' and ')}\`, id)
        break
      }
      case 'epidemic': {
        if (s.epidemics[0] === 'new') {
          s.rate++
          const t = s.infection.pop()!
          s.infected.unshift(t)
          mark({ type: 'epidemic', town: t })
          infect(s, t, 3, say)
          s.epidemics[0] = 'shuffle'
        } else {
          s.infection = [...shuffle(rng, s.infected), ...s.infection]
          s.infected = []
          s.epidemics.shift()
          mark({ type: 'intensify' })
          say('shuffle', 'The Infection discard pile goes back on top')
        }
        break
      }
      case 'infect': { const t = s.infection.shift()!; s.infected.unshift(t); s.toInfect--; mark({ type: 'infect', town: t }); infect(s, t, 1, say); break }
      case 'discard': spend(a.card); mark({ type: 'discard', card: a.card }); say('discard', \`\${name} discards \${cardName(a.card)}\`, id); break
      case 'flight': play('flight'); mark({ type: 'go', who: a.who, from: s.at[a.who]!, town: a.to }); s.at[a.who] = a.to; break
      case 'calm': play('calm'); mark({ type: 'calm' }); if (s.phase === 'infect' && s.toInfect === RATE[s.rate]) s.toInfect = 0; else s.calm = true; break
      case 'hardy': play('hardy'); mark({ type: 'hardy', town: a.town }); move(s.infected, a.town); break
      case 'forecast': play('forecast'); mark({ type: 'forecast' }); s.peek = { who: id, cards: s.infection.splice(0, 6), order: [] }; break
      case 'put': { const p = s.peek!; move(p.cards, a.town); p.order.push(a.town); if (p.cards.length === 1) p.order.push(p.cards.pop()!); if (!p.cards.length) { s.infection.unshift(...p.order); s.peek = null } break }
      case 'grant': play('grant'); mark({ type: 'build', town: a.to }); if (a.from !== null) move(s.stations, a.from); s.stations.push(a.to); break
    }
    settle(s, say)
    if (s.cured.length === DISEASES.length) end(s, true, 'All four cures are discovered', say)
    if (s.end) return { state: s, events: evs }
    // The turn goes on once nothing is left hanging.
    if (!s.peek && !s.epidemics.length && !tooMany(s)) {
      if (s.phase === 'act' && !s.actions) s.phase = 'draw'
      else if (s.phase === 'draw' && s.drawn.length) { s.phase = 'infect'; s.toInfect = s.calm ? 0 : RATE[s.rate]!; s.calm = false }
      if (s.phase === 'infect' && !s.toInfect) begin(s, nextAfter(s.order, s.turn))
    }
    return { state: s, events: evs }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, roles: s.roles, at: s.at, hands: s.config.open || s.end ? s.hands : null, count: Object.fromEntries(s.order.map((id) => [id, s.hands[id]!.length])), deck: s.deck.length, discard: s.discard, infection: s.infection.length + (s.peek ? s.peek.cards.length + s.peek.order.length : 0), infected: s.infected, cubes: s.cubes, stations: s.stations, rate: s.rate, perTurn: RATE[s.rate]!, outbreaks: s.outbreaks, cured: s.cured, eradicated: s.eradicated, stored: s.stored,
    turn: s.turn, waiting: s.end ? s.turn : waiting(s), over7: s.epidemics.length || s.end ? null : tooMany(s), phase: s.phase, actions: s.actions, epidemics: s.epidemics, toInfect: s.toInfect, calm: s.calm, peeking: s.peek?.who ?? null, last: s.last, news: s.news, drawn: s.config.open || s.end ? s.drawn : s.drawn.map((c) => (c === EPIDEMIC ? c : -1)), turns: s.turns, end: s.end,
    tally: Object.fromEntries(s.order.map((id) => [id, ROLE[s.roles[id]!].name])), progress: { label: 'Cures', text: \`\${s.cured.length} of 4\`, value: s.cured.length / 4 },
  }),
  getPlayerState: (s, id): Private => ({ hand: s.hands[id] ?? [], peek: s.peek?.who === id ? { cards: s.peek.cards, order: s.peek.order } : null }),
  getGameResult(s): GameResult | null {
    if (!s.end) return null
    return {
      outcome: s.end.won ? 'win' : 'draw', winnerIds: s.end.won ? s.order : [], headline: s.end.won ? 'You found all four cures!' : 'The fever wins', reason: s.end.reason,
      ranking: s.order.map((playerId) => ({ playerId, rank: 1, score: null, detail: ROLE[s.roles[playerId]!].name })),
      stats: [{ label: 'Cures', value: \`\${s.cured.length} of 4\` }, { label: 'Outbreaks', value: \`\${s.outbreaks} of \${OUTBREAKS}\` }, { label: 'Turns', value: String(s.turns) }, { label: 'Player cards left', value: String(s.deck.length) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (s.end || !s.order.includes(id)) return { state: s, events: [] }
    const evs: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    const next = nextAfter(s.order, id)
    s.order = s.order.filter((x) => x !== id)
    s.discard.push(...s.hands[id]!)
    if (s.roles[id] === 'planner' && s.stored) { s.discard.push(cardOf(s.stored)); s.stored = null }
    s.hands[id] = []
    if (s.peek?.who === id) { s.infection.unshift(...s.peek.order, ...s.peek.cards); s.peek = null }
    if (s.last?.playerId === id || s.last?.who === id) s.last = null
    if (s.order.length < 2) end(s, false, 'The others left', (kind, text) => evs.push({ kind, text }))
    else if (s.turn === id) { s.epidemics = []; s.toInfect = 0; begin(s, next) }
    return { state: s, events: evs }
  },
}
`;export{e as default};