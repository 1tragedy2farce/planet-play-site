var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { shuffle, type Rng } from '../../../shared/rng'
import { judge, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

export const SIZE = 10
export const CORNERS = [0, 9, 90, 99]
export const SUITS = ['S', 'H', 'D', 'C'] as const
const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', 'T', 'Q', 'K', 'A']
/** Two-eyed Jacks are wild, one-eyed Jacks take a chip away. */
export const WILD = ['JD', 'JC']
export const REMOVE = ['JS', 'JH']
const FACES = RANKS.flatMap((r) => SUITS.map((s) => r + s))
/** Two full decks. */
export const DECK = [...FACES, ...WILD, ...REMOVE].flatMap((c) => [c, c])
/** Every card except the Jacks grows in two places, opposite each other. The corners are free. */
export const LAYOUT: (string | null)[] = (() => {
  const out: (string | null)[] = Array(100).fill(null)
  let i = 0
  for (let at = 1; at < 50; at++) if (!CORNERS.includes(at)) { out[at] = out[99 - at] = FACES[(i * 13 + 5) % 48]!; i++ }
  return out
})()
export const placesOf = (card: string) => LAYOUT.flatMap((c, at) => (c === card ? [at] : []))
const HAND: Record<number, number> = { 2: 7, 3: 6, 4: 6, 5: 6, 6: 5, 7: 5, 8: 4, 9: 4, 10: 3, 11: 3, 12: 3 }
/** Two sides need two sequences, three sides need one. */
export const needed = (sides: number) => (sides === 2 ? 2 : 1)
export const config = z.strictObject({ sides: z.enum(['auto', '2', '3']) })
export type Config = z.infer<typeof config>
export const sidesFor = (c: Config, n: number) => (n === 2 ? 2 : n === 3 ? 3 : c.sides === '3' && n >= 6 ? 3 : c.sides === '2' ? 2 : n === 9 ? 3 : 2)

export interface State extends Seats {
  config: Config
  sides: number
  side: Record<string, number>
  hands: Record<string, string[]>
  deck: string[]
  discards: string[]
  /** Who owns the chip on each space, by side. */
  chips: (number | null)[]
  sequences: { side: number; cells: number[] }[]
  turn: string
  /** Each side's last player, so that sides always take turns. */
  before: Record<number, string>
  swapped: boolean
  passes: number
  plays: number
  last: { playerId: string; kind: 'play' | 'wild' | 'remove' | 'swap' | 'pass'; card: string | null; cell: number | null; made: number; text: string; n: number } | null
  ending: null | { side: number | null; reason: string }
}
export type Action = { type: 'play'; card: string; cell: number } | { type: 'swap'; card: string } | { type: 'pass' }
export interface Public extends PanelInfo { sides: number; side: State['side']; chips: State['chips']; sequences: State['sequences']; turn: string; swapped: boolean; last: State['last']; ending: State['ending']; need: number; deck: number; discard: string | null; held: Record<string, number> }
export interface Private { hand: string[] }

const locked = (s: Pick<State, 'sequences'>) => new Set(s.sequences.flatMap((q) => q.cells))
/** Where this card can be used now. */
export function spots(s: Pick<State, 'chips' | 'sequences'>, side: number, card: string): number[] {
  if (REMOVE.includes(card)) { const safe = locked(s); return s.chips.flatMap((c, at) => (c !== null && c !== side && !safe.has(at) ? [at] : [])) }
  return (WILD.includes(card) ? LAYOUT.map((_, at) => at).filter((at) => !CORNERS.includes(at)) : placesOf(card)).filter((at) => s.chips[at] === null)
}
/** Both spaces are covered, so the card is no use. */
export const dead = (s: Pick<State, 'chips'>, card: string) => !card.startsWith('J') && placesOf(card).every((at) => s.chips[at] !== null)
/** New rows of five through a space. A row may use one space of a sequence that is already there. */
export function rows(s: Pick<State, 'chips' | 'sequences'>, side: number, cell: number): number[][] {
  const taken = locked(s)
  const own = (r: number, c: number) => r >= 0 && c >= 0 && r < SIZE && c < SIZE && (CORNERS.includes(r * SIZE + c) || s.chips[r * SIZE + c] === side)
  const [r0, c0] = [Math.floor(cell / SIZE), cell % SIZE]
  const found: number[][] = []
  for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]] as const) for (let back = 4; back >= 0; back--) {
    const line = Array.from({ length: 5 }, (_, i) => [r0 + (i - back) * dr, c0 + (i - back) * dc] as const)
    if (line.every(([r, c]) => own(r, c))) found.push(line.map(([r, c]) => r * SIZE + c))
  }
  const used = (l: number[]) => l.filter((at) => taken.has(at) && !CORNERS.includes(at)).length
  const out: number[][] = []
  for (const line of found.sort((a, b) => used(a) - used(b))) if (used(line) <= 1) { out.push(line); for (const at of line) taken.add(at) }
  return out
}
const refill = (s: State, rng: Rng) => { if (!s.deck.length) { s.deck = shuffle(rng, s.discards); s.discards = [] } }
const draw = (s: State, id: string, rng: Rng) => { refill(s, rng); const c = s.deck.pop(); if (c) s.hands[id]!.push(c) }
const membersOf = (s: State, side: number) => s.order.filter((id) => s.side[id] === side)
/** The next side's next player. With even teams this is simply clockwise. */
function nextTurn(s: State, side: number): string {
  for (let i = 1; i <= s.sides; i++) {
    const members = membersOf(s, (side + i) % s.sides)
    if (members.length) { const was = s.before[(side + i) % s.sides]; return members[was && members.includes(was) ? (members.indexOf(was) + 1) % members.length : 0]! }
  }
  return s.turn
}
const count = (s: Pick<State, 'sequences'>, side: number) => s.sequences.filter((q) => q.side === side).length
export const SIDE_NAMES = ['Poppies', 'Irises', 'Marigolds']

export const engine: GameDefinition<State, Action, Config> = {
  id: 'hothouse-row',
  version: '1.0.0',
  title: 'Hothouse Row',
  tagline: 'Plant five in a row before the neighbours do. Plays by the rules of Sequence.',
  description: 'A hundred beds under glass, each marked with a playing card. Play a card from your hand, plant your flower on its space, and grow rows of five. Mind the one-eyed Jacks: they come with shears.',
  galaxy: 'Family Games',
  solarSystem: 'Strategy Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 8,
  engineLimits: { min: 2, max: 8 },
  estimatedDuration: [15, 35],
  difficulty: 'easy',
  ageGuidance: '7+',
  mechanics: ['Cards', 'Five in a row', 'Teams'],
  tags: ['family', 'cards', 'teams', 'secret hand'],
  components: ['Board of 100 spaces', 'Two decks of cards', 'Chips in three colours'],
  objective: 'Be the first side with the sequences you need: five chips in a row.',
  credits: 'Original edition with its own board layout, art and wording. Plays by the rules of Sequence. Unofficial. Not connected with the publisher.',
  rules: () => [
    { title: 'Goal', body: 'A sequence is a row of five of your side’s chips, across, down or diagonally. Two sides need two sequences each to win. With three sides, one is enough.' },
    { title: 'Sides', body: 'Two or three people play for themselves. With more, you play in two or three teams, and the teams take turns.' },
    { title: 'Your turn', body: 'Play one card from your hand and put a chip on a space with the same card. Every card, except the Jacks, is on the board twice. Then you draw a new card.' },
    { title: 'Corners', body: 'The four corners are free for everybody. With a corner you need only four chips.' },
    { title: 'Two-eyed Jacks', body: 'The Jacks of diamonds and clubs are wild. Put a chip on any open space.' },
    { title: 'One-eyed Jacks', body: 'The Jacks of spades and hearts take one chip of another side off the board. You do not place a chip that turn. Chips in a finished sequence are safe.' },
    { title: 'Dead cards', body: 'If both spaces of a card are covered, the card is dead. Once in your turn you may swap a dead card for a new one, and then play as usual.' },
    { title: 'Second sequence', body: 'It may use one space of your first sequence.' },
    { title: 'Table talk', body: 'Teammates may not give each other advice. If somebody does, their whole team should discard a card, as the group sees fit.' },
  ],
  defaultConfiguration: { sides: 'auto' },
  configurationSchema: config,
  configurationFields: [{ key: 'sides', type: 'choice', label: 'Sides', help: 'Three teams need at least 6 players. With 2 or 3 players everybody plays alone.', options: [{ value: 'auto', label: 'Best fit' }, { value: '2', label: 'Two teams' }, { value: '3', label: 'Three teams' }] }],
  artwork: { skin: 'hothouse-row', planet: 'forest', landscape: 'islands', primary: '#D8503F', secondary: '#2F6E55', accent: '#F4EFD9', sky: '#CFE3D3', ground: '#2B4A3A' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const n = seats.order.length
    const sides = sidesFor(config, n)
    const deck = shuffle(rng, DECK)
    const first = Math.floor(rng.next() * n)
    const turn = seats.order[first]!
    const side = Object.fromEntries(seats.order.map((id, i) => [id, i % sides]))
    // Every side carries on from the first player's seat.
    const before = Object.fromEntries(Array.from({ length: sides }, (_, x) => { const m = seats.order.filter((id) => side[id] === x); const next = m.findIndex((id) => seats.order.indexOf(id) >= first); return [x, m[((next < 0 ? 0 : next) + m.length - 1) % m.length]!] }))
    return { ...seats, config, sides, side, hands: Object.fromEntries(seats.order.map((id) => [id, deck.splice(-HAND[n]!)])), deck, discards: [], chips: Array(100).fill(null), sequences: [], turn, before, swapped: false, passes: 0, plays: 0, last: null, ending: null }
  },
  getActivePlayers: (s) => (s.ending ? [] : [s.turn]),
  getLegalActions(s, id) {
    if (s.ending || s.turn !== id) return []
    const hand = [...new Set(s.hands[id]!)]
    const plays: Action[] = hand.flatMap((card) => spots(s, s.side[id]!, card).map((cell) => ({ type: 'play', card, cell }) as const))
    const swaps: Action[] = s.swapped || !(s.deck.length + s.discards.length) ? [] : hand.filter((c) => dead(s, c)).map((card) => ({ type: 'swap', card }))
    return plays.length || swaps.length ? [...plays, ...swaps] : [{ type: 'pass' }]
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => {
      const card = String(a.card)
      if (a.type === 'pass') return 'You still have a card you can use.'
      if (!s.hands[id]!.includes(card)) return 'That card is not in your hand.'
      if (a.type === 'swap') return s.swapped ? 'You can swap only one dead card in a turn.' : 'That card is not dead.'
      return REMOVE.includes(card) ? 'A one-eyed Jack takes a chip of another side that is not in a sequence.' : WILD.includes(card) ? 'Choose an open space.' : 'That card does not match an open space there.'
    })
  },
  applyAction(prev, id, a, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const name = s.names[id]!
    const side = s.side[id]!
    const say = (kind: string, text: string) => events.push({ kind, playerId: id, text })
    s.plays++
    const spend = (card: string) => { s.hands[id]!.splice(s.hands[id]!.indexOf(card), 1); s.discards.push(card) }
    if (a.type === 'swap') {
      spend(a.card); draw(s, id, rng); s.swapped = true
      s.last = { playerId: id, kind: 'swap', card: a.card, cell: null, made: 0, text: \`\${name} swaps a dead card\`, n: s.plays }
      say('flip', s.last.text)
      return { state: s, events }
    }
    if (a.type === 'pass') {
      s.passes++
      s.last = { playerId: id, kind: 'pass', card: null, cell: null, made: 0, text: \`\${name} has no card to play\`, n: s.plays }
      say('miss', s.last.text)
      if (s.passes >= s.order.length) s.ending = { side: null, reason: 'Nobody can play a card any more' }
    } else {
      s.passes = 0
      spend(a.card)
      if (REMOVE.includes(a.card)) {
        s.chips[a.cell] = null
        s.last = { playerId: id, kind: 'remove', card: a.card, cell: a.cell, made: 0, text: \`\${name} takes a chip away\`, n: s.plays }
        say('capture', s.last.text)
      } else {
        s.chips[a.cell] = side
        const made = rows(s, side, a.cell)
        s.sequences.push(...made.map((cells) => ({ side, cells })))
        s.last = { playerId: id, kind: WILD.includes(a.card) ? 'wild' : 'play', card: a.card, cell: a.cell, made: made.length, text: made.length ? \`\${name} completes \${made.length > 1 ? 'two sequences' : 'a sequence'}!\` : \`\${name} \${WILD.includes(a.card) ? 'plays a wild Jack' : 'places a chip'}\`, n: s.plays }
        say(made.length ? 'crown' : 'place', s.last.text)
        if (count(s, side) >= needed(s.sides)) s.ending = { side, reason: \`\${plural(count(s, side), 'sequence')} of five\` }
      }
      draw(s, id, rng)
    }
    s.swapped = false
    s.before[side] = id
    if (!s.ending) s.turn = nextTurn(s, side)
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    order: s.order, sides: s.sides, side: s.side, chips: s.chips, sequences: s.sequences, turn: s.turn, swapped: s.swapped, last: s.last, ending: s.ending, need: needed(s.sides), deck: s.deck.length, discard: s.discards.at(-1) ?? null, held: Object.fromEntries(s.order.map((id) => [id, s.hands[id]!.length])),
    tally: Object.fromEntries(s.order.map((id) => [id, \`\${SIDE_NAMES[s.side[id]!]}: \${count(s, s.side[id]!)} of \${needed(s.sides)}\`])),
  }),
  getPlayerState: (s, id): Private => ({ hand: s.hands[id] ?? [] }),
  getGameResult(s): GameResult | null {
    if (!s.ending) return null
    const { side, reason } = s.ending
    const winners = side === null ? [] : membersOf(s, side)
    const chips = (id: string) => s.chips.filter((c) => c === s.side[id]).length
    const score = (id: string) => count(s, s.side[id]!)
    return {
      outcome: winners.length ? 'win' : 'draw', winnerIds: winners, reason,
      ranking: rankBy(s.order, (id) => score(id) * 1000 + chips(id), (id) => \`\${plural(score(id), 'sequence')}, \${plural(chips(id), 'chip')} on the board\`, winners).map((r) => ({ ...r, score: score(r.playerId), rank: winners.length ? r.rank : 1 })),
      stats: [{ label: 'Turns', value: String(s.plays) }, { label: 'Chips on the board', value: String(s.chips.filter((c) => c !== null).length) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.ending) return { state: s, events: [] }
    const side = s.side[id]!
    if (s.turn === id) { s.before[side] = id }
    const members = membersOf(s, side)
    // The side carries on with the player after the one who left.
    if (s.before[side] === id) s.before[side] = members[(members.indexOf(id) + members.length - 1) % members.length]!
    s.discards.push(...s.hands[id]!)
    s.order = s.order.filter((x) => x !== id)
    delete s.hands[id]
    if (s.last?.playerId === id) s.last = null
    s.passes = 0
    const left = [...new Set(s.order.map((o) => s.side[o]!))]
    if (left.length === 1) s.ending = { side: left[0]!, reason: 'Everyone else left the table' }
    else if (s.turn === id) { s.swapped = false; s.turn = nextTurn(s, side) }
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};