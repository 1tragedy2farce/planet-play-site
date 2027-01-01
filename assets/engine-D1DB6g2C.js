var e=`import { z } from 'zod'
import { type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle, type Rng } from '../../../shared/rng'
import { highestStarts, judge, nextAfter, rankBy, saves, seatsOf, TICK, tick, type Seats } from '../../kit/engine'

/* Money is counted in half millions, the smallest step in a bid. */
export const M = 2
export const money = (n: number) => \`$\${n / M}M\`
export const START_CASH = 15 * M
export const FIXED = 3.5 * M
export const COLLECT = 3 * M
export const OPENING = 1 * M
/** The value cards: how many millions, and how many cards of each. Zero is a forgery. */
export const VALUES: readonly (readonly [millions: number, cards: number])[] = [[0, 6], [1, 6], [2, 7], [3, 7], [4, 5], [5, 4], [6, 3], [7, 2], [8, 1], [10, 1]]
export const FORGERY = 0
export const PAINTINGS = [
  'Harbour at Low Tide', 'The Blue Teapot', 'Woman with a Heron', 'Four Red Roofs', 'Nocturne for Tram Lines', 'The Card Players’ Cat',
  'Wheat, Late August', 'Portrait of a Clockmaker', 'Composition with Yellow Square', 'The Swimmers', 'Orchard in Snow', 'Still Life with Lobster',
  'The Lighthouse Keeper’s Daughter', 'Study of an Umbrella', 'Bridge at Six in the Evening', 'Sunflower, Alone', 'The Accordionist', 'Three Moons over Marsh',
  'Interior with Green Door', 'Regatta', 'The Astronomer’s Lunch', 'Cathedral of Rain', 'Dancer Resting', 'Untitled (Pears)',
] as const

export type Space = { kind: 'bank' | 'private' | 'collect' | 'sell' | 'raid' | 'inherit' | 'must' } | { kind: 'offer'; price: number }
export const TRACK: readonly Space[] = [
  { kind: 'bank' }, { kind: 'collect' }, { kind: 'offer', price: 2 * M }, { kind: 'private' }, { kind: 'raid' }, { kind: 'bank' },
  { kind: 'sell' }, { kind: 'must' }, { kind: 'bank' }, { kind: 'collect' }, { kind: 'private' }, { kind: 'offer', price: 3 * M },
  { kind: 'inherit' }, { kind: 'bank' }, { kind: 'private' }, { kind: 'sell' }, { kind: 'offer', price: 4 * M }, { kind: 'bank' },
  { kind: 'collect' }, { kind: 'must' }, { kind: 'raid' }, { kind: 'bank' }, { kind: 'private' }, { kind: 'sell' },
]
export const spaceName = (s: Space) => ({ bank: 'Bank Auction', private: 'Private Auction', collect: 'Collect $3M or a value card', sell: 'May sell any painting to the bank', raid: 'May buy a painting from any player for $3.5M', inherit: 'Inherit a painting from the bank', must: 'Sell a painting to the bank for $3.5M', offer: '' })[s.kind] || \`May buy a painting from the bank for \${money((s as { price: number }).price)}\`

export const config = z.strictObject({ clock: z.union([z.literal(0), z.literal(10), z.literal(20), z.literal(30)]), paintings: z.union([z.literal(12), z.literal(18), z.literal(24)]) })
export type Config = z.infer<typeof config>
export interface Owned { painting: number; cards: number[] }
export interface Auction { painting: number; owner: string | null; high: { id: string; amount: number } | null; out: string[]; left: number; bids: number }
export interface Last { kind: 'start' | 'won' | 'unsold' | 'bought' | 'sold' | 'raided' | 'inherited' | 'cash' | 'card' | 'nothing'; id: string | null; from: string | null; painting: number | null; price: number; cards: number[] | null; text: string }
export interface State extends Seats {
  config: Config
  at: Record<string, number | null>
  cash: Record<string, number>
  owned: Record<string, Owned[]>
  pile: number[]
  values: number[]
  aside: number[]
  /** A value card that its owner has seen and still has to put under a painting. */
  drawn: number | null
  turn: string
  phase: 'place' | 'roll' | 'auction' | 'pick' | 'collect' | 'assign' | 'offer' | 'sell' | 'raid' | 'must' | 'done'
  die: number | null
  auction: Auction | null
  last: Last
  turns: number
  steps: number
}
export type Action = { type: 'place'; at: number } | { type: 'roll' } | { type: 'bid'; amount: number } | { type: 'out' } | { type: 'pick'; painting: number } | { type: 'cash' } | { type: 'draw' } | { type: 'card'; painting: number } | { type: 'buy' } | { type: 'refuse' } | { type: 'sell'; painting: number } | { type: 'raid'; painting: number } | { type: 'pass' }
export interface Public extends PanelInfo {
  config: Config; at: State['at']; cash: Record<string, number>; owned: Record<string, { painting: number; cards: number }[]>; worth: Record<string, { painting: number; value: number }[]> | null
  next: number | null; pile: number; values: number; turn: string; active: string[]; phase: State['phase']; die: number | null; auction: Auction | null; last: Last; turns: number; steps: number
}
export interface Private { owned: Owned[]; drawn: number | null }

export const worthOf = (o: Pick<Owned, 'cards'>) => (o.cards.includes(FORGERY) ? 0 : o.cards.reduce((a, b) => a + b, 0) * M)
const bidders = (s: State) => { const a = s.auction!; return s.order.filter((id) => id !== a.owner && id !== a.high?.id && !a.out.includes(id) && s.cash[id]! >= least(a)) }
export const least = (a: Pick<Auction, 'high'>) => (a.high ? a.high.amount + 1 : OPENING)
/** The player who picks what goes on the easel in a private auction. */
const leftOf = (s: State) => nextAfter(s.order, s.turn)

type Say = (kind: string, text: string, id?: string) => void
const note = (s: State, kind: Last['kind'], id: string | null, text: string, more: Partial<Last> = {}) => { s.last = { kind, id, from: null, painting: null, price: 0, cards: null, text, ...more } }
/** The top value card. Cards from paintings that were sold to the bank come back when the pile is empty. */
function draw(s: State, rng: Rng): number | null {
  if (!s.values.length) { s.values = shuffle(rng, s.aside); s.aside = [] }
  return s.values.pop() ?? null
}
const canDraw = (s: State) => s.values.length + s.aside.length > 0
function give(s: State, id: string, rng: Rng): number { const painting = s.pile.pop()!; const card = draw(s, rng); s.owned[id]!.push({ painting, cards: card === null ? [] : [card] }); return painting }
function take(s: State, id: string, painting: number): Owned { const i = s.owned[id]!.findIndex((o) => o.painting === painting); return s.owned[id]!.splice(i, 1)[0]! }

function next(s: State, say: Say) {
  s.auction = null
  if (!s.pile.length) { s.phase = 'done'; say('win', 'The last painting has gone. Time to count.'); return }
  s.turn = nextAfter(s.order, s.turn); s.phase = 'roll'; s.turns++
}
function open(s: State, painting: number, owner: string | null, out: string[], say: Say, rng: Rng) {
  s.auction = { painting, owner, high: null, out, left: s.config.clock, bids: 0 }
  s.phase = 'auction'
  say('auction', \`“\${PAINTINGS[painting]}” goes under the hammer\`)
  if (!bidders(s).length) hammer(s, say, rng)
}
/** Going once, going twice. */
function hammer(s: State, say: Say, rng: Rng) {
  const a = s.auction!
  const title = \`“\${PAINTINGS[a.painting]}”\`
  if (!a.high) {
    if (a.owner) { note(s, 'unsold', a.owner, \`Nobody bids. \${s.names[a.owner]} keeps \${title}\`, { painting: a.painting }) }
    else { s.pile.pop(); note(s, 'unsold', null, \`Nobody bids. \${title} is withdrawn\`, { painting: a.painting }) }
    say('pass', s.last.text)
  } else {
    const { id, amount } = a.high
    s.cash[id]! -= amount
    if (a.owner) { s.cash[a.owner]! += amount; s.owned[id]!.push(take(s, a.owner, a.painting)) } else give(s, id, rng)
    note(s, 'won', id, \`Sold! \${title} goes to \${s.names[id]} for \${money(amount)}\`, { painting: a.painting, price: amount, from: a.owner })
    say('match', s.last.text, id)
  }
  next(s, say)
}
function land(s: State, id: string, say: Say, rng: Rng) {
  const space = TRACK[s.at[id]!]!
  const mine = s.owned[id]!
  const nothing = (why: string) => { note(s, 'nothing', id, why); say('pass', why, id); next(s, say) }
  switch (space.kind) {
    case 'bank': return open(s, s.pile.at(-1)!, null, [], say, rng)
    case 'private': if (!mine.length) return nothing(\`\${s.names[id]} has no painting to auction\`); if (mine.length > 1) { s.phase = 'pick'; return } return open(s, mine[0]!.painting, id, [], say, rng)
    case 'collect': if (!mine.length || !canDraw(s)) { s.cash[id]! += COLLECT; note(s, 'cash', id, \`\${s.names[id]} collects \${money(COLLECT)}\`, { price: COLLECT }); say('coin', s.last.text, id); return next(s, say) } s.phase = 'collect'; return
    case 'offer': if (s.cash[id]! < space.price) { say('pass', \`\${s.names[id]} cannot afford it, so it goes to auction\`, id); return open(s, s.pile.at(-1)!, null, [id], say, rng) } s.phase = 'offer'; return
    case 'sell': if (!mine.length) return nothing(\`\${s.names[id]} has nothing to sell\`); s.phase = 'sell'; return
    case 'raid': if (s.cash[id]! < FIXED) return nothing(\`\${s.names[id]} does not have \${money(FIXED)}\`); if (s.order.every((o) => o === id || !s.owned[o]!.length)) return nothing('Nobody else owns a painting'); s.phase = 'raid'; return
    case 'inherit': { const painting = give(s, id, rng); note(s, 'inherited', id, \`\${s.names[id]} inherits “\${PAINTINGS[painting]}”\`, { painting }); say('match', s.last.text, id); return next(s, say) }
    case 'must': if (!mine.length) return nothing(\`\${s.names[id]} has no painting to sell\`); s.phase = 'must'
  }
}

export const engine: GameDefinition<State, Action, Config> = {
  id: 'going-twice',
  version: '1.0.0',
  title: 'Going Twice',
  tagline: 'Bid, bluff and beware of fakes. Plays by the rules of Masterpiece.',
  description: 'Twenty-four paintings come up for auction, and only the owner of each one knows what it is really worth. Buy low, sell high, and pass that forgery on to somebody with better manners and worse eyesight.',
  galaxy: 'Family Games',
  solarSystem: 'Money Games',
  parentGameId: null,
  minPlayers: 3,
  maxPlayers: 6,
  engineLimits: { min: 3, max: 6 },
  estimatedDuration: [40, 70],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Auction', 'Hidden values', 'Bluffing'],
  tags: ['family', 'money', 'secret hand', 'dice'],
  components: ['Circular track', '24 paintings', '42 value cards', 'Easel', 'Money', 'One die'],
  objective: 'Own the largest fortune in cash and paintings when the bank has no paintings left.',
  credits: 'Original edition with its own paintings, board and wording. Plays by the rules of Masterpiece. Unofficial. Not connected with the publisher.',
  simultaneous: true,
  rules: (c) => [
    { title: 'Goal', body: 'Have the most money when all the bank’s paintings are gone: your cash plus the value of your paintings.' },
    { title: 'Setup', body: \`Everybody gets \${money(START_CASH)}, one painting and one value card. Only you can see your value cards, on your phone. Put your token on any space you like. The highest roll goes first. There are \${c.paintings} paintings in all.\` },
    { title: 'Your turn', body: 'Roll the die, move clockwise and do what your space says. Several players may stand on one space.' },
    { title: 'Bank Auction', body: 'The top painting of the pile goes on the easel and everybody may bid. The winner pays the bank and draws a value card for it. Nobody knows what it is worth until then.' },
    { title: 'Private Auction', body: 'One of your own paintings is sold to the others. If you have several, the player on your left picks which one. You may not bid. The winner pays you and gets the painting with its value cards.' },
    { title: 'Collect $3M or a value card', body: 'Take the money, or draw a value card, look at it and put it under one of your paintings. You have to use it, even if it is a Forgery. A painting can hold any number of cards, and its value is their sum. A card can never be moved to another painting.' },
    { title: 'Forgery', body: 'If one of the cards under a painting says Forgery, the painting is worth nothing, whatever the other cards say. Once a fake, always a fake.' },
    { title: 'May buy from the bank', body: 'Pay the price on the space for the top painting and a value card. If you do not want to, or cannot, it goes to a bank auction in which you may not bid.' },
    { title: 'May sell any painting to the bank', body: 'If you like, sell one painting for exactly what its value cards say. Everybody sees the cards. The painting is out of the game.' },
    { title: 'May buy from any player', body: \`If you like, pay \${money(FIXED)} for any painting of another player. They must sell.\` },
    { title: 'Inherit a painting', body: 'You get the top painting and a value card for free.' },
    { title: 'Sell a painting to the bank for $3.5M', body: 'You must sell one of your paintings, whatever it is worth. Everybody sees the cards. A good moment to be rid of a forgery.' },
    { title: 'Bidding', body: \`The first bid must be at least \${money(OPENING)}, and every next one at least \${money(1)} higher. Anybody may bid at any time, but never more than the cash they have.\${c.clock ? \` The hammer falls when nobody has bid for \${c.clock} seconds, or when everybody else is out.\` : ' The hammer falls when everybody else is out.'} Once you are out, you stay out for that auction.\` },
    { title: 'No loans', body: 'You may not borrow money or sell paintings to each other in private.' },
    { title: 'Value cards', body: \`There are \${VALUES.map(([v, n]) => \`\${n} of \${v ? \`$\${v}M\` : 'Forgery'}\`).join(', ')}. When the pile is empty, the cards of paintings sold to the bank are shuffled and used again.\` },
    { title: 'The end', body: 'The game ends when the last painting of the bank has been sold. All value cards are turned over. Highest total wins.' },
  ],
  defaultConfiguration: { clock: 20, paintings: 24 },
  configurationSchema: config,
  configurationFields: [
    { key: 'clock', type: 'choice', label: 'Auction clock', help: 'How long the hammer waits after a bid.', options: [{ value: 0, label: 'No clock' }, { value: 10, label: '10 seconds' }, { value: 20, label: '20 seconds' }, { value: 30, label: '30 seconds' }] },
    { key: 'paintings', type: 'choice', label: 'Paintings', help: 'Fewer paintings make a shorter game. The original has 24.', options: [{ value: 12, label: '12, short' }, { value: 18, label: '18' }, { value: 24, label: '24' }] },
  ],
  artwork: { skin: 'going-twice', planet: 'banded', landscape: 'mesas', primary: '#7A1F2B', secondary: '#1F4037', accent: '#E0B65A', sky: '#132620', ground: '#2A1812' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const { order } = seats
    const each = <T>(make: () => T) => Object.fromEntries(order.map((id) => [id, make()])) as Record<string, T>
    const { starter, total } = highestStarts(rng, order, 1)
    const s: State = {
      ...seats, config, at: each(() => null), cash: each(() => START_CASH), owned: each(() => []), pile: shuffle(rng, PAINTINGS.map((_, i) => i)).slice(0, config.paintings), values: shuffle(rng, VALUES.flatMap(([v, n]) => Array<number>(n).fill(v))), aside: [], drawn: null,
      turn: starter, phase: 'place', die: null, auction: null, turns: 0, steps: 0, last: { kind: 'start', id: starter, from: null, painting: null, price: 0, cards: null, text: \`\${seats.names[starter]} rolls \${total} and will go first\` },
    }
    for (const id of order) give(s, id, rng)
    return s
  },
  getActivePlayers(s) {
    if (s.phase === 'done' || s.order.length < 2) return []
    if (s.phase === 'place') return s.order.filter((id) => s.at[id] === null)
    if (s.phase === 'auction') return bidders(s)
    if (s.phase === 'pick') return [leftOf(s)]
    return [s.turn]
  },
  getLegalActions(s, id): Action[] {
    if (!this.getActivePlayers(s).includes(id)) return []
    const own = (type: 'sell' | 'card') => s.owned[id]!.map((o): Action => ({ type, painting: o.painting }))
    switch (s.phase) {
      case 'place': return TRACK.map((_, at) => ({ type: 'place', at }))
      case 'roll': return [{ type: 'roll' }]
      case 'auction': return [{ type: 'out' }, ...Array.from({ length: s.cash[id]! - least(s.auction!) + 1 }, (_, i): Action => ({ type: 'bid', amount: least(s.auction!) + i }))]
      case 'pick': return s.owned[s.turn]!.map((o) => ({ type: 'pick', painting: o.painting }))
      case 'collect': return [{ type: 'cash' }, { type: 'draw' }]
      case 'assign': return own('card')
      case 'offer': return [{ type: 'buy' }, { type: 'refuse' }]
      case 'sell': return [{ type: 'pass' }, ...own('sell')]
      case 'must': return own('sell')
      case 'raid': return [{ type: 'pass' }, ...s.order.filter((o) => o !== id).flatMap((o) => s.owned[o]!.map((x): Action => ({ type: 'raid', painting: x.painting })))]
      default: return []
    }
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => {
      if (a.type === 'bid' && typeof a.amount === 'number') {
        if (!s.auction) return 'There is no auction now.'
        if (a.amount > s.cash[id]!) return \`You only have \${money(s.cash[id]!)}.\`
        if (a.amount < least(s.auction)) return \`Bid at least \${money(least(s.auction))}.\`
      }
      return 'That is not possible now.'
    })
  },
  applyAction(prev, id, action, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const say: Say = (kind, text, playerId) => events.push({ kind, text, ...(playerId ? { playerId } : {}) })
    const who = s.names[id]!
    s.steps++
    switch (action.type) {
      case 'place':
        s.at[id] = action.at
        if (s.order.every((o) => s.at[o] !== null)) { s.phase = 'roll'; s.turns = 1; say('start', \`\${s.names[s.turn]} goes first\`, s.turn) }
        break
      case 'roll': {
        const die = randomInt(rng, 1, 6)
        s.die = die
        s.at[id] = (s.at[id]! + die) % TRACK.length
        say('roll', \`\${who} rolls \${die}: \${spaceName(TRACK[s.at[id]!]!)}\`, id)
        land(s, id, say, rng)
        break
      }
      case 'bid': {
        const a = s.auction!
        a.high = { id, amount: action.amount }
        a.bids++
        a.left = s.config.clock
        say('bid', \`\${who} bids \${money(action.amount)}\`, id)
        if (!bidders(s).length) hammer(s, say, rng)
        break
      }
      case 'out':
        s.auction!.out.push(id)
        if (!bidders(s).length) hammer(s, say, rng)
        break
      case 'pick': open(s, action.painting, s.turn, [], say, rng); break
      case 'cash': s.cash[id]! += COLLECT; note(s, 'cash', id, \`\${who} collects \${money(COLLECT)}\`, { price: COLLECT }); say('coin', s.last.text, id); next(s, say); break
      case 'draw': s.drawn = draw(s, rng); s.phase = 'assign'; say('draw', \`\${who} draws a value card\`, id); break
      case 'card': {
        s.owned[id]!.find((o) => o.painting === action.painting)!.cards.push(s.drawn!)
        s.drawn = null
        note(s, 'card', id, \`\${who} adds a value card to “\${PAINTINGS[action.painting]}”\`, { painting: action.painting })
        say('draw', s.last.text, id); next(s, say)
        break
      }
      case 'buy': {
        const { price } = TRACK[s.at[id]!] as { price: number }
        s.cash[id]! -= price
        const painting = give(s, id, rng)
        note(s, 'bought', id, \`\${who} buys “\${PAINTINGS[painting]}” from the bank for \${money(price)}\`, { painting, price })
        say('match', s.last.text, id); next(s, say)
        break
      }
      case 'refuse': say('pass', \`\${who} does not want it. It goes to auction\`, id); open(s, s.pile.at(-1)!, null, [id], say, rng); break
      case 'sell': {
        const forced = s.phase === 'must'
        const o = take(s, id, action.painting)
        const price = forced ? FIXED : worthOf(o)
        s.cash[id]! += price
        s.aside.push(...o.cards)
        note(s, 'sold', id, \`\${who} sells “\${PAINTINGS[o.painting]}” to the bank for \${money(price)}. \${o.cards.includes(FORGERY) ? 'It was a forgery!' : \`It was worth \${money(worthOf(o))}\`}\`, { painting: o.painting, price, cards: o.cards })
        say(o.cards.includes(FORGERY) ? 'capture' : 'coin', s.last.text, id); next(s, say)
        break
      }
      case 'raid': {
        const from = s.order.find((o) => o !== id && s.owned[o]!.some((x) => x.painting === action.painting))!
        s.owned[id]!.push(take(s, from, action.painting))
        s.cash[id]! -= FIXED; s.cash[from]! += FIXED
        note(s, 'raided', id, \`\${who} buys “\${PAINTINGS[action.painting]}” from \${s.names[from]} for \${money(FIXED)}\`, { painting: action.painting, price: FIXED, from })
        say('capture', s.last.text, id); next(s, say)
        break
      }
      case 'pass': note(s, 'nothing', id, \`\${who} does nothing\`); say('pass', s.last.text, id); next(s, say)
    }
    return { state: s, events }
  },
  getTimedStep: (s) => (s.phase === 'auction' && s.config.clock ? tick(s.auction!.left, \`\${s.turns}-\${s.auction!.painting}-\${s.auction!.bids}\`) : null),
  applyTimedStep(prev) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const a = s.auction
    if (!a) return { state: s, events }
    a.left = Math.max(0, a.left - TICK)
    // The only card that can be drawn here is the top one, so no dice are needed.
    if (a.left <= 0) hammer(s, (kind, text, playerId) => events.push({ kind, text, ...(playerId ? { playerId } : {}) }), { next: () => 0.5 } as Rng)
    return { state: s, events }
  },
  getPublicState(s): Public {
    const done = s.phase === 'done'
    const total = s.config.paintings - s.order.length
    return {
      config: s.config, order: s.order, at: s.at, cash: s.cash, turn: s.turn, active: this.getActivePlayers(s), phase: s.phase, die: s.die, auction: s.auction, last: s.last, turns: s.turns, steps: s.steps,
      owned: Object.fromEntries(s.order.map((id) => [id, s.owned[id]!.map((o) => ({ painting: o.painting, cards: o.cards.length }))])),
      worth: done ? Object.fromEntries(s.order.map((id) => [id, s.owned[id]!.map((o) => ({ painting: o.painting, value: worthOf(o) }))])) : null,
      next: s.pile.at(-1) ?? null, pile: s.pile.length, values: s.values.length,
      tally: Object.fromEntries(s.order.map((id) => [id, money(s.cash[id]!)])),
      progress: { label: 'Paintings left', text: \`\${s.pile.length}\`, value: Math.min(1, Math.max(0, 1 - s.pile.length / Math.max(1, total))) },
    }
  },
  getPlayerState: (s, id): Private => ({ owned: s.owned[id] ?? [], drawn: s.turn === id ? s.drawn : null }),
  getGameResult(s): GameResult | null {
    if (s.order.length === 1) return { outcome: 'win', winnerIds: [s.order[0]!], reason: 'Last collector in the room', ranking: [{ playerId: s.order[0]!, rank: 1, score: null, detail: money(s.cash[s.order[0]!]!) }], stats: [] }
    if (s.phase !== 'done') return null
    const art = (id: string) => s.owned[id]!.reduce((n, o) => n + worthOf(o), 0)
    const total = (id: string) => s.cash[id]! + art(id)
    const best = Math.max(...s.order.map(total))
    const winnerIds = s.order.filter((id) => total(id) === best)
    const fakes = s.order.flatMap((id) => s.owned[id]!).filter((o) => o.cards.includes(FORGERY)).length
    return {
      outcome: 'win', winnerIds, reason: \`Largest fortune: \${money(best)}\`,
      ranking: rankBy(s.order, total, (id) => \`\${money(total(id))}: \${money(s.cash[id]!)} cash, \${money(art(id))} in art\`).map((r) => ({ ...r, score: null })),
      stats: [{ label: 'Turns', value: \`\${s.turns}\` }, { label: 'Forgeries left on the walls', value: \`\${fakes}\` }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events }
    const say: Say = (kind, text, playerId) => events.push({ kind, text, ...(playerId ? { playerId } : {}) })
    say('left', \`\${s.names[id]} left the game\`, id)
    const mine = s.turn === id
    const after = nextAfter(s.order, id)
    const picker = s.phase === 'pick' && leftOf(s) === id
    s.order = s.order.filter((o) => o !== id)
    s.aside.push(...s.owned[id]!.flatMap((o) => o.cards))
    s.owned[id] = []
    if (mine && s.drawn !== null) { s.aside.push(s.drawn); s.drawn = null }
    if (s.order.length < 2) { s.turn = s.order[0] ?? id; return { state: s, events } }
    const still = { next: () => 0.5 } as Rng
    if (s.phase === 'place') { if (mine) s.turn = after; if (s.order.every((o) => s.at[o] !== null)) { s.phase = 'roll'; s.turns = 1 } return { state: s, events } }
    if (s.phase === 'auction' && s.auction!.owner !== id) {
      const a = s.auction!
      a.out = a.out.filter((o) => o !== id)
      // Whoever ran the auction, the painting still goes. The turn passes on afterwards from the seat before.
      if (mine) s.turn = s.order.at((s.order.indexOf(after) - 1 + s.order.length) % s.order.length)!
      if (a.high?.id === id) { a.high = null; a.left = s.config.clock; a.bids++ }
      if (!bidders(s).length) hammer(s, say, still)
      return { state: s, events }
    }
    if (mine) { s.auction = null; s.turn = after; s.phase = 'roll'; s.turns++; if (!s.pile.length) s.phase = 'done' } else if (picker && s.owned[s.turn]!.length) s.phase = 'pick'
    return { state: s, events }
  },
}
`;export{e as default};