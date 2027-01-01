var e=`import { z } from 'zod'
import { type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { shuffle, type Rng } from '../../../shared/rng'
import { judge, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { BATH, CARDS, CITIES, CRAFT, GUILDS, RAW, SCIENCES, type Card, type Hue, type Res, type Science, type Stage } from './cards'

export const TURNS = 6
export const DISCARD = 3
/** The third city in a game for two. */
export const FREE = 'free'
export const VICTORY = [1, 3, 5] as const

export const config = z.strictObject({ sides: z.enum(['A', 'B', 'mixed']), pick: z.boolean() })
export type Config = z.infer<typeof config>
export interface Built {
  city: number; side: 'A' | 'B'
  /** Stages of the Wonder that are done. */
  stages: number
  cards: number[]
  coins: number
  wins: number[]
  defeats: number
  /** The last Age in which the free building was used. */
  freed: number
}
export type Action =
  | { type: 'city'; city: number; side: 'A' | 'B' } | { type: 'build' | 'wonder'; card: number; left: number; right: number } | { type: 'free' | 'sell' | 'dig'; card: number } | { type: 'skip' }
export interface Shown { type: 'build' | 'wonder' | 'free' | 'sell' | 'dig' | 'skip'; card: number | null; left: number; right: number; got: number }
export interface State extends Seats {
  config: Config
  /** All cities clockwise. The left neighbour is the next one. */
  ring: string[]
  gone: string[]
  cities: Record<string, Built>
  phase: 'city' | 'play' | 'extra' | 'dig' | 'done'
  age: 1 | 2 | 3
  turn: number
  hands: Record<string, number[]>
  decks: number[][]
  chosen: Record<string, Action | undefined>
  discard: number[]
  digs: string[]
  extra: 'due' | 'done'
  dumped: boolean
  /** Two players: the Free City's own cards, and who plays them this turn. */
  pile: number[]
  holder: string | null
  shown: Record<string, Shown>
  war: { age: number; n: number; results: { a: string; b: string; sa: number; sb: number }[] } | null
  n: number
}
export interface Score { war: number; coins: number; wonder: number; blue: number; green: number; yellow: number; purple: number; total: number }
export interface Public extends PanelInfo {
  config: Config; ring: string[]; cities: Record<string, Built>; phase: State['phase']; age: number; turn: number; chosen: string[]; active: string[]; discard: number; digger: string | null; holder: string | null; pile: number
  shown: State['shown']; war: State['war']; shields: Record<string, number>; scores: Record<string, Score> | null; free: { city: number; side: string }[] | null; n: number
}
export interface Private { city: string; hand: { card: number; options: Option[]; chain: string | null; has: boolean }[]; wonder: Option[]; free: boolean; dig: number[] | null }
export interface Option { left: number; right: number }

export const cityName = (s: { cities: Record<string, Built> }, id: string) => CITIES[s.cities[id]!.city]!.city
export const stagesOf = (b: Built): readonly Stage[] => CITIES[b.city]!.sides[b.side]
const doneStages = (b: Built) => stagesOf(b).slice(0, b.stages)
const has = (b: Built, name: string) => b.cards.some((k) => CARDS[k]!.name === name)
const beside = (s: Pick<State, 'ring'>, id: string, step: 1 | -1) => s.ring[(s.ring.indexOf(id) + step + s.ring.length) % s.ring.length]!
export const leftOf = (s: Pick<State, 'ring'>, id: string) => beside(s, id, 1)
export const rightOf = (s: Pick<State, 'ring'>, id: string) => beside(s, id, -1)
const around = (s: Pick<State, 'ring'>, id: string) => [leftOf(s, id), rightOf(s, id)]
export const shieldsOf = (b: Built) => b.cards.reduce((n, k) => n + (CARDS[k]!.shields ?? 0), 0) + doneStages(b).reduce((n, x) => n + (x.shields ?? 0), 0)

/* ---- Paying ---- */
/** What a city makes: each entry is one unit, any one of the letters in it. */
function makers(b: Built, forSale: boolean): string[] {
  const out: string[] = [CITIES[b.city]!.makes]
  for (const k of b.cards) { const x = CARDS[k]!; if (!x.makes || (forSale && x.hue === 'yellow')) continue; if (x.or) out.push(x.makes); else out.push(...x.makes) }
  if (!forSale) for (const x of doneStages(b)) if (x.makes) out.push(x.makes)
  return out
}
type Need = Partial<Record<Res, number>>
const LETTERS: readonly Res[] = [...RAW, ...CRAFT]
const keyOf = (n: Need) => LETTERS.map((r) => n[r] ?? 0).join('')
/** Every way the choosing producers can help, as what is still needed after them. */
function helped(need: Need, units: string[]): Need[] {
  let all = new Map([[keyOf(need), need]])
  for (const u of units) {
    const next = new Map(all)
    for (const n of all.values()) for (const r of u as Iterable<string> as Iterable<Res>) if (n[r]) { const m = { ...n, [r]: n[r]! - 1 }; next.set(keyOf(m), m) }
    all = next
  }
  return [...all.values()]
}
const count = (n: Need) => LETTERS.reduce((a, r) => a + (n[r] ?? 0), 0)
/** The ways to pay for a cost, none of them worse than another: coins to the left and to the right neighbour. */
export function waysToPay(s: Pick<State, 'ring' | 'cities'>, id: string, cost: string, coin = 0): Option[] {
  const b = s.cities[id]!
  const need: Need = {}
  for (const r of cost as Iterable<string> as Iterable<Res>) need[r] = (need[r] ?? 0) + 1
  const sorted = (units: string[]) => [...units].sort((x, y) => x.length - y.length)
  const rest = helped(need, sorted(makers(b, false)))
  if (rest.some((n) => !count(n))) return coin <= b.coins ? [{ left: 0, right: 0 }] : []
  const deals = [...b.cards.flatMap((k) => CARDS[k]!.deal ?? []), ...(doneStages(b).some((x) => x.does === 'deal') ? [{ side: 'both', what: 'raw' } as const] : [])]
  const price = (r: Res, side: 'left' | 'right') => (deals.some((d) => (d.side === side || d.side === 'both') && (d.what === 'raw') === (RAW as readonly string[]).includes(r)) ? 1 : 2)
  const shop = { left: sorted(makers(s.cities[leftOf(s, id)]!, true)), right: sorted(makers(s.cities[rightOf(s, id)]!, true)) }
  const found = new Map<string, Option>()
  // Only the smallest leftovers matter: buying more never helps.
  const least = rest.filter((n) => !rest.some((m) => m !== n && LETTERS.every((r) => (m[r] ?? 0) <= (n[r] ?? 0)) && count(m) < count(n)))
  for (const n of least) for (const after of helped(n, shop.left)) {
    const left = LETTERS.reduce((a, r) => a + ((n[r] ?? 0) - (after[r] ?? 0)) * price(r, 'left'), 0)
    if (left + coin > b.coins) continue
    if (!helped(after, shop.right).some((x) => !count(x))) continue
    const right = LETTERS.reduce((a, r) => a + (after[r] ?? 0) * price(r, 'right'), 0)
    if (left + right + coin <= b.coins) found.set(\`\${left},\${right}\`, { left, right })
  }
  const all = [...found.values()]
  return all.filter((x) => !all.some((y) => y !== x && y.left <= x.left && y.right <= x.right)).sort((x, y) => x.left + x.right - y.left - y.right || x.left - y.left)
}
export const chainFor = (b: Built, x: Card) => x.chain?.find((name) => has(b, name)) ?? null
function waysToBuild(s: State, id: string, card: number): Option[] {
  const b = s.cities[id]!, x = CARDS[card]!
  if (has(b, x.name)) return []
  return chainFor(b, x) ? [{ left: 0, right: 0 }] : waysToPay(s, id, x.cost ?? '', x.coin ?? 0)
}
const waysToStage = (s: State, id: string) => { const next = stagesOf(s.cities[id]!)[s.cities[id]!.stages]; return next ? waysToPay(s, id, next.cost) : [] }
const canFree = (s: State, id: string) => { const b = s.cities[id]!; return doneStages(b).some((x) => x.does === 'free') && b.freed < s.age }

/* ---- Counting ---- */
const amount = (s: Pick<State, 'cities'>, id: string, what: Hue | 'stage' | 'defeat') => { const b = s.cities[id]!; return what === 'stage' ? b.stages : what === 'defeat' ? b.defeats : b.cards.filter((k) => CARDS[k]!.hue === what).length }
export function sciencePoints(have: Record<Science, number>, wild: number): number {
  if (wild) return Math.max(...SCIENCES.map((x) => sciencePoints({ ...have, [x]: have[x] + 1 }, wild - 1)))
  const n = SCIENCES.map((x) => have[x])
  return n.reduce((a, x) => a + x * x, 0) + 7 * Math.min(...n)
}
export function scoreOf(s: Pick<State, 'ring' | 'cities'>, id: string): Score {
  const b = s.cities[id]!
  const symbols = { compass: 0, gear: 0, tablet: 0 }
  for (const k of b.cards) if (CARDS[k]!.science) symbols[CARDS[k]!.science!]++
  const wild = b.cards.filter((k) => CARDS[k]!.guild === 'science').length + doneStages(b).filter((x) => x.science).length
  const worth = (k: number) => { const g = CARDS[k]!.guild!; return g === 'science' ? 0 : [...(g.mine ? [id] : []), ...(g.around ? around(s, id) : [])].reduce((n, c) => n + g.per.reduce((m, w) => m + amount(s, c, w), 0), 0) * g.points }
  const purple = b.cards.filter((k) => CARDS[k]!.hue === 'purple').reduce((n, k) => n + worth(k), 0)
  const base: Score = {
    war: b.wins.reduce((n, w) => n + w, 0) - b.defeats, coins: Math.floor(b.coins / 3), wonder: doneStages(b).reduce((n, x) => n + (x.points ?? 0), 0),
    blue: b.cards.reduce((n, k) => n + (CARDS[k]!.points ?? 0), 0), green: sciencePoints(symbols, wild),
    yellow: b.cards.reduce((n, k) => { const p = CARDS[k]!.pays; return n + (p?.points ? p.points * amount(s, id, p.per) : 0) }, 0), purple, total: 0,
  }
  const sum = (x: Score) => ({ ...x, total: x.war + x.coins + x.wonder + x.blue + x.green + x.yellow + x.purple })
  if (!doneStages(b).some((x) => x.does === 'copy')) return sum(base)
  // The copied Guild is whichever is worth most.
  const guilds = [...new Set(around(s, id).flatMap((o) => s.cities[o]!.cards.filter((k) => CARDS[k]!.hue === 'purple')))]
  return guilds.map((k) => sum(CARDS[k]!.guild === 'science' ? { ...base, green: sciencePoints(symbols, wild + 1) } : { ...base, purple: purple + worth(k) })).reduce((x, y) => (y.total > x.total ? y : x), sum(base))
}

/* ---- Playing ---- */
type Say = (kind: string, text: string, id?: string) => void
const cityTitle = (s: State, id: string) => (id === FREE ? 'The Free City' : s.names[id]!)
/** The city a player decides for right now. Whoever holds the Free City card first plays their own card. */
const focus = (s: State, id: string): string => (s.phase === 'dig' ? s.digs[0]! : s.phase === 'play' && s.chosen[id] && s.holder === id ? FREE : id)
const ruler = (s: State, city: string) => (city === FREE ? s.holder! : city)
const digOptions = (s: State, city: string) => [...new Set(s.discard)].filter((k) => !has(s.cities[city]!, CARDS[k]!.name)).sort((a, b) => a - b)
const bathCity = (s: State) => s.order.find((id) => s.hands[id]!.length && doneStages(s.cities[id]!).some((x) => x.does === 'last'))

export function makeDecks(players: number, rng: Rng): number[][] {
  const n = Math.max(3, players)
  const guilds = shuffle(rng, GUILDS).slice(0, n + 2)
  return [1, 2, 3].map((age) => shuffle(rng, [...CARDS.flatMap((x, k) => (x.age === age ? x.from.filter((f) => f <= n).map(() => k) : [])), ...(age === 3 ? guilds : [])]))
}
function deal(s: State) {
  const deck = s.decks[s.age - 1]!
  for (const id of s.ring) if (id !== FREE) s.hands[id] = deck.splice(0, 7)
  s.pile = s.holder ? deck.splice(0, 7) : []
  s.turn = 1; s.extra = 'due'; s.dumped = false; s.chosen = {}; s.phase = 'play'
  // The Free City card starts on its left in Ages I and III, on its right in Age II.
  if (s.holder) { s.holder = s.age === 2 ? rightOf(s, FREE) : leftOf(s, FREE); s.hands[s.holder]!.push(s.pile.pop()!) }
}
/** Players who left keep their city, which throws a card away each turn. */
const autopilot = (s: State) => { for (const id of s.gone) if (s.phase === 'play' && s.hands[id]?.length) s.chosen[id] = { type: 'sell', card: s.hands[id]![0]! } }

function place(s: State, city: string, a: Action, later: (() => void)[]) {
  const b = s.cities[city]!
  const got: Shown = { type: a.type as Shown['type'], card: null, left: 0, right: 0, got: 0 }
  s.shown[city] = got
  const earn = (n: number) => { b.coins += n; got.got += n }
  if (a.type === 'sell') { s.discard.push(a.card); later.push(() => earn(DISCARD)); return }
  if (a.type === 'build' || a.type === 'wonder') {
    got.left = a.left; got.right = a.right
    b.coins -= a.left + a.right
    later.push(() => { s.cities[leftOf(s, city)]!.coins += a.left; s.cities[rightOf(s, city)]!.coins += a.right })
  }
  if (a.type === 'wonder') {
    const x = stagesOf(b)[b.stages]!
    b.stages++
    if (x.coins) later.push(() => earn(x.coins!))
    if (x.does === 'dig') s.digs.push(city)
    return
  }
  if (a.type !== 'build' && a.type !== 'free' && a.type !== 'dig') return
  const x = CARDS[a.card]!
  got.card = a.card
  if (a.type === 'build' && !chainFor(b, x)) b.coins -= x.coin ?? 0
  if (a.type === 'free') b.freed = s.age
  b.cards.push(a.card)
  // Coins are counted when every card of this turn is on the table.
  if (x.coins) later.push(() => earn(x.coins!))
  if (x.pays) later.push(() => earn(x.pays!.each * [city, ...(x.pays!.around ? around(s, city) : [])].reduce((n, c) => n + amount(s, c, x.pays!.per), 0)))
}
const tell = (s: State, city: string, say: Say) => {
  const x = s.shown[city]!, who = cityTitle(s, city)
  if (x.card !== null) say(x.type === 'dig' ? 'match' : 'place', \`\${who} builds \${CARDS[x.card]!.name}\${x.type === 'free' ? ' for free' : x.type === 'dig' ? ' from the discard pile' : ''}\`, city === FREE ? undefined : city)
  else if (x.type === 'wonder') say('match', \`\${who} builds stage \${s.cities[city]!.stages} of \${CITIES[s.cities[city]!.city]!.wonder}\`, city === FREE ? undefined : city)
  else if (x.type === 'sell') say('coin', \`\${who} discards a card for \${DISCARD} coins\`, city === FREE ? undefined : city)
}
/** Everybody has chosen: turn the cards over. */
function reveal(s: State, say: Say) {
  const later: (() => void)[] = []
  s.shown = {}
  for (const city of s.ring) {
    const a = s.chosen[city]
    if (!a || !('card' in a)) continue
    const hand = s.hands[ruler(s, city)]!
    hand.splice(hand.indexOf(a.card), 1)
    place(s, city, a, later)
  }
  for (const f of later) f()
  for (const city of s.ring) if (s.shown[city]) tell(s, city, say)
  s.chosen = {}
  s.n++
  carryOn(s, say)
}
/** Whatever happens between two turns, until somebody has to decide. */
function carryOn(s: State, say: Say) {
  const last = s.turn === TURNS
  if (last && s.extra === 'due') { s.extra = 'done'; if (bathCity(s)) { s.phase = 'extra'; return } }
  if (last && !s.dumped) { for (const id of Object.keys(s.hands)) { s.discard.push(...s.hands[id]!); s.hands[id] = [] } s.discard.push(...s.pile); s.pile = []; s.dumped = true }
  while (s.digs.length) {
    if (!s.gone.includes(s.digs[0]!) && digOptions(s, s.digs[0]!).length) { s.phase = 'dig'; return }
    s.digs.shift()
  }
  if (!last) {
    const step = s.age === 2 ? rightOf : leftOf
    const old = s.hands
    s.hands = {}
    if (s.holder) { const [a, b] = s.order as [string, string]; s.hands = { [a]: old[b]!, [b]: old[a]! }; s.holder = s.holder === a ? b : a; s.hands[s.holder]!.push(s.pile.pop()!) }
    else for (const id of s.ring) s.hands[step(s, id)] = old[id]!
    s.turn++
    s.phase = 'play'
    return
  }
  war(s, say)
  if (s.age === 3) { s.phase = 'done'; say('win', 'The third Age is over. Count your points.'); return }
  s.age++
  deal(s)
  say('start', \`Age \${'I'.repeat(s.age)} begins\`)
}
function war(s: State, say: Say) {
  const worth = VICTORY[s.age - 1]!
  const results = s.ring.map((a, i) => { const b = s.ring[(i + 1) % s.ring.length]!; return { a, b, sa: shieldsOf(s.cities[a]!), sb: shieldsOf(s.cities[b]!) } })
  for (const { a, b, sa, sb } of results) if (sa !== sb) { const [won, lost] = sa > sb ? [a, b] : [b, a]; s.cities[won]!.wins.push(worth); s.cities[lost]!.defeats++ }
  s.war = { age: s.age, n: s.n, results }
  say('capture', \`Age \${'I'.repeat(s.age)} ends: neighbours compare shields for \${worth} point\${worth > 1 ? 's' : ''}\`)
}
const fresh = (city: number, side: 'A' | 'B'): Built => ({ city, side, stages: 0, cards: [], coins: 3, wins: [], defeats: 0, freed: 0 })

export const engine: GameDefinition<State, Action, Config> = {
  id: 'keystone',
  version: '1.0.0',
  title: 'Keystone',
  tagline: 'Seven cities, three Ages, one Wonder each. Plays by the rules of 7 Wonders.',
  description: 'Lead one of seven great cities. Pick a card, pass the rest on, and turn your plans into workshops, markets, armies, libraries and, stone by stone, a Wonder of the world. Everybody plays at the same time.',
  galaxy: 'Family Games',
  solarSystem: 'Card Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 7,
  engineLimits: { min: 2, max: 7 },
  estimatedDuration: [30, 45],
  difficulty: 'medium',
  ageGuidance: '10+',
  mechanics: ['Card drafting', 'City building', 'Simultaneous play'],
  tags: ['strategy', 'cards', 'secret hand', 'big group'],
  components: ['7 cities with two sides', '148 cards in three Ages', 'Coins', 'Conflict tokens'],
  objective: 'Lead the city with the most victory points after three Ages.',
  credits: 'Original edition with its own cities, card names, art and wording. Plays by the rules of 7 Wonders. Unofficial. Not connected with the publisher.',
  simultaneous: true,
  rules: () => [
    { title: 'Goal', body: 'Have the most victory points after three Ages. They come from wars, coins, your Wonder and buildings of every colour.' },
    { title: 'Setup', body: 'Everybody gets a city and 3 coins. Your city makes one resource and has a Wonder with two to four stages.' },
    { title: 'A turn', body: 'Everybody gets seven cards at the start of an Age. Choose one in secret and play it. All cards are turned over at the same time. The rest of your hand goes to your neighbour: to the left in Ages I and III, to the right in Age II.' },
    { title: 'What to do with your card', body: \`Build it, or use it face down to build the next stage of your Wonder, or discard it for \${DISCARD} coins. If you can do neither of the first two, you must discard.\` },
    { title: 'Building', body: 'You need the resources on the card. They are never used up: what your city makes, it makes every turn. Some cards cost a coin or nothing. You can never have two buildings with the same name.' },
    { title: 'Buying from neighbours', body: 'For a missing resource, pay 2 coins to a neighbour whose city, brown or grey cards make it. They cannot refuse and still have it for themselves. Resources from yellow cards and Wonder stages are not for sale. Coins you receive this turn can be spent from the next turn on.' },
    { title: 'Free buildings', body: 'Many buildings in Ages II and III name an earlier one. If you have it, the new one is free.' },
    { title: 'Your Wonder', body: 'Stages are built in order, for the price on your board. You do not have to finish it, or even start.' },
    { title: 'Colours', body: 'Brown and grey make resources. Blue gives points. Yellow brings coins and better trade. Red gives shields. Green gives science. Purple Guilds, in Age III, give points for what you and your neighbours have.' },
    { title: 'Last turn of an Age', body: 'You get two cards. Play one, the other is discarded without coins.' },
    { title: 'War', body: 'After each Age, compare shields with each neighbour. With more, you get a Victory token: 1 point in Age I, 3 in Age II, 5 in Age III. With fewer, you get a Defeat token: minus 1 point. Nothing happens when they are equal.' },
    { title: 'Science', body: 'For each symbol, score the number you have times itself: 1, 4, 9, 16. Every set of three different symbols is worth 7 more. Symbols of your choice are picked for you in the best way.' },
    { title: 'Counting', body: 'Add up: Conflict tokens, 1 point for every 3 coins, your Wonder, blue, green, yellow and purple cards. If tied, the most coins win.' },
    { title: 'Two players', body: 'A third city, the Free City, sits between you. You take turns to play for it. Whoever holds it draws an extra card and plays one card for their own city and then one for the Free City, which must build if it can. Its Wonder may help or hurt you, but it cannot win.' },
  ],
  defaultConfiguration: { sides: 'A', pick: false },
  configurationSchema: config,
  configurationFields: [
    { key: 'sides', type: 'choice', label: 'Wonder boards', help: 'Side A is simpler and best for a first game. Side B has odder powers.', options: [{ value: 'A', label: 'Side A' }, { value: 'B', label: 'Side B' }, { value: 'mixed', label: 'A or B by chance' }] },
    { key: 'pick', type: 'boolean', label: 'Choose your city', help: 'Players pick a city and a side in turn, instead of getting one at random.' },
  ],
  artwork: { skin: 'keystone', planet: 'banded', landscape: 'mesas', primary: '#D9A441', secondary: '#1F4E79', accent: '#F4EDE0', sky: '#12304C', ground: '#0B1E31' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const { order } = seats
    const two = order.length === 2
    const ring = two ? [order[0]!, FREE, order[1]!] : [...order]
    const side = () => (config.sides === 'mixed' ? (rng.next() < 0.5 ? 'A' : 'B') : config.sides)
    const boards = shuffle(rng, CITIES.map((_, i) => i)).map((city) => ({ city, side: side() as 'A' | 'B' }))
    // The Free City has no hand of its own, so the board about its last card would do nothing.
    if (two) { const i = boards.findIndex((x) => x.city !== BATH); boards.push(boards.splice(i, 1)[0]!) }
    const cities: Record<string, Built> = {}
    if (two) { const x = boards.pop()!; cities[FREE] = fresh(x.city, x.side) }
    if (!config.pick) for (const id of order) { const x = boards.pop()!; cities[id] = fresh(x.city, x.side) }
    const s: State = {
      ...seats, config, ring, gone: [], cities, phase: 'city', age: 1, turn: 1, hands: Object.fromEntries(order.map((id) => [id, []])), decks: makeDecks(order.length, rng), chosen: {}, discard: [], digs: [], extra: 'due', dumped: false,
      pile: [], holder: two ? order[0]! : null, shown: {}, war: null, n: 0,
    }
    if (!config.pick) deal(s)
    return s
  },
  getActivePlayers(s) {
    if (s.phase === 'done' || s.order.length < 2) return []
    if (s.phase === 'city') return s.order.filter((id) => !s.cities[id]).slice(0, 1)
    if (s.phase === 'extra') return [bathCity(s)!]
    if (s.phase === 'dig') return [ruler(s, s.digs[0]!)]
    return s.order.filter((id) => !s.chosen[id] || (s.holder === id && !s.chosen[FREE]))
  },
  getLegalActions(s, id): Action[] {
    if (!this.getActivePlayers(s).includes(id)) return []
    if (s.phase === 'city') { const taken = Object.values(s.cities).map((b) => b.city); return CITIES.flatMap((_, city) => (taken.includes(city) ? [] : (['A', 'B'] as const).map((side): Action => ({ type: 'city', city, side })))) }
    const city = focus(s, id)
    if (s.phase === 'dig') return [...digOptions(s, city).map((card): Action => ({ type: 'dig', card })), { type: 'skip' }]
    const used = city === FREE ? s.chosen[id] : undefined
    const hand = [...s.hands[id]!]
    if (used && 'card' in used) hand.splice(hand.indexOf(used.card), 1)
    const cards = [...new Set(hand)]
    const stage = waysToStage(s, city)
    const free = canFree(s, city)
    const plays = cards.flatMap((card): Action[] => [
      ...waysToBuild(s, city, card).map((o): Action => ({ type: 'build', card, ...o })), ...stage.map((o): Action => ({ type: 'wonder', card, ...o })),
      ...(free && !has(s.cities[city]!, CARDS[card]!.name) ? [{ type: 'free', card } as Action] : []),
    ])
    // The Free City may only throw a card away when it can do nothing else.
    return city === FREE && plays.length ? plays : [...plays, ...cards.map((card): Action => ({ type: 'sell', card }))]
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => (a.type === 'build' && typeof a.card === 'number' && CARDS[a.card] && s.cities[focus(s, id)] ? (has(s.cities[focus(s, id)]!, CARDS[a.card]!.name) ? 'That city already has this building.' : 'You cannot pay for that.') : a.type === 'sell' && focus(s, id) === FREE ? 'The Free City must build if it can.' : 'That is not possible now.'))
  },
  applyAction(prev, id, action) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const say: Say = (kind, text, playerId) => events.push({ kind, text, ...(playerId ? { playerId } : {}) })
    if (action.type === 'city') {
      s.cities[id] = fresh(action.city, action.side)
      say('match', \`\${s.names[id]} leads \${CITIES[action.city]!.city}, side \${action.side}\`, id)
      if (s.order.every((o) => s.cities[o])) { deal(s); say('start', 'Age I begins') }
      return { state: s, events }
    }
    if (s.phase === 'play') {
      s.chosen[focus(s, id)] = action
      autopilot(s)
      if (!this.getActivePlayers(s).length) reveal(s, say)
      return { state: s, events }
    }
    const city = s.phase === 'dig' ? s.digs.shift()! : id
    const later: (() => void)[] = []
    s.shown = {}
    if ('card' in action) (s.phase === 'dig' ? s.discard : s.hands[id]!).splice((s.phase === 'dig' ? s.discard : s.hands[id]!).indexOf(action.card), 1)
    place(s, city, action, later)
    for (const f of later) f()
    tell(s, city, say)
    s.n++
    carryOn(s, say)
    return { state: s, events }
  },
  getPublicState(s): Public {
    const known = s.ring.every((id) => s.cities[id])
    const taken = Object.values(s.cities).map((b) => b.city)
    return {
      config: s.config, order: s.order, ring: s.ring, cities: s.cities, phase: s.phase, age: s.age, turn: s.turn, chosen: s.order.filter((id) => !this.getActivePlayers(s).includes(id)), active: this.getActivePlayers(s), discard: s.discard.length, digger: s.phase === 'dig' ? s.digs[0]! : null, holder: s.holder, pile: s.pile.length,
      shown: s.shown, war: s.war, shields: Object.fromEntries(Object.entries(s.cities).map(([id, b]) => [id, shieldsOf(b)])), scores: s.phase === 'done' && known ? Object.fromEntries(s.ring.map((id) => [id, scoreOf(s, id)])) : null, n: s.n,
      free: s.phase === 'city' ? CITIES.flatMap((_, city) => (taken.includes(city) ? [] : (['A', 'B'] as const).map((side) => ({ city, side })))) : null,
      tally: Object.fromEntries(s.order.map((id) => [id, s.phase === 'done' && known ? \`\${scoreOf(s, id).total} points\` : s.cities[id] ? \`\${s.cities[id]!.coins} coins\` : ''])),
      progress: { label: \`Age \${'I'.repeat(s.age)}\`, text: \`Turn \${s.turn} of \${TURNS}\`, value: ((s.age - 1) * TURNS + s.turn - 1) / (3 * TURNS) },
    }
  },
  getPlayerState(s, id): Private {
    const active = this.getActivePlayers(s).includes(id)
    const city = s.phase === 'city' || !active ? id : focus(s, id)
    const b = s.cities[city]
    const used = city === FREE ? s.chosen[id] : undefined
    const hand = [...(s.hands[id] ?? [])]
    if (used && 'card' in used) hand.splice(hand.indexOf(used.card), 1)
    const show = b && s.phase !== 'done' && s.phase !== 'dig'
    return {
      city, hand: show ? hand.map((card) => ({ card, options: waysToBuild(s, city, card), chain: chainFor(b, CARDS[card]!), has: has(b, CARDS[card]!.name) })) : [],
      wonder: show ? waysToStage(s, city) : [], free: b ? canFree(s, city) : false, dig: s.phase === 'dig' && active ? digOptions(s, city) : null,
    }
  },
  getGameResult(s): GameResult | null {
    if (s.order.length === 1) return { outcome: 'win', winnerIds: [s.order[0]!], reason: 'Everybody else left', ranking: [{ playerId: s.order[0]!, rank: 1, score: null, detail: '' }], stats: [] }
    if (s.phase !== 'done') return null
    const scores = Object.fromEntries(s.order.map((id) => [id, scoreOf(s, id)]))
    // Coins break ties: they can never be worth a whole point here.
    const exact = (id: string) => scores[id]!.total + s.cities[id]!.coins / 10_000
    const best = Math.max(...s.order.map(exact))
    const winnerIds = s.order.filter((id) => exact(id) === best)
    return {
      outcome: 'win', winnerIds, reason: \`Best score: \${scores[winnerIds[0]!]!.total} points\`,
      ranking: rankBy(s.order, exact, (id) => { const x = scores[id]!; return \`Cards \${x.blue + x.green + x.yellow + x.purple}, Wonder \${x.wonder}, war \${x.war}, coins \${x.coins}\` }).map((r) => ({ ...r, score: scores[r.playerId]!.total })),
      stats: [{ label: 'Wonders finished', value: \`\${s.order.filter((id) => s.cities[id]!.stages === stagesOf(s.cities[id]!).length).length}\` }, { label: 'Most shields', value: \`\${Math.max(...s.order.map((id) => shieldsOf(s.cities[id]!)))}\` }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events }
    const say: Say = (kind, text, playerId) => events.push({ kind, text, ...(playerId ? { playerId } : {}) })
    say('left', \`\${s.names[id]} left the game\`, id)
    s.order = s.order.filter((o) => o !== id)
    if (s.order.length < 2) return { state: s, events }
    if (s.phase === 'city') {
      // Somebody has to stand between the neighbours, so the city stays, without a leader.
      s.gone.push(id)
      s.cities[id] ??= fresh(CITIES.findIndex((_, i) => !Object.values(s.cities).some((b) => b.city === i)), 'A')
      if (s.order.every((o) => s.cities[o])) deal(s)
      return { state: s, events }
    }
    s.gone.push(id)
    if (s.phase === 'extra') { if (!bathCity(s)) carryOn(s, say) } else if (s.phase === 'dig') { if (s.digs[0] === id) carryOn(s, say) } else { autopilot(s); if (!this.getActivePlayers(s).length) reveal(s, say) }
    return { state: s, events }
  },
}
`;export{e as default};