var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle, type Rng } from '../../../shared/rng'
import { judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { BUILDINGS, CARDS, NAME, PRESENT, RESOURCES, SIGNS, total, value, WORTH, type Building, type Pay, type Person, type Resource } from './goods'

export const config = z.strictObject({ pile: z.union([z.literal(5), z.literal(7)]) })
export type Config = z.infer<typeof config>
export const VILLAGE = ['tool', 'hut', 'field'] as const
export type Spot = (typeof VILLAGE)[number] | 'food' | Resource | \`c\${number}\` | \`b\${number}\`
export const FIGURES = 10, START_FIGURES = 5, START_FOOD = 12, HUNGER = 10
export interface Tribe {
  figures: number
  /** Figures still to be placed this round. */
  left: number
  food: number
  goods: Pay
  /** Up to three Tool tiles, and which of them are used up this round. */
  tools: number[]
  used: boolean[]
  once: number[]
  field: number
  cards: number[]
  buildings: number[]
  score: number
}
export interface Roll { dice: number[]; of: Resource | 'food' }
export interface State extends Seats {
  config: Config
  tribes: Record<string, Tribe>
  figures: Partial<Record<Spot, { id: string; n: number }[]>>
  deck: number[]
  /** The card for one resource is first. */
  row: (number | null)[]
  piles: number[][]
  first: string
  turn: string
  phase: 'place' | 'act' | 'roll' | 'any' | 'gifts' | 'feed' | 'over'
  roll: Roll | null
  /** Dice on offer for everybody, and who still has to take one. */
  gifts: { dice: number[]; queue: string[] } | null
  hungry: string[]
  round: number
  last: { playerId: string; type: string; at?: Spot; n?: number; got?: number; roll?: Roll; extra?: number; card?: number; building?: number; points?: number; count: number } | null
  end: Record<string, Tally> | null
}
export interface Tally { signs: number; farmer: number; toolmaker: number; builder: number; shaman: number; goods: number }
export type Action =
  | { type: 'place'; at: Spot; n: number } | { type: 'use'; at: Spot } | { type: 'take'; tools: number[]; once: number[] }
  | { type: 'card' | 'build'; at: number; pay: Pay } | { type: 'leave'; at: Spot } | { type: 'any'; pay: Pay } | { type: 'gift'; die: number } | { type: 'feed'; pay: Pay } | { type: 'starve' }
export type PublicTribe = Omit<Tribe, 'cards'> & { cards: number }
export interface Public extends PanelInfo { config: Config; tribes: Record<string, PublicTribe>; figures: State['figures']; deck: number; row: State['row']; tops: (number | null)[]; pileSizes: number[]; first: string; turn: string; waiting: string; phase: State['phase']; roll: Roll | null; gifts: State['gifts']; hungry: string[]; round: number; last: State['last']; end: State['end']; shown: Record<string, number[]> | null }
export interface Private { cards: number[] }

export const isResource = (at: string): at is Resource => (RESOURCES as readonly string[]).includes(at)
const at = (s: State, spot: Spot) => s.figures[spot] ?? []
const crowd = (s: State, spot: Spot) => at(s, spot).reduce((n, f) => n + f.n, 0)
/** How many figures this player could put on a spot, from fewest to most. Null when none. */
export function room(s: State, id: string, spot: Spot): [number, number] | null {
  const left = s.tribes[id]!.left, here = at(s, spot), players = s.order.length
  if (!left || here.some((f) => f.id === id)) return null
  if (spot === 'food') return [1, left]
  if (isResource(spot)) {
    // With two players one tribe fits on each of these places, with three players two tribes.
    if (players < 4 && here.length >= players - 1) return null
    const free = 7 - crowd(s, spot)
    return free > 0 ? [1, Math.min(left, free)] : null
  }
  if (here.length) return null
  if ((VILLAGE as readonly string[]).includes(spot) && players < 4 && VILLAGE.filter((v) => at(s, v).length).length >= 2) return null
  if (spot === 'hut') return left >= 2 ? [2, 2] : null
  if (spot[0] === 'c') return s.row[Number(spot.slice(1))] == null ? null : [1, 1]
  if (spot[0] === 'b') return s.piles[Number(spot.slice(1))]?.length ? [1, 1] : null
  return [1, 1]
}
export const SPOTS: Spot[] = ['food', 'wood', 'clay', 'stone', 'gold', 'tool', 'hut', 'field', 'c0', 'c1', 'c2', 'c3', 'b0', 'b1', 'b2', 'b3']
const placings = (s: State, id: string) => SPOTS.flatMap((spot): Action[] => { const r = room(s, id, spot); return r ? Array.from({ length: r[1] - r[0] + 1 }, (_, i) => ({ type: 'place', at: spot, n: r[0] + i })) : [] })
/** All ways to choose \`n\` resources out of these. */
export function mixes(have: readonly number[], n: number): Pay[] {
  const out: Pay[] = []
  for (let a = 0; a <= Math.min(have[0]!, n); a++) for (let b = 0; b <= Math.min(have[1]!, n - a); b++) for (let c = 0; c <= Math.min(have[2]!, n - a - b); c++) { const d = n - a - b - c; if (d <= have[3]!) out.push([a, b, c, d]) }
  return out
}
export function prices(b: Building, have: readonly number[]): Pay[] {
  if (b.kind === 'fixed') return b.pay.every((n, i) => n <= have[i]!) ? [b.pay] : []
  if (b.kind === 'mix') return mixes(have, b.count).filter((p) => p.filter(Boolean).length === b.types)
  return Array.from({ length: b.most }, (_, i) => mixes(have, i + 1)).flat()
}
const subsets = <T>(l: T[]) => Array.from({ length: 2 ** l.length }, (_, m) => l.filter((_, i) => (m >> i) & 1))
const mine = (s: State, id: string) => SPOTS.filter((spot) => at(s, spot).some((f) => f.id === id))
const waiting = (s: State) => (s.phase === 'gifts' ? s.gifts!.queue[0]! : s.phase === 'feed' ? s.hungry[0]! : s.turn)
const spend = (t: Tribe, pay: Pay) => { pay.forEach((n, i) => { t.goods[i]! -= n }) }
const gain = (t: Tribe, of: Resource, n: number) => { t.goods[RESOURCES.indexOf(of)]! += n }
/** The first three tools are new tiles. After that the weakest tile gets better, up to 4. */
export function tool(t: Pick<Tribe, 'tools' | 'used'>) {
  if (t.tools.length < 3) { t.tools.push(1); t.used.push(false); return }
  const low = Math.min(...t.tools)
  if (low < 4) t.tools[t.tools.indexOf(low)] = low + 1
}
const farm = (t: Tribe) => { t.field = Math.min(10, t.field + 1) }
const missing = (t: Tribe) => Math.max(0, t.figures - t.food)

/** Different signs score their number squared. Doubles start another set. */
export function signScore(cards: readonly number[]): number {
  const count = SIGNS.map((s) => cards.filter((c) => { const e = CARDS[c]!.end; return 'sign' in e && e.sign === s }).length)
  let sum = 0
  for (let k = 1; k <= Math.max(0, ...count); k++) sum += count.filter((n) => n >= k).length ** 2
  return sum
}
export const people = (cards: readonly number[], who: Person) => cards.reduce((n, c) => { const e = CARDS[c]!.end; return n + ('person' in e && e.person === who ? e.n : 0) }, 0)
export function tally(t: Tribe): Tally {
  return { signs: signScore(t.cards), farmer: people(t.cards, 'farmer') * t.field, toolmaker: people(t.cards, 'toolmaker') * total(t.tools), builder: people(t.cards, 'builder') * t.buildings.length, shaman: people(t.cards, 'shaman') * t.figures, goods: total(t.goods) }
}
function finish(s: State) {
  s.end = Object.fromEntries(s.order.map((id) => [id, tally(s.tribes[id]!)]))
  for (const id of s.order) s.tribes[id]!.score += Object.values(s.end[id]!).reduce((a, b) => a + b, 0)
  s.phase = 'over'
}
function newRound(s: State) {
  s.first = nextAfter(s.order, s.first)
  const row = s.row.filter((c) => c !== null)
  // Not enough cards to fill the row: the game is over at once.
  if (row.length + s.deck.length < 4) return finish(s)
  while (row.length < 4) row.push(s.deck.shift()!)
  s.row = row
  s.round++
  s.figures = {}
  for (const id of s.order) { const t = s.tribes[id]!; t.left = t.figures; t.used = t.used.map(() => false) }
  s.turn = s.first
  s.phase = 'place'
}
function feed(s: State, events: GameEvent[]) {
  s.phase = 'feed'
  const from = s.order.indexOf(s.first)
  for (let i = 0; i < s.order.length; i++) {
    const id = s.order[(from + i) % s.order.length]!, t = s.tribes[id]!
    t.food += t.field
    const short = missing(t)
    if (!short) t.food -= t.figures
    else if (total(t.goods) >= short) s.hungry.push(id)
    else starve(s, id, events)
  }
  fed(s)
}
function starve(s: State, id: string, events: GameEvent[]) { const t = s.tribes[id]!; t.food = 0; t.score -= HUNGER; events.push({ kind: 'lose', playerId: id, text: \`The tribe of \${s.names[id]} goes hungry and loses \${HUNGER} points\` }) }
function fed(s: State) { if (s.hungry.length) return; if (s.piles.some((p) => !p.length)) finish(s); else newRound(s) }
/** Goes on to whoever still has something to do in this phase. */
function next(s: State, events: GameEvent[]) {
  if (s.phase === 'place') {
    const id = nextAfter(s.order, s.turn, (o) => placings(s, o).length > 0)
    if (placings(s, id).length) { s.turn = id; return }
    s.phase = 'act'
    s.turn = s.first
    if (mine(s, s.turn).length) return
  }
  if (s.phase === 'act') {
    if (mine(s, s.turn).length) return
    const after = nextAfter(s.order, s.turn, (o) => mine(s, o).length > 0)
    if (mine(s, after).length) { s.turn = after; return }
    feed(s, events)
  }
}
const lift = (s: State, id: string, spot: Spot) => { const f = at(s, spot).find((x) => x.id === id)!; s.figures[spot] = at(s, spot).filter((x) => x.id !== id); return f.n }
export const spotName = (spot: Spot) => (spot === 'food' ? 'the hunting grounds' : spot === 'wood' ? 'the forest' : spot === 'clay' ? 'the clay mound' : spot === 'stone' ? 'the quarry' : spot === 'gold' ? 'the river' : spot === 'tool' ? 'the tool maker' : spot === 'hut' ? 'the hut' : spot === 'field' ? 'the field' : spot[0] === 'c' ? 'a Civilization card' : 'a building')
const better = (s: State, a: string, b: string) => { const f = (id: string) => { const t = s.tribes[id]!; return t.field + total(t.tools) + t.figures }; return s.tribes[b]!.score - s.tribes[a]!.score || f(b) - f(a) }

export const engine: GameDefinition<State, Action, Config> = {
  id: 'ochre-valley',
  version: '1.0.0',
  title: 'Ochre Valley',
  tagline: 'Send out the tribe, roll for wood, feed them all. Plays by the rules of Stone Age.',
  description: 'Place your figures to hunt, gather, farm and craft. Spend what the dice bring you on buildings and Civilization cards, and never forget that everybody has to eat.',
  galaxy: 'The Classics',
  solarSystem: 'Modern Classics',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [60, 90],
  difficulty: 'medium',
  ageGuidance: '13+',
  mechanics: ['Worker placement', 'Dice', 'Set collection'],
  tags: ['strategy', 'history', 'family'],
  components: ['10 figures each', '28 Building tiles', '36 Civilization cards', 'Tool tiles', 'Wood, clay, stone and gold', '7 dice'],
  objective: 'Score the most points with buildings and Civilization cards.',
  credits: 'Original edition with its own cards, buildings, art and wording. Plays by the rules of Stone Age. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'Have the most points. Buildings score at once, Civilization cards at the end.' },
    { title: 'A round', body: 'Everybody places figures, then everybody uses them, then everybody feeds the tribe. The first player changes every round.' },
    { title: 'Place figures', body: 'In turn, put one or more figures on one place. You cannot add more to a place later in the round. The tool maker, the field, each card and each building take one figure. The hut takes exactly two of one player. Forest, clay mound, quarry and river take seven in all. The hunting grounds take any number.' },
    { title: 'Fewer players', body: 'With two or three players only two of tool maker, hut and field can be used in a round. In the forest, clay mound, quarry and river there is room for two players when three play, and for one when two play.' },
    { title: 'Dice', body: 'Roll one die for each figure, add Tool tiles if you like, and divide: by 2 for food, 3 for wood, 4 for clay, 5 for stone and 6 for gold. Round down.' },
    { title: 'Village', body: 'The tool maker gives you a tool. The first three are new tiles worth 1, later ones improve a tile, up to 4. Each tile works once a round. The hut gives you a new figure for good, up to ten. The field gives one more food every round, up to ten.' },
    { title: 'Buildings', body: 'Pay the resources shown and score their value: wood 3, clay 4, stone 5, gold 6. Some let you choose which resources, or how many.' },
    { title: 'Civilization cards', body: 'Pay one to four resources of your choice, as shown above the card. Take the gift at the top now and keep the card for the end. When a card shows dice for all, one die for each player is rolled and everybody takes one, starting with you.' },
    { title: 'Feed the tribe', body: 'Get one food for each step on the field track, then pay one food for each figure. You may pay missing food with resources, one for one. Otherwise lose all your food and 10 points.' },
    { title: 'The end', body: \`The game ends when the cards cannot fill the row, or after the round in which a pile of buildings runs out. There \${c.pile === 7 ? 'are seven buildings in a pile' : 'are five buildings in a pile in this shorter game'}, and one pile for each player.\` },
    { title: 'Final scoring', body: 'Different signs score their number times itself, and doubles count as a new set. Farmers count times your field track, toolmakers times the value of your tools, builders times your buildings, shamans times your figures. Each resource left scores 1. Ties go to the higher sum of field track, tools and figures.' },
  ],
  defaultConfiguration: { pile: 7 },
  configurationSchema: config,
  configurationFields: [{ key: 'pile', type: 'choice', label: 'Buildings in each pile', help: 'The rulebook uses seven. Five end the game sooner.', options: [{ value: 7, label: '7, the full game' }, { value: 5, label: '5, shorter' }] }],
  artwork: { skin: 'ochre-valley', planet: 'cratered', landscape: 'mesas', primary: '#C65A2E', secondary: '#3B2418', accent: '#F0D9A8', sky: '#7A3E22', ground: '#1F130D' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players), first = seats.order[randomInt(rng, 0, seats.order.length - 1)]!
    const deck = shuffle(rng, CARDS.map((_, i) => i)), buildings = shuffle(rng, BUILDINGS.map((_, i) => i))
    return {
      ...seats, config, tribes: Object.fromEntries(seats.order.map((id): [string, Tribe] => [id, { figures: START_FIGURES, left: START_FIGURES, food: START_FOOD, goods: [0, 0, 0, 0], tools: [], used: [], once: [], field: 0, cards: [], buildings: [], score: 0 }])),
      figures: {}, row: deck.splice(0, 4), deck, piles: seats.order.map(() => buildings.splice(0, 7).slice(0, config.pile)), first, turn: first, phase: 'place', roll: null, gifts: null, hungry: [], round: 1, last: null, end: null,
    }
  },
  getActivePlayers: (s) => (s.phase === 'over' ? [] : [waiting(s)]),
  getLegalActions(s, id) {
    if (s.phase === 'over' || waiting(s) !== id) return []
    const t = s.tribes[id]!
    switch (s.phase) {
      case 'place': return placings(s, id)
      case 'roll': return subsets(t.tools.flatMap((_, i) => (t.used[i] ? [] : [i]))).flatMap((tools) => subsets(t.once.map((_, i) => i)).map((once): Action => ({ type: 'take', tools, once })))
      case 'any': return mixes([2, 2, 2, 2], 2).map((pay) => ({ type: 'any', pay }))
      case 'gifts': return [...new Set(s.gifts!.dice)].map((die) => ({ type: 'gift', die }))
      case 'feed': return [...mixes(t.goods, missing(t)).map((pay): Action => ({ type: 'feed', pay })), { type: 'starve' }]
      case 'act': return mine(s, id).flatMap((spot): Action[] => {
        const i = Number(spot.slice(1))
        if (spot[0] === 'c' && !isResource(spot)) return [...mixes(t.goods, i + 1).map((pay): Action => ({ type: 'card', at: i, pay })), { type: 'leave', at: spot }]
        if (spot[0] === 'b') return [...prices(BUILDINGS[s.piles[i]![0]!]!, t.goods).map((pay): Action => ({ type: 'build', at: i, pay })), { type: 'leave', at: spot }]
        return [{ type: 'use', at: spot }]
      })
    }
    return []
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => {
      if (s.phase === 'place') {
        if (a.type !== 'place') return 'Place your figures first.'
        const spot = a.at as Spot
        if (!SPOTS.includes(spot)) return 'There is no such place.'
        if (at(s, spot).some((f) => f.id === id)) return 'You already have figures there.'
        const r = room(s, id, spot)
        if (!r) return 'There is no room for you there this round.'
        return spot === 'hut' ? 'The hut takes exactly two figures.' : \`You can put \${r[0] === r[1] ? r[0] : \`\${r[0]} to \${r[1]}\`} there.\`
      }
      if (s.phase === 'roll') return 'You cannot use those tools now.'
      if (s.phase === 'feed') return 'Feed your tribe first.'
      if (a.type === 'card' || a.type === 'build') return 'You cannot pay for that.'
      if (a.type === 'place') return 'All figures are placed. Use them now.'
      return 'You have no figure there.'
    })
  },
  applyAction(prev, id, a, rng: Rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const name = s.names[id]!, t = s.tribes[id]!
    const mark = (last: Omit<NonNullable<State['last']>, 'playerId' | 'count'>) => { s.last = { playerId: id, ...last, count: (s.last?.count ?? 0) + 1 } }
    const say = (kind: string, text: string) => events.push({ kind, text, playerId: id })
    const throwDice = (n: number) => Array.from({ length: n }, () => randomInt(rng, 1, 6))
    switch (a.type) {
      case 'place': s.figures[a.at] = [...at(s, a.at), { id, n: a.n }]; t.left -= a.n; mark({ type: 'place', at: a.at, n: a.n }); say('place', \`\${name} sends \${a.n} to \${spotName(a.at)}\`); break
      case 'use': {
        const n = lift(s, id, a.at)
        if (a.at === 'food' || isResource(a.at)) { s.roll = { dice: throwDice(n), of: a.at }; s.phase = 'roll'; mark({ type: 'roll', at: a.at, roll: s.roll }); say('dice', \`\${name} rolls \${s.roll.dice.join(', ')}\`); break }
        if (a.at === 'tool') tool(t)
        if (a.at === 'field') farm(t)
        if (a.at === 'hut') t.figures = Math.min(FIGURES, t.figures + 1)
        mark({ type: 'use', at: a.at })
        say('build', a.at === 'tool' ? \`\${name} makes a tool\` : a.at === 'field' ? \`\${name} works the field\` : \`The tribe of \${name} grows\`)
        break
      }
      case 'take': {
        const roll = s.roll!, extra = a.tools.reduce((n, i) => n + t.tools[i]!, 0) + a.once.reduce((n, i) => n + t.once[i]!, 0)
        for (const i of a.tools) t.used[i] = true
        t.once = t.once.filter((_, i) => !a.once.includes(i))
        const got = Math.floor((total(roll.dice) + extra) / WORTH[roll.of])
        if (roll.of === 'food') t.food += got
        else gain(t, roll.of, got)
        s.roll = null
        s.phase = 'act'
        mark({ type: 'take', roll, extra, got })
        say('draw', \`\${name} gets \${got} \${roll.of}\`)
        break
      }
      case 'card': {
        const c = s.row[a.at]!, gift = CARDS[c]!.gift
        spend(t, a.pay); lift(s, id, \`c\${a.at}\`)
        s.row[a.at] = null
        t.cards.push(c)
        mark({ type: 'card', card: c })
        say('card', \`\${name} takes a Civilization card\`)
        if (gift.kind === 'food') t.food += gift.n
        if (gift.kind === 'resource') gain(t, gift.of, gift.n)
        if (gift.kind === 'points') t.score += gift.n
        if (gift.kind === 'tool') tool(t)
        if (gift.kind === 'field') farm(t)
        if (gift.kind === 'once') t.once.push(gift.n)
        if (gift.kind === 'card' && s.deck.length) t.cards.push(s.deck.shift()!)
        if (gift.kind === 'any') s.phase = 'any'
        if (gift.kind === 'roll') { s.roll = { dice: throwDice(2), of: gift.of }; s.phase = 'roll' }
        if (gift.kind === 'all') { const from = s.order.indexOf(id); s.gifts = { dice: throwDice(s.order.length).sort((x, y) => x - y), queue: s.order.map((_, i) => s.order[(from + i) % s.order.length]!) }; s.phase = 'gifts' }
        break
      }
      case 'build': {
        const b = s.piles[a.at]!.shift()!, points = value(a.pay)
        spend(t, a.pay); lift(s, id, \`b\${a.at}\`)
        t.buildings.push(b)
        t.score += points
        mark({ type: 'build', building: b, points })
        say('build', \`\${name} builds for \${plural(points, 'point')}\`)
        break
      }
      case 'leave': lift(s, id, a.at); mark({ type: 'leave', at: a.at }); break
      case 'any': a.pay.forEach((n, i) => gain(t, RESOURCES[i]!, n)); s.phase = 'act'; break
      case 'gift': {
        const g = s.gifts!, what = PRESENT[a.die - 1]!
        g.dice.splice(g.dice.indexOf(a.die), 1)
        g.queue.shift()
        if (what === 'tool') tool(t)
        else if (what === 'field') farm(t)
        else gain(t, what, 1)
        mark({ type: 'gift', n: a.die })
        say('draw', \`\${name} takes \${what === 'tool' ? 'a tool' : what === 'field' ? 'a step on the field track' : NAME[what].toLowerCase()}\`)
        if (!g.queue.length) { s.gifts = null; s.phase = 'act' }
        break
      }
      case 'feed': spend(t, a.pay); t.food = 0; s.hungry.shift(); mark({ type: 'feed', n: total(a.pay) }); say('swap', \`\${name} trades \${plural(total(a.pay), 'resource')} for food\`); fed(s); return { state: s, events }
      case 'starve': starve(s, id, events); s.hungry.shift(); mark({ type: 'starve' }); fed(s); return { state: s, events }
    }
    next(s, events)
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, tribes: Object.fromEntries(s.order.map((id) => [id, { ...s.tribes[id]!, cards: s.tribes[id]!.cards.length }])), figures: s.figures, deck: s.deck.length, row: s.row, tops: s.piles.map((p) => p[0] ?? null), pileSizes: s.piles.map((p) => p.length), first: s.first, turn: s.turn, waiting: s.phase === 'over' ? s.turn : waiting(s), phase: s.phase, roll: s.roll, gifts: s.gifts, hungry: s.hungry, round: s.round, last: s.last, end: s.end, shown: s.end ? Object.fromEntries(s.order.map((id) => [id, s.tribes[id]!.cards])) : null,
    tally: Object.fromEntries(s.order.map((id) => [id, \`\${s.tribes[id]!.score} pts\`])), progress: { label: 'Round', text: String(s.round), value: 1 - Math.min(...s.piles.map((p) => p.length)) / s.config.pile },
  }),
  getPlayerState: (s, id): Private => ({ cards: s.tribes[id]?.cards ?? [] }),
  getGameResult(s): GameResult | null {
    if (!s.end) return null
    const sorted = [...s.order].sort((x, y) => better(s, x, y)), winners = s.order.filter((id) => better(s, sorted[0]!, id) === 0)
    const place = (id: string) => 1 + s.order.filter((o) => better(s, id, o) > 0).length
    const most = (f: (t: Tribe) => number) => Math.max(...s.order.map((id) => f(s.tribes[id]!)))
    return {
      outcome: winners.length > 1 ? 'draw' : 'win', winnerIds: winners.length > 1 ? [] : winners, reason: \`Best score: \${plural(s.tribes[sorted[0]!]!.score, 'point')}\`,
      ranking: rankBy(s.order, (id) => s.tribes[id]!.score, (id) => \`\${plural(s.tribes[id]!.score, 'point')}, \${plural(s.tribes[id]!.buildings.length, 'building')}, \${plural(s.tribes[id]!.cards.length, 'card')}\`).map((r) => ({ ...r, rank: place(r.playerId) })).sort((x, y) => x.rank - y.rank),
      stats: [{ label: 'Rounds', value: String(s.round) }, { label: 'Biggest tribe', value: \`\${most((t) => t.figures)} figures\` }, { label: 'Best field', value: \`Step \${most((t) => t.field)}\` }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (s.phase === 'over' || !s.order.includes(id)) return { state: s, events: [] }
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    const acting = s.turn === id, after = nextAfter(s.order, id)
    for (const spot of SPOTS) if (s.figures[spot]) s.figures[spot] = at(s, spot).filter((f) => f.id !== id)
    if (s.first === id) s.first = after
    s.order = s.order.filter((x) => x !== id)
    s.hungry = s.hungry.filter((x) => x !== id)
    if (s.last?.playerId === id) s.last = null
    if (s.order.length < 2) { finish(s); return { state: s, events } }
    if (s.gifts) { s.gifts.queue = s.gifts.queue.filter((x) => x !== id); if (!s.gifts.queue.length) { s.gifts = null; s.phase = 'act' } }
    if (acting && (s.phase === 'roll' || s.phase === 'any')) { s.roll = null; s.phase = 'act' }
    if (s.phase === 'feed') { fed(s); return { state: s, events } }
    if (acting) {
      s.turn = after
      // The next one may have nothing to do either.
      if (s.phase === 'place' ? !placings(s, after).length : s.phase === 'act' && !mine(s, after).length) next(s, events)
    }
    return { state: s, events }
  },
}

`;export{e as default};