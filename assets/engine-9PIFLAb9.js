var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { apart, HOLES, NEXT, POINTS, TIPS } from './star'

export const config = z.strictObject({ rounds: z.union([z.literal(0), z.literal(25), z.literal(50), z.literal(75)]), hints: z.boolean() })
export type Config = z.infer<typeof config>
/** Which points of the star are used, in turn order, by number of players. */
export const SEATS: Record<number, number[]> = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5] }
export interface State extends Seats {
  config: Config
  /** The home point of every player. */
  home: Record<string, number>
  /** Who has a marble in each of the 121 holes. */
  holes: (string | null)[]
  turn: string
  round: number
  first: string
  last: { path: number[]; playerId: string } | null
  moves: number
  longest: number
  winner: string | null
  over: boolean
}
export type Action = { type: 'move'; from: number; to: number } | { type: 'pass' }
export interface Public extends PanelInfo { config: Config; home: Record<string, number>; holes: State['holes']; turn: string; round: number; last: State['last']; done: Record<string, number>; winner: string | null; over: boolean }

/** Everywhere a marble can go this turn, with the shortest way there. */
export function reach(holes: readonly (string | null)[], from: number): Map<number, number[]> {
  const ways = new Map<number, number[]>()
  for (const to of NEXT[from]!) if (to >= 0 && !holes[to]) ways.set(to, [from, to])
  const seen = new Set([from])
  const queue = [[from]]
  for (const path of queue) for (let d = 0; d < 6; d++) {
    const over = NEXT[path.at(-1)!]![d]!
    const to = over < 0 ? -1 : NEXT[over]![d]!
    if (to < 0 || !holes[over] || over === from || holes[to] || seen.has(to)) continue
    seen.add(to)
    queue.push([...path, to])
    if (!ways.has(to)) ways.set(to, [...path, to])
  }
  return ways
}
const goal = (s: Pick<State, 'home'>, id: string) => POINTS[(s.home[id]! + 3) % 6]!
const inside = (s: State, id: string) => goal(s, id).filter((h) => s.holes[h] === id).length
/** Marbles of your own that must be across before leftovers of the point's owner count as filled holes. */
const ENOUGH = 5
/** The far point is full, and what is not yours in it belongs to somebody who never left. */
const arrived = (s: State, id: string) => { const g = goal(s, id); const owner = Object.keys(s.home).find((o) => s.home[o] === (s.home[id]! + 3) % 6); return inside(s, id) >= ENOUGH && g.every((h) => s.holes[h] === id || (s.holes[h] !== null && s.holes[h] === owner)) }
/** Steps all of a player's marbles still have to go. */
export const togo = (s: State, id: string) => s.holes.reduce((t, o, h) => t + (o === id ? apart(h, TIPS[(s.home[id]! + 3) % 6]!) : 0), 0)
const movable = (s: State, id: string) => s.holes.flatMap((o, from) => (o === id ? [...reach(s.holes, from).keys()].map((to): Action => ({ type: 'move', from, to })) : []))

export const engine: GameDefinition<State, Action, Config> = {
  id: 'chinese-checkers',
  version: '1.0.0',
  title: 'Chinese Checkers',
  tagline: 'Hop across the star, marble by marble.',
  description: 'Send ten glass marbles from your point of the star to the one on the far side. One step at a time is slow, but a chain of jumps can cross the whole board.',
  galaxy: 'The Classics',
  solarSystem: 'Race Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 6,
  engineLimits: { min: 2, max: 6 },
  estimatedDuration: [20, 45],
  difficulty: 'easy',
  ageGuidance: '7+',
  mechanics: ['Racing', 'Strategy', 'Jumping'],
  tags: ['family', 'strategy', 'traditional'],
  components: ['Star board with 121 holes', '10 marbles for each player'],
  objective: 'Be first to fill the far point of the star with your marbles.',
  credits: 'A traditional game, first sold in Germany in 1892 as Stern-Halma. Tin toy and glass marble artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Be the first to move all ten of your marbles from your home triangle to the triangle on the opposite side of the star.' },
    { title: 'Setup', body: 'Everyone fills one point of the star with ten marbles. Two, four or six players sit in opposite pairs. With three players the points across from them stay empty.' },
    { title: 'Your turn', body: 'Move one marble, either by a hop or by jumps.' },
    { title: 'Hop', body: 'Move to an empty hole right beside your marble, in any of the six directions. That ends your turn.' },
    { title: 'Jump', body: 'Jump over a marble beside yours, whoever it belongs to, if the hole right behind it is empty. From there you may jump again with the same marble, as often as you like. Nothing is captured.' },
    { title: 'Winning', body: \`The first to fill the far triangle wins. If its owner still has marbles there, those holes count as filled once five of yours are in, so nobody can block you by staying at home.\${c.rounds ? \` After \${c.rounds} rounds the game ends, and the player with the most marbles across wins. If level, the one with the shortest way to go.\` : ''}\` },
  ],
  defaultConfiguration: { rounds: 0, hints: true },
  configurationSchema: config,
  configurationFields: [
    { key: 'rounds', type: 'choice', label: 'Length', help: 'A limit is our own addition for evenings with an end.', options: [{ value: 0, label: 'To the end' }, { value: 25, label: '25 rounds' }, { value: 50, label: '50 rounds' }, { value: 75, label: '75 rounds' }] },
    { key: 'hints', type: 'boolean', label: 'Show possible moves', help: 'Mark the holes a chosen marble can reach.' },
  ],
  artwork: { skin: 'chinese-checkers', planet: 'banded', landscape: 'mesas', primary: '#D8A63A', secondary: '#16343B', accent: '#F6EACB', sky: '#10272D', ground: '#8C2F2B' },

  createInitialState({ players, config }) {
    const order = players.map((p) => p.id)
    const home = Object.fromEntries(order.map((id, i) => [id, SEATS[order.length]![i]!]))
    const holes = HOLES.map((_, h) => order.find((id) => POINTS[home[id]!]!.includes(h)) ?? null)
    return { ...seatsOf(players), config, home, holes, turn: order[0]!, round: 1, first: order[0]!, last: null, moves: 0, longest: 0, winner: null, over: false }
  },
  getActivePlayers: (s) => (s.over || s.order.length < 2 ? [] : [s.turn]),
  getLegalActions: (s, id) => { if (s.over || s.order.length < 2 || s.turn !== id) return []; const all = movable(s, id); return all.length ? all : [{ type: 'pass' }] },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => (a.type === 'pass' ? 'You can move, so you must.' : 'That marble cannot get there.'))
  },
  applyAction(prev, id, a) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    if (a.type === 'move') {
      const path = reach(s.holes, a.from).get(a.to)!
      s.holes[a.from] = null
      s.holes[a.to] = id
      const jumps = NEXT[a.from]!.includes(a.to) ? 0 : path.length - 1
      s.last = { path, playerId: id }
      s.moves++
      s.longest = Math.max(s.longest, jumps)
      const landed = goal(s, id).includes(a.to) && !goal(s, id).includes(a.from)
      events.push({ kind: jumps > 2 ? 'bonus' : 'move', playerId: id, text: \`\${s.names[id]} \${jumps ? \`made \${plural(jumps, 'jump')}\` : 'hopped'}\${landed ? \` and has \${inside(s, id)} of 10 across\` : ''}\` })
      if (arrived(s, id)) { s.over = true; s.winner = id; events.push({ kind: 'match', playerId: id, text: \`\${s.names[id]} has filled the far point\` }); return { state: s, events } }
    } else events.push({ kind: 'miss', playerId: id, text: \`\${s.names[id]} cannot move\` })
    const next = nextAfter(s.order, id)
    if (s.order.indexOf(next) <= s.order.indexOf(id)) s.round++
    s.turn = next
    if (s.config.rounds && s.round > s.config.rounds) { s.over = true; s.round = s.config.rounds; events.push({ kind: 'match', text: 'That was the last round' }) }
    return { state: s, events }
  },
  getPublicState: (s): Public => {
    const done = Object.fromEntries(s.order.map((id) => [id, inside(s, id)]))
    const top = Math.max(...Object.values(done))
    return {
      config: s.config, order: s.order, home: s.home, holes: s.holes, turn: s.turn, round: s.round, last: s.last, done, winner: s.winner, over: s.over,
      tally: Object.fromEntries(s.order.map((id) => [id, \`\${done[id]} of 10\`])),
      progress: { label: s.config.rounds ? \`Round \${s.round} of \${s.config.rounds}\` : \`Round \${s.round}\`, text: \`\${top} of 10 across\`, value: top / 10 },
    }
  },
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (!s.over && s.order.length > 1) return null
    // More marbles across first, then the shorter way to go.
    const score = (id: string) => inside(s, id) * 1000 - togo(s, id)
    const best = Math.max(...s.order.map(score))
    const winners = s.order.length === 1 ? s.order : s.winner ? [s.winner] : s.order.filter((id) => score(id) === best)
    return {
      outcome: winners.length === 1 ? 'win' : 'draw', winnerIds: winners.length === 1 ? winners : [],
      reason: s.order.length === 1 ? 'The others left' : s.winner ? 'All marbles across' : 'Farthest when the rounds ran out',
      ranking: rankBy(s.order, score, (id) => \`\${inside(s, id)} of 10 across\`, winners).map((r) => ({ ...r, score: inside(s, r.playerId) })),
      stats: [{ label: 'Rounds', value: String(s.round) }, { label: 'Moves', value: String(s.moves) }, { label: 'Longest chain', value: plural(s.longest, 'jump') }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.over) return { state: s, events: [] }
    const next = nextAfter(s.order, id)
    if (s.turn === id) { if (s.order.indexOf(next) < s.order.indexOf(id)) s.round++; s.turn = next }
    s.order = s.order.filter((x) => x !== id)
    // Their marbles go back in the box, so they block nobody.
    s.holes = s.holes.map((o) => (o === id ? null : o))
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};