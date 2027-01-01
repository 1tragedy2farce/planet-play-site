var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle, type Rng } from '../../../shared/rng'
import { judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

export const config = z.strictObject({ spaces: z.union([z.literal(12), z.literal(16), z.literal(20)]) })
export type Config = z.infer<typeof config>
export const CAMELS = ['blue', 'green', 'orange', 'yellow', 'white'] as const
export type Camel = 0 | 1 | 2 | 3 | 4
const ALL: Camel[] = [0, 1, 2, 3, 4]
export const camelName = (c: Camel) => \`\${CAMELS[c]![0]!.toUpperCase()}\${CAMELS[c]!.slice(1)}\`
/** Leg Betting tiles of each camel, best on top. */
export const TILES = [5, 3, 2]
export const PRIZES = [8, 5, 3, 2, 1]
export interface Tile { camel: Camel; value: number }
export interface Desert { owner: string; oasis: boolean }
export interface Bet { playerId: string; camel: Camel }
export interface Gain { tiles: { camel: Camel; value: number; pays: number }[]; pyramid: number; total: number }
export interface Leg { first: Camel; second: Camel; gains: Record<string, Gain> }
export interface State extends Seats {
  config: Config
  /** Camels on each space, from the bottom up. Space 1 is \`track[1]\`. The finish line lies behind the last space. */
  track: Camel[][]
  /** Dice still in the Pyramid, and those on the tents with what they showed. */
  dice: Camel[]
  rolled: { camel: Camel; n: number }[]
  tiles: number[][]
  held: Record<string, Tile[]>
  pyramid: Record<string, number>
  desert: Record<number, Desert>
  money: Record<string, number>
  /** Race Betting cards still in hand. */
  cards: Record<string, Camel[]>
  winner: Bet[]
  loser: Bet[]
  starter: string
  turn: string
  leg: number
  legs: Leg | null
  last: { playerId: string; type: 'roll' | 'tile' | 'desert' | 'bet'; camel?: Camel; n?: number; from?: number; to?: number; via?: number; value?: number; oasis?: boolean; deck?: 'winner' | 'loser'; k: number } | null
  /** What the race paid at the very end. */
  final: { first: Camel; last: Camel; pays: Record<'winner' | 'loser', number[]> } | null
  phase: 'play' | 'done'
}
export type Action = { type: 'tile'; camel: Camel } | { type: 'desert'; at: number; oasis: boolean } | { type: 'roll' } | { type: 'bet'; deck: 'winner' | 'loser'; camel: Camel }
export interface Public extends PanelInfo { config: Config; track: Camel[][]; dice: Camel[]; rolled: State['rolled']; tiles: number[][]; held: State['held']; pyramid: State['pyramid']; desert: State['desert']; money: State['money']; hands: Record<string, number>; decks: { winner: string[]; loser: string[] }; shown: { winner: Bet[]; loser: Bet[] } | null; starter: string; turn: string; leg: number; legs: Leg | null; last: State['last']; final: State['final']; phase: State['phase'] }
export interface Private { cards: Camel[]; bets: { deck: 'winner' | 'loser'; camel: Camel }[] }

/** First to last. The camel on top of a pile is ahead of those below it. */
export const standings = (track: readonly Camel[][]): Camel[] => track.flatMap((pile) => pile).reverse()
/** Where Desert tiles may lie. \`mine\` is the player's own tile, which may move. */
export function room(s: Pick<State, 'track' | 'desert' | 'config'>, id: string): number[] {
  const others = Object.entries(s.desert).filter(([, d]) => d.owner !== id).map(([at]) => +at)
  return Array.from({ length: s.config.spaces - 1 }, (_, i) => i + 2).filter((at) => !s.track[at]!.length && s.desert[at] === undefined && others.every((o) => Math.abs(o - at) > 1))
}
/** What a player would win or lose if the leg ended now. */
export function legGain(track: readonly Camel[][], tiles: readonly Tile[], pyramid: number): Gain {
  const [first, second] = standings(track)
  const list = tiles.map((t) => ({ ...t, pays: t.camel === first ? t.value : t.camel === second ? 1 : -1 }))
  return { tiles: list, pyramid, total: list.reduce((n, t) => n + t.pays, 0) + pyramid }
}
type Say = (kind: string, text: string, id?: string) => void
function pay(s: State, id: string, n: number) { s.money[id] = Math.max(0, s.money[id]! + n) }
function endLeg(s: State, say: Say) {
  const [first, second] = standings(s.track) as [Camel, Camel]
  s.legs = { first, second, gains: {} }
  for (const id of s.order) { const g = legGain(s.track, s.held[id]!, s.pyramid[id]!); s.legs.gains[id] = g; pay(s, id, g.total) }
  say('round', \`\${camelName(first)} wins the leg, \${camelName(second)} is second\`)
  s.tiles = ALL.map(() => [...TILES])
  for (const id of s.order) { s.held[id] = []; s.pyramid[id] = 0 }
  s.desert = {}
}
/** Goes through a deck from the first card placed. The first right ones get the most. */
function deck(s: State, bets: readonly Bet[], camel: Camel): number[] {
  let right = 0
  return bets.map((b) => { const n = b.camel === camel ? PRIZES[Math.min(right++, PRIZES.length - 1)]! : -1; if (s.money[b.playerId] !== undefined) pay(s, b.playerId, n); return n })
}
function move(s: State, camel: Camel, n: number, say: Say): { from: number; to: number; via?: number } {
  const from = s.track.findIndex((p) => p.includes(camel)), pile = s.track[from]!
  const unit = pile.splice(pile.indexOf(camel))
  let to = from + n, via: number | undefined, under = false
  const tile = s.desert[to]
  if (tile) { via = to; to += tile.oasis ? 1 : -1; under = !tile.oasis; pay(s, tile.owner, 1); say('coins', \`\${s.names[tile.owner]} gets 1 pound for the \${tile.oasis ? 'oasis' : 'mirage'}\`, tile.owner) }
  while (s.track.length <= to) s.track.push([])
  if (under) s.track[to]!.unshift(...unit); else s.track[to]!.push(...unit)
  return { from, to, ...(via === undefined ? {} : { via }) }
}
const hold = (rng: Rng) => randomInt(rng, 1, 3)

export const engine: GameDefinition<State, Action, Config> = {
  id: 'hump-day-derby',
  version: '1.0.0',
  title: 'Hump Day Derby',
  tagline: 'Five camels, one pile, no manners. Plays by the rules of Camel Up.',
  description: 'The camels hop on each other’s backs and carry their rivals along, so the last can be first after one roll. Bet on the leg, on the winner and on the loser, and bet early: the first who is right gets the most.',
  galaxy: 'The Classics',
  solarSystem: 'Money Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 8,
  engineLimits: { min: 2, max: 8 },
  estimatedDuration: [20, 35],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Betting', 'Dice', 'Racing'],
  tags: ['family', 'groups', 'lively'],
  components: ['Race track of 16 spaces', '5 camels and 5 dice', 'A pyramid', '15 Leg Betting tiles', '5 Pyramid tiles', '5 Race Betting cards and a Desert tile each', 'Egyptian Pounds'],
  objective: 'Have the most Egyptian Pounds when the first camel crosses the finish line.',
  credits: 'Original edition with its own art and wording. Plays by the rules of Camel Up. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: \`The camels race over \${c.spaces} spaces. When the first one crosses the finish line, the player with the most Egyptian Pounds wins. Everybody starts with 3.\` },
    { title: 'Your turn', body: 'Do exactly one of four things: take a Leg Betting tile, place your Desert tile, take a Pyramid tile and roll, or bet on the overall winner or loser.' },
    { title: 'The camels', body: 'Each die moves the camel of its color by 1, 2 or 3 spaces, and it is out of the Pyramid until the leg ends. A camel that lands on others climbs on top. A camel that moves takes all those on its back along. The one on top counts as ahead.' },
    { title: 'Leg Betting tiles', body: 'Take the top tile of a camel to back it for this leg: 5, then 3, then 2 pounds if it leads at the end of the leg. For second place you get 1 pound, for any other place you lose 1.' },
    { title: 'Desert tile', body: 'Put it on an empty space, not on space 1 and not next to another Desert tile. You get 1 pound whenever camels stop there. The oasis sends them 1 space on. The mirage sends them 1 back, and there they go under any others. You may move it later as your turn.' },
    { title: 'Pyramid tile', body: 'Roll one die from the Pyramid. The tile is worth 1 pound at the end of the leg. The leg ends when all five dice are out.' },
    { title: 'Overall winner and loser', body: 'Place one of your five cards face down. At the end the first right card gets 8 pounds, then 5, 3, 2 and 1 for all others. A wrong card costs 1.' },
    { title: 'The end', body: 'When a camel crosses the finish line, the leg is scored once more, and then the bets on the winner and the loser. You never go below 0 pounds. If you are tied, you share the victory.' },
  ],
  defaultConfiguration: { spaces: 16 },
  configurationSchema: config,
  configurationFields: [{ key: 'spaces', type: 'choice', label: 'Race track', help: 'The original has 16 spaces.', options: [{ value: 12, label: 'Short: 12 spaces' }, { value: 16, label: '16 spaces' }, { value: 20, label: 'Long: 20 spaces' }] }],
  artwork: { skin: 'hump-day-derby', planet: 'banded', landscape: 'dunes', primary: '#C23B2E', secondary: '#2A1712', accent: '#F4D9A0', sky: '#D98A3D', ground: '#4A1E17' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const each = <T>(f: () => T) => Object.fromEntries(seats.order.map((id) => [id, f()]))
    const track: Camel[][] = Array.from({ length: config.spaces + 1 }, () => [])
    for (const c of shuffle(rng, ALL)) track[hold(rng)]!.push(c)
    const starter = seats.order[randomInt(rng, 0, seats.order.length - 1)]!
    return { ...seats, config, track, dice: [...ALL], rolled: [], tiles: ALL.map(() => [...TILES]), held: each(() => []), pyramid: each(() => 0), desert: {}, money: each(() => 3), cards: each(() => [...ALL]), winner: [], loser: [], starter, turn: starter, leg: 1, legs: null, last: null, final: null, phase: 'play' }
  },
  getActivePlayers: (s) => (s.phase === 'done' ? [] : [s.turn]),
  getLegalActions(s, id) {
    if (s.phase === 'done' || s.turn !== id) return []
    return [
      { type: 'roll' }, ...ALL.filter((c) => s.tiles[c]!.length).map((camel): Action => ({ type: 'tile', camel })),
      ...room(s, id).flatMap((at): Action[] => [{ type: 'desert', at, oasis: true }, { type: 'desert', at, oasis: false }]),
      ...(['winner', 'loser'] as const).flatMap((d) => s.cards[id]!.map((camel): Action => ({ type: 'bet', deck: d, camel }))),
    ]
  },
  validateAction(s, id, action) { return judge(this, s, id, action, (a) => (a.type === 'tile' ? 'There are no more tiles for that camel.' : a.type === 'desert' ? 'A Desert tile needs an empty space, away from space 1 and from other Desert tiles.' : a.type === 'bet' ? 'You have placed that card already.' : 'That is not a move in this game.')) },
  applyAction(prev, id, a, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const say: Say = (kind, text, who) => events.push({ kind, text, ...(who ? { playerId: who } : {}) })
    const name = s.names[id]!, k = (s.last?.k ?? 0) + 1
    if (!s.dice.length) { s.dice = [...ALL]; s.rolled = [] }
    let next = nextAfter(s.order, id)
    if (a.type === 'tile') {
      const value = s.tiles[a.camel]!.shift()!
      s.held[id]!.push({ camel: a.camel, value })
      s.last = { playerId: id, type: 'tile', camel: a.camel, value, k }
      say('buy', \`\${name} backs \${camelName(a.camel)} for this leg\`, id)
    } else if (a.type === 'desert') {
      for (const [at, d] of Object.entries(s.desert)) if (d.owner === id) delete s.desert[+at]
      s.desert[a.at] = { owner: id, oasis: a.oasis }
      s.last = { playerId: id, type: 'desert', to: a.at, oasis: a.oasis, k }
      say('place', \`\${name} puts \${a.oasis ? 'an oasis' : 'a mirage'} on space \${a.at}\`, id)
    } else if (a.type === 'bet') {
      s.cards[id] = s.cards[id]!.filter((c) => c !== a.camel)
      s[a.deck].push({ playerId: id, camel: a.camel })
      s.last = { playerId: id, type: 'bet', deck: a.deck, k }
      say('secret', \`\${name} bets on the overall \${a.deck}\`, id)
    } else {
      const camel = s.dice[randomInt(rng, 0, s.dice.length - 1)]!, n = hold(rng)
      s.dice = s.dice.filter((c) => c !== camel)
      s.rolled.push({ camel, n })
      s.pyramid[id]!++
      say('roll', \`\${name} rolls \${n} for \${camelName(camel)}\`, id)
      s.last = { playerId: id, type: 'roll', camel, n, ...move(s, camel, n, say), k }
      const over = s.track.slice(s.config.spaces + 1).some((p) => p.length)
      if (over || !s.dice.length) { endLeg(s, say); s.starter = nextAfter(s.order, id); next = s.starter; if (!over) s.leg++ }
      if (over) {
        const all = standings(s.track), first = all[0]!, last = all[4]!
        s.final = { first, last, pays: { winner: deck(s, s.winner, first), loser: deck(s, s.loser, last) } }
        s.phase = 'done'
        say('win', \`\${camelName(first)} wins the race and \${camelName(last)} comes last\`)
        return { state: s, events }
      }
    }
    s.turn = next
    return { state: s, events }
  },
  getPublicState: (s): Public => {
    const lead = s.track.findLastIndex((p) => p.length)
    return {
      config: s.config, order: s.order, track: s.track, dice: s.dice, rolled: s.rolled, tiles: s.tiles, held: s.held, pyramid: s.pyramid, desert: s.desert, money: s.money, hands: Object.fromEntries(s.order.map((id) => [id, s.cards[id]!.length])),
      decks: { winner: s.winner.map((b) => b.playerId), loser: s.loser.map((b) => b.playerId) }, shown: s.phase === 'done' ? { winner: s.winner, loser: s.loser } : null, starter: s.starter, turn: s.turn, leg: s.leg, legs: s.legs, last: s.last, final: s.final, phase: s.phase,
      tally: Object.fromEntries(s.order.map((id) => [id, \`\${s.money[id]} EP\`])), progress: { label: \`Leg \${s.leg}\`, text: s.phase === 'done' ? 'Finished' : \`Space \${lead} of \${s.config.spaces}\`, value: Math.min(1, lead / s.config.spaces) },
    }
  },
  getPlayerState: (s, id): Private => ({ cards: s.cards[id] ?? [], bets: (['winner', 'loser'] as const).flatMap((d) => s[d].filter((b) => b.playerId === id).map((b) => ({ deck: d, camel: b.camel }))) }),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const best = Math.max(...s.order.map((id) => s.money[id]!))
    const winners = s.order.filter((id) => s.money[id] === best)
    return {
      outcome: 'win', winnerIds: winners, reason: s.final ? \`\${camelName(s.final.first)} won the race, \${camelName(s.final.last)} came last\` : 'The others left',
      ranking: rankBy(s.order, (id) => s.money[id]!, (id) => plural(s.money[id]!, 'Egyptian Pound')), stats: [{ label: 'Legs', value: String(s.leg) }, ...(s.final ? [{ label: 'Winner', value: camelName(s.final.first) }, { label: 'Loser', value: camelName(s.final.last) }] : [])],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (s.phase === 'done' || !s.order.includes(id)) return { state: s, events: [] }
    const next = nextAfter(s.order, id)
    s.order = s.order.filter((x) => x !== id)
    // Their tiles go back on the stacks, and their bets leave the decks.
    for (const t of s.held[id]!) s.tiles[t.camel] = [...s.tiles[t.camel]!, t.value].sort((a, b) => b - a)
    for (const [at, d] of Object.entries(s.desert)) if (d.owner === id) delete s.desert[+at]
    s.winner = s.winner.filter((b) => b.playerId !== id)
    s.loser = s.loser.filter((b) => b.playerId !== id)
    for (const r of [s.held, s.pyramid, s.money, s.cards]) delete (r as Record<string, unknown>)[id]
    if (s.last?.playerId === id) s.last = null
    if (s.turn === id) s.turn = next
    if (s.starter === id) s.starter = next
    if (s.order.length === 1) s.phase = 'done'
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};