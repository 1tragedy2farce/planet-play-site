var e=`import { z } from 'zod'
import type { GameDefinition, GameEvent, GameResult, PanelInfo, Validation } from '../../../shared/game'
import { matchesLegal, no, ok, plural } from '../../../shared/game'
import { randomInt, seededRng, shuffle, type Rng } from '../../../shared/rng'
import { highestStarts, newSeed, nextAfter, rankBy, saves, seatsOf, TICK, tick, type Seats } from '../../kit/engine'
import { CAVES, CHIPS, DOCK, HOME, pitFor, PITS, ROUTES, SPOTS, START, STEP, SUMMIT, WATER, WAYS } from './island'

export const config = z.strictObject({ react: z.union([z.literal(0), z.literal(5), z.literal(10), z.literal(20)]), aim: z.enum(['chance', 'sure']), boat: z.union([z.literal(0), z.literal(8), z.literal(15), z.literal(25)]) })
export type Config = z.infer<typeof config>

export type Card = 'fireball' | 'fake' | 'cancel' | 'talisman' | 'reroll' | 'again' | 'take' | 'ahead4' | 'ahead5' | 'ahead6' | 'back1' | 'back2' | 'back3' | 'double'
export const CARDS: Record<Card, { name: string; text: string; count: number }> = {
  fireball: { name: 'Fireball!', text: 'Roll a Fireball, on anybody’s turn. No card can cancel it.', count: 6 },
  fake: { name: 'Fake Jewel', text: 'Play it when somebody steals the jewel from you. They get a piece of glass.', count: 4 },
  cancel: { name: 'Cancel', text: 'Cancels the card just played, even another Cancel. Not a Fireball.', count: 6 },
  talisman: { name: 'Magic Talisman', text: 'Stops a Fireball just before it rolls.', count: 4 },
  reroll: { name: 'Reroll the Die', text: 'Whoever just rolled has to roll again.', count: 5 },
  again: { name: 'Another Turn', text: 'Play it in your turn. You get one more right after it.', count: 4 },
  take: { name: 'Take 1 Card', text: 'Take a card from anybody, by chance.', count: 4 },
  ahead4: { name: 'Ahead 4', text: 'Move 4 spaces instead of rolling. In another player’s turn, they have to.', count: 2 },
  ahead5: { name: 'Ahead 5', text: 'Move 5 spaces instead of rolling. In another player’s turn, they have to.', count: 2 },
  ahead6: { name: 'Ahead 6', text: 'Move 6 spaces instead of rolling. In another player’s turn, they have to.', count: 2 },
  back1: { name: 'Back 1', text: 'In another player’s turn, move them back 1 space.', count: 2 },
  back2: { name: 'Back 2', text: 'In another player’s turn, move them back 2 spaces.', count: 2 },
  back3: { name: 'Back 3', text: 'In another player’s turn, move them back 3 spaces.', count: 2 },
  double: { name: 'Double Roll', text: 'The next roll counts double. A 1 becomes a 2, and no Fireball rolls.', count: 3 },
}
export const HAND = 4

export interface Path { to: number; spots: number[] }
/** A moment in which others can answer with a card. */
export interface Chance { kind: 'card' | 'ball' | 'steal'; /** Who acted last, perhaps with a Cancel. */ by: string; /** Who played the card that it is all about. */ from: string; card: Card | null; target: string | null; route: number | null; cancels: number; passed: string[]; left: number; n: number }
export interface Roll { die: number; value: number; into: 'trail' | 'cave'; card: boolean }
export interface State extends Seats {
  config: Config
  at: Record<string, number>
  /** Knocked over in a smolder pit: the next turn is only for getting up. */
  down: Record<string, boolean>
  /** The spaces each piece came over, for moving back. */
  steps: Record<string, number[]>
  hands: Record<string, Card[]>
  charm: Record<string, boolean>
  /** Who has already had a Magic Charm. Only one each in the whole game. */
  had: string[]
  jewel: { by: string | null; spot: number | null }
  /** The jewel has never left the volcano, or went back there. */
  asleep: boolean
  deck: Card[]
  discard: Card[]
  turn: string
  /** The player moved into a cave in this turn and rolls for the next one. */
  inside: boolean
  phase: 'before' | 'rolled' | 'ball' | 'done'
  roll: Roll | null
  double: boolean
  again: number
  /** Spaces to move back once the move is over. */
  back: number
  ball: { by: string; why: 'roll' | 'card' | 'jewel'; from: 'before' | 'rolled' } | null
  chance: Chance | null
  moving: number[]
  /** The last walk, for the picture on the TV. */
  hop: { id: string; spots: number[]; n: number }
  last: { text: string; id: string | null; n: number; route: number | null; hit: string[]; die: number | null }
  turns: number
  seed: number
  rounds: number
  winners: string[]
}
export type Action = { type: 'roll' } | { type: 'cave' } | { type: 'go'; to: number; way: number } | { type: 'enter' } | { type: 'stay' } | { type: 'ball'; route: number } | { type: 'harmless' } | { type: 'card'; card: Card; target: string | null } | { type: 'let' } | { type: 'charm' }
export interface Public extends PanelInfo {
  config: Config; at: State['at']; down: State['down']; cards: Record<string, number>; charm: State['charm']; jewel: State['jewel']; asleep: boolean; deck: number; turn: string; inside: boolean; phase: State['phase']; roll: Roll | null; double: boolean; again: number; back: number
  ball: State['ball']; chance: Omit<Chance, 'passed'> | null; active: string[]; last: State['last']; turns: number; charms: number; paths: Path[]; hop: State['hop']; rounds: number; winners: string[]
}
export interface Private { hand: Card[] }

type Say = (kind: string, text: string, id?: string) => void
const note = (s: State, text: string, id: string | null, more: Partial<State['last']> = {}) => { s.last = { route: null, hit: [], die: null, ...more, text, id, n: s.last.n + 1 } }
const kind = (i: number) => SPOTS[i]!.kind
const others = (s: State, id: string) => s.order.filter((o) => o !== id)
/** One piece a space, except on the big places. */
const taken = (s: State, spot: number, id: string) => kind(spot) !== 'start' && kind(spot) !== 'pit' && kind(spot) !== 'water' && others(s, id).some((o) => s.at[o] === spot)
export const inPit = (s: Pick<State, 'at'>, id: string) => kind(s.at[id]!) === 'pit'
const inCave = (s: Pick<State, 'at'>, id: string) => kind(s.at[id]!) === 'cave'

/** How many spaces it is from here to there. */
export function away(from: number, to: number): number {
  const seen = new Map([[from, 0]])
  for (const [at, n] of seen) { if (at === to) return n; const pit = (Object.keys(CHIPS) as (keyof typeof CHIPS)[]).find((p) => PITS[p] === at); for (const next of pit ? [CHIPS[pit]] : WAYS[at]!) if (!seen.has(next)) seen.set(next, n + 1) }
  return 99
}
/** Where a player would like to be: at the jewel, or with it at the Dock. */
export const goal = (b: Pick<State, 'jewel' | 'at'>, id: string) => (b.jewel.by === id ? DOCK : b.jewel.spot ?? b.at[b.jewel.by!]!)

/** All the ways to move this many spaces. You may not touch a space twice in one move. */
export function paths(s: State, id: string, value: number): Path[] {
  const from = s.at[id]!, full: number[][] = [], short: number[][] = []
  const pit = (Object.keys(CHIPS) as (keyof typeof CHIPS)[]).find((p) => PITS[p] === from)
  const first = pit ? [CHIPS[pit]] : WAYS[from]!
  /** Whether the player will have the jewel somewhere along this way. */
  const gets = (way: number[]) => s.jewel.by === id || way.some((x) => (!s.asleep && s.jewel.spot === x) || (s.jewel.by && s.at[s.jewel.by] === x))
  const walk = (way: number[], next: number[]) => {
    let went = false
    for (const to of next) {
      if (to === from || way.includes(to) || kind(to) === 'water' || (kind(to) === 'dock' && !gets(way))) continue
      const now = [...way, to], busy = taken(s, to, id)
      // A full cave is no use: the move would have nowhere to end.
      if (kind(to) === 'cave' && busy) continue
      went = true
      const stop = kind(to) === 'cave' || kind(to) === 'dock' || (kind(to) === 'bridge' && !busy) || (to === SUMMIT && s.asleep)
      if (stop || (now.length >= value && !busy)) full.push(now); else walk(now, WAYS[to]!)
    }
    if (!went && way.length && !taken(s, way.at(-1)!, id)) short.push(way)
  }
  walk([], first)
  const most = Math.max(0, ...short.map((w) => w.length))
  const ways = full.length ? full : short.filter((w) => w.length === most)
  // Two ways to the same space only count as different when something happens on them.
  const seen = new Map<string, number[]>()
  for (const w of ways) {
    const key = [w.at(-1), w.includes(STEP) && !s.had.includes(id), s.jewel.by && s.jewel.by !== id && w.includes(s.at[s.jewel.by]!), !s.asleep && s.jewel.spot !== null && w.includes(s.jewel.spot)].join()
    if (!seen.has(key) || seen.get(key)!.length > w.length) seen.set(key, w)
  }
  return [...seen.values()].map((spots) => ({ to: spots.at(-1)!, spots })).sort((a, b) => a.to - b.to || a.spots.length - b.spots.length)
}

/** The Fireballs this player may roll: one that hits somebody else if there is one, or else their own piece. */
export function routes(s: State, by: string): number[] {
  const on = (who: string[]) => ROUTES.flatMap((r, i) => (who.some((id) => r.spots.includes(s.at[id]!)) ? [i] : []))
  const theirs = on(others(s, by))
  return theirs.length ? theirs : on([by])
}

function draw(s: State, id: string, n: number, rng: Rng) {
  for (let i = 0; i < n && s.hands[id]!.length < HAND; i++) {
    if (!s.deck.length) { s.deck = shuffle(rng, s.discard); s.discard = [] }
    const card = s.deck.pop()
    if (!card) return
    s.hands[id]!.push(card)
  }
}
const spend = (s: State, id: string, card: Card) => { s.hands[id]!.splice(s.hands[id]!.indexOf(card), 1); s.discard.push(card) }

function beginTurn(s: State, say: Say, rng: Rng) {
  s.phase = 'before'; s.roll = null; s.inside = false; s.back = 0; s.ball = null; s.moving = []; s.turns++
  if (!s.down[s.turn]) return
  // Getting up takes the whole turn: no roll, no move, no cards.
  s.down[s.turn] = false
  note(s, \`\${s.names[s.turn]} climbs to their feet in the smolder pit\`, s.turn)
  say('pass', s.last.text, s.turn)
  endTurn(s, say, rng)
}
function endTurn(s: State, say: Say, rng: Rng) {
  if (s.back) { const n = s.back; s.back = 0; goBack(s, s.turn, n, say) }
  if (s.again > 0) { s.again--; say('turn', \`\${s.names[s.turn]} has another turn\`, s.turn) } else {
    const next = nextAfter(s.order, s.turn)
    if (s.order.indexOf(next) <= s.order.indexOf(s.turn)) { s.rounds++; if (s.config.boat && s.rounds > s.config.boat) { sail(s, say); return } }
    s.turn = next
  }
  beginTurn(s, say, rng)
}
/** The boat leaves without the jewel: whoever has it wins, or else whoever is nearest to it. */
function sail(s: State, say: Say) {
  const far = (id: string) => away(s.at[id]!, s.jewel.spot ?? SUMMIT), best = Math.min(...s.order.map(far))
  s.winners = s.jewel.by ? [s.jewel.by] : s.order.filter((id) => far(id) === best)
  s.phase = 'done'
  note(s, 'The boat sails away', s.winners[0]!); say('win', s.last.text)
}
/** Back over your own footprints, or towards the Start Space when there are none. */
function goBack(s: State, id: string, n: number, say: Say) {
  if (inCave(s, id) || inPit(s, id) || s.at[id] === WATER) return
  let gone = 0
  s.hop = { id, spots: [s.at[id]!], n: s.hop.n + 1 }
  for (let i = 0; i < n || taken(s, s.at[id]!, id); i++) {
    const at = s.at[id]!
    let to = s.steps[id]!.pop()
    if (to === undefined || !WAYS[at]!.includes(to)) { s.steps[id] = []; to = WAYS[at]!.filter((w) => kind(w) !== 'cave' && kind(w) !== 'water').sort((a, b) => HOME[a]! - HOME[b]!)[0] }
    if (to === undefined || (at === START && !s.steps[id]!.length)) break
    s.at[id] = to; s.hop.spots.push(to); gone++
    pickUp(s, id, say)
    if (kind(to) === 'bridge' && !taken(s, to, id)) break
  }
  note(s, \`\${s.names[id]} moves back \${plural(gone, 'space')}\`, id)
  say('move', s.last.text, id)
}
function pickUp(s: State, id: string, say: Say) {
  if (s.asleep || s.jewel.spot !== s.at[id]) return
  s.jewel = { by: id, spot: null }
  note(s, \`\${s.names[id]} picks up the jewel!\`, id); say('match', s.last.text, id)
}
/** Walks on along the chosen way, until the end or until somebody may play a Fake Jewel. */
function walk(s: State, say: Say, rng: Rng) {
  const id = s.turn
  while (s.moving.length) {
    const to = s.moving[0]!, owner = s.jewel.by
    if (owner && owner !== id && s.at[owner] === to && !inPit(s, owner)) {
      if (s.hands[owner]!.length) { ask(s, { kind: 'steal', by: id, target: owner }); return }
      steal(s, say)
    }
    stepOn(s, say)
  }
  arrive(s, say, rng)
}
function steal(s: State, say: Say) { const from = s.jewel.by!; s.jewel = { by: s.turn, spot: null }; note(s, \`\${s.names[s.turn]} steals the jewel from \${s.names[from]}!\`, s.turn); say('capture', s.last.text, s.turn) }
function stepOn(s: State, say: Say) {
  const id = s.turn, to = s.moving.shift()!
  // A Fake Jewel can leave you at the Dock with empty hands. Then you stop in front of it.
  if (to === DOCK && s.jewel.by !== id) { s.moving = []; return }
  s.steps[id]!.push(s.at[id]!)
  if (kind(s.at[id]!) !== 'trail' && kind(s.at[id]!) !== 'bridge') s.steps[id] = kind(s.at[id]!) === 'cave' || kind(s.at[id]!) === 'pit' || s.at[id] === WATER ? [] : s.steps[id]!
  s.at[id] = to; s.hop.spots.push(to)
  pickUp(s, id, say)
  if (to === STEP && !s.had.includes(id)) { s.had.push(id); s.charm[id] = true; say('match', \`\${s.names[id]} finds a Magic Charm in the Ruin\`, id) }
}
function arrive(s: State, say: Say, rng: Rng) {
  const id = s.turn, here = SPOTS[s.at[id]!]!, who = s.names[id]!
  s.roll = null
  if (here.kind === 'dock') { s.winners = [id]; s.phase = 'done'; note(s, \`\${who} reaches the Dock with the jewel!\`, id); say('win', s.last.text, id); return }
  if (here.kind === 'cave') { s.steps[id] = []; s.inside = true; s.phase = 'before'; note(s, \`\${who} slips into Cave \${here.cave}\`, id); say('move', s.last.text, id); return }
  if (here.id === SUMMIT && s.asleep) {
    s.asleep = false; s.jewel = { by: id, spot: null }; s.again += 3
    draw(s, id, HAND, rng)
    note(s, \`\${who} takes the jewel, and Old Grumble wakes up!\`, id); say('match', s.last.text, id)
    s.ball = { by: id, why: 'jewel', from: 'before' }; s.phase = 'ball'
    return
  }
  if (here.dark && s.hands[id]!.length < HAND) { draw(s, id, 1, rng); say('draw', \`\${who} draws a card on a dark space\`, id) }
  endTurn(s, say, rng)
}

const chanceFor = (s: State): string[] => {
  const c = s.chance!
  const who = c.kind === 'steal' ? [c.target!] : c.kind === 'ball' ? s.order.filter((id) => id !== c.by || ROUTES[c.route!]!.spots.includes(s.at[id]!)) : others(s, c.by)
  return who.filter((id) => s.hands[id]!.length && !c.passed.includes(id))
}
function ask(s: State, c: Pick<Chance, 'kind' | 'by'> & Partial<Chance>) { s.chance = { card: null, target: null, route: null, cancels: 0, from: c.by, ...c, passed: [], left: s.config.react, n: (s.chance?.n ?? s.last.n) + 1 } }
/** Nobody answers any more: what was played now happens. */
function settle(s: State, say: Say, rng: Rng) {
  const c = s.chance!
  s.chance = null
  const works = c.cancels % 2 === 0
  if (c.kind === 'steal') { steal(s, say); stepOn(s, say); walk(s, say, rng); return }
  if (c.kind === 'ball') { rollBall(s, c.by, c.route!, say, rng); return }
  const card = c.card!
  if (card === 'fake') {
    if (works) { note(s, \`The jewel was a fake! \${s.names[c.from]} keeps the real one\`, c.from); say('capture', s.last.text, c.from) } else steal(s, say)
    stepOn(s, say); walk(s, say, rng)
    return
  }
  if (card === 'talisman') {
    if (!works) { rollBall(s, s.ball!.by, c.route!, say, rng); return }
    note(s, 'The Magic Talisman stops the Fireball', c.by); say('pass', s.last.text, c.by)
    afterBall(s, false, say, rng)
    return
  }
  if (!works) { note(s, \`\${CARDS[card].name} is cancelled\`, c.by); say('pass', s.last.text, c.by); return }
  const on = s.turn, name = s.names[on]!
  switch (card) {
    case 'reroll': throwDie(s, s.roll!.into, say, rng, s.roll!.value !== s.roll!.die); break
    case 'again': s.again++; break
    case 'take': {
      const hand = s.hands[c.target!]!
      if (hand.length) s.hands[c.from]!.push(hand.splice(randomInt(rng, 0, hand.length - 1), 1)[0]!)
      note(s, \`\${s.names[c.from]} takes a card from \${s.names[c.target!]}\`, c.from); say('draw', s.last.text, c.from)
      break
    }
    case 'ahead4': case 'ahead5': case 'ahead6': {
      const n = Number(card.at(-1))
      s.roll = { die: n, value: n, into: 'trail', card: true }; s.phase = 'rolled'; s.inside = false
      note(s, \`\${name} moves \${n} spaces\`, on); say('move', s.last.text, on)
      break
    }
    case 'back1': case 'back2': case 'back3': { const n = Number(card.at(-1)); if (s.phase === 'before') goBack(s, on, n, say); else s.back += n; break }
    case 'double': s.double = true
  }
}
function throwDie(s: State, into: Roll['into'], say: Say, rng: Rng, twice = false) {
  const die = randomInt(rng, 1, 6), on = s.turn
  // A cave has no number above 6, so a doubled roll waits for the trail.
  const doubled = into === 'trail' && (twice || s.double)
  if (doubled) s.double = false
  const value = doubled ? die * 2 : die
  s.roll = { die, value, into, card: false }
  note(s, \`\${s.names[on]} rolls \${die}\${doubled ? \`, doubled to \${value}\` : ''}\`, on, { die }); say('roll', s.last.text, on)
  if (value === 1 && into === 'trail') { s.ball = { by: on, why: 'roll', from: 'rolled' }; s.phase = 'ball' } else { s.phase = 'rolled'; s.ball = null }
}
function rollBall(s: State, by: string, route: number, say: Say, rng: Rng) {
  const r = ROUTES[route]!, hit: string[] = []
  for (const spot of r.spots) for (const id of s.order) if (s.at[id] === spot && (s.config.aim === 'sure' || randomInt(rng, 1, 6) < 6)) hit.push(id)
  for (const id of hit) {
    const pit = pitFor(s.at[id]!)!
    if (s.jewel.by === id) s.jewel = { by: null, spot: pit === 'W' ? s.at[id]! : CHIPS[pit] }
    s.at[id] = PITS[pit]; s.down[id] = pit !== 'W'; s.steps[id] = []
  }
  note(s, \`A Fireball rolls down \${r.name}\${hit.length ? \` and hits \${hit.map((id) => s.names[id]).join(' and ')}\` : ' and misses everybody'}\`, by, { route, hit })
  say(hit.length ? 'capture' : 'miss', s.last.text, by)
  afterBall(s, hit.includes(s.turn), say, rng)
}
function afterBall(s: State, hit: boolean, say: Say, rng: Rng) {
  const b = s.ball!
  s.ball = null
  // A card only interrupts the turn, unless it knocked over the player whose turn it is.
  if (b.why === 'card' && !(hit && s.down[s.turn])) { s.phase = b.from; if (hit) s.inside = false; if (s.roll?.into === 'cave' && hit) { s.roll = null; s.phase = 'before' } return }
  endTurn(s, say, rng)
}

/** The cards this player could play right now. */
function playable(s: State, id: string): Extract<Action, { type: 'card' }>[] {
  const hand = [...new Set(s.hands[id] ?? [])], mine = s.turn === id
  const play = (card: Card, target: string | null = null) => ({ type: 'card' as const, card, target })
  if (s.chance) return chanceFor(s).includes(id) ? hand.filter((c) => c === (s.chance!.kind === 'card' ? 'cancel' : s.chance!.kind === 'ball' ? 'talisman' : 'fake')).map((c) => play(c)) : []
  if (s.phase === 'done') return []
  const reroll = hand.includes('reroll') && s.roll && !s.roll.card && (s.phase === 'rolled' || s.ball?.why === 'roll') ? [play('reroll')] : []
  if (s.phase === 'ball') return reroll
  const before = s.phase === 'before', on = s.at[s.turn]!
  return hand.flatMap((c) => {
    switch (c) {
      case 'fireball': return ROUTES.some((r) => s.order.some((o) => r.spots.includes(s.at[o]!))) ? [play(c)] : []
      case 'again': return mine ? [play(c)] : []
      case 'take': return others(s, id).filter((o) => s.hands[o]!.length && !(s.charm[o] && s.jewel.by === o)).map((o) => play(c, o))
      case 'ahead4': case 'ahead5': case 'ahead6': return before && SPOTS[on]!.cave !== 4 && !s.inside ? [play(c)] : []
      case 'back1': case 'back2': case 'back3': return !mine && !s.back && on !== START && !inCave(s, s.turn) && !inPit(s, s.turn) && on !== WATER ? [play(c)] : []
      case 'double': return before && !s.double ? [play(c)] : []
      case 'reroll': return reroll
      default: return []
    }
  })
}

export const engine: GameDefinition<State, Action, Config> = {
  id: 'hot-rocks',
  version: '1.0.0',
  title: 'Hot Rocks',
  tagline: 'Grab the jewel, mind the volcano. Plays by the rules of Fireball Island.',
  description: 'A jewel sits beside the crater of Old Grumble, and a boat is waiting at the Dock. Race up the trails, snatch the jewel from whoever has it, and send blazing boulders after your friends.',
  galaxy: 'The Classics',
  solarSystem: 'Race Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [30, 60],
  difficulty: 'easy',
  ageGuidance: '7+',
  mechanics: ['Roll and move', 'Take that', 'Hand of cards'],
  tags: ['family', 'dice', 'adventure', 'take that'],
  components: ['Island with trails, caves and two bridges', 'The jewel', '5 Fireballs', '4 Magic Charms', '48 cards', 'One die'],
  objective: 'Capture the jewel and be first to reach the Dock with it.',
  credits: 'Original edition with its own island, cards, art and wording. Plays by the rules of Fireball Island. Unofficial. Not connected with the publisher.',
  simultaneous: true,
  rules: (c) => [
    { title: 'Goal', body: \`Bring the jewel to the Dock.\${c.boat ? \` The boat does not wait for ever: after \${c.boat} rounds it leaves. Then whoever has the jewel wins, or whoever is nearest to it.\` : ''}\` },
    { title: 'Setup', body: 'Everybody starts on Shipwreck Flats with one secret card. The highest roll goes first.' },
    { title: 'Your turn', body: 'Roll the die and move that many spaces along the trails, in any direction. You may not touch a space twice in one move. If you would land on somebody, go on to the next free space. If you roll a 1, you do not move: you roll a Fireball.' },
    { title: 'Dark spaces', body: \`Landing on a dark space brings a card. You can never hold more than \${HAND}.\` },
    { title: 'The jewel', body: 'You need no exact roll to reach Grumble Point. Your move ends there and you take the jewel. Fill your hand to 4 cards, roll any Fireball, and then take three more turns in a row.' },
    { title: 'Stealing', body: 'Pass whoever has the jewel on a trail or a bridge, and it is yours.' },
    { title: 'Fireballs', body: \`There are five, and each can roll one of several ways. You have to choose one that can hit somebody else. Only if there is none, you aim at yourself. \${c.aim === 'sure' ? 'It hits every piece on its way.' : 'For every piece on its way a die is rolled: with a 6 the ball jumps over it.'}\` },
    { title: 'Getting hit', body: 'You are knocked into the smolder pit of that trail. Your next turn is only for getting up: no roll, no move, no cards. After that you roll and come out on the rock chip space beside the pit. The jewel stays on that space for the first player who gets there or passes.' },
    { title: 'Safe places', body: 'No Fireball reaches the Start, Ruin Step, Grumble Point, Gloom Gully, Swaying Bluff, Needle Peak, the nooks, the caves and the pits.' },
    { title: 'Bridges', body: 'If a bridge is empty, you have to stop on it. If you are hit there, you fall into the water, but you lose no turn. Climb the five spaces up the bluff. The jewel stays on the bridge.' },
    { title: 'Caves', body: 'You need no exact roll to enter one. Roll again and go to the cave with that number, unless somebody is in it. With a 1 you go to Cave 1 and roll a Fireball. In your next turn, say first whether you come out or try another cave. Cave 4 has no way out but the other caves.' },
    { title: 'Magic Charm', body: 'The first time you land on or pass Ruin Step you get one. Trade it in during one of your turns to fill your hand to 4 cards. While you have both the jewel and the charm, nobody can take a card from you.' },
    { title: 'Cards', body: \`Play as many as you like, mostly in anybody’s turn. \${Object.values(CARDS).map((x) => \`\${x.name}: \${x.text}\`).join(' ')}\` },
    { title: 'Answering a card', body: c.react ? \`After a card, a Fireball or a theft, those who could answer have \${c.react} seconds.\` : 'After a card, a Fireball or a theft, the game waits until everybody who could answer has done so.' },
  ],
  defaultConfiguration: { react: 10, aim: 'chance', boat: 0 },
  configurationSchema: config,
  configurationFields: [
    { key: 'react', type: 'choice', label: 'Time to answer', help: 'How long the others have to play a card against yours.', options: [{ value: 5, label: '5 seconds' }, { value: 10, label: '10 seconds' }, { value: 20, label: '20 seconds' }, { value: 0, label: 'No limit' }] },
    { key: 'aim', type: 'choice', label: 'Fireballs', help: 'Real marbles miss now and then.', options: [{ value: 'chance', label: 'Sometimes miss' }, { value: 'sure', label: 'Always hit' }] },
    { key: 'boat', type: 'choice', label: 'The boat leaves', help: 'For a shorter game. Whoever has the jewel then wins.', options: [{ value: 0, label: 'Only with the jewel' }, { value: 8, label: 'After 8 rounds' }, { value: 15, label: 'After 15 rounds' }, { value: 25, label: 'After 25 rounds' }] },
  ],
  artwork: { skin: 'hot-rocks', planet: 'banded', landscape: 'mesas', primary: '#E5542C', secondary: '#2D7F79', accent: '#FFC857', sky: '#F7B267', ground: '#3A2A24' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players), { order } = seats
    const each = <T>(make: () => T) => Object.fromEntries(order.map((id) => [id, make()])) as Record<string, T>
    const { starter, total } = highestStarts(rng, order, 1)
    const s: State = {
      ...seats, config, at: each(() => START), down: each(() => false), steps: each(() => []), hands: each(() => []), charm: each(() => false), had: [], jewel: { by: null, spot: SUMMIT }, asleep: true,
      deck: shuffle(rng, (Object.keys(CARDS) as Card[]).flatMap((c) => Array<Card>(CARDS[c].count).fill(c))), discard: [], turn: starter, inside: false, phase: 'before', roll: null, double: false, again: 0, back: 0, ball: null, chance: null, moving: [], hop: { id: starter, spots: [], n: 0 },
      last: { text: \`\${seats.names[starter]} rolls \${total} and goes first\`, id: starter, n: 0, route: null, hit: [], die: null }, turns: 1, seed: newSeed(rng), rounds: 1, winners: [],
    }
    for (const id of order) draw(s, id, 1, rng)
    return s
  },
  getActivePlayers(s) {
    if (s.phase === 'done' || s.order.length < 2) return []
    if (s.chance) return chanceFor(s)
    return [s.phase === 'ball' ? s.ball!.by : s.turn]
  },
  getLegalActions(s, id): Action[] {
    if (s.phase === 'done' || s.order.length < 2 || !s.order.includes(id)) return []
    const cards = playable(s, id)
    if (s.chance) return chanceFor(s).includes(id) ? [{ type: 'let' }, ...cards] : []
    const charm: Action[] = s.turn === id && s.charm[id] && s.hands[id]!.length < HAND && s.phase !== 'ball' ? [{ type: 'charm' }] : []
    if (!this.getActivePlayers(s).includes(id)) return cards
    if (s.phase === 'ball') { const can = routes(s, id); return [...(can.length ? can.map((route): Action => ({ type: 'ball', route })) : [{ type: 'harmless' } as const]), ...cards] }
    if (s.phase === 'before') return [...(s.inside ? [] : SPOTS[s.at[id]!]!.cave === 4 ? [] : [{ type: 'roll' } as const]), ...(inCave(s, id) ? [{ type: 'cave' } as const] : []), ...charm, ...cards]
    if (s.roll!.into === 'cave') return [{ type: 'enter' }, ...charm, ...cards]
    const ways = paths(s, id, s.roll!.value)
    return [...(ways.length ? ways.map((p, i): Action => ({ type: 'go', to: p.to, way: ways.slice(0, i).filter((q) => q.to === p.to).length })) : [{ type: 'stay' } as const]), ...charm, ...cards]
  },
  validateAction(s, id, action): Validation {
    if (this.getGameResult(s)) return no('This game is over.')
    if (!s.order.includes(id)) return no('You are not playing in this game.')
    if (matchesLegal(this.getLegalActions(s, id), action)) return ok
    const card = action && typeof action === 'object' && (action as { type?: unknown }).type === 'card'
    if (card) return no('That card cannot be played at this moment.')
    return no(this.getActivePlayers(s).includes(id) ? 'That is not possible now.' : 'It is not your turn yet.')
  },
  applyAction(prev, id, action, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const say: Say = (kind, text, playerId) => events.push({ kind, text, ...(playerId ? { playerId } : {}) })
    const who = s.names[id]!
    s.seed = newSeed(rng)
    switch (action.type) {
      case 'roll': throwDie(s, 'trail', say, rng); break
      case 'cave': throwDie(s, 'cave', say, rng); break
      case 'go': s.hop = { id, spots: [s.at[id]!], n: s.hop.n + 1 }; s.moving = [...paths(s, id, s.roll!.value).filter((p) => p.to === action.to)[action.way]!.spots]; s.phase = 'before'; walk(s, say, rng); break
      case 'stay': s.roll = null; note(s, \`\${who} has nowhere to go\`, id); say('pass', s.last.text, id); endTurn(s, say, rng); break
      case 'enter': {
        const die = s.roll!.die, to = CAVES[die - 1]!
        s.roll = null
        if (s.order.some((o) => s.at[o] === to)) { note(s, \`Cave \${die} is taken. \${who} stays put\`, id); say('pass', s.last.text, id) } else { s.at[id] = to; note(s, \`\${who} comes out in Cave \${die}\`, id); say('move', s.last.text, id) }
        if (die === 1) { s.ball = { by: id, why: 'roll', from: 'rolled' }; s.phase = 'ball' } else endTurn(s, say, rng)
        break
      }
      case 'ball': { const r = ROUTES[action.route]!; note(s, \`\${who} aims a Fireball at \${r.name}\`, id); say('bid', s.last.text, id); ask(s, { kind: 'ball', by: id, route: action.route }); break }
      case 'harmless': note(s, 'The Fireball rolls into the sea', id); say('miss', s.last.text, id); afterBall(s, false, say, rng); break
      case 'charm': s.charm[id] = false; draw(s, id, HAND, rng); note(s, \`\${who} trades in the Magic Charm for cards\`, id); say('draw', s.last.text, id); break
      case 'let': s.chance!.passed.push(id); break
      case 'card': {
        const { card, target } = action
        spend(s, id, card)
        note(s, \`\${who} plays \${CARDS[card].name}\${target ? \` on \${s.names[target]}\` : ''}\`, id); say('place', s.last.text, id)
        if (card === 'fireball') { s.ball = { by: id, why: 'card', from: s.phase as 'before' | 'rolled' }; s.phase = 'ball' }
        else if (card === 'cancel') ask(s, { ...s.chance!, by: id, cancels: s.chance!.cancels + 1 })
        else ask(s, { kind: 'card', by: id, card, target, route: s.chance?.route ?? null })
      }
    }
    while (s.chance && !chanceFor(s).length) settle(s, say, rng)
    return { state: s, events }
  },
  getTimedStep: (s) => (s.chance && s.config.react && s.phase !== 'done' ? tick(s.chance.left, \`\${s.turns}-\${s.chance.n}\`) : null),
  applyTimedStep(prev) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    if (!s.chance) return { state: s, events }
    const say: Say = (kind, text, playerId) => events.push({ kind, text, ...(playerId ? { playerId } : {}) })
    s.chance.left = Math.max(0, s.chance.left - TICK)
    if (s.chance.left <= 0) { const rng = seededRng(s.seed + 1); settle(s, say, rng); while (s.chance && !chanceFor(s).length) settle(s, say, rng) }
    return { state: s, events }
  },
  getPublicState(s): Public {
    const who = s.jewel.by
    const way = who ? 1 : 0
    return {
      config: s.config, order: s.order, at: s.at, down: s.down, cards: Object.fromEntries(s.order.map((id) => [id, s.hands[id]!.length])), charm: s.charm, jewel: s.jewel, asleep: s.asleep, deck: s.deck.length, turn: s.turn, inside: s.inside, phase: s.phase, roll: s.roll, double: s.double, again: s.again, back: s.back, ball: s.ball,
      chance: s.chance ? { kind: s.chance.kind, by: s.chance.by, from: s.chance.from, card: s.chance.card, target: s.chance.target, route: s.chance.route, cancels: s.chance.cancels, left: s.chance.left, n: s.chance.n } : null,
      active: this.getActivePlayers(s), last: s.last, turns: s.turns, charms: 4 - s.order.filter((id) => s.charm[id]).length, paths: s.phase === 'rolled' && s.roll?.into === 'trail' && !s.chance ? paths(s, s.turn, s.roll.value) : [], hop: s.hop, rounds: s.rounds, winners: s.winners,
      tally: Object.fromEntries(s.order.map((id) => [id, \`\${who === id ? 'Jewel, ' : ''}\${plural(s.hands[id]!.length, 'card')}\`])),
      progress: { label: 'The jewel', text: s.asleep ? 'On Grumble Point' : who ? \`With \${s.names[who]}\` : 'Lost on the trail', value: s.winners.length ? 1 : way ? 0.66 : s.asleep ? 0 : 0.5 },
    }
  },
  getPlayerState: (s, id): Private => ({ hand: s.hands[id] ?? [] }),
  getGameResult(s): GameResult | null {
    const only = s.order.length === 1
    if (!s.winners.length && !only) return null
    const won = s.winners.length ? s.winners : s.order, home = won.some((id) => s.at[id] === DOCK)
    return {
      outcome: 'win', winnerIds: won, reason: only ? 'The last one on the island' : home ? 'Reached the Dock with the jewel' : s.jewel.by ? 'Had the jewel when the boat left' : 'Nearest to the jewel when the boat left',
      ranking: rankBy(s.order, () => 0, (id) => (id === s.jewel.by ? 'Jewel' : SPOTS[s.at[id]!]!.trail), won).map((r) => ({ ...r, score: null })),
      stats: [{ label: 'Turns', value: \`\${s.turns}\` }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev), rng = seededRng(s.seed)
    const events: GameEvent[] = []
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events }
    const say: Say = (kind, text, playerId) => events.push({ kind, text, ...(playerId ? { playerId } : {}) })
    say('left', \`\${s.names[id]} left the game\`, id)
    const next = nextAfter(s.order, id), here = kind(s.at[id]!)
    if (s.jewel.by === id) { const open = here === 'trail' || here === 'bridge'; s.jewel = { by: null, spot: open ? s.at[id]! : SUMMIT }; s.asleep = !open }
    s.discard.push(...s.hands[id]!); s.hands[id] = []
    s.order = s.order.filter((o) => o !== id)
    const c = s.chance
    if (s.order.length < 2) { s.turn = s.order[0] ?? id; s.chance = null; return { state: s, events } }
    if (s.turn === id) { s.chance = null; s.again = 0; s.turn = next; beginTurn(s, say, rng); return { state: s, events } }
    if (c && (c.by === id || c.from === id || c.target === id || s.ball?.by === id)) {
      // What this player started is off. A theft in progress goes on without them.
      s.chance = null
      if (s.moving.length) walk(s, say, rng); else if (s.ball) afterBall(s, false, say, rng)
    } else if (s.ball?.by === id) afterBall(s, false, say, rng)
    while (s.chance && !chanceFor(s).length) settle(s, say, rng)
    return { state: s, events }
  },
}
`;export{e as default};