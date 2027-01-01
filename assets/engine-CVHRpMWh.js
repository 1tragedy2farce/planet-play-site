var e=`import { z } from 'zod'
import { no, ok, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, seededRng, shuffle } from '../../../shared/rng'
import { highestStarts, judge, newSeed, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { CHANCE, CHEST, DEEDS, GROUPS, groupOf, interestOf, JAIL, mortgageOf, priceOf, SPACES, type Card } from './city'

export const config = z.strictObject({ length: z.enum(['classic', 'short', 'timed']), rounds: z.number().int().min(5).max(60) })
export type Config = z.infer<typeof config>
type Deck = 'chance' | 'chest'
const DECKS: Record<Deck, Card[]> = { chance: CHANCE, chest: CHEST }
export interface Holder { cash: number; at: number; /** Turns already spent in Jail, or null when free. */ jail: number | null; /** Get Out of Jail Free cards, by the deck they belong to. */ passes: Deck[]; out: boolean }
export interface Debt { from: string; to: string | null; amount: number; why: string }
export interface Offer { from: string; to: string; giveCash: number; giveDeeds: number[]; givePasses: number; wantCash: number; wantDeeds: number[]; wantPasses: number }
export type Phase = 'roll' | 'buy' | 'tax' | 'auction' | 'debt' | 'trade' | 'end' | 'done'
export interface State extends Seats {
  config: Config
  players: Record<string, Holder>
  turn: string
  phase: Phase
  deeds: Record<number, string>
  mortgaged: number[]
  /** 1 to 4 houses, 5 is a hotel. */
  built: Record<number, number>
  /** Secret: next card last. */
  decks: Record<Deck, number[]>
  /** Secret: for throws and deals that follow from something other than the roll button. */
  seed: number
  dice: { playerId: string; values: [number, number]; n: number } | null
  doubles: number
  /** The same player throws again after this. */
  again: boolean
  /** Spaces to move once a fine is paid. */
  pending: number | null
  ask: 'buy' | 'tax' | null
  debts: Debt[]
  auctions: number[]
  auction: { space: number; high: { playerId: string; bid: number } | null; passed: string[] } | null
  offer: Offer | null
  /** The phase a trade interrupted. */
  back: 'roll' | 'end'
  /** Offers made this turn, so nobody can pester the table for ever. */
  offers: number
  card: { deck: Deck; index: number; playerId: string; n: number } | null
  note: string
  opening: { starter: string; total: number }
  round: number
  /** Players in the order they went bankrupt. */
  lost: string[]
  rentPaid: number
  walkover: boolean
}
export type Action =
  | { type: 'roll' | 'fine' | 'pass-card' | 'buy' | 'auction' | 'tax-flat' | 'tax-tenth' | 'pass' | 'bankrupt' | 'accept' | 'decline' | 'end' }
  | { type: 'bid'; amount: number }
  | { type: 'build' | 'sell' | 'mortgage' | 'lift'; space: number }
  | { type: 'raze'; group: string }
  | ({ type: 'offer' } & Omit<Offer, 'from'>)
export interface Public extends PanelInfo {
  config: Config; players: Record<string, Holder & { worth: number }>; turn: string; phase: Phase; deeds: Record<number, string>; mortgaged: number[]; built: Record<number, number>; bank: { houses: number; hotels: number }
  dice: State['dice']; again: boolean; debt: Debt | null; auction: State['auction']; offer: Offer | null; canOffer: boolean; card: State['card']; note: string; round: number
}

const MAX_OFFERS = 5
const top = (c: Config) => (c.length === 'short' ? 3 : 4)
const up = (c: Config, level: number) => (level === top(c) ? 5 : level + 1)
const down = (c: Config, level: number) => (level === 5 ? top(c) : level - 1)
/** How many times somebody paid the house price to get here. */
const paid = (c: Config, level: number) => (level === 5 ? top(c) + 1 : level)
const houseCost = (i: number) => (SPACES[i] as { house: number }).house
export const bank = (s: Pick<State, 'built'>) => {
  const all = Object.values(s.built)
  return { houses: 32 - all.reduce((n, b) => n + (b === 5 ? 0 : b), 0), hotels: 12 - all.filter((b) => b === 5).length }
}
const alive = (s: State) => s.order.filter((id) => !s.players[id]!.out)
const owned = (s: State, id: string) => DEEDS.filter((d) => s.deeds[d] === id)
const wholeGroup = (s: State, id: string, i: number) => GROUPS[groupOf(i)]!.every((d) => s.deeds[d] === id)
const groupBuilt = (s: State, i: number) => GROUPS[groupOf(i)]!.some((d) => s.built[d])
const buildings = (s: State, id: string) => owned(s, id).reduce((n, d) => n + (s.built[d] ? paid(s.config, s.built[d]) * houseCost(d) : 0), 0)
/** Total worth for income tax: cash, printed prices and the cost of buildings. */
export const worth = (s: State, id: string) => s.players[id]!.cash + owned(s, id).reduce((n, d) => n + priceOf(d), 0) + buildings(s, id)
/** Wealth for the short and timed games, where mortgaged property counts half. */
export const wealth = (s: State, id: string) => (s.players[id]!.out ? 0 : worth(s, id) - owned(s, id).filter((d) => s.mortgaged.includes(d)).reduce((n, d) => n + mortgageOf(d), 0))
/** The most cash a player could raise from the Bank. */
const raisable = (s: State, id: string) => s.players[id]!.cash + buildings(s, id) / 2 + owned(s, id).filter((d) => !s.mortgaged.includes(d)).reduce((n, d) => n + mortgageOf(d), 0)

export function rentFor(s: State, i: number, throwTotal: number, special?: 'railroad' | 'utility'): number {
  const owner = s.deeds[i]!
  const sp = SPACES[i]!
  const have = GROUPS[groupOf(i)]!.filter((d) => s.deeds[d] === owner).length
  if (sp.kind === 'railroad') return 25 * 2 ** (have - 1) * (special === 'railroad' ? 2 : 1)
  if (sp.kind === 'utility') return throwTotal * (special === 'utility' || have === 2 ? 10 : 4)
  if (sp.kind !== 'street') return 0
  const level = s.built[i] ?? 0
  return level ? sp.rent[level as 1] : sp.rent[0] * (wholeGroup(s, owner, i) ? 2 : 1)
}

/** What a player may do with property they own. Buying and lifting need their own turn; raising money also works in debt. */
function manage(s: State, id: string, raising = false): Action[] {
  const { cash } = s.players[id]!
  const stock = bank(s)
  const out: Action[] = []
  const level = (d: number) => s.built[d] ?? 0
  const mine = owned(s, id)
  for (const d of mine) {
    const street = SPACES[d]!.kind === 'street'
    const group = GROUPS[groupOf(d)]!
    const steps = group.map((g) => paid(s.config, level(g)))
    if (street && level(d) && paid(s.config, level(d)) === Math.max(...steps) && (level(d) < 5 || stock.houses >= top(s.config))) out.push({ type: 'sell', space: d })
    if (!s.mortgaged.includes(d) && !groupBuilt(s, d)) out.push({ type: 'mortgage', space: d })
    if (raising) continue
    if (street && wholeGroup(s, id, d) && !group.some((g) => s.mortgaged.includes(g)) && level(d) < 5 && paid(s.config, level(d)) === Math.min(...steps) && cash >= houseCost(d) && (up(s.config, level(d)) === 5 ? stock.hotels > 0 : stock.houses > 0)) out.push({ type: 'build', space: d })
    if (s.mortgaged.includes(d) && cash >= mortgageOf(d) + interestOf(d)) out.push({ type: 'lift', space: d })
  }
  // Too few houses left to swap a hotel for: the whole group has to go back at once.
  for (const g of new Set(mine.map(groupOf))) if (GROUPS[g]!.some((d) => level(d) === 5) && stock.houses < top(s.config)) out.push({ type: 'raze', group: g })
  return out
}
const RAISES = [1, 10, 50, 100]
const offerSchema = z.strictObject({
  type: z.literal('offer'), to: z.string(), giveCash: z.number().int().min(0), giveDeeds: z.array(z.number().int()).max(28), givePasses: z.number().int().min(0).max(2),
  wantCash: z.number().int().min(0), wantDeeds: z.array(z.number().int()).max(28), wantPasses: z.number().int().min(0).max(2),
})
const fee = (s: State, deeds: number[]) => deeds.filter((d) => s.mortgaged.includes(d)).reduce((n, d) => n + interestOf(d), 0)

/** Why a trade cannot happen, or null when it can. The new owner of a mortgaged property pays its interest at once. */
export function offerProblem(s: State, o: Offer): string | null {
  const [a, b] = [s.players[o.from], s.players[o.to]]
  if (!a || !b || o.from === o.to || a.out || b.out) return 'Choose another player to trade with.'
  if (new Set([...o.giveDeeds, ...o.wantDeeds]).size !== o.giveDeeds.length + o.wantDeeds.length) return 'That list has the same property twice.'
  if (o.giveDeeds.some((d) => s.deeds[d] !== o.from) || o.wantDeeds.some((d) => s.deeds[d] !== o.to)) return 'Somebody does not own that property.'
  if ([...o.giveDeeds, ...o.wantDeeds].some((d) => groupBuilt(s, d))) return 'Sell the buildings in that color group first.'
  if (o.givePasses > a.passes.length || o.wantPasses > b.passes.length) return 'Somebody does not have that card.'
  if (!(o.giveCash + o.giveDeeds.length + o.givePasses) || !(o.wantCash + o.wantDeeds.length + o.wantPasses)) return 'Both sides have to put something in.'
  if (o.giveDeeds.length + o.wantDeeds.length + o.givePasses + o.wantPasses === 0) return 'Money for money is not a trade.'
  if (o.giveCash > a.cash || a.cash - o.giveCash + o.wantCash < fee(s, o.wantDeeds)) return \`\${s.names[o.from]} does not have that much cash.\`
  if (o.wantCash > b.cash || b.cash - o.wantCash + o.giveCash < fee(s, o.giveDeeds)) return \`\${s.names[o.to]} does not have that much cash.\`
  return null
}

const money = (n: number) => \`$\${n.toLocaleString('en-US')}\`
type Say = (kind: string, text: string, playerId?: string) => void

export const engine: GameDefinition<State, Action, Config> = {
  id: 'grand-boulevard',
  version: '1.0.0',
  title: 'Grand Boulevard',
  tagline: 'Buy the block. Raise the rent. Plays by the rules of Monopoly.',
  description: 'Race around the city, buy streets and railroads, trade for whole color groups and put up houses and hotels until your rivals cannot pay the rent.',
  galaxy: 'The Classics',
  solarSystem: 'Money Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 8,
  engineLimits: { min: 2, max: 8 },
  estimatedDuration: [60, 180],
  difficulty: 'medium',
  ageGuidance: '8+',
  mechanics: ['Property', 'Trading', 'Auctions', 'Dice'],
  tags: ['family', 'strategy'],
  components: ['Board of 40 spaces', '28 Title Deeds', '32 houses and 12 hotels', '16 Chance cards', '16 Community Chest cards', 'Two dice'],
  objective: 'Be the last player who is not bankrupt.',
  credits: 'Played to the rules of Monopoly (1935 to 1997). City, card wording and art deco artwork made for Planet Play. Unofficial. Not connected with the publisher.',
  simultaneous: true,
  rules: (c) => [
    { title: 'Goal', body: c.length === 'classic' ? 'Become the wealthiest player. The last one left who is not bankrupt wins.' : c.length === 'short' ? 'Be the richest when the first player goes bankrupt.' : \`Be the richest after \${c.rounds} rounds.\` },
    { title: 'Setup', body: \`Everyone starts on GO with $1,500. Everyone throws two dice and the highest total starts.\${c.length === 'short' ? ' Each player is dealt three Title Deeds for free.' : c.length === 'timed' ? ' Each player is dealt two Title Deeds and pays the Bank for them at once.' : ''}\` },
    { title: 'Your turn', body: 'Throw two dice and move that many spaces. Doubles give you another throw, but three doubles in a row send you to Jail. Collect $200 each time you land on or pass GO.' },
    { title: 'Buying property', body: 'Land on a street, railroad or utility nobody owns and you may buy it at the printed price. If you do not, the Bank auctions it to the highest bidder. Everyone may bid, you included, starting at any price.' },
    { title: 'Rent', body: 'Land on somebody else’s property and you pay its rent. An owner with a whole color group charges double on streets without buildings. Railroads charge $25, $50, $100 or $200 for one to four owned. Utilities charge four times your throw, or ten times if one player owns both. Mortgaged property earns nothing.' },
    { title: 'Chance and Community Chest', body: 'Take the top card, do what it says and put it at the bottom of the deck. A Get Out of Jail Free card can be kept, used later or traded.' },
    { title: 'Taxes', body: c.length === 'short' ? 'Income Tax is a flat $200. Luxury Tax is $75.' : 'For Income Tax choose between $200 and a tenth of your total worth: cash, printed prices and buildings at cost. You have to choose before you see the sum. Luxury Tax is $75.' },
    { title: 'Jail', body: c.length === 'short' ? 'You go to Jail by landing on Go to Jail, by a card, or by three doubles in a row. You leave on your next turn: use a card, pay $50, or throw. If you do not throw a double you pay $50 and move on.' : 'You go to Jail by landing on Go to Jail, by a card, or by three doubles in a row. Your turn ends and you do not collect $200. To get out, throw a double on one of your next three turns and move that far, use a Get Out of Jail Free card, or pay $50 before you throw. If the third try fails you pay $50 and move. If you just land there, you are only visiting.' },
    { title: 'Free Parking', body: 'A free rest. Nothing happens here.' },
    { title: 'Houses and hotels', body: \`Own a whole color group with no mortgages and you may build on your turn. Build evenly: no street may be more than one house ahead of another in its group. After \${top(c) === 3 ? 'three' : 'four'} houses the next step is a hotel, and the houses go back to the Bank. The Bank has 32 houses and 12 hotels. When they run out, nobody can build until some come back. Sell them back evenly at half price.\` },
    { title: 'Mortgages', body: 'Mortgage a property with no buildings in its color group for half its price. Lifting the mortgage costs the same plus 10%. Whoever receives a mortgaged property pays the Bank 10% at once.' },
    { title: 'Trading', body: 'On your turn you can offer any player a trade of cash, property and Get Out of Jail Free cards. Streets cannot be traded while there are buildings in their color group. Players may not lend each other money.' },
    { title: 'Bankruptcy', body: 'If you owe more than you can raise by selling buildings and mortgaging, you are bankrupt and out of the game. Everything goes to the player you owe. If you owe the Bank, it auctions your property.' },
    ...(c.length === 'classic' ? [] : [{ title: 'Counting up', body: 'Add your cash, your property at its printed price (half if mortgaged), and your buildings at cost.' }]),
  ],
  defaultConfiguration: { length: 'classic', rounds: 20 },
  configurationSchema: config,
  configurationFields: [
    { key: 'length', type: 'choice', label: 'Game', help: 'The classic game can take hours. The other two are the short games from the rulebook.', options: [{ value: 'classic', label: 'Classic, last one standing' }, { value: 'short', label: 'Short, first bankruptcy ends it' }, { value: 'timed', label: 'Timed, a set number of rounds' }] },
    { key: 'rounds', type: 'integer', label: 'Rounds in a timed game', help: 'Turns each player gets. Only used in the timed game.', min: 5, max: 60, step: 5 },
  ],
  artwork: { skin: 'grand-boulevard', planet: 'banded', landscape: 'mesas', primary: '#D8A94B', secondary: '#1E6B6A', accent: '#F6EAD0', sky: '#0F2A33', ground: '#3C5A55' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const opening = highestStarts(rng, seats.order, 2)
    const deal = shuffle(rng, DEEDS)
    const s: State = {
      ...seats, config, players: Object.fromEntries(seats.order.map((id) => [id, { cash: 1500, at: 0, jail: null, passes: [], out: false }])), turn: opening.starter, phase: 'roll', deeds: {}, mortgaged: [], built: {},
      decks: { chance: shuffle(rng, CHANCE.map((_, i) => i)), chest: shuffle(rng, CHEST.map((_, i) => i)) }, seed: newSeed(rng), dice: null, doubles: 0, again: false, pending: null, ask: null, debts: [], auctions: [], auction: null, offer: null, back: 'roll', offers: 0, card: null,
      note: \`\${seats.names[opening.starter]} threw \${opening.total}, the highest, and starts\`, opening, round: 1, lost: [], rentPaid: 0, walkover: false,
    }
    if (config.length !== 'classic') for (const id of seats.order) for (let i = 0; i < (config.length === 'short' ? 3 : 2); i++) {
      const d = deal.pop()!
      s.deeds[d] = id
      if (config.length === 'timed') s.players[id]!.cash -= priceOf(d)
    }
    return s
  },
  getActivePlayers(s) {
    switch (s.phase) {
      case 'done': return []
      case 'auction': return alive(s).filter((id) => id !== s.auction!.high?.playerId && !s.auction!.passed.includes(id))
      case 'debt': return [s.debts[0]!.from]
      case 'trade': return [s.offer!.to]
      default: return [s.turn]
    }
  },
  getLegalActions(s, id): Action[] {
    if (!this.getActivePlayers(s).includes(id)) return []
    const h = s.players[id]!
    switch (s.phase) {
      case 'roll': return [{ type: 'roll' }, ...(h.jail !== null ? [...(h.jail < 2 && h.cash >= 50 && s.config.length !== 'short' || (s.config.length === 'short' && h.cash >= 50) ? [{ type: 'fine' } as const] : []), ...(h.passes.length ? [{ type: 'pass-card' } as const] : [])] : []), ...manage(s, id)]
      case 'buy': return [...(h.cash >= priceOf(h.at) ? [{ type: 'buy' } as const] : []), { type: 'auction' }, ...manage(s, id, true)]
      case 'tax': return [{ type: 'tax-flat' }, { type: 'tax-tenth' }]
      case 'auction': { const min = s.auction!.high?.bid ?? 0; return [{ type: 'pass' }, ...RAISES.map((r) => min + r).filter((n) => n <= h.cash).map((amount): Action => ({ type: 'bid', amount }))] }
      case 'debt': return raisable(s, id) >= s.debts[0]!.amount ? manage(s, id, true) : [{ type: 'bankrupt' }]
      case 'trade': return [{ type: 'accept' }, { type: 'decline' }]
      case 'end': return [{ type: 'end' }, ...manage(s, id)]
      default: return []
    }
  },
  validateAction(s, id, action) {
    const type = (action as { type?: unknown } | null)?.type
    if (type === 'offer' && s.phase !== 'done' && s.order.includes(id)) {
      const p = offerSchema.safeParse(action)
      if (!p.success) return no('That is not a trade.')
      if (s.turn !== id || !['roll', 'end'].includes(s.phase)) return no('You can offer trades on your own turn, before or after moving.')
      if (s.offers >= MAX_OFFERS) return no(\`That is \${MAX_OFFERS} offers this turn. Try again next time.\`)
      const { type: _, ...o } = p.data
      const why = offerProblem(s, { ...o, from: id })
      return why ? no(why) : ok
    }
    if (type === 'bid' && s.phase === 'auction' && this.getActivePlayers(s).includes(id)) {
      const p = z.strictObject({ type: z.literal('bid'), amount: z.number().int().positive() }).safeParse(action)
      if (!p.success) return no('That is not a bid.')
      if (p.data.amount <= (s.auction!.high?.bid ?? 0)) return no(\`The bid is already \${money(s.auction!.high!.bid)}.\`)
      return p.data.amount > s.players[id]!.cash ? no('You can only bid the cash you have.') : ok
    }
    return judge(this, s, id, action, () => (s.phase === 'debt' ? 'Raise the money you owe first.' : s.phase === 'buy' ? 'Buy it, or send it to auction.' : 'You cannot do that right now.'))
  },
  applyAction(prev, id, action, rng) {
    const s = structuredClone(prev)
    s.seed = newSeed(rng)
    const events: GameEvent[] = []
    const say: Say = (kind, text, playerId = id) => { s.note = text; events.push({ kind, playerId, text }) }
    const me = s.names[id]!
    const h = s.players[id]!
    switch (action.type) {
      case 'roll': {
        const d: [number, number] = [randomInt(rng, 1, 6), randomInt(rng, 1, 6)]
        const total = d[0] + d[1]
        const double = d[0] === d[1]
        s.dice = { playerId: id, values: d, n: (s.dice?.n ?? 0) + 1 }
        s.again = false
        s.card = null
        if (h.jail !== null) {
          if (double) { h.jail = null; say('roll', \`\${me} threw double \${d[0]}s and is out of Jail\`); s.pending = total }
          else if (h.jail === 2 || s.config.length === 'short') { say('roll', \`\${me} threw \${total}, no double. $50 to leave Jail\`); h.jail = null; s.debts.push({ from: id, to: null, amount: 50, why: 'to leave Jail' }); s.pending = total }
          else { h.jail++; say('miss', \`\${me} threw \${total} and stays in Jail\`) }
          break
        }
        if (double && ++s.doubles === 3) { say('hazard', \`Three doubles in a row. \${me} goes to Jail\`); toJail(s, id); break }
        s.again = double
        say('roll', \`\${me} threw \${total}\${double ? ', a double' : ''}\`)
        s.pending = total
        break
      }
      case 'fine': h.cash -= 50; h.jail = null; say('move', \`\${me} paid $50 to leave Jail\`); return { state: s, events }
      case 'pass-card': { const deck = h.passes.shift()!; s.decks[deck].unshift(DECKS[deck].findIndex((c) => 'free' in c.effect)); h.jail = null; say('match', \`\${me} used a Get Out of Jail Free card\`); return { state: s, events } }
      case 'buy': h.cash -= priceOf(h.at); s.deeds[h.at] = id; s.ask = null; say('place', \`\${me} bought \${SPACES[h.at]!.name} for \${money(priceOf(h.at))}\`); break
      case 'auction': s.ask = null; s.auctions.push(h.at); say('flip', \`\${SPACES[h.at]!.name} goes to auction\`); break
      case 'tax-flat': case 'tax-tenth': {
        const amount = action.type === 'tax-flat' ? 200 : Math.floor(worth(s, id) / 10)
        s.ask = null
        say('miss', \`\${me} pays \${money(amount)} income tax\`)
        s.debts.push({ from: id, to: null, amount, why: 'income tax' })
        break
      }
      case 'bid': s.auction!.high = { playerId: id, bid: action.amount }; say('place', \`\${me} bids \${money(action.amount)} for \${SPACES[s.auction!.space]!.name}\`); break
      case 'pass': s.auction!.passed.push(id); events.push({ kind: 'move', playerId: id, text: \`\${me} drops out\` }); break
      case 'bankrupt': ruin(s, id, s.debts[0]!.to, say); break
      case 'build': { h.cash -= houseCost(action.space); const level = up(s.config, s.built[action.space] ?? 0); s.built[action.space] = level; say('place', \`\${me} built a \${level === 5 ? 'hotel' : 'house'} on \${SPACES[action.space]!.name}\`); return { state: s, events } }
      case 'sell': { h.cash += houseCost(action.space) / 2; const level = down(s.config, s.built[action.space]!); if (level) s.built[action.space] = level; else delete s.built[action.space]; say('capture', \`\${me} sold a building on \${SPACES[action.space]!.name}\`); break }
      case 'raze': { for (const d of GROUPS[action.group]!) if (s.built[d]) { h.cash += (paid(s.config, s.built[d]) * houseCost(d)) / 2; delete s.built[d] } say('capture', \`\${me} sold every building in a color group\`); break }
      case 'mortgage': h.cash += mortgageOf(action.space); s.mortgaged.push(action.space); say('flip', \`\${me} mortgaged \${SPACES[action.space]!.name}\`); break
      case 'lift': h.cash -= mortgageOf(action.space) + interestOf(action.space); s.mortgaged = s.mortgaged.filter((d) => d !== action.space); say('flip', \`\${me} lifted the mortgage on \${SPACES[action.space]!.name}\`); return { state: s, events }
      case 'offer': { const { type: _, ...o } = action; s.offer = { ...o, from: id }; s.offers++; s.back = s.phase as 'roll' | 'end'; say('peek', \`\${me} offers \${s.names[o.to]} a trade\`); s.phase = 'trade'; return { state: s, events } }
      case 'accept': {
        const o = s.offer!
        const give = (from: string, to: string, cash: number, deeds: number[], passes: number) => {
          const [a, b] = [s.players[from]!, s.players[to]!]
          a.cash -= cash; b.cash += cash - fee(s, deeds)
          for (const d of deeds) s.deeds[d] = to
          b.passes.push(...a.passes.splice(0, passes))
        }
        give(o.from, o.to, o.giveCash, o.giveDeeds, o.givePasses)
        give(o.to, o.from, o.wantCash, o.wantDeeds, o.wantPasses)
        s.offer = null
        say('match', \`\${me} and \${s.names[o.from]} made a trade\`)
        break
      }
      case 'decline': s.offer = null; say('miss', \`\${me} turned the trade down\`); break
      case 'end': nextTurn(s, say); break
    }
    // Selling and mortgaging before a throw leaves the throw still to come.
    if (['sell', 'raze', 'mortgage', 'accept', 'decline'].includes(action.type) && !s.debts.length) { s.phase = prev.phase === 'trade' ? s.back : prev.phase; return { state: s, events } }
    if (action.type !== 'end') carryOn(s, say)
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, players: Object.fromEntries(s.order.map((id) => [id, { ...s.players[id]!, worth: wealth(s, id) }])), turn: s.turn, phase: s.phase, deeds: s.deeds, mortgaged: s.mortgaged, built: s.built, bank: bank(s),
    dice: s.dice, again: s.again, debt: s.phase === 'debt' ? s.debts[0]! : null, auction: s.auction, offer: s.offer, canOffer: s.offers < MAX_OFFERS && ['roll', 'end'].includes(s.phase), card: s.card, note: s.note, round: s.round,
    tally: Object.fromEntries(s.order.map((id) => [id, s.players[id]!.out ? 'Bankrupt' : money(s.players[id]!.cash)])),
    progress: s.config.length === 'timed' ? { label: 'Round', text: \`\${Math.min(s.round, s.config.rounds)} of \${s.config.rounds}\`, value: Math.min(1, s.round / s.config.rounds) } : null,
  }),
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const left = alive(s)
    const best = Math.max(...left.map((id) => wealth(s, id)))
    const winners = left.filter((id) => wealth(s, id) === best)
    const score = (id: string) => (s.players[id]!.out ? s.lost.indexOf(id) - 100 : wealth(s, id))
    return {
      outcome: winners.length === 1 ? 'win' : 'draw', winnerIds: winners.length === 1 ? winners : [],
      reason: s.walkover ? 'Everyone else left the table' : s.config.length === 'classic' ? 'The last one not bankrupt' : \`The richest, worth \${money(best)}\`,
      ranking: rankBy(s.order, score, (id) => (s.players[id]!.out ? 'Bankrupt' : money(wealth(s, id)))).map((r) => ({ ...r, score: wealth(s, r.playerId) })),
      stats: [{ label: 'Rounds', value: String(s.round) }, { label: 'Rent paid', value: money(s.rentPaid) }, { label: 'Hotels standing', value: String(Object.values(s.built).filter((b) => b === 5).length) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    const say: Say = (kind, text, playerId) => { s.note = text; events.push({ kind, text, ...(playerId ? { playerId } : {}) }) }
    const next = nextAfter(s.order, id, (x) => !s.players[x]!.out)
    const was = s.turn === id
    // Their streets go back to the Bank, unsold. They did not go bankrupt, so nobody profits.
    for (const d of owned(s, id)) { delete s.deeds[d]; delete s.built[d]; s.mortgaged = s.mortgaged.filter((x) => x !== d) }
    for (const deck of s.players[id]!.passes) s.decks[deck].unshift(DECKS[deck].findIndex((c) => 'free' in c.effect))
    s.order = s.order.filter((x) => x !== id)
    s.lost = s.lost.filter((x) => x !== id)
    s.debts = s.debts.filter((d) => d.from !== id).map((d) => (d.to === id ? { ...d, to: null } : d))
    if (s.auction?.high?.playerId === id) s.auction = { space: s.auction.space, high: null, passed: [] }
    const traded = s.offer && (s.offer.from === id || s.offer.to === id)
    if (traded) s.offer = null
    if (alive(s).length <= 1) { s.phase = 'done'; s.walkover = true; return { state: s, events } }
    if (was) {
      s.turn = next
      Object.assign(s, { pending: null, ask: null, again: false, doubles: 0, offers: 0 })
      if (s.phase !== 'auction' && !s.debts.length) { s.phase = 'roll'; return { state: s, events } }
      // Let the auction or debt finish, then the next player starts afresh.
      s.again = true
    }
    if (traded) s.phase = s.back
    else if (s.phase === 'auction' || s.phase === 'debt') carryOn(s, say)
    return { state: s, events }
  },
}

function toJail(s: State, id: string) {
  const h = s.players[id]!
  Object.assign(h, { at: JAIL, jail: 0 })
  Object.assign(s, { again: false, pending: null, ask: null })
}

/** Works through whatever is still open, in order: debts, auctions, a move, a purchase. Stops where a player has to decide. */
function carryOn(s: State, say: Say) {
  for (;;) {
    if (s.phase === 'done') return
    if (s.debts.length) {
      const d = s.debts[0]!
      const h = s.players[d.from]!
      if (h.cash < d.amount) { s.phase = 'debt'; return }
      h.cash -= d.amount
      if (d.to) s.players[d.to]!.cash += d.amount
      if (d.why === 'rent') s.rentPaid += d.amount
      s.debts.shift()
    } else if (s.auction) {
      const a = s.auction
      const bid = a.high?.bid ?? 0
      a.passed.push(...alive(s).filter((id) => id !== a.high?.playerId && !a.passed.includes(id) && s.players[id]!.cash <= bid))
      if (alive(s).some((id) => id !== a.high?.playerId && !a.passed.includes(id))) { s.phase = 'auction'; return }
      s.auction = null
      if (a.high) { s.players[a.high.playerId]!.cash -= bid; s.deeds[a.space] = a.high.playerId; say('match', \`\${s.names[a.high.playerId]} wins \${SPACES[a.space]!.name} for \${money(bid)}\`, a.high.playerId) }
      else say('miss', \`Nobody wants \${SPACES[a.space]!.name}\`)
    } else if (s.auctions.length) s.auction = { space: s.auctions.shift()!, high: null, passed: [] }
    else if (s.players[s.turn]!.out) { nextTurn(s, say); return }
    else if (s.pending !== null) { const n = s.pending; s.pending = null; advance(s, n, say) }
    else { s.phase = s.ask ?? (s.again ? 'roll' : 'end'); return }
  }
}

function advance(s: State, spaces: number, say: Say, special?: 'railroad' | 'utility') {
  const h = s.players[s.turn]!
  if (h.at + spaces >= SPACES.length) { h.cash += 200; say('round-win', \`\${s.names[s.turn]} collects $200 at GO\`, s.turn) }
  h.at = (h.at + spaces) % SPACES.length
  arrive(s, say, special)
}

function arrive(s: State, say: Say, special?: 'railroad' | 'utility') {
  const id = s.turn
  const me = s.names[id]!
  const h = s.players[id]!
  const sp = SPACES[h.at]!
  switch (sp.kind) {
    case 'street': case 'railroad': case 'utility': {
      const owner = s.deeds[h.at]
      if (!owner) { s.ask = 'buy'; say('move', \`\${me} landed on \${sp.name}. It is for sale\`, id); return }
      if (owner === id) return say('move', \`\${me} is home on \${sp.name}\`, id)
      if (s.mortgaged.includes(h.at)) return say('move', \`\${sp.name} is mortgaged. No rent for \${s.names[owner]}\`, id)
      let total = s.dice ? s.dice.values[0] + s.dice.values[1] : 0
      if (special === 'utility') { const rng = seededRng(s.seed); const d: [number, number] = [randomInt(rng, 1, 6), randomInt(rng, 1, 6)]; total = d[0] + d[1]; s.dice = { playerId: id, values: d, n: s.dice!.n + 1 } }
      const amount = rentFor(s, h.at, total, special)
      s.debts.push({ from: id, to: owner, amount, why: 'rent' })
      return say('capture', \`\${me} owes \${s.names[owner]} \${money(amount)} rent for \${sp.name}\`, id)
    }
    case 'chance': case 'chest': return drawCard(s, sp.kind, say)
    case 'income-tax':
      if (s.config.length === 'short') { s.debts.push({ from: id, to: null, amount: 200, why: 'income tax' }); return say('miss', \`\${me} pays $200 income tax\`, id) }
      s.ask = 'tax'
      return say('move', \`\${me} has to pay income tax\`, id)
    case 'luxury-tax': s.debts.push({ from: id, to: null, amount: 75, why: 'luxury tax' }); return say('miss', \`\${me} pays $75 luxury tax\`, id)
    case 'go-to-jail': toJail(s, id); return say('hazard', \`\${me} goes to Jail\`, id)
    case 'jail': return say('move', \`\${me} is just visiting\`, id)
    case 'parking': return say('move', \`\${me} takes a rest on Free Parking\`, id)
    case 'go': return
  }
}

function drawCard(s: State, deck: Deck, say: Say) {
  const id = s.turn
  const me = s.names[id]!
  const h = s.players[id]!
  const index = s.decks[deck].pop()!
  const { effect: e } = DECKS[deck][index]!
  if ('free' in e) h.passes.push(deck)
  else s.decks[deck].unshift(index)
  s.card = { deck, index, playerId: id, n: s.dice!.n }
  say('flip', \`\${me} took a \${deck === 'chance' ? 'Chance' : 'Community Chest'} card\`, id)
  const others = alive(s).filter((o) => o !== id)
  if ('cash' in e) { if (e.cash > 0) h.cash += e.cash; else s.debts.push({ from: id, to: null, amount: -e.cash, why: 'a card' }) }
  else if ('each' in e) s.debts.push(...others.map((o): Debt => (e.each > 0 ? { from: o, to: id, amount: e.each, why: 'a card' } : { from: id, to: o, amount: -e.each, why: 'a card' })))
  else if ('to' in e) advance(s, (e.to - h.at + 40) % 40, say)
  else if ('nearest' in e) { let n = 1; while (SPACES[(h.at + n) % 40]!.kind !== e.nearest) n++; advance(s, n, say, e.nearest) }
  else if ('back' in e) { h.at -= e.back; arrive(s, say) }
  else if ('jail' in e) { toJail(s, id); say('hazard', \`\${me} goes to Jail\`, id) }
  else if ('repairs' in e) {
    const amount = owned(s, id).reduce((n, d) => n + (s.built[d] === 5 ? e.repairs[1] : (s.built[d] ?? 0) * e.repairs[0]), 0)
    if (amount) s.debts.push({ from: id, to: null, amount, why: 'repairs' })
  }
}

/** Everything goes to the creditor, or back to the Bank to be auctioned. */
function ruin(s: State, id: string, to: string | null, say: Say) {
  const h = s.players[id]!
  h.cash += buildings(s, id) / 2
  const mine = owned(s, id)
  s.debts = s.debts.filter((d) => d.from !== id && d.to !== id)
  for (const d of mine) {
    delete s.built[d]
    if (to) { s.deeds[d] = to; if (s.mortgaged.includes(d)) s.debts.push({ from: to, to: null, amount: interestOf(d), why: 'mortgage interest' }) }
    else { delete s.deeds[d]; s.mortgaged = s.mortgaged.filter((x) => x !== d) }
  }
  if (to) { const c = s.players[to]!; c.cash += h.cash; c.passes.push(...h.passes) }
  else for (const deck of h.passes) s.decks[deck].unshift(DECKS[deck].findIndex((c) => 'free' in c.effect))
  Object.assign(h, { cash: 0, passes: [], jail: null, out: true })
  s.lost.push(id)
  if (id === s.turn) Object.assign(s, { pending: null, ask: null, again: false })
  say('hazard', \`\${s.names[id]} is bankrupt\`, id)
  if (s.config.length === 'short' || alive(s).length === 1) { s.debts = []; s.phase = 'done' }
  else if (!to) s.auctions.push(...mine)
}

function nextTurn(s: State, say: Say) {
  const n = s.order.length
  const first = Math.max(0, s.order.indexOf(s.opening.starter))
  const seat = (id: string) => (s.order.indexOf(id) - first + n) % n
  const next = nextAfter(s.order, s.turn, (id) => !s.players[id]!.out)
  if (seat(next) <= seat(s.turn)) {
    if (s.config.length === 'timed' && s.round >= s.config.rounds) { s.phase = 'done'; say('match', 'Time is up. Count your money'); return }
    s.round++
  }
  Object.assign(s, { turn: next, phase: 'roll', doubles: 0, again: false, offers: 0, card: null, note: \`\${s.names[next]} to throw\` })
}
`;export{e as default};