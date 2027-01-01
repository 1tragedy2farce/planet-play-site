var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { shuffle } from '../../../shared/rng'
import { judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { CARDS, GEMS, GOLD, NOBLES, type Card } from './cards'

export const config = z.strictObject({ goal: z.union([z.literal(10), z.literal(15), z.literal(21)]) })
export type Config = z.infer<typeof config>
export interface Hand { tokens: number[]; cards: number[]; reserved: number[]; nobles: number[] }
export interface State extends Seats {
  config: Config
  bank: number[]
  /** Cards still face down, by level. */
  decks: number[][]
  /** Four places for each level. Null is an empty place. */
  market: (number | null)[][]
  nobles: number[]
  hands: Record<string, Hand>
  first: string
  turn: string
  phase: 'act' | 'return' | 'noble' | 'done'
  /** Somebody has enough points, so this round is the last. */
  final: boolean
  turns: number
  last: { playerId: string; type: 'take' | 'reserve' | 'buy' | 'pass'; gems: number[]; card: number | null; level: number | null; noble: number | null } | null
}
export type Action = { type: 'take'; gems: number[] } | { type: 'reserve'; level: number; place: number } | { type: 'buy'; card: number } | { type: 'return'; gem: number } | { type: 'noble'; noble: number } | { type: 'pass' }
export interface PublicHand { tokens: number[]; cards: number[]; reserved: number[]; nobles: number[]; points: number; bonus: number[] }
export interface Public extends PanelInfo { config: Config; bank: number[]; decks: number[]; market: (number | null)[][]; nobles: number[]; hands: Record<string, PublicHand>; turn: string; phase: State['phase']; final: boolean; turns: number; last: State['last'] }
export interface Private { reserved: number[] }

const sum = (a: readonly number[]) => a.reduce((x, y) => x + y, 0)
export const bonuses = (cards: readonly number[]) => GEMS.map((_, g) => cards.filter((c) => CARDS[c]!.bonus === g).length)
export const pointsOf = (h: Pick<Hand, 'cards' | 'nobles'>) => sum(h.cards.map((c) => CARDS[c]!.points)) + h.nobles.length * 3
/** What a card costs this player in tokens, gold last. Null if they cannot pay. Gold is used only where gems are missing. */
export function price(h: Pick<Hand, 'tokens' | 'cards'>, card: Card): number[] | null {
  const have = bonuses(h.cards)
  const due = card.cost.map((n, g) => Math.max(0, n - have[g]!))
  const pay = due.map((n, g) => Math.min(n, h.tokens[g]!))
  const gold = sum(due) - sum(pay)
  return gold <= h.tokens[GOLD]! ? [...pay, gold] : null
}
export const supply = (players: number) => (players === 2 ? 4 : players === 3 ? 5 : 7)
const combos = (from: number[], n: number): number[][] => (n === 0 ? [[]] : from.flatMap((g, i) => combos(from.slice(i + 1), n - 1).map((r) => [g, ...r])))
const visits = (s: State, id: string) => { const have = bonuses(s.hands[id]!.cards); return s.nobles.filter((n) => NOBLES[n]!.needs.every((x, g) => have[g]! >= x)) }
function moves(s: State): Action[] {
  const h = s.hands[s.turn]!
  if (s.phase === 'return') return h.tokens.flatMap((n, gem) => (n ? [{ type: 'return', gem }] : []))
  if (s.phase === 'noble') return visits(s, s.turn).map((noble) => ({ type: 'noble', noble }))
  const out: Action[] = []
  const there = GEMS.flatMap((_, g) => (s.bank[g] ? [g] : []))
  if (there.length) out.push(...combos(there, Math.min(3, there.length)).map((gems): Action => ({ type: 'take', gems })))
  out.push(...GEMS.flatMap((_, g): Action[] => (s.bank[g]! >= 4 ? [{ type: 'take', gems: [g, g] }] : [])))
  if (h.reserved.length < 3) s.market.forEach((row, l) => { row.forEach((c, place) => { if (c !== null) out.push({ type: 'reserve', level: l + 1, place }) }); if (s.decks[l]!.length) out.push({ type: 'reserve', level: l + 1, place: -1 }) })
  for (const c of [...s.market.flat(), ...h.reserved]) if (c !== null && price(h, CARDS[c]!)) out.push({ type: 'buy', card: c })
  return out.length ? out : [{ type: 'pass' }]
}
/** The end of a turn: too many tokens, then a noble, then the next player. */
function wrapUp(s: State, events: GameEvent[]) {
  const id = s.turn
  const h = s.hands[id]!
  if (sum(h.tokens) > 10) { s.phase = 'return'; return }
  if (s.phase !== 'noble') {
    const v = visits(s, id)
    if (v.length > 1) { s.phase = 'noble'; return }
    if (v.length) welcome(s, v[0]!, events)
  }
  if (!s.final && pointsOf(h) >= s.config.goal) { s.final = true; events.push({ kind: 'bonus', playerId: id, text: \`\${s.names[id]} has \${pointsOf(h)} prestige points. This is the last round\` }) }
  s.turns++
  const next = nextAfter(s.order, id)
  if (s.final && s.order.indexOf(next) <= s.order.indexOf(id)) { s.phase = 'done'; return }
  s.turn = next
  s.phase = 'act'
}
function welcome(s: State, noble: number, events: GameEvent[]) {
  s.nobles = s.nobles.filter((n) => n !== noble)
  s.hands[s.turn]!.nobles.push(noble)
  if (s.last) s.last.noble = noble
  events.push({ kind: 'crown', playerId: s.turn, text: \`\${NOBLES[noble]!.name} visits \${s.names[s.turn]}, 3 points\` })
}
function refill(s: State, card: number) { for (const [l, row] of s.market.entries()) { const i = row.indexOf(card); if (i >= 0) row[i] = s.decks[l]!.shift() ?? null } }

export const engine: GameDefinition<State, Action, Config> = {
  id: 'maison-lumiere',
  version: '1.0.0',
  title: 'Maison Lumière',
  tagline: 'Raw gems in, high society at the door. Plays by the rules of Splendor.',
  description: 'Paris, 1900. Collect gems, buy your first small workshops, and let every one of them make the next a little cheaper. Before long you own mines, salons and a shop window that brings the nobility to your door.',
  galaxy: 'The Classics',
  solarSystem: 'Strategy Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [25, 40],
  difficulty: 'medium',
  ageGuidance: '10+',
  mechanics: ['Engine building', 'Collecting', 'Card drafting'],
  tags: ['strategy', 'family'],
  components: ['40 tokens: 7 each of five gems and 5 gold jokers', '90 development cards', '10 noble tiles'],
  objective: 'Have the most prestige points when somebody reaches the goal.',
  credits: 'Original edition with its own art and wording. Plays by the rules of Splendor. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: \`When a player has \${c.goal} prestige points, the round is finished, so that everybody has had the same number of turns. Then the most points wins. If tied, the one with fewer development cards wins.\` },
    { title: 'Setup', body: 'Four development cards of each of the three levels lie face up. There is one noble more than there are players. With four players there are 7 tokens of each gem, with three 5, with two 4. There are always 5 gold.' },
    { title: 'On your turn', body: 'Do one of four things: take 3 gems of different colours, take 2 of the same colour, reserve a card, or buy a card.' },
    { title: 'Taking gems', body: 'Two of the same colour is only allowed if at least 4 of that colour are there. If fewer than three colours are left, take one of each. You can have at most 10 tokens at the end of your turn, gold included, and must return the rest.' },
    { title: 'Reserving', body: 'Take a card from the table, or the top one of a deck without showing it, and get 1 gold if there is any. You can have at most 3 reserved cards. The only way to get rid of one is to buy it.' },
    { title: 'Buying', body: 'Pay the gems shown on the card. Gold stands for any gem. You can buy a card from the table or one that you reserved. A card taken from the table is replaced at once.' },
    { title: 'Bonuses', body: 'Every card you own gives a bonus: one gem less to pay in its colour on each later card. With enough bonuses a card is free.' },
    { title: 'Nobles', body: 'If your bonuses match a noble at the end of your turn, that noble visits you for 3 points. Tokens do not count, and you cannot refuse. Only one can come each turn, and you choose if several could.' },
  ],
  defaultConfiguration: { goal: 15 },
  configurationSchema: config,
  configurationFields: [{ key: 'goal', type: 'choice', label: 'Prestige points to reach', help: 'The usual goal is 15.', options: [{ value: 15, label: '15' }, { value: 10, label: '10, quick' }, { value: 21, label: '21, long' }] }],
  artwork: { skin: 'maison-lumiere', planet: 'ringed', landscape: 'crystals', primary: '#C79A3B', secondary: '#1E5A57', accent: '#F6EAD2', sky: '#2B2350', ground: '#3B2A4A' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const n = seats.order.length
    const decks = [1, 2, 3].map((l) => shuffle(rng, CARDS.filter((c) => c.level === l).map((c) => c.id)))
    const market = decks.map((d) => d.splice(0, 4))
    return { ...seats, config, bank: [...GEMS.map(() => supply(n)), 5], decks, market, nobles: shuffle(rng, NOBLES.map((x) => x.id)).slice(0, n + 1), hands: Object.fromEntries(seats.order.map((id) => [id, { tokens: [0, 0, 0, 0, 0, 0], cards: [], reserved: [], nobles: [] }])), first: seats.order[0]!, turn: seats.order[0]!, phase: 'act', final: false, turns: 0, last: null }
  },
  getActivePlayers: (s) => (s.phase === 'done' || s.order.length < 2 ? [] : [s.turn]),
  getLegalActions: (s, id) => (s.phase === 'done' || s.order.length < 2 || s.turn !== id ? [] : moves(s)),
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => (s.phase === 'return' ? 'Return tokens until you have 10.' : s.phase === 'noble' ? 'Choose which noble may visit you.' : a.type === 'buy' ? 'You cannot pay for that card.' : a.type === 'reserve' ? (s.hands[id]!.reserved.length >= 3 ? 'You already have three reserved cards.' : 'There is no card there.') : a.type === 'take' ? (Array.isArray(a.gems) && a.gems.length === 2 && a.gems[0] === a.gems[1] ? 'You can take two of a colour only if at least four are there.' : 'Take three gems of different colours, or two of the same.') : 'That is not a move in this game.'))
  },
  applyAction(prev, id, a) {
    const s = structuredClone(prev)
    const h = s.hands[id]!
    const name = s.names[id]
    const events: GameEvent[] = []
    if (a.type === 'return') { h.tokens[a.gem]!--; s.bank[a.gem]!++; events.push({ kind: 'move', playerId: id, text: \`\${name} returns \${a.gem === GOLD ? 'gold' : \`one \${GEMS[a.gem]}\`}\` }); wrapUp(s, events); return { state: s, events } }
    if (a.type === 'noble') { welcome(s, a.noble, events); wrapUp(s, events); return { state: s, events } }
    s.last = { playerId: id, type: a.type, gems: [], card: null, level: null, noble: null }
    if (a.type === 'take') {
      for (const g of a.gems) { s.bank[g]!--; h.tokens[g]!++ }
      s.last.gems = a.gems
      events.push({ kind: 'place', playerId: id, text: a.gems.length === 2 && a.gems[0] === a.gems[1] ? \`\${name} takes 2 of \${GEMS[a.gems[0]!]}\` : \`\${name} takes \${a.gems.map((g) => GEMS[g]).join(', ')}\` })
    } else if (a.type === 'reserve') {
      const row = s.market[a.level - 1]!
      const card = a.place < 0 ? s.decks[a.level - 1]!.shift()! : row[a.place]!
      if (a.place >= 0) refill(s, card)
      h.reserved.push(card)
      s.last.level = a.level
      s.last.card = a.place < 0 ? null : card
      if (s.bank[GOLD]) { s.bank[GOLD]!--; h.tokens[GOLD]!++; s.last.gems = [GOLD] }
      events.push({ kind: 'flip', playerId: id, text: \`\${name} reserves a level \${a.level} card\${s.last.gems.length ? ' and takes gold' : ''}\` })
    } else if (a.type === 'buy') {
      const card = CARDS[a.card]!
      price(h, card)!.forEach((n, g) => { h.tokens[g]! -= n; s.bank[g]! += n })
      if (h.reserved.includes(a.card)) h.reserved = h.reserved.filter((c) => c !== a.card)
      else refill(s, a.card)
      h.cards.push(a.card)
      s.last.card = a.card
      s.last.level = card.level
      events.push({ kind: 'match', playerId: id, text: \`\${name} buys a card with a \${GEMS[card.bonus]} bonus\${card.points ? \`, \${plural(card.points, 'point')}\` : ''}\` })
    } else events.push({ kind: 'miss', playerId: id, text: \`\${name} cannot do anything\` })
    wrapUp(s, events)
    return { state: s, events }
  },
  getPublicState: (s): Public => {
    const top = Math.max(...s.order.map((id) => pointsOf(s.hands[id]!)))
    return {
      config: s.config, order: s.order, bank: s.bank, decks: s.decks.map((d) => d.length), market: s.market, nobles: s.nobles, turn: s.turn, phase: s.phase, final: s.final, turns: s.turns, last: s.last,
      hands: Object.fromEntries(s.order.map((id) => { const h = s.hands[id]!; return [id, { tokens: h.tokens, cards: h.cards, reserved: h.reserved.map((c) => CARDS[c]!.level), nobles: h.nobles, points: pointsOf(h), bonus: bonuses(h.cards) }] })),
      tally: Object.fromEntries(s.order.map((id) => [id, plural(pointsOf(s.hands[id]!), 'point')])), progress: { label: s.final ? 'Last round' : 'Leader', text: \`\${top} of \${s.config.goal}\`, value: Math.min(1, top / s.config.goal) },
    }
  },
  getPlayerState: (s, id): Private => ({ reserved: s.hands[id]?.reserved ?? [] }),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done' && s.order.length > 1) return null
    const score = (id: string) => pointsOf(s.hands[id]!) * 100 - s.hands[id]!.cards.length
    const best = Math.max(...s.order.map(score))
    const winners = s.order.filter((id) => score(id) === best)
    const tied = winners.length === 1 && s.order.some((id) => id !== winners[0] && pointsOf(s.hands[id]!) === pointsOf(s.hands[winners[0]!]!))
    return {
      outcome: winners.length === 1 ? 'win' : 'draw', winnerIds: winners.length === 1 ? winners : [],
      reason: s.phase !== 'done' ? 'The others left' : winners.length > 1 ? 'The same points and cards' : tied ? 'Tied on points, with fewer cards' : 'The most prestige points',
      ranking: rankBy(s.order, score, (id) => \`\${plural(pointsOf(s.hands[id]!), 'point')}, \${plural(s.hands[id]!.cards.length, 'card')}\`).map((r) => ({ ...r, score: pointsOf(s.hands[r.playerId]!) })),
      stats: [{ label: 'Turns', value: String(s.turns) }, { label: 'Cards bought', value: String(sum(s.order.map((id) => s.hands[id]!.cards.length))) }, { label: 'Nobles', value: String(sum(s.order.map((id) => s.hands[id]!.nobles.length))) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    const h = s.hands[id]!
    h.tokens.forEach((n, g) => { s.bank[g]! += n })
    if (s.turn === id) {
      const next = nextAfter(s.order, id)
      if (s.final && s.order.indexOf(next) <= s.order.indexOf(id)) s.phase = 'done'
      else { s.turn = next; s.phase = 'act' }
    }
    s.order = s.order.filter((x) => x !== id)
    delete s.hands[id]
    if (s.last?.playerId === id) s.last = null
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};