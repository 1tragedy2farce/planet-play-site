var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle, type Rng } from '../../../shared/rng'
import { judge, nextAfter, saves, seatsOf, type Seats } from '../../kit/engine'
import { LANDING, METER, PLACES, ROLE, ROLES, SKULL, SPOTS, TREASURE, TREASURES, type Role, type Treasure } from './island'

export const config = z.strictObject({ level: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]) })
export type Config = z.infer<typeof config>
export type Card = Treasure | 'lift' | 'sandbags' | 'rise'
export type Special = 'lift' | 'sandbags'
export const HAND = 5
export const ACTIONS = 3
export interface Tile { flooded: boolean; sunk: boolean }
export interface State extends Seats {
  config: Config
  roles: Record<string, Role>
  /** Which place lies on each of the 24 spots, and the spot of each place. */
  spot: number[]
  tiles: Tile[]
  /** The place each player stands on. */
  at: Record<string, number>
  hands: Record<string, Card[]>
  deck: Card[]
  discard: Card[]
  flood: number[]
  flooded: number[]
  water: number
  taken: Treasure[]
  /** Who captured which treasure. */
  holder: Partial<Record<Treasure, string>>
  turn: string
  phase: 'act' | 'draw' | 'flood' | 'over'
  actions: number
  flown: boolean
  /** Treasure and Flood cards still to be drawn this turn. */
  toDraw: number
  toFlood: number
  /** Players standing in the water who have to swim now. */
  swim: string[]
  last: { playerId: string; type: string; place?: number; from?: number; who?: string; card?: Card; n: number } | null
  /** Cards that came up in this turn, for all to see. */
  drawn: Card[]
  surge: number[]
  turns: number
  end: { won: boolean; reason: string } | null
}
export type Action =
  | { type: 'move'; to: number } | { type: 'steer'; who: string; to: number } | { type: 'shore'; at: number[] } | { type: 'give'; who: string; card: Treasure } | { type: 'capture' } | { type: 'rest' }
  | { type: 'draw' } | { type: 'flood' } | { type: 'discard'; card: Card } | { type: 'swim'; to: number }
  | { type: 'lift'; from: number; who: string[]; to: number } | { type: 'sandbags'; at: number } | { type: 'fly' }
export interface Public extends PanelInfo { config: Config; roles: State['roles']; spot: number[]; tiles: Tile[]; at: State['at']; hands: State['hands']; deck: number; discard: Card[]; flood: number; flooded: number[]; water: number; perTurn: number; taken: Treasure[]; holder: State['holder']; turn: string; waiting: string; phase: State['phase']; actions: number; toDraw: number; toFlood: number; swim: string[]; over5: string | null; last: State['last']; drawn: Card[]; surge: number[]; turns: number; end: State['end'] }

const spotOf = (s: Pick<State, 'spot'>, place: number) => SPOTS[s.spot[place]!]!
/** Is there a tile of the island at this column and row, sunk or not? */
const placeAt = (s: Pick<State, 'spot'>, x: number, y: number) => { const i = SPOTS.findIndex((p) => p.x === x && p.y === y); return i < 0 ? -1 : s.spot.indexOf(i) }
const ORTHO = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const, DIAGONAL = [[1, 1], [-1, 1], [-1, -1], [1, -1]] as const
const beside = (s: Pick<State, 'spot'>, place: number, diagonal = false): number[] => { const { x, y } = spotOf(s, place); return [...ORTHO, ...(diagonal ? DIAGONAL : [])].map(([a, b]) => placeAt(s, x + a, y + b)).filter((p) => p >= 0) }
const dry = (s: Pick<State, 'tiles'>, p: number) => !s.tiles[p]!.sunk
/** Where a role can go in one normal move. The Pilot's flight comes on top. */
export function moves(s: Pick<State, 'spot' | 'tiles'>, role: Role, from: number): number[] {
  if (role !== 'diver') return beside(s, from, role === 'explorer').filter((p) => dry(s, p))
  const seen = new Set([from]), todo = [from], out = new Set<number>()
  while (todo.length) for (const p of beside(s, todo.pop()!)) { if (seen.has(p)) continue; seen.add(p); if (dry(s, p)) out.add(p); if (s.tiles[p]!.sunk || s.tiles[p]!.flooded) todo.push(p) }
  return [...out]
}
/** Where a player can swim when their tile sinks. */
export function escapes(s: Pick<State, 'spot' | 'tiles'>, role: Role, from: number): number[] {
  const left = PLACES.map((_, i) => i).filter((p) => p !== from && dry(s, p))
  if (role === 'pilot') return left
  if (role === 'diver') { const a = spotOf(s, from), far = (p: number) => Math.abs(spotOf(s, p).x - a.x) + Math.abs(spotOf(s, p).y - a.y), near = Math.min(...left.map(far)); return left.filter((p) => far(p) === near) }
  return beside(s, from, role === 'explorer').filter((p) => dry(s, p))
}
const special = (c: Card): c is Special => c === 'lift' || c === 'sandbags'
const tooMany = (s: State) => s.order.find((id) => s.hands[id]!.length > HAND) ?? null
const count = (h: readonly Card[], c: Card) => h.filter((x) => x === c).length
const ready = (s: State) => s.taken.length === TREASURES.length && s.order.every((id) => s.at[id] === LANDING)
/** The one player the game waits for. Holders of a Special Action card may always step in. */
const waiting = (s: State) => s.swim[0] ?? tooMany(s) ?? s.turn
/** Plays of Special Action cards, open to their holder at any time. */
function specials(s: State, id: string): Action[] {
  const hand = s.hands[id]!, out: Action[] = [], land = PLACES.map((_, i) => i).filter((p) => dry(s, p))
  if (s.swim.length) return out
  if (hand.includes('lift')) {
    if (ready(s)) out.push({ type: 'fly' })
    for (const from of new Set(s.order.map((o) => s.at[o]!))) {
      const here = s.order.filter((o) => s.at[o] === from)
      for (let m = 1; m < 2 ** here.length; m++) { const who = here.filter((_, i) => (m >> i) & 1); for (const to of land) if (to !== from) out.push({ type: 'lift', from, who, to }) }
    }
  }
  if (hand.includes('sandbags')) for (const at of land) if (s.tiles[at]!.flooded) out.push({ type: 'sandbags', at })
  return out
}
function duties(s: State, id: string): Action[] {
  if (s.swim.length) return escapes(s, s.roles[id]!, s.at[id]!).map((to) => ({ type: 'swim', to }))
  if (s.hands[id]!.length > HAND) return [...new Set(s.hands[id]!)].map((card) => ({ type: 'discard', card }))
  if (s.phase === 'draw') return [{ type: 'draw' }]
  if (s.phase === 'flood') return [{ type: 'flood' }]
  const role = s.roles[id]!, at = s.at[id]!, out: Action[] = [{ type: 'rest' }]
  if (!s.actions) return out
  const near = moves(s, role, at)
  const far = role === 'pilot' && !s.flown ? PLACES.map((_, i) => i).filter((p) => p !== at && dry(s, p) && !near.includes(p)) : []
  out.push(...[...near, ...far].map((to): Action => ({ type: 'move', to })))
  if (role === 'navigator') for (const who of s.order) if (who !== id) {
    const from = s.at[who]!, one = moves(s, s.roles[who]!, from), two = one.flatMap((p) => moves(s, s.roles[who]!, p))
    for (const to of new Set([...one, ...two])) if (to !== from) out.push({ type: 'steer', who, to })
  }
  const wet = [at, ...beside(s, at, role === 'explorer')].filter((p) => dry(s, p) && s.tiles[p]!.flooded).sort((a, b) => a - b)
  out.push(...wet.map((p): Action => ({ type: 'shore', at: [p] })))
  if (role === 'engineer') wet.forEach((a, i) => wet.slice(i + 1).forEach((b) => out.push({ type: 'shore', at: [a, b] })))
  for (const who of s.order) if (who !== id && (role === 'messenger' || s.at[who] === at)) for (const card of new Set(s.hands[id]!)) if (!special(card) && card !== 'rise') out.push({ type: 'give', who, card })
  const t = PLACES[at]!.treasure
  if (t && !s.taken.includes(t) && count(s.hands[id]!, t) >= 4) out.push({ type: 'capture' })
  return out
}
type Say = (kind: string, text: string, id?: string) => void
function end(s: State, won: boolean, reason: string, say: Say) { s.end = { won, reason }; s.phase = 'over'; s.swim = []; say(won ? 'win' : 'lose', reason) }
/** Is the mission lost? */
function check(s: State, say: Say) {
  if (s.end) return
  if (s.water >= SKULL) return end(s, false, 'The water has reached the skull', say)
  if (s.tiles[LANDING]!.sunk) return end(s, false, \`\${PLACES[LANDING]!.name} has sunk\`, say)
  for (const t of TREASURES) if (!s.taken.includes(t) && PLACES.every((p, i) => p.treasure !== t || s.tiles[i]!.sunk)) return end(s, false, \`\${TREASURE[t].name} is lost to the sea\`, say)
  for (const id of s.swim) if (!escapes(s, s.roles[id]!, s.at[id]!).length) return end(s, false, \`\${s.names[id]} has nowhere to swim\`, say)
}
function drawTreasure(s: State, id: string, rng: Rng, say: Say) {
  const c = s.deck.shift()!
  s.drawn.push(c)
  if (c === 'rise') {
    s.water++
    s.flood = [...shuffle(rng, s.flooded), ...s.flood]
    s.flooded = []
    s.discard.push(c)
    say('bomb', 'Waters Rise!', id)
  } else { s.hands[id]!.push(c); say('draw', \`\${s.names[id]} draws \${cardName(c)}\`, id) }
  if (!s.deck.length) { s.deck = shuffle(rng, s.discard); s.discard = [] }
}
export const cardName = (c: Card) => (c === 'lift' ? 'Helicopter Lift' : c === 'sandbags' ? 'Sandbags' : c === 'rise' ? 'Waters Rise!' : TREASURE[c].short)
function drawFlood(s: State, rng: Rng, say: Say) {
  if (!s.flood.length) { s.flood = shuffle(rng, s.flooded); s.flooded = [] }
  const p = s.flood.shift()
  if (p === undefined) return
  s.surge.push(p)
  const t = s.tiles[p]!
  if (!t.flooded) { t.flooded = true; s.flooded.push(p); say('miss', \`\${PLACES[p]!.name} is flooded\`); return }
  t.sunk = true
  say('hit', \`\${PLACES[p]!.name} sinks\`)
  s.swim.push(...s.order.filter((id) => s.at[id] === p))
}
function begin(s: State, id: string) { s.turn = id; s.phase = 'act'; s.actions = ACTIONS; s.flown = false; s.drawn = []; s.surge = []; s.turns++ }

export const engine: GameDefinition<State, Action, Config> = {
  id: 'tidefall',
  version: '1.0.0',
  title: 'Tidefall',
  tagline: 'Four treasures, one sinking island, one team. Plays by the rules of Forbidden Island.',
  description: 'You all play together against the sea. Tiles flood and then vanish for good while you gather four treasures. Bring everybody to the landing and lift off before the island is gone.',
  galaxy: 'The Classics',
  solarSystem: 'Modern Classics',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [20, 35],
  difficulty: 'easy',
  ageGuidance: '10+',
  mechanics: ['Cooperation', 'Set collection', 'Special roles'],
  tags: ['cooperative', 'family', 'adventure'],
  components: ['24 Island tiles', '28 Treasure cards', '24 Flood cards', '6 adventurers', '4 treasures', 'Water Meter'],
  objective: 'Capture all four treasures together and fly off the island before it sinks.',
  credits: 'Original edition with its own art and wording. Plays by the rules of Forbidden Island. Unofficial. Not connected with the publisher.',
  simultaneous: true,
  rules: () => [
    { title: 'Goal', body: 'You win or lose together. Capture the four treasures, bring everybody to Gull Landing and play a Helicopter Lift.' },
    { title: 'Your turn', body: 'Take up to three actions, draw two Treasure cards, then draw as many Flood cards as the Water Meter shows.' },
    { title: 'Actions', body: 'Move to an adjacent tile, but not diagonally. Shore up your own or an adjacent flooded tile. Give a Treasure card to a player on your tile. Capture a treasure: stand on one of its two tiles and discard four matching cards.' },
    { title: 'Adventurers', body: ROLES.map((r) => \`\${ROLE[r].name}: \${ROLE[r].power}\`).join(' ') },
    { title: 'Special Action cards', body: 'Helicopter Lift moves any players from one tile to any other. Sandbags shore up any tile. Play them at any time, also in the turn of somebody else, for no action.' },
    { title: 'Waters Rise!', body: 'The Water Meter goes up one tick. The Flood discard pile is shuffled and goes back on top, so the same tiles are in danger again.' },
    { title: 'Flooding', body: 'A dry tile becomes flooded. A flooded tile sinks for good, and its card is out of the game. If you stood there, swim to an adjacent tile.' },
    { title: 'Hand limit', body: 'You may hold five cards. Discard the rest at once.' },
    { title: 'You lose', body: 'when Gull Landing sinks, when both tiles of a treasure sink before you have it, when somebody cannot swim to a tile, or when the water reaches the skull.' },
  ],
  defaultConfiguration: { level: 0 },
  configurationSchema: config,
  configurationFields: [{ key: 'level', type: 'choice', label: 'Water at the start', help: 'Start at Novice. Higher water means less time.', options: [{ value: 0, label: 'Novice' }, { value: 1, label: 'Normal' }, { value: 2, label: 'Elite' }, { value: 3, label: 'Legendary' }] }],
  artwork: { skin: 'tidefall', planet: 'ice', landscape: 'islands', primary: '#E07A4A', secondary: '#0F3440', accent: '#F6DDA6', sky: '#2F8F94', ground: '#0B2129' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const roles = shuffle(rng, ROLES)
    const mine = Object.fromEntries(seats.order.map((id, i) => [id, roles[i]!]))
    const treasure = shuffle<Card>(rng, [...TREASURES.flatMap((t) => [t, t, t, t, t]), 'lift', 'lift', 'lift', 'sandbags', 'sandbags'])
    const hands = Object.fromEntries(seats.order.map((id) => [id, treasure.splice(0, 2)]))
    const flood = shuffle(rng, PLACES.map((_, i) => i))
    const flooded = flood.splice(0, 6)
    const s: State = {
      ...seats, config, roles: mine, spot: shuffle(rng, PLACES.map((_, i) => i)), tiles: PLACES.map((_, i) => ({ flooded: flooded.includes(i), sunk: false })), at: Object.fromEntries(seats.order.map((id) => [id, PLACES.findIndex((p) => p.start === mine[id])])),
      hands, deck: shuffle<Card>(rng, [...treasure, 'rise', 'rise', 'rise']), discard: [], flood, flooded, water: config.level, taken: [], holder: {}, turn: '', phase: 'act', actions: ACTIONS, flown: false, toDraw: 0, toFlood: 0, swim: [], last: null, drawn: [], surge: [], turns: 0, end: null,
    }
    begin(s, seats.order[randomInt(rng, 0, seats.order.length - 1)]!)
    return s
  },
  getActivePlayers: (s) => (s.end ? [] : [waiting(s)]),
  getLegalActions: (s, id) => (s.end || !s.order.includes(id) ? [] : [...(waiting(s) === id ? duties(s, id) : []), ...specials(s, id)]),
  validateAction(s, id, action) {
    // Special Action cards may be played by anybody at any time.
    const type = action && typeof action === 'object' ? (action as { type?: unknown }).type : null
    const anyone = !s.end && s.order.includes(id) && (type === 'lift' || type === 'sandbags' || type === 'fly')
    return judge(anyone ? { ...this, getActivePlayers: () => [id] } : this, s, id, action, (a) => {
      if (a.type === 'fly') return 'You need all four treasures, everybody on Gull Landing and a Helicopter Lift.'
      if (a.type === 'lift' || a.type === 'sandbags') return s.swim.length ? 'Somebody is in the water. Swim first.' : 'You cannot play that card like that.'
      if (s.swim.length) return 'Swim to a tile first.'
      if (s.hands[id]!.length > HAND) return 'Discard down to five cards first.'
      if (s.phase !== 'act') return 'Your actions are over.'
      if (!s.actions) return 'You have used your three actions.'
      if (a.type === 'move') return 'You cannot move there.'
      if (a.type === 'shore') return 'You cannot shore up that tile.'
      if (a.type === 'give') return 'You can only give Treasure cards to a player on your tile.'
      if (a.type === 'capture') return 'You need four matching cards on a tile of that treasure.'
      return 'That is not a move in this game.'
    })
  },
  applyAction(prev, id, a, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const say: Say = (kind, text, who) => events.push({ kind, text, ...(who ? { playerId: who } : {}) })
    const name = s.names[id]!, hand = s.hands[id]!
    const mark = (last: Omit<NonNullable<State['last']>, 'playerId' | 'n'>) => { s.last = { playerId: id, ...last, n: (s.last?.n ?? 0) + 1 } }
    const spend = (c: Card) => { hand.splice(hand.indexOf(c), 1); s.discard.push(c) }
    const place = (p: number) => PLACES[p]!.name
    switch (a.type) {
      case 'move': {
        const from = s.at[id]!
        if (!moves(s, s.roles[id]!, from).includes(a.to)) s.flown = true
        s.at[id] = a.to
        s.actions--
        mark({ type: 'move', from, place: a.to })
        say('move', \`\${name} goes to \${place(a.to)}\`, id)
        break
      }
      case 'steer': mark({ type: 'move', who: a.who, from: s.at[a.who]!, place: a.to }); s.at[a.who] = a.to; s.actions--; say('move', \`\${name} guides \${s.names[a.who]} to \${place(a.to)}\`, id); break
      case 'shore': for (const p of a.at) s.tiles[p]!.flooded = false; s.actions--; mark({ type: 'shore', place: a.at[0]! }); say('place', \`\${name} shores up \${a.at.map(place).join(' and ')}\`, id); break
      case 'give': hand.splice(hand.indexOf(a.card), 1); s.hands[a.who]!.push(a.card); s.actions--; mark({ type: 'give', who: a.who, card: a.card }); say('swap', \`\${name} gives \${s.names[a.who]} a \${cardName(a.card)} card\`, id); break
      case 'capture': { const t = PLACES[s.at[id]!]!.treasure!; for (let i = 0; i < 4; i++) spend(t); s.taken.push(t); s.holder[t] = id; s.actions--; mark({ type: 'capture', card: t, place: s.at[id]! }); say('win', \`\${name} captures \${TREASURE[t].name}\`, id); break }
      case 'rest': s.actions = 0; break
      case 'draw': drawTreasure(s, id, rng, say); s.toDraw--; mark({ type: 'draw', card: s.drawn.at(-1)! }); break
      case 'flood': drawFlood(s, rng, say); s.toFlood--; mark({ type: 'flood', place: s.surge.at(-1)! }); break
      case 'discard': spend(a.card); mark({ type: 'discard', card: a.card }); say('discard', \`\${name} discards \${cardName(a.card)}\`, id); break
      case 'swim': mark({ type: 'swim', from: s.at[id]!, place: a.to }); s.at[id] = a.to; s.swim.shift(); say('move', \`\${name} swims to \${place(a.to)}\`, id); break
      case 'lift': spend('lift'); for (const who of a.who) s.at[who] = a.to; mark({ type: 'lift', from: a.from, place: a.to, who: a.who[0]! }); say('move', \`\${name} flies \${a.who.map((w) => (w === id ? 'along' : s.names[w])).join(', ')} to \${place(a.to)}\`, id); break
      case 'sandbags': spend('sandbags'); s.tiles[a.at]!.flooded = false; mark({ type: 'shore', place: a.at }); say('place', \`\${name} puts Sandbags on \${place(a.at)}\`, id); break
      case 'fly': spend('lift'); mark({ type: 'fly' }); end(s, true, 'You lift off with all four treasures', say); return { state: s, events }
    }
    check(s, say)
    if (s.end) return { state: s, events }
    // The turn goes on once nobody has to swim or discard.
    if (!s.swim.length && !tooMany(s)) {
      if (s.phase === 'act' && !s.actions) { s.phase = 'draw'; s.toDraw = 2 }
      if (s.phase === 'draw' && !s.toDraw) { s.phase = 'flood'; s.toFlood = METER[s.water]! }
      if (s.phase === 'flood' && !s.toFlood) { const next = nextAfter(s.order, s.turn); begin(s, next) }
    }
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, roles: s.roles, spot: s.spot, tiles: s.tiles, at: s.at, hands: s.hands, deck: s.deck.length, discard: s.discard, flood: s.flood.length, flooded: s.flooded, water: s.water, perTurn: METER[s.water] ?? 0, taken: s.taken, holder: s.holder, turn: s.turn, waiting: s.end ? s.turn : waiting(s), phase: s.phase, actions: s.actions, toDraw: s.toDraw, toFlood: s.toFlood, swim: s.swim, over5: tooMany(s), last: s.last, drawn: s.drawn, surge: s.surge, turns: s.turns, end: s.end,
    tally: Object.fromEntries(s.order.map((id) => [id, ROLE[s.roles[id]!].name])), progress: { label: 'Treasures', text: \`\${s.taken.length} of 4\`, value: s.taken.length / 4 },
  }),
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (!s.end) return null
    const left = s.tiles.filter((t) => !t.sunk).length
    return {
      outcome: s.end.won ? 'win' : 'draw', winnerIds: s.end.won ? s.order : [], headline: s.end.won ? 'You made it!' : 'The island wins', reason: s.end.reason,
      ranking: s.order.map((playerId) => ({ playerId, rank: 1, score: null, detail: \`\${ROLE[s.roles[playerId]!].name}\${Object.values(s.holder).includes(playerId) ? \`, captured \${plural(Object.values(s.holder).filter((o) => o === playerId).length, 'treasure')}\` : ''}\` })),
      stats: [{ label: 'Treasures', value: \`\${s.taken.length} of 4\` }, { label: 'Turns', value: String(s.turns) }, { label: 'Tiles left', value: \`\${left} of \${PLACES.length}\` }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (s.end || !s.order.includes(id)) return { state: s, events: [] }
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    const next = nextAfter(s.order, id)
    s.order = s.order.filter((x) => x !== id)
    s.swim = s.swim.filter((x) => x !== id)
    s.discard.push(...s.hands[id]!)
    s.hands[id] = []
    if (s.last?.playerId === id || s.last?.who === id) s.last = null
    if (s.order.length < 2) end(s, false, 'The others left', (kind, text) => events.push({ kind, text }))
    else if (s.turn === id) begin(s, next)
    return { state: s, events }
  },
}
`;export{e as default};