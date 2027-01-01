var e=`import { z } from 'zod'
import { no, ok, plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { seededRng, shuffle, type Rng } from '../../../shared/rng'
import { judge, newSeed, nextAfter, rankBy, saves, seatsOf, tick, TICK, type Seats } from '../../kit/engine'
import { handValue, isJoker, numberOf, problem, simplePlays, TILES } from './tiles'

const HAND = 14
const MAX_ROUNDS = 12
export const config = z.strictObject({ target: z.union([z.literal(0), z.literal(100), z.literal(200), z.literal(300)]), clock: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(4)]) })
export type Config = z.infer<typeof config>
export interface Round { winner: string; points: Record<string, number>; emptied: boolean }
export interface State extends Seats {
  config: Config
  round: number
  turn: string
  /** Face down, so never public. The next tile is the last one. */
  pouch: number[]
  racks: Record<string, number[]>
  opened: Record<string, boolean>
  table: number[][]
  phase: 'play' | 'scored' | 'done'
  left: number
  turns: number
  /** Players in a row who could not or would not play since the pouch ran out. */
  passes: number
  rounds: Round[]
  scores: Record<string, number>
  last: { playerId: string; text: string; tiles: number[]; n: number } | null
  opening: { starter: string; n: number }
  seed: number
  laid: number
  walkover: boolean
}
export type Action = { type: 'play'; sets: number[][] } | { type: 'draw' } | { type: 'pass' }
export interface Public extends PanelInfo {
  config: Config; round: number; turn: string; pouch: number; counts: Record<string, number>; opened: Record<string, boolean>; table: number[][]; phase: State['phase']; left: number; turns: number
  rounds: Round[]; scores: Record<string, number>; last: State['last']; opening: State['opening']
  /** Everybody's leftover tiles, once a round is over. */
  shown: Record<string, number[]> | null
}
export interface Private { rack: number[] }
const shape = z.strictObject({ type: z.literal('play'), sets: z.array(z.array(z.number().int().min(0).max(TILES - 1)).min(1).max(13)).min(1).max(40) })

/** Everyone takes a tile and the highest number starts. Equal tiles are taken again. Then all tiles are mixed and dealt. */
function deal(order: readonly string[], rng: Rng) {
  let left = [...order]
  let n = 0
  while (left.length > 1) {
    const tiles = shuffle(rng, Array.from({ length: 104 }, (_, i) => i))
    n = Math.max(...left.map((_, i) => numberOf(tiles[i]!)))
    left = left.filter((_, i) => numberOf(tiles[i]!) === n)
  }
  const pouch = shuffle(rng, Array.from({ length: TILES }, (_, i) => i))
  const racks = Object.fromEntries(order.map((id) => [id, pouch.splice(-HAND)]))
  return { pouch, racks, opening: { starter: left[0]!, n }, turn: left[0]!, table: [], opened: Object.fromEntries(order.map((id) => [id, false])), passes: 0, last: null }
}
const limit = (c: Config) => c.clock * 60

export const engine: GameDefinition<State, Action, Config> = {
  id: 'riviera-rummy',
  version: '1.0.0',
  title: 'Riviera Rummy',
  tagline: 'Runs, groups and a view of the sea. Plays by the rules of Rummikub.',
  description: 'Keep your tiles hidden on your phone and lay runs and groups on the café table. Then take the table apart and put it back together to get rid of the last few.',
  galaxy: 'The Classics',
  solarSystem: 'Tile Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [25, 60],
  difficulty: 'medium',
  ageGuidance: '8+',
  mechanics: ['Set collection', 'Rummy', 'Hidden tiles'],
  tags: ['family', 'numbers'],
  components: ['106 tiles: 1 to 13 twice in four colours', '2 jokers', 'A pouch'],
  objective: 'Be the first to play every tile on your rack.',
  credits: 'Played to the rules of Rummikub (2009 edition). Seaside artwork made for Planet Play. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'Be first to get rid of all the tiles on your rack by laying them out in sets.' },
    { title: 'Sets', body: 'A group is three or four tiles of the same number in different colours.\\nA run is three or more numbers in a row, all in one colour. The 1 is always the lowest and cannot follow 13.' },
    { title: 'Start', body: 'Everyone takes a tile, and the highest number goes first. All tiles are mixed again and each player gets 14.' },
    { title: 'Your first play', body: 'It must be worth at least 30 points, in one or more new sets, all from your own rack. A tile is worth its number and a joker is worth the tile it stands for.' },
    { title: 'Later turns', body: 'Play at least one tile from your rack. You may add to sets on the table, split them and move tiles between them as much as you like, as long as every set is correct when you finish and no tile is left over.' },
    { title: 'Drawing', body: 'If you cannot play, or do not want to, draw one tile and your turn ends. You may not play that tile until your next turn.' },
    { title: 'Jokers', body: 'A joker stands for any tile. After your first play you may free a joker from the table by putting the tile it stands for, from your own rack, in its place. You must use the joker again in the same turn, in a set with two or more tiles from your rack.' },
    ...(c.clock ? [{ title: 'Time limit', body: \`You have \${plural(c.clock, 'minute')} for a turn. After that you draw a tile and your turn is over.\` }] : []),
    { title: 'Scoring', body: 'When somebody’s rack is empty, all others lose the total of the tiles they hold. A joker costs 30. The winner of the round gains the sum of what they lost. If the pouch is empty and nobody can play, the lowest rack wins the round and the others lose the difference.' },
    { title: 'Winning', body: c.target ? \`Play rounds until somebody reaches \${c.target} points, or for \${MAX_ROUNDS} rounds at most. The highest score wins.\` : 'The highest score after one round wins.' },
  ],
  defaultConfiguration: { target: 100, clock: 2 },
  configurationSchema: config,
  configurationFields: [
    { key: 'target', type: 'choice', label: 'Play to', help: 'The game ends when somebody reaches this score.', options: [{ value: 0, label: 'One round' }, { value: 100, label: '100 points' }, { value: 200, label: '200 points' }, { value: 300, label: '300 points' }] },
    { key: 'clock', type: 'choice', label: 'Time for a turn', help: 'The rulebook allows two minutes.', options: [{ value: 0, label: 'No limit' }, { value: 1, label: '1 minute' }, { value: 2, label: '2 minutes' }, { value: 4, label: '4 minutes' }] },
  ],
  artwork: { skin: 'riviera-rummy', planet: 'banded', landscape: 'mesas', primary: '#F2B84B', secondary: '#1D7A9C', accent: '#FFF6E3', sky: '#0F4A63', ground: '#D9774F' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    return { ...seats, config, round: 1, ...deal(seats.order, rng), phase: 'play', left: limit(config), turns: 0, rounds: [], scores: Object.fromEntries(seats.order.map((id) => [id, 0])), seed: newSeed(rng), laid: 0, walkover: false }
  },
  getActivePlayers: (s) => (s.phase === 'play' ? [s.turn] : []),
  getLegalActions(s, id) {
    if (s.phase !== 'play' || s.turn !== id) return []
    return [{ type: s.pouch.length ? 'draw' : 'pass' }, ...simplePlays(s.table, s.racks[id]!, s.opened[id]!).map((sets): Action => ({ type: 'play', sets }))]
  },
  async suggestAction(s, id) {
    if (s.phase !== 'play' || s.turn !== id) return null
    const plays = simplePlays(s.table, s.racks[id]!, s.opened[id]!).sort((a, b) => b.flat().length - a.flat().length)
    return plays[0] ? { type: 'play', sets: plays[0] } : null
  },
  validateAction(s, id, action) {
    const p = shape.safeParse(action)
    // Turning up here with a table that is not in the short list of simple plays is normal.
    if (!p.success || s.phase !== 'play' || s.turn !== id) return judge(this, s, id, action, (a) => (a.type === 'draw' ? 'The pouch is empty.' : a.type === 'pass' ? 'Draw a tile instead.' : 'That is not a move in this game.'))
    const why = problem(s.table, p.data.sets, s.racks[id]!, s.opened[id]!)
    return why ? no(why) : ok
  },
  applyAction(prev, id, action, rng) {
    const s = structuredClone(prev)
    s.seed = newSeed(rng)
    if (action.type !== 'play') return { state: s, events: idle(s, id) }
    const old = new Set(s.table.flat())
    const tiles = action.sets.flat().filter((t) => !old.has(t))
    s.table = action.sets
    s.racks[id] = s.racks[id]!.filter((t) => !tiles.includes(t))
    s.passes = 0
    s.laid += tiles.length
    const first = !s.opened[id]
    s.opened[id] = true
    const text = \`\${s.names[id]} played \${plural(tiles.length, 'tile')}\${first ? ' to open' : ''}\`
    s.last = { playerId: id, text, tiles, n: s.turns }
    const events: GameEvent[] = [{ kind: tiles.some(isJoker) ? 'match' : 'place', playerId: id, text }]
    if (!s.racks[id]!.length) events.push(...score(s, id, true))
    else pass(s)
    return { state: s, events }
  },
  getTimedStep: (s) => (s.phase === 'play' && s.config.clock ? tick(s.left, \`turn-\${s.round}-\${s.turns}\`) : s.phase === 'scored' ? { afterMs: 14_000, key: \`round-\${s.round}\` } : null),
  applyTimedStep(prev) {
    const s = structuredClone(prev)
    if (s.phase === 'scored') {
      s.round++
      const rng = seededRng(s.seed)
      Object.assign(s, deal(s.order, rng), { phase: 'play', left: limit(s.config), turns: s.turns + 1, seed: newSeed(rng) })
      return { state: s, events: [{ kind: 'start', text: \`Round \${s.round}. \${s.names[s.turn]} goes first\` }] }
    }
    s.left = Math.max(0, s.left - TICK)
    return { state: s, events: s.left ? [] : [{ kind: 'miss', playerId: s.turn, text: \`Time is up for \${s.names[s.turn]}\` }, ...idle(s, s.turn)] }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, round: s.round, turn: s.turn, pouch: s.pouch.length, counts: Object.fromEntries(s.order.map((id) => [id, s.racks[id]!.length])), opened: s.opened, table: s.table, phase: s.phase, left: s.left, turns: s.turns,
    rounds: s.rounds, scores: s.scores, last: s.last, opening: s.opening, shown: s.phase === 'play' ? null : s.racks,
    tally: Object.fromEntries(s.order.map((id) => [id, \`\${plural(s.racks[id]!.length, 'tile')}\${s.rounds.length ? \`, \${signed(s.scores[id]!)}\` : ''}\`])),
    progress: { label: \`Round \${s.round}\`, text: \`\${s.pouch.length} left in the pouch\`, value: 1 - s.pouch.length / TILES },
  }),
  getPlayerState: (s, id): Private => ({ rack: s.racks[id] ?? [] }),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const best = Math.max(...s.order.map((id) => s.scores[id]!))
    const winners = s.order.filter((id) => s.scores[id] === best)
    const one = winners.length === 1
    return {
      outcome: one ? 'win' : 'draw', winnerIds: one ? winners : [], reason: s.walkover ? 'Everybody else left' : one ? \`\${signed(best)} points\` : \`Level on \${signed(best)}\`,
      ranking: rankBy(s.order, (id) => s.scores[id]!, (id) => \`\${signed(s.scores[id]!)} points\`),
      stats: [{ label: 'Rounds', value: String(s.rounds.length) }, { label: 'Tiles played', value: String(s.laid) }, { label: 'Biggest round', value: s.rounds.length ? signed(Math.max(...s.rounds.flatMap((r) => Object.values(r.points)))) : 'None' }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    const next = nextAfter(s.order, id)
    s.order = s.order.filter((x) => x !== id)
    // Their tiles go to the bottom of the pouch.
    s.pouch.unshift(...s.racks[id]!)
    delete s.racks[id]
    if (s.order.length === 1) Object.assign(s, { phase: 'done', walkover: true })
    else if (s.phase === 'play' && s.turn === id) Object.assign(s, { turn: next, turns: s.turns + 1, left: limit(s.config) })
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
export const signed = (n: number) => (n > 0 ? \`+\${n}\` : n < 0 ? \`−\${-n}\` : '0')

function pass(s: State) { s.turn = nextAfter(s.order, s.turn); s.turns++; s.left = limit(s.config) }
/** The turn of somebody who plays nothing: draw a tile, or simply pass when there are none. */
function idle(s: State, id: string): GameEvent[] {
  const tile = s.pouch.pop()
  if (tile === undefined) s.passes++
  else { s.racks[id]!.push(tile); s.passes = 0 }
  const text = \`\${s.names[id]} \${tile === undefined ? 'passed' : 'drew a tile'}\`
  s.last = { playerId: id, text, tiles: [], n: s.turns }
  const events: GameEvent[] = [{ kind: tile === undefined ? 'miss' : 'peek', playerId: id, text }]
  if (s.passes >= s.order.length) {
    const low = Math.min(...s.order.map((x) => handValue(s.racks[x]!)))
    events.push(...score(s, s.order.find((x) => handValue(s.racks[x]!) === low)!, false))
  } else pass(s)
  return events
}
/** Losers go down by what they hold, less what the winner holds. The winner goes up by the total. */
function score(s: State, winner: string, emptied: boolean): GameEvent[] {
  const base = handValue(s.racks[winner]!)
  const points = Object.fromEntries(s.order.map((id) => [id, base - handValue(s.racks[id]!)]))
  points[winner] = -s.order.reduce((n, id) => n + points[id]!, 0)
  for (const id of s.order) s.scores[id]! += points[id]!
  s.rounds.push({ winner, points, emptied })
  s.phase = !s.config.target || s.round >= MAX_ROUNDS || s.order.some((id) => s.scores[id]! >= s.config.target) ? 'done' : 'scored'
  return [{ kind: 'round-win', playerId: winner, text: emptied ? \`Rummy! \${s.names[winner]} is out and scores \${points[winner]}\` : \`Nobody can play. \${s.names[winner]} holds the least and scores \${points[winner]}\` }]
}
`;export{e as default};