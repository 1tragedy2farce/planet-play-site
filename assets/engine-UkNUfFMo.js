var e=`import { z } from 'zod'
import { type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { shuffle } from '../../../shared/rng'
import { judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

export const COLS = 12
export const ROWS = 9
export const SPACES = COLS * ROWS
export const STOCK = 25
export const SAFE = 11
export const ENOUGH = 41
export const HAND = 6
/** The seven hotel chains. A tier 1 chain costs $100 more for every stock than a tier 0 chain of the same size. */
export const CHAINS = [
  { name: 'Pelican', tier: 0 }, { name: 'Juniper', tier: 0 }, { name: 'Marigold', tier: 1 }, { name: 'Bellamy', tier: 1 }, { name: 'Halcyon', tier: 1 }, { name: 'Aurelia', tier: 2 }, { name: 'Lanternhouse', tier: 2 },
] as const
/** What is on a space: nothing, a hotel without a chain, or the number of a chain. */
export const EMPTY = -1
export const LONE = 7
export const tileName = (at: number) => \`\${(at % COLS) + 1}\${'ABCDEFGHI'[Math.floor(at / COLS)]}\`
export const priceOf = (chain: number, size: number) => (size < 2 ? 0 : 100 * (CHAINS[chain]!.tier + (size <= 5 ? size : size <= 10 ? 6 : size <= 20 ? 7 : size <= 30 ? 8 : size <= 40 ? 9 : 10)))
export const money = (n: number) => \`$\${n.toLocaleString('en-US')}\`

export const config = z.strictObject({ openBooks: z.boolean() })
export type Config = z.infer<typeof config>
export interface Bonus { chain: number; size: number; major: { ids: string[]; each: number }; minor: { ids: string[]; each: number } | null }
export interface State extends Seats {
  config: Config
  cells: number[]
  bag: number[]
  hands: Record<string, number[]>
  cash: Record<string, number>
  stocks: Record<string, number[]>
  bank: number[]
  turn: string
  phase: 'tile' | 'found' | 'survivor' | 'next' | 'stock' | 'buy' | 'done'
  /** The tile that is being dealt with. */
  tile: number | null
  merger: { chains: number[]; survivor: number | null; left: number[]; now: number | null; size: number; asked: string[]; bonus: Bonus | null; orphan?: boolean } | null
  draw: { id: string; at: number }[]
  declared: boolean
  redrawn: boolean
  turns: number
  mergers: number
  last: { playerId: string; text: string; cell: number | null; n: number } | null
  payout: null | { bonuses: Bonus[]; sold: Record<string, number>; reason: string }
}
export type Action = { type: 'tile'; at: number } | { type: 'redraw' } | { type: 'skip' } | { type: 'chain'; chain: number } | { type: 'stock'; sell: number; trade: number } | { type: 'buy'; chains: number[] } | { type: 'end' }
export interface Public extends PanelInfo {
  config: Config; cells: number[]; bag: number; cash: Record<string, number> | null; stocks: Record<string, number[]> | null; bank: number[] | null; sizes: number[]; prices: number[]; turn: string; phase: State['phase']; tile: number | null
  merger: State['merger']; active: string | null; draw: State['draw']; declared: boolean; canEnd: boolean; redrawn: boolean; last: State['last']; payout: State['payout']; turns: number
}
export interface Private { hand: { at: number; why: string | null }[]; cash: number; stocks: number[] }

const beside = (at: number) => [at % COLS ? at - 1 : -1, at % COLS < COLS - 1 ? at + 1 : -1, at - COLS, at + COLS].filter((x) => x >= 0 && x < SPACES)
export const sizeOf = (s: Pick<State, 'cells'>, chain: number) => s.cells.filter((c) => c === chain).length
export const onBoard = (s: Pick<State, 'cells'>) => CHAINS.flatMap((_, c) => (s.cells.includes(c) ? [c] : []))
const joins = (s: Pick<State, 'cells'>, at: number) => [...new Set(beside(at).map((x) => s.cells[x]!).filter((c) => c >= 0 && c < LONE))]
/** What a tile would do, for the phone. */
export const effect = (s: Pick<State, 'cells'>, at: number): { kind: 'none' | 'found' | 'grow' | 'merge'; chains: number[] } => { const chains = joins(s, at); return { kind: chains.length > 1 ? 'merge' : chains.length ? 'grow' : beside(at).some((x) => s.cells[x] === LONE) ? 'found' : 'none', chains } }
/** Why a tile cannot be played now, or null when it can. */
export function blocked(s: Pick<State, 'cells'>, at: number): string | null {
  const chains = joins(s, at)
  if (chains.filter((c) => sizeOf(s, c) >= SAFE).length > 1) return 'It would merge two safe chains.'
  if (!chains.length && beside(at).some((x) => s.cells[x] === LONE) && onBoard(s).length === CHAINS.length) return 'All seven chains are already on the board.'
  return null
}
export const canEnd = (s: Pick<State, 'cells'>) => { const sizes = onBoard(s).map((c) => sizeOf(s, c)); return sizes.some((n) => n >= ENOUGH) || (sizes.length > 0 && sizes.every((n) => n >= SAFE)) }
/** Majority and minority bonuses for one chain. */
export function bonusFor(stocks: Record<string, number[]>, order: readonly string[], chain: number, size: number): Bonus | null {
  const have = order.map((id) => stocks[id]![chain]!)
  const [first, second] = [...new Set(have.filter((n) => n > 0))].sort((a, b) => b - a)
  if (!first) return null
  const holders = (n: number) => order.filter((_, i) => have[i] === n)
  const [big, small] = [priceOf(chain, size) * 10, priceOf(chain, size) * 5]
  const share = (sum: number, n: number) => Math.ceil(sum / n / 100) * 100
  const top = holders(first)
  if (top.length > 1 || !second) return { chain, size, major: { ids: top, each: share(big + small, top.length) }, minor: null }
  return { chain, size, major: { ids: top, each: big }, minor: { ids: holders(second), each: share(small, holders(second).length) } }
}
const pay = (s: State, b: Bonus) => { for (const id of b.major.ids) s.cash[id]! += b.major.each; for (const id of b.minor?.ids ?? []) s.cash[id]! += b.minor!.each }
const clockwiseFrom = (order: readonly string[], id: string) => { const i = order.indexOf(id); return [...order.slice(i), ...order.slice(0, i)] }

/** The tile and everything it touches become part of a chain. */
function fill(s: State, at: number, chain: number) {
  const todo = [at]
  const seen = new Set(todo)
  while (todo.length) {
    const x = todo.pop()!
    s.cells[x] = chain
    for (const y of beside(x)) if (s.cells[y] !== EMPTY && !seen.has(y)) { seen.add(y); todo.push(y) }
  }
}
type Say = (kind: string, text: string, id?: string) => void
/** Carries a merger on until somebody has to decide something. */
function mergeOn(s: State, say: Say) {
  const m = s.merger!
  for (;;) {
    if (m.asked.length) { s.phase = 'stock'; return }
    if (m.now !== null) { m.left = m.left.filter((c) => c !== m.now); m.now = null }
    if (!m.left.length) {
      fill(s, s.tile!, m.survivor!)
      s.merger = null
      // The player who made this merger has left: on to the next turn.
      if (m.orphan) newTurn(s, s.turn)
      else s.phase = 'buy'
      return
    }
    const big = Math.max(...m.left.map((c) => sizeOf(s, c)))
    const same = m.left.filter((c) => sizeOf(s, c) === big)
    if (same.length > 1) { s.phase = 'next'; return }
    takeOver(s, same[0]!, say)
  }
}
function takeOver(s: State, chain: number, say: Say) {
  const m = s.merger!
  m.now = chain
  m.size = sizeOf(s, chain)
  m.bonus = bonusFor(s.stocks, s.order, chain, m.size)
  say('capture', \`\${CHAINS[m.survivor!]!.name} takes over \${CHAINS[chain]!.name}\`)
  if (m.bonus) {
    pay(s, m.bonus)
    for (const id of m.bonus.major.ids) say('match', \`\${s.names[id]} gets a bonus of \${money(m.bonus.major.each)}\`, id)
    for (const id of m.bonus.minor?.ids ?? []) say('match', \`\${s.names[id]} gets a bonus of \${money(m.bonus.minor!.each)}\`, id)
  }
  m.asked = clockwiseFrom(s.order, s.turn).filter((id) => s.stocks[id]![chain]! > 0)
}
const playable = (s: State, id: string) => s.hands[id]!.filter((at) => !blocked(s, at))
function finish(s: State, reason: string, say: Say) {
  const sizes = onBoard(s).map((c) => ({ c, n: sizeOf(s, c) })).sort((a, b) => a.n - b.n)
  const bonuses = sizes.flatMap(({ c, n }) => bonusFor(s.stocks, s.order, c, n) ?? [])
  const sold = Object.fromEntries(s.order.map((id) => [id, sizes.reduce((sum, { c, n }) => sum + s.stocks[id]![c]! * priceOf(c, n), 0)]))
  for (const b of bonuses) pay(s, b)
  for (const id of s.order) s.cash[id]! += sold[id]!
  s.payout = { bonuses, sold, reason }
  s.phase = 'done'
  say('win', reason)
}
function newTurn(s: State, id: string) { s.turn = id; s.phase = 'tile'; s.tile = null; s.redrawn = false; s.turns++ }
function endTurn(s: State, say: Say) {
  const t = s.bag.pop()
  if (t !== undefined) s.hands[s.turn]!.push(t)
  if (s.declared) return finish(s, onBoard(s).some((c) => sizeOf(s, c) >= ENOUGH) ? \`A chain of \${ENOUGH} or more hotels\` : 'Every chain on the board is safe', say)
  if (!s.bag.length && s.order.every((x) => !playable(s, x).length)) return finish(s, 'No tile can be played any more', say)
  newTurn(s, nextAfter(s.order, s.turn))
}
/** Every way to spend up to three stocks' worth of money. */
export function baskets(s: Pick<State, 'cells' | 'bank'>, cash: number): number[][] {
  const out: number[][] = [[]]
  const go = (from: number, have: number[], left: number) => {
    if (have.length === 3) return
    for (let c = from; c < CHAINS.length; c++) {
      const n = sizeOf(s, c)
      const price = priceOf(c, n)
      if (!n || price > left || have.filter((x) => x === c).length >= s.bank[c]!) continue
      const next = [...have, c]
      out.push(next)
      go(c, next, left - price)
    }
  }
  go(0, [], cash)
  return out
}

export const engine: GameDefinition<State, Action, Config> = {
  id: 'grand-lobby',
  version: '1.0.0',
  title: 'Grand Lobby',
  tagline: 'Found hotels, buy stock, get taken over. Plays by the rules of Acquire.',
  description: 'It is 1932 and everybody wants a hotel. Lay tiles to found and grow seven grand chains, buy stock before the price goes up, and hope that a bigger chain swallows yours while you hold the majority.',
  galaxy: 'Family Games',
  solarSystem: 'Money Games',
  parentGameId: null,
  minPlayers: 3,
  maxPlayers: 6,
  engineLimits: { min: 3, max: 6 },
  estimatedDuration: [60, 100],
  difficulty: 'medium',
  ageGuidance: '12+',
  mechanics: ['Tile laying', 'Stocks', 'Mergers'],
  tags: ['strategy', 'money', 'secret hand'],
  components: ['Board of 108 spaces', '108 tiles', '7 hotel chains', '175 stocks', 'Money'],
  objective: 'Make the most money by buying and selling stock in hotel chains.',
  credits: 'Original edition with its own chains, art and wording. Plays by the rules of Acquire. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'Have the most money when the game ends. The big money comes from mergers: whoever holds most stock in a chain that is taken over gets a bonus.' },
    { title: 'Setup', body: 'Everybody gets $6,000 and six secret tiles. Each player also puts one random tile on the board. The one nearest row A goes first.' },
    { title: 'Your turn', body: 'Play a tile on its own space, buy up to three stocks, then draw a new tile.' },
    { title: 'Founding a chain', body: 'A tile next to a lone hotel founds a new chain. Choose one of the chains that is not on the board. You get one free stock. Tiles only connect along their sides. With all seven chains on the board, nobody can found another.' },
    { title: 'Growing', body: 'A tile next to a chain joins it. A bigger chain has more expensive stock.' },
    { title: 'Mergers', body: 'A tile that connects chains causes a merger. The bigger chain takes over the smaller one. With equal chains, the player who placed the tile chooses. The new tile does not count for the sizes.' },
    { title: 'Bonuses', body: 'The player with the most stock in the chain that disappears gets the majority bonus, ten times its price. Second most gets the minority bonus, five times its price. If players tie for most, they share both bonuses. If they tie for second, they share the minority bonus. Shares are rounded up to $100. A player who is the only holder gets both.' },
    { title: 'Your old stock', body: 'After the bonuses, everybody with stock in that chain decides, starting with the player who made the merger: sell it, trade two for one of the bigger chain, or hold it in case the chain comes back. You can mix these.' },
    { title: 'Safe chains', body: 'A chain of 11 or more hotels is safe and cannot be taken over. You may not play a tile that would merge two safe chains.' },
    { title: 'Big mergers', body: 'If a tile connects more than two chains, the largest takes over the others one by one, the larger ones first.' },
    { title: 'Buying stock', body: 'Buy up to three stocks a turn, of any chains on the board. There are 25 of each. The price depends on the chain and its size. There are no loans.' },
    { title: 'No tile to play', body: 'If none of your tiles can be played, show them, put them aside and draw six new ones.' },
    { title: 'The end', body: 'After playing a tile in your turn, you may declare the end if a chain has 41 or more hotels, or if every chain on the board is safe. Finish your turn. Then the bonuses for all chains are paid and all stock is sold. Stock in chains that are not on the board is worth nothing.' },
    { title: 'Open or closed books', body: c.openBooks ? 'Everybody’s money and stock are on the TV for all to see.' : 'Money and stock are secret. Only bonuses and purchases are announced, so pay attention.' },
  ],
  defaultConfiguration: { openBooks: true },
  configurationSchema: config,
  configurationFields: [{ key: 'openBooks', type: 'boolean', label: 'Open books', help: 'Show everybody’s money and stock on the TV. Turn it off to keep them secret until the end.' }],
  artwork: { skin: 'grand-lobby', planet: 'ringed', landscape: 'mesas', primary: '#1F4B47', secondary: '#B8862F', accent: '#F3E7CB', sky: '#17302F', ground: '#0F1F20' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const bag = shuffle(rng, Array.from({ length: SPACES }, (_, i) => i))
    const draw = seats.order.map((id) => ({ id, at: bag.pop()! }))
    const cells = Array<number>(SPACES).fill(EMPTY)
    for (const d of draw) cells[d.at] = LONE
    const first = draw.reduce((a, b) => (b.at < a.at ? b : a)).id
    return {
      ...seats, config, cells, hands: Object.fromEntries(seats.order.map((id) => [id, bag.splice(-HAND)])), bag, cash: Object.fromEntries(seats.order.map((id) => [id, 6000])), stocks: Object.fromEntries(seats.order.map((id) => [id, CHAINS.map(() => 0)])),
      bank: CHAINS.map(() => STOCK), turn: first, phase: 'tile', tile: null, merger: null, draw, declared: false, redrawn: false, turns: 1, mergers: 0, last: null, payout: null,
    }
  },
  getActivePlayers: (s) => (s.phase === 'done' ? [] : [s.phase === 'stock' ? s.merger!.asked[0]! : s.turn]),
  getLegalActions(s, id) {
    if (!this.getActivePlayers(s).includes(id)) return []
    switch (s.phase) {
      case 'tile': {
        const can = playable(s, id)
        return can.length ? can.map((at) => ({ type: 'tile', at })) : s.bag.length ? [{ type: 'redraw' }] : [{ type: 'skip' }]
      }
      case 'found': return CHAINS.flatMap((_, chain) => (s.cells.includes(chain) ? [] : [{ type: 'chain', chain }]))
      case 'survivor': { const big = Math.max(...s.merger!.chains.map((c) => sizeOf(s, c))); return s.merger!.chains.filter((c) => sizeOf(s, c) === big).map((chain) => ({ type: 'chain', chain })) }
      case 'next': { const big = Math.max(...s.merger!.left.map((c) => sizeOf(s, c))); return s.merger!.left.filter((c) => sizeOf(s, c) === big).map((chain) => ({ type: 'chain', chain })) }
      case 'stock': {
        const m = s.merger!
        const have = s.stocks[id]![m.now!]!
        const out: Action[] = []
        for (let trade = 0; trade <= have && trade / 2 <= s.bank[m.survivor!]!; trade += 2) for (let sell = 0; sell + trade <= have; sell++) out.push({ type: 'stock', sell, trade })
        return out
      }
      case 'buy': return [...baskets(s, s.cash[id]!).map((chains) => ({ type: 'buy', chains }) as const), ...(canEnd(s) && !s.declared ? [{ type: 'end' } as const] : [])]
      default: return []
    }
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => {
      if (s.phase === 'tile') return a.type !== 'tile' ? 'Play a tile first.' : !s.hands[id]!.includes(Number(a.at)) ? 'That tile is not in your hand.' : blocked(s, Number(a.at)) ?? 'You cannot do that now.'
      if (s.phase === 'stock') return 'You can sell and trade only the stock you have, and trade two for one.'
      if (s.phase === 'buy') return a.type === 'end' ? 'The game cannot end yet.' : a.type === 'buy' ? 'Buy up to three stocks that you can afford, of chains on the board.' : 'Buy stock first, or finish your turn.'
      return 'Choose a chain first.'
    })
  },
  applyAction(prev, id, a, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const name = s.names[id]!
    const say: Say = (kind, text, who = id) => events.push({ kind, playerId: who, text })
    const note = (kind: string, text: string, cell: number | null = s.tile) => { s.last = { playerId: id, text, cell, n: (s.last?.n ?? 0) + 1 }; say(kind, text) }
    switch (a.type) {
      case 'redraw': {
        s.bag = shuffle(rng, s.bag)
        s.hands[id] = s.bag.splice(-HAND)
        s.redrawn = true
        note('flip', \`\${name} has no tile to play and draws \${HAND} new ones\`)
        break
      }
      case 'skip': note('miss', \`\${name} has no tile to play\`); s.phase = 'buy'; break
      case 'tile': {
        s.hands[id] = s.hands[id]!.filter((t) => t !== a.at)
        s.tile = a.at
        const chains = joins(s, a.at)
        const where = tileName(a.at)
        s.cells[a.at] = LONE
        if (chains.length > 1) {
          s.mergers++
          s.merger = { chains, survivor: null, left: chains, now: null, size: 0, asked: [], bonus: null }
          note('hazard', \`\${name} plays \${where}. A merger!\`)
          const big = Math.max(...chains.map((c) => sizeOf(s, c)))
          const same = chains.filter((c) => sizeOf(s, c) === big)
          if (same.length > 1) s.phase = 'survivor'
          else { s.merger.survivor = same[0]!; s.merger.left = chains.filter((c) => c !== same[0]); mergeOn(s, say) }
        } else if (chains.length) {
          fill(s, a.at, chains[0]!)
          note('place', \`\${name} plays \${where}. \${CHAINS[chains[0]!]!.name} grows to \${sizeOf(s, chains[0]!)}\`)
          s.phase = 'buy'
        } else if (beside(a.at).some((x) => s.cells[x] === LONE)) { note('place', \`\${name} plays \${where} and founds a chain\`); s.phase = 'found' }
        else { note('place', \`\${name} plays \${where}\`); s.phase = 'buy' }
        break
      }
      case 'chain': {
        if (s.phase === 'found') {
          fill(s, s.tile!, a.chain)
          const free = s.bank[a.chain]! > 0
          if (free) { s.bank[a.chain]!--; s.stocks[id]![a.chain]!++ }
          note('crown', \`\${name} founds \${CHAINS[a.chain]!.name}\${free ? ' and gets a free stock' : ''}\`)
          s.phase = 'buy'
        } else {
          if (s.phase === 'survivor') { s.merger!.survivor = a.chain; s.merger!.left = s.merger!.chains.filter((c) => c !== a.chain) }
          else takeOver(s, a.chain, say)
          mergeOn(s, say)
        }
        break
      }
      case 'stock': {
        const m = s.merger!
        const [gone, big] = [m.now!, m.survivor!]
        s.stocks[id]![gone]! -= a.sell + a.trade
        s.bank[gone]! += a.sell + a.trade
        s.stocks[id]![big]! += a.trade / 2
        s.bank[big]! -= a.trade / 2
        s.cash[id]! += a.sell * priceOf(gone, m.size)
        const hold = s.stocks[id]![gone]!
        note('move', \`\${name} \${[a.sell && \`sells \${a.sell}\`, a.trade && \`trades \${a.trade} for \${a.trade / 2} \${CHAINS[big]!.name}\`, hold && \`holds \${hold}\`].filter(Boolean).join(', ')}\`)
        m.asked.shift()
        mergeOn(s, say)
        break
      }
      case 'end': s.declared = true; note('hazard', \`\${name} declares the end. This is the last turn\`); break
      case 'buy': {
        for (const c of a.chains) { s.stocks[id]![c]!++; s.bank[c]!--; s.cash[id]! -= priceOf(c, sizeOf(s, c)) }
        const kinds = [...new Set(a.chains)].map((c) => \`\${a.chains.filter((x) => x === c).length} \${CHAINS[c]!.name}\`)
        note(a.chains.length ? 'move' : 'miss', a.chains.length ? \`\${name} buys \${kinds.join(' and ')}\` : \`\${name} buys nothing\`)
        endTurn(s, say)
        break
      }
    }
    return { state: s, events }
  },
  getPublicState(s): Public {
    const open = s.config.openBooks || s.phase === 'done'
    return {
      config: s.config, order: s.order, cells: s.cells, bag: s.bag.length, cash: open ? s.cash : null, stocks: open ? s.stocks : null, bank: open ? s.bank : null, sizes: CHAINS.map((_, c) => sizeOf(s, c)), prices: CHAINS.map((_, c) => priceOf(c, sizeOf(s, c))), turn: s.turn, phase: s.phase, tile: s.tile,
      merger: s.merger, active: this.getActivePlayers(s)[0] ?? null, draw: s.draw, declared: s.declared, canEnd: canEnd(s), redrawn: s.redrawn, last: s.last, payout: s.payout, turns: s.turns,
      tally: Object.fromEntries(s.order.map((id) => [id, open ? money(s.cash[id]!) : 'Closed books'])),
      progress: { label: 'Tiles', text: \`\${s.bag.length} left to draw\`, value: 1 - s.bag.length / SPACES },
    }
  },
  getPlayerState: (s, id): Private => ({ hand: [...(s.hands[id] ?? [])].sort((a, b) => a - b).map((at) => ({ at, why: blocked(s, at) })), cash: s.cash[id] ?? 0, stocks: s.stocks[id] ?? [] }),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const best = Math.max(...s.order.map((id) => s.cash[id]!))
    return {
      outcome: 'win', winnerIds: s.order.filter((id) => s.cash[id] === best), reason: s.payout!.reason,
      ranking: rankBy(s.order, (id) => s.cash[id]!, (id) => money(s.cash[id]!)),
      stats: [{ label: 'Mergers', value: String(s.mergers) }, { label: 'Turns', value: String(s.turns) }, { label: 'Hotels on the board', value: String(s.cells.filter((c) => c !== EMPTY).length) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    const say: Say = (kind, text, who) => events.push({ kind, ...(who ? { playerId: who } : {}), text })
    const next = nextAfter(s.order, id)
    // Their stock goes back to the bank, and their tiles go under the others.
    s.stocks[id]!.forEach((n, c) => { s.bank[c]! += n })
    s.bag.unshift(...s.hands[id]!)
    s.order = s.order.filter((x) => x !== id)
    for (const o of [s.hands, s.cash, s.stocks]) delete o[id]
    if (s.last?.playerId === id) s.last = null
    if (s.order.length === 1) { finish(s, 'Everyone else left the table', say); return { state: s, events } }
    if (s.merger) s.merger.asked = s.merger.asked.filter((x) => x !== id)
    if (s.turn === id) {
      // Whatever they had started is finished in the simplest way.
      if (s.phase === 'found') fill(s, s.tile!, CHAINS.findIndex((_, c) => !s.cells.includes(c)))
      if (s.merger) s.merger.orphan = true
      s.turn = next
      if (s.phase === 'tile' || s.phase === 'found' || s.phase === 'buy') { if (s.declared) finish(s, 'The end was declared', say); else newTurn(s, next) }
    }
    if (s.phase === 'stock') mergeOn(s, say)
    return { state: s, events }
  },
}
`;export{e as default};