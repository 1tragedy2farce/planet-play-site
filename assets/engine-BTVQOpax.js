var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle } from '../../../shared/rng'
import { judge, saves, seatsOf, type Seats } from '../../kit/engine'
import { ROUTES, STARTS, type Route, type Way } from './city'

export type Fare = 'taxi' | 'bus' | 'underground'
export type Ticket = Fare | 'black'
export const FARES: Fare[] = ['taxi', 'bus', 'underground']
/** Mr. X must show himself after these moves. */
export const SURFACE = [3, 8, 13, 18, 24]
export const WINDOWS = 24
/** The five detective pawns. */
export const PAWNS = ['Hat', 'Pipe', 'Lamp', 'Whistle', 'Umbrella'] as const
/** Which pawns each detective moves, by number of detectives. */
export const SHARES: Record<number, number[][]> = { 1: [[0, 1, 2, 3, 4]], 2: [[0, 1, 4], [2, 3]], 3: [[0, 1], [2, 3], [4]], 4: [[0, 1], [2], [3], [4]], 5: [[0], [1], [2], [3], [4]] }
export const config = z.strictObject({ mrX: z.enum(['volunteer', 'random']), surfacing: z.boolean(), cutOff: z.boolean() })
export type Config = z.infer<typeof config>
export interface Pawn { owner: string; at: number; tickets: Record<Fare, number>; stranded: boolean }
export interface Entry { ticket: Ticket; at: number; shown: boolean }
export interface State extends Seats {
  config: Config
  x: string | null
  xAt: number
  xStart: number
  fares: Record<Ticket, number>
  doubles: number
  /** He has made the first half of a double move. */
  halfway: boolean
  pawns: Pawn[]
  log: Entry[]
  phase: 'cast' | 'x' | 'surface' | 'take' | 'pawn' | 'done'
  pawn: number
  /** Pawns that have had their turn in this round. */
  moved: number[]
  last: { kind: 'x' | 'pawn' | 'other'; pawn: number | null; from: number | null; to: number | null; ticket: Ticket | null; text: string; n: number } | null
  ending: null | { x: boolean; reason: string }
}
export type Action = { type: 'volunteer' } | { type: 'move'; to: number; ticket: Ticket; double: boolean } | { type: 'show' } | { type: 'hide' } | { type: 'take'; ticket: Fare }
export interface Public extends PanelInfo {
  config: Config; x: string | null; fares: State['fares']; doubles: number; halfway: boolean; pawns: Pawn[]; log: { ticket: Ticket; at: number | null }[]; phase: State['phase']; pawn: number; active: string | null
  /** Where Mr. X stands, while his pawn is on the board. */
  showing: number | null
  seen: { at: number; move: number } | null
  last: State['last']; ending: (NonNullable<State['ending']> & { path: number[] }) | null
}
/** Only Mr. X gets a place and the path so far. */
export interface Private { at: number | null; path: number[] }

const fareOf = (way: Way): Ticket => (way === 'boat' ? 'black' : way)
export const wayName: Record<Way, string> = { taxi: 'taxi', bus: 'bus', underground: 'underground', boat: 'boat' }
const taken = (s: Pick<State, 'pawns'>) => new Set(s.pawns.map((p) => p.at))
/** Mr. X's trips from a stop. He never walks into a detective. */
function xRoutes(s: Pick<State, 'pawns' | 'config' | 'fares'>, at: number): { route: Route; tickets: Ticket[] }[] {
  const busy = taken(s)
  return ROUTES[at]!.filter((r) => !busy.has(r.to) && !(s.config.cutOff && r.past.some((p) => busy.has(p)))).map((route) => ({ route, tickets: [...new Set<Ticket>([fareOf(route.way), 'black'])].filter((t) => s.fares[t] > 0) })).filter((r) => r.tickets.length)
}
/** A detective's trips. Boats are only for Mr. X. */
const pawnRoutes = (s: Pick<State, 'pawns'>, pawn: number, blocked = true) => { const p = s.pawns[pawn]!; const busy = taken(s); return ROUTES[p.at]!.filter((r) => r.way !== 'boat' && p.tickets[r.way] > 0 && !(blocked && busy.has(r.to))) }
type Say = (kind: string, text: string, id?: string | null) => void
/** Shares out the pawns, starting on Mr. X's left. */
function deal(s: State) {
  const i = s.order.indexOf(s.x!)
  const detectives = [...s.order.slice(i + 1), ...s.order.slice(0, i)]
  SHARES[detectives.length]!.forEach((pawns, d) => pawns.forEach((p) => { s.pawns[p]!.owner = detectives[d]! }))
}
/** The pawns in the order they move. */
const lineUp = (s: State) => { const i = s.order.indexOf(s.x!); const seats = [...s.order.slice(i + 1), ...s.order.slice(0, i)]; return seats.flatMap((id) => s.pawns.flatMap((p, n) => (p.owner === id ? [n] : []))) }
function end(s: State, x: boolean, reason: string, say: Say) { s.phase = 'done'; s.ending = { x, reason }; say('win', reason, null) }
function xTurn(s: State, say: Say) {
  if (s.pawns.every((p) => p.stranded)) return end(s, true, 'The detectives have run out of tickets', say)
  if (s.log.length >= WINDOWS) return end(s, true, \`Mr. X got away for \${WINDOWS} moves\`, say)
  s.phase = 'x'
  s.halfway = false
  if (!xRoutes(s, s.xAt).length) end(s, false, 'Mr. X has nowhere to go', say)
}
/** Finds the next pawn that can move, or goes back to Mr. X. */
function nextPawn(s: State, say: Say) {
  for (const n of lineUp(s)) {
    if (s.moved.includes(n)) continue
    s.moved.push(n)
    const p = s.pawns[n]!
    if (p.stranded) continue
    if (!pawnRoutes(s, n, false).length) { p.stranded = true; say('miss', \`\${PAWNS[n]} is stranded at \${p.at} without a ticket that helps\`, p.owner); continue }
    if (!pawnRoutes(s, n).length) { say('miss', \`\${PAWNS[n]} is hemmed in and cannot move\`, p.owner); continue }
    s.phase = 'pawn'
    s.pawn = n
    return
  }
  s.moved = []
  xTurn(s, say)
}
const list = (kinds: string[]) => kinds.join(', ')

export const engine: GameDefinition<State, Action, Config> = {
  id: 'fogbound',
  version: '1.0.0',
  title: 'Fogbound',
  tagline: 'One fugitive, five detectives, no visibility. Plays by the rules of Scotland Yard.',
  description: 'The harbour city has disappeared in the fog, and so has Mr. X. He moves in secret and leaves only his used tickets behind. The detectives have taxis, buses, the underground and each other.',
  galaxy: 'Family Games',
  solarSystem: 'Strategy Games',
  parentGameId: null,
  minPlayers: 3,
  maxPlayers: 6,
  engineLimits: { min: 3, max: 6 },
  estimatedDuration: [40, 70],
  difficulty: 'medium',
  ageGuidance: '10+',
  mechanics: ['Hidden movement', 'Teamwork', 'Deduction'],
  tags: ['family', 'teams', 'secrets', 'strategy'],
  components: ['Map with 199 stops', 'Mr. X’s logbook', 'Tickets', '6 pawns'],
  objective: 'Detectives: land on Mr. X. Mr. X: stay free until the detectives have no tickets left.',
  credits: 'Original edition with its own city, art and wording. Plays by the rules of Scotland Yard. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'One player is Mr. X, the fugitive. The others are detectives and win together if one of their pawns lands on the stop where he is. Mr. X wins if he is still free when no detective can move any more.' },
    { title: 'Setup', body: 'All pawns start on random stops. The start of Mr. X is secret. There are always five detective pawns, so with fewer than six players some detectives move two or three.' },
    { title: 'Tickets', body: 'Each detective pawn has 10 taxi, 8 bus and 4 underground tickets. They give every ticket they use to Mr. X, who starts with 4 taxi, 3 bus, 3 underground and 5 black tickets, and two double moves.' },
    { title: 'Moving', body: 'Pay a ticket and go along that kind of line to the next stop for it. Taxis stop everywhere, buses only at green stops, the underground only at red ones. Everybody must move if they can. Two pawns can never share a stop, but you may pass others on the bus or underground.' },
    { title: 'Mr. X', body: 'He goes first, in secret. The logbook shows only the ticket he used. After his moves 3, 8, 13, 18 and 24 he has to show where he is.' },
    { title: 'Black tickets', body: 'Mr. X can use a black ticket for any trip, so nobody knows how he travelled. He also needs one for the boat, which only he can take, from one landing stage to the next.' },
    { title: 'Double moves', body: 'Twice in the game, Mr. X may make two moves in one turn. Both go into the logbook with their own tickets.' },
    { title: 'Detectives', body: 'They move one after the other, starting on the left of Mr. X. Talk over your plans as much as you like. A pawn without a ticket that helps is stranded. It stays where it is until the end.' },
    { title: 'The end', body: 'If a detective lands on Mr. X, or he has nowhere to go, the detectives win. If all of them have run out of useful tickets, Mr. X wins.' },
    ...(c.surfacing ? [{ title: 'Showing himself early', body: 'After any other move Mr. X may choose to show where he is. Then he takes one ticket of his choice from every detective pawn.' }] : []),
    ...(c.cutOff ? [{ title: 'Cutting off', body: 'Mr. X cannot take a bus or the underground past a stop with a detective on it.' }] : []),
  ],
  defaultConfiguration: { mrX: 'volunteer', surfacing: false, cutOff: false },
  configurationSchema: config,
  configurationFields: [
    { key: 'mrX', type: 'choice', label: 'Who is Mr. X?', help: 'It is the harder part, so an experienced player is a good choice.', options: [{ value: 'volunteer', label: 'First volunteer' }, { value: 'random', label: 'Drawn at random' }] },
    { key: 'surfacing', type: 'boolean', label: 'Showing himself early', help: 'Advanced: Mr. X may show himself to take a ticket from every detective.' },
    { key: 'cutOff', type: 'boolean', label: 'Cutting off', help: 'Advanced: Mr. X cannot travel past a detective.' },
  ],
  artwork: { skin: 'fogbound', planet: 'ice', landscape: 'peaks', primary: '#2C4452', secondary: '#D9A441', accent: '#ECE4D0', sky: '#8FA3A8', ground: '#1C2A33' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const cards = shuffle(rng, STARTS)
    const s: State = {
      ...seats, config, x: null, xAt: cards[5]!, xStart: cards[5]!, fares: { taxi: 4, bus: 3, underground: 3, black: 5 }, doubles: 2, halfway: false, pawns: PAWNS.map((_, i) => ({ owner: '', at: cards[i]!, tickets: { taxi: 10, bus: 8, underground: 4 }, stranded: false })), log: [], phase: 'cast', pawn: 0, moved: [], last: null, ending: null,
    }
    if (config.mrX === 'random') { s.x = seats.order[randomInt(rng, 0, seats.order.length - 1)]!; deal(s); s.phase = 'x' }
    return s
  },
  getActivePlayers: (s) => (s.phase === 'done' ? [] : s.phase === 'cast' ? s.order : s.phase === 'pawn' ? [s.pawns[s.pawn]!.owner] : [s.x!]),
  getLegalActions(s, id) {
    if (!this.getActivePlayers(s).includes(id)) return []
    switch (s.phase) {
      case 'cast': return [{ type: 'volunteer' }]
      case 'x': return xRoutes(s, s.xAt).flatMap(({ route, tickets }) => tickets.flatMap((ticket) => (s.halfway || !s.doubles || s.log.length > WINDOWS - 2 ? [false] : [false, true]).map((double) => ({ type: 'move', to: route.to, ticket, double }) as const)))
        // A taxi and a bus can go to the same stop: a black ticket for it is one move, not two.
        .filter((a, i, all) => all.findIndex((b) => b.to === a.to && b.ticket === a.ticket && b.double === a.double) === i)
      case 'surface': return [{ type: 'show' }, { type: 'hide' }]
      case 'take': return FARES.filter((t) => s.pawns[s.pawn]!.tickets[t] > 0).map((ticket) => ({ type: 'take', ticket }))
      case 'pawn': return pawnRoutes(s, s.pawn).map((r) => ({ type: 'move', to: r.to, ticket: r.way as Fare, double: false }))
      default: return []
    }
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => {
      if (s.phase === 'cast') return 'Somebody has to be Mr. X first.'
      if (a.type !== 'move') return 'You have to move now.'
      if (s.pawns.some((p) => p.at === a.to)) return 'There is already a pawn on that stop.'
      if (s.phase === 'x' && a.double && !s.doubles) return 'You have no double moves left.'
      return 'You cannot go there with that ticket.'
    })
  },
  applyAction(prev, id, a) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const say: Say = (kind, text, who = id) => events.push({ kind, text, ...(who ? { playerId: who } : {}) })
    const note = (last: Omit<NonNullable<State['last']>, 'n'>) => { s.last = { ...last, n: (s.last?.n ?? 0) + 1 } }
    /** Mr. X is done: the detectives go. */
    const goOn = () => nextPawn(s, say)
    const nextTake = (after: number) => { const n = s.pawns.findIndex((p, i) => i > after && FARES.some((t) => p.tickets[t] > 0)); if (n < 0) goOn(); else { s.phase = 'take'; s.pawn = n } }
    if (a.type === 'volunteer') {
      s.x = id
      deal(s)
      s.phase = 'x'
      say('crown', \`\${s.names[id]} is Mr. X\`)
      note({ kind: 'other', pawn: null, from: null, to: null, ticket: null, text: \`\${s.names[id]} is Mr. X\` })
      return { state: s, events }
    }
    if (a.type === 'move' && s.phase === 'x') {
      s.xAt = a.to
      s.fares[a.ticket]--
      const shown = SURFACE.includes(s.log.length + 1)
      s.log.push({ ticket: a.ticket, at: a.to, shown })
      if (a.double) s.doubles--
      const text = \`\${a.double ? 'A double move! ' : ''}Mr. X \${a.ticket === 'black' ? 'uses a black ticket' : \`takes \${a.ticket === 'underground' ? 'the underground' : a.ticket === 'bus' ? 'a bus' : 'a taxi'}\`}\${shown ? \` and shows himself at \${a.to}\` : ''}\`
      say(shown ? 'peek' : 'move', text)
      note({ kind: 'x', pawn: null, from: null, to: shown ? a.to : null, ticket: a.ticket, text })
      if (a.double && xRoutes(s, s.xAt).length) { s.halfway = true; return { state: s, events } }
      s.halfway = false
      if (s.config.surfacing && !shown) s.phase = 'surface'
      else goOn()
      return { state: s, events }
    }
    if (a.type === 'show' || a.type === 'hide') {
      if (a.type === 'hide') { goOn(); return { state: s, events } }
      s.log.at(-1)!.shown = true
      say('peek', \`Mr. X chooses to show himself at \${s.xAt}\`)
      note({ kind: 'x', pawn: null, from: null, to: s.xAt, ticket: null, text: \`Mr. X chooses to show himself at \${s.xAt}\` })
      nextTake(-1)
      return { state: s, events }
    }
    if (a.type === 'take') {
      s.pawns[s.pawn]!.tickets[a.ticket]--
      s.fares[a.ticket]++
      say('move', \`Mr. X takes a \${a.ticket} ticket from \${PAWNS[s.pawn]}\`)
      nextTake(s.pawn)
      return { state: s, events }
    }
    if (a.type !== 'move') return { state: s, events }
    const p = s.pawns[s.pawn]!
    const from = p.at
    p.at = a.to
    p.tickets[a.ticket as Fare]--
    s.fares[a.ticket]++
    const text = \`\${PAWNS[s.pawn]} goes to \${a.to} by \${a.ticket}\`
    say('move', text)
    note({ kind: 'pawn', pawn: s.pawn, from, to: a.to, ticket: a.ticket, text })
    if (a.to === s.xAt) end(s, false, \`\${s.names[id]} caught Mr. X at \${a.to}\`, say)
    else nextPawn(s, say)
    return { state: s, events }
  },
  getPublicState(s): Public {
    const move = s.log.findLastIndex((e) => e.shown)
    const over = s.phase === 'done'
    return {
      config: s.config, order: s.order, x: s.x, fares: s.fares, doubles: s.doubles, halfway: s.halfway, pawns: s.pawns, log: s.log.map((e) => ({ ticket: e.ticket, at: e.shown || over ? e.at : null })), phase: s.phase, pawn: s.pawn, active: s.phase === 'cast' ? null : (this.getActivePlayers(s)[0] ?? null),
      showing: over || (move >= 0 && move === s.log.length - 1) ? s.xAt : null, seen: move < 0 ? null : { at: s.log[move]!.at, move: move + 1 }, last: s.last, ending: s.ending && { ...s.ending, path: [s.xStart, ...s.log.map((e) => e.at)] },
      tally: Object.fromEntries(s.order.map((id) => [id, id === s.x ? 'Mr. X' : list(s.pawns.flatMap((p, i) => (p.owner === id ? [PAWNS[i]!] : []))) || 'Detective'])),
      progress: { label: 'Logbook', text: \`Move \${s.log.length} of \${WINDOWS}\`, value: s.log.length / WINDOWS },
    }
  },
  getPlayerState: (s, id): Private => (id === s.x ? { at: s.xAt, path: [s.xStart, ...s.log.map((e) => e.at)] } : { at: null, path: [] }),
  getGameResult(s): GameResult | null {
    if (!s.ending) return null
    const winners = s.order.filter((id) => (id === s.x) === s.ending!.x)
    return {
      outcome: 'win', winnerIds: winners, reason: s.ending.reason, headline: s.ending.x ? 'Mr. X got away!' : 'Mr. X is caught!',
      ranking: [...winners, ...s.order.filter((id) => !winners.includes(id))].map((playerId) => ({ playerId, rank: winners.includes(playerId) ? 1 : winners.length + 1, score: null, detail: playerId === s.x ? 'Mr. X' : \`Detective: \${list(s.pawns.flatMap((p, i) => (p.owner === playerId ? [PAWNS[i]!] : [])))}\` })),
      stats: [{ label: 'Moves by Mr. X', value: String(s.log.length) }, { label: 'Black tickets left', value: String(s.fares.black) }, { label: 'Stranded detectives', value: plural(s.pawns.filter((p) => p.stranded).length, 'pawn') }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    const say: Say = (kind, text) => events.push({ kind, text })
    const i = s.order.indexOf(id)
    const heirs = [...s.order.slice(i + 1), ...s.order.slice(0, i)].filter((o) => o !== s.x)
    s.order = s.order.filter((x) => x !== id)
    if (id === s.x) end(s, false, 'Mr. X gave himself up', say)
    else if (s.order.length === 1) { if (s.x === null) { s.x = s.order[0]!; s.pawns.forEach((p) => { p.owner = id }) } end(s, true, 'The detectives gave up', say) }
    else s.pawns.forEach((p) => { if (p.owner === id) p.owner = heirs[0]! })
    return { state: s, events }
  },
}
`;export{e as default};