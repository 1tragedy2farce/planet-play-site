var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt } from '../../../shared/rng'
import { judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

export const config = z.strictObject({ fences: z.union([z.literal('usual'), z.literal('fewer')]) })
export type Config = z.infer<typeof config>
export const N = 9
/** Squares are numbered row by row, 0 to 80. Sides: 0 bottom, 1 left, 2 top, 3 right, so going up is clockwise. */
export const cell = (x: number, y: number) => y * N + x
export const xy = (c: number) => ({ x: c % N, y: Math.floor(c / N) })
/** A fence is two squares long. \`x\`, \`y\` name the square above and left of its middle. \`h\` lies between rows, \`v\` between columns. */
export interface Fence { x: number; y: number; dir: 'h' | 'v' }
export interface State extends Seats {
  config: Config
  side: Record<string, number>
  at: Record<string, number>
  left: Record<string, number>
  fences: (Fence & { by: string })[]
  turn: string
  winner: string | null
  turns: number
  jumps: number
  last: { playerId: string; type: 'move' | 'fence' | 'pass'; from?: number; to?: number; fence?: Fence } | null
}
export type Action = { type: 'move'; to: number } | ({ type: 'fence' } & Fence) | { type: 'pass' }
export interface Public extends PanelInfo { config: Config; side: State['side']; at: State['at']; left: State['left']; fences: State['fences']; turn: string; winner: string | null; turns: number; last: State['last']; steps: Record<string, number> }

const DIRS = [[0, 1], [-1, 0], [0, -1], [1, 0]] as const
export const START = [cell(4, 8), cell(0, 4), cell(4, 0), cell(8, 4)]
export const atGoal = (side: number, c: number) => { const { x, y } = xy(c); return side === 0 ? y === 0 : side === 1 ? x === 8 : side === 2 ? y === 8 : x === 0 }
type Walls = Set<string>
const key = (x: number, y: number, d: string) => \`\${x},\${y},\${d}\`
/** Every closed edge: \`h\` is the lower edge of a square, \`v\` its right edge. */
export const walls = (fences: readonly Fence[]): Walls => new Set(fences.flatMap((f) => (f.dir === 'h' ? [key(f.x, f.y, 'h'), key(f.x + 1, f.y, 'h')] : [key(f.x, f.y, 'v'), key(f.x, f.y + 1, 'v')])))
/** The square next door, or null behind a fence or the edge of the field. */
export function step(w: Walls, c: number, d: number): number | null {
  const { x, y } = xy(c)
  const [dx, dy] = DIRS[d]!
  const nx = x + dx, ny = y + dy
  if (nx < 0 || ny < 0 || nx >= N || ny >= N) return null
  return w.has(dy ? key(x, Math.min(y, ny), 'h') : key(Math.min(x, nx), y, 'v')) ? null : cell(nx, ny)
}
export function targets(s: Pick<State, 'at' | 'fences'>, id: string): number[] {
  const w = walls(s.fences)
  const taken = new Set(Object.values(s.at))
  const out = new Set<number>()
  for (let d = 0; d < 4; d++) {
    const next = step(w, s.at[id]!, d)
    if (next === null) continue
    if (!taken.has(next)) { out.add(next); continue }
    const over = step(w, next, d)
    if (over !== null) { if (!taken.has(over)) out.add(over); continue }
    for (const t of [(d + 1) % 4, (d + 3) % 4]) { const aside = step(w, next, t); if (aside !== null && !taken.has(aside)) out.add(aside) }
  }
  return [...out]
}
/** Fewest steps to the far side, looking only at fences. Infinity if there is no way. */
export function distance(w: Walls, from: number, side: number): number {
  const seen = new Set([from])
  let edge = [from]
  for (let n = 0; edge.length; n++) {
    if (edge.some((c) => atGoal(side, c))) return n
    edge = edge.flatMap((c) => [0, 1, 2, 3].flatMap((d) => { const t = step(w, c, d); if (t === null || seen.has(t)) return []; seen.add(t); return [t] }))
  }
  return Infinity
}
/** Why a fence cannot stand there, or null if it can. */
export function trouble(s: Pick<State, 'at' | 'fences' | 'side'>, f: Fence): string | null {
  if (!(f.x >= 0 && f.y >= 0 && f.x < N - 1 && f.y < N - 1)) return 'A fence has to be on the field.'
  const run = f.dir === 'h' ? 'x' : 'y', across = f.dir === 'h' ? 'y' : 'x'
  if (s.fences.some((o) => (o.x === f.x && o.y === f.y) || (o.dir === f.dir && o[across] === f[across] && Math.abs(o[run] - f[run]) === 1))) return 'There is a fence in the way.'
  const w = walls([...s.fences, f])
  return Object.keys(s.at).every((id) => distance(w, s.at[id]!, s.side[id]!) < Infinity) ? null : 'Everybody needs a way across. That would close the last one.'
}
const moves = (s: State): Action[] => {
  const go: Action[] = targets(s, s.turn).map((to) => ({ type: 'move', to }))
  const put: Action[] = s.left[s.turn] ? Array.from({ length: 128 }, (_, i): Fence => ({ x: i % 8, y: Math.floor(i / 8) % 8, dir: i < 64 ? 'h' : 'v' })).flatMap((f) => (trouble(s, f) ? [] : [{ type: 'fence', ...f }])) : []
  const all = [...go, ...put]
  return all.length ? all : [{ type: 'pass' }]
}
export const supply = (c: Config, players: number) => (players === 2 ? 10 : players === 3 ? 6 : 5) - (c.fences === 'fewer' ? 3 : 0)

export const engine: GameDefinition<State, Action, Config> = {
  id: 'sheep-crossing',
  version: '1.0.0',
  title: 'Sheep Crossing',
  tagline: 'One step closer, or one more fence. Plays by the rules of Quoridor.',
  description: 'Your sheep wants to be on the other side of the field, where the grass is greener. So does everyone else’s. Every turn you either walk one square or put up a fence in somebody’s way, but you may never shut anybody in.',
  galaxy: 'The Classics',
  solarSystem: 'Abstract Strategy',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [10, 20],
  difficulty: 'easy',
  ageGuidance: '7+',
  mechanics: ['Strategy', 'Blocking', 'Race'],
  tags: ['two-player', 'family', 'quick'],
  components: ['Field of 81 squares', '20 fences', '4 pawns'],
  objective: 'Be the first to reach the side opposite your base line.',
  credits: 'Original edition with its own art and wording. Plays by the rules of Quoridor. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'Be the first to bring your pawn, a sheep, to any of the 9 squares on the side opposite your base line.' },
    { title: 'Setup', body: \`Every pawn starts in the middle of its own base line. Two players have \${supply(c, 2)} fences each, three have \${supply(c, 3)} and four have \${supply(c, 4)}. Chance decides who starts.\` },
    { title: 'On your turn', body: 'Either move your pawn or put up one fence. When you have no fences left, you have to move.' },
    { title: 'Moving', body: 'One square forwards, backwards or sideways, never diagonally, and never through a fence.' },
    { title: 'Fences', body: 'A fence is two squares long and stands between two pairs of squares. Fences cannot cross or overlap, and they stay for the whole game. There must always be at least one way across for every pawn.' },
    { title: 'Face to face', body: 'If a pawn stands right next to yours with no fence between, you may jump straight over it. If there is a fence or the edge of the field behind it, step to its left or right instead. You may not jump over two pawns.' },
  ],
  defaultConfiguration: { fences: 'usual' },
  configurationSchema: config,
  configurationFields: [{ key: 'fences', type: 'choice', label: 'Fences', help: 'Fewer fences make a quicker game.', options: [{ value: 'usual', label: 'The usual number' }, { value: 'fewer', label: 'Three fewer each' }] }],
  artwork: { skin: 'sheep-crossing', planet: 'forest', landscape: 'dunes', primary: '#D9573B', secondary: '#4F7F3F', accent: '#FFF6DF', sky: '#A9D6E8', ground: '#7FAE54' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const n = seats.order.length
    const side = Object.fromEntries(seats.order.map((id, i) => [id, n === 2 ? i * 2 : i]))
    return { ...seats, config, side, at: Object.fromEntries(seats.order.map((id) => [id, START[side[id]!]!])), left: Object.fromEntries(seats.order.map((id) => [id, supply(config, n)])), fences: [], turn: seats.order[randomInt(rng, 0, n - 1)]!, winner: null, turns: 0, jumps: 0, last: null }
  },
  getActivePlayers: (s) => (s.winner || s.order.length < 2 ? [] : [s.turn]),
  getLegalActions: (s, id) => (s.winner || s.order.length < 2 || s.turn !== id ? [] : moves(s)),
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => (a.type === 'fence' ? (!s.left[id] ? 'You have no fences left.' : ['h', 'v'].includes(a.dir as string) && Number.isInteger(a.x) && Number.isInteger(a.y) ? trouble(s, a as unknown as Fence) ?? 'A fence cannot stand there.' : 'A fence cannot stand there.') : a.type === 'pass' ? 'You can still move.' : 'Your pawn cannot go there.'))
  },
  applyAction(prev, id, a) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const name = s.names[id]
    if (a.type === 'move') {
      const from = s.at[id]!
      const p = xy(from), q = xy(a.to)
      const jump = Math.abs(p.x - q.x) + Math.abs(p.y - q.y) > 1
      s.at[id] = a.to
      s.last = { playerId: id, type: 'move', from, to: a.to }
      if (jump) s.jumps++
      events.push({ kind: jump ? 'match' : 'move', playerId: id, text: jump ? \`\${name} jumps past another pawn\` : \`\${name} moves\` })
      if (atGoal(s.side[id]!, a.to)) { s.winner = id; events.push({ kind: 'win', playerId: id, text: \`\${name} is across\` }) }
    } else if (a.type === 'fence') {
      const f = { x: a.x, y: a.y, dir: a.dir }
      s.fences.push({ ...f, by: id })
      s.left[id]!--
      s.last = { playerId: id, type: 'fence', fence: f }
      events.push({ kind: 'place', playerId: id, text: \`\${name} puts up a fence\` })
    } else { s.last = { playerId: id, type: 'pass' }; events.push({ kind: 'miss', playerId: id, text: \`\${name} cannot move\` }) }
    s.turns++
    if (!s.winner) s.turn = nextAfter(s.order, id)
    return { state: s, events }
  },
  getPublicState: (s): Public => {
    const w = walls(s.fences)
    const steps = Object.fromEntries(s.order.map((id) => [id, distance(w, s.at[id]!, s.side[id]!)]))
    const best = Math.min(...Object.values(steps))
    return { config: s.config, order: s.order, side: s.side, at: s.at, left: s.left, fences: s.fences, turn: s.turn, winner: s.winner, turns: s.turns, last: s.last, steps, tally: Object.fromEntries(s.order.map((id) => [id, plural(s.left[id]!, 'fence')])), progress: { label: 'Closest', text: s.winner ? 'Across' : \`\${plural(best, 'step')} to go\`, value: Math.max(0, 1 - best / 8) } }
  },
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (!s.winner && s.order.length > 1) return null
    const w = walls(s.fences)
    const far = (id: string) => distance(w, s.at[id]!, s.side[id]!)
    const winners = s.winner ? [s.winner] : s.order
    return {
      outcome: 'win', winnerIds: winners, reason: s.winner ? 'First across the field' : 'The others left',
      ranking: rankBy(s.order, (id) => -far(id), (id) => (far(id) ? \`\${plural(far(id), 'step')} away\` : 'Across'), winners).map((r) => ({ ...r, score: Math.max(0, 8 - far(r.playerId)) })),
      stats: [{ label: 'Turns', value: String(s.turns) }, { label: 'Fences', value: String(s.fences.length) }, { label: 'Jumps', value: String(s.jumps) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.winner) return { state: s, events: [] }
    if (s.turn === id) s.turn = nextAfter(s.order, id)
    s.order = s.order.filter((x) => x !== id)
    delete s.at[id]
    if (s.last?.playerId === id && s.last.type === 'move') s.last = null
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};