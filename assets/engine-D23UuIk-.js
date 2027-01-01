var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { judge, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

export const config = z.strictObject({ forced: z.boolean(), hints: z.boolean() })
export type Config = z.infer<typeof config>
export type Side = 0 | 1
/** 0 is empty, 1 and 2 are black and white checkers, 3 and 4 their kings. */
export type Cell = 0 | 1 | 2 | 3 | 4
export const N = 8
export interface State extends Seats {
  config: Config
  /** Black, then White. */
  sides: [string, string]
  cells: Cell[]
  turn: Side
  last: { path: number[]; took: number[]; side: Side; crowned: boolean } | null
  /** Turns since a checker was captured or an uncrowned one moved. */
  quiet: number
  seen: string[]
  moves: number
  over: { winner: Side | null; why: 'captured' | 'blocked' | 'draw' } | null
}
/** Every square the checker touches, the one it starts from first. */
export type Action = { type: 'move'; path: number[] }
export interface Public extends PanelInfo { config: Config; sides: [string, string]; cells: Cell[]; turn: Side; last: State['last']; left: [number, number]; over: State['over']; must: boolean }
export const SIDE = ['Black', 'White'] as const
/** Quiet turns before the game is called a draw. */
export const QUIET = 80

export const dark = (q: number) => (q % N + Math.floor(q / N)) % 2 === 1
export const sideOf = (c: Cell): Side | null => (c ? (((c - 1) % 2) as Side) : null)
export const isKing = (c: Cell) => c > 2
/** The dark squares are numbered 1 to 32, Black at the top. */
export const squareName = (q: number) => String(Math.floor(q / 2) + 1)
const go = (q: number, dx: number, dy: number) => { const x = (q % N) + dx, y = Math.floor(q / N) + dy; return x < 0 || y < 0 || x >= N || y >= N ? -1 : y * N + x }
const ways = (c: Cell) => { const up = sideOf(c) === 0 ? 1 : -1; return (isKing(c) ? [up, -up] : [up]).flatMap((dy) => [-1, 1].map((dx) => [dx, dy] as const)) }
const farRow = (side: Side) => (side === 0 ? N - 1 : 0)

/** Every full chain of jumps from a square. Reaching the far row crowns the checker and ends its turn. */
export function jumps(cells: readonly Cell[], from: number): number[][] {
  const c = cells[from]!
  const out: number[][] = []
  const walk = (path: number[], took: number[]) => {
    const here = path.at(-1)!
    let more = false
    if (isKing(c) || path.length === 1 || Math.floor(here / N) !== farRow(sideOf(c)!)) for (const [dx, dy] of ways(c)) {
      const mid = go(here, dx, dy), to = go(here, dx * 2, dy * 2)
      if (to < 0 || took.includes(mid) || sideOf(cells[mid]!) !== 1 - sideOf(c)! || (cells[to] !== 0 && to !== from)) continue
      more = true
      walk([...path, to], [...took, mid])
    }
    if (!more && path.length > 1) out.push(path)
  }
  walk([from], [])
  return out
}
export const between = (a: number, b: number) => (a + b) / 2
export function legalPaths(cells: readonly Cell[], side: Side, forced: boolean): number[][] {
  const own = cells.flatMap((c, q) => (sideOf(c) === side ? [q] : []))
  const caught = own.flatMap((q) => jumps(cells, q))
  if (caught.length && forced) return caught
  return [...caught, ...own.flatMap((q) => ways(cells[q]!).flatMap(([dx, dy]) => { const to = go(q, dx, dy); return to >= 0 && !cells[to] ? [[q, to]] : [] }))]
}
const count = (s: Pick<State, 'cells'>, side: Side) => s.cells.filter((c) => sideOf(c) === side).length

export const engine: GameDefinition<State, Action, Config> = {
  id: 'checkers',
  version: '1.0.0',
  title: 'Checkers',
  tagline: 'Jump, jump, king me.',
  description: 'The front porch classic on a gingham tablecloth. Slide your checkers forward, jump over your rival’s, and get one to the far side to be crowned.',
  galaxy: 'The Classics',
  solarSystem: 'Strategy Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 2,
  engineLimits: { min: 2, max: 2 },
  estimatedDuration: [10, 25],
  difficulty: 'easy',
  ageGuidance: '6+',
  mechanics: ['Strategy', 'Capturing', 'Perfect information'],
  tags: ['two-player', 'family', 'traditional'],
  components: ['Board of 64 squares', '12 black checkers', '12 white checkers'],
  objective: 'Capture all your opponent’s checkers, or leave them without a move.',
  credits: 'A traditional game. Porch and gingham artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Capture all of your opponent’s checkers, or block them so that they cannot move.' },
    { title: 'Setup', body: 'Each player has 12 checkers on the dark squares of their first three rows. Black moves first.' },
    { title: 'Moving', body: 'Move one checker one square diagonally forward, to an empty dark square.' },
    { title: 'Jumping', body: \`If an enemy checker is diagonally in front of yours and the square behind it is empty, jump over it and take it off the board. If the same checker can jump again from there, it must keep going. \${c.forced ? 'If you can jump, you must. If there are several jumps, you choose which.' : 'You do not have to jump.'}\` },
    { title: 'Kings', body: 'A checker that reaches the far row is crowned and becomes a king. That ends the turn. Kings move and jump both forward and backward. There is no limit to the number of kings.' },
    { title: 'The end', body: \`You win when your opponent has no checkers left or cannot move. It is a draw if the same position comes up three times, or if both players make \${QUIET / 2} moves without a capture and without moving a plain checker.\` },
  ],
  defaultConfiguration: { forced: true, hints: true },
  configurationSchema: config,
  configurationFields: [
    { key: 'forced', type: 'boolean', label: 'Must jump', help: 'The standard rule. Turn it off to let players choose whether to jump.' },
    { key: 'hints', type: 'boolean', label: 'Show possible moves', help: 'Mark the checkers that can move.' },
  ],
  artwork: { skin: 'checkers', planet: 'banded', landscape: 'mesas', primary: '#C63D32', secondary: '#2B2320', accent: '#F4E7CE', sky: '#7FA9B8', ground: '#8A5F3C' },

  createInitialState({ players, config }) {
    const cells = Array.from({ length: 64 }, (_, q): Cell => (!dark(q) ? 0 : q < 24 ? 1 : q >= 40 ? 2 : 0))
    return { ...seatsOf(players), config, sides: [players[0]!.id, players[1]!.id], cells, turn: 0, last: null, quiet: 0, seen: [\`\${cells.join('')}0\`], moves: 0, over: null }
  },
  getActivePlayers: (s) => (s.over || s.order.length < 2 ? [] : [s.sides[s.turn]]),
  getLegalActions: (s, id) => (s.over || s.order.length < 2 || s.sides[s.turn] !== id ? [] : legalPaths(s.cells, s.turn, s.config.forced).map((path) => ({ type: 'move', path }))),
  validateAction(s, id, action) {
    return judge(this, s, id, action, () => (s.config.forced && legalPaths(s.cells, s.turn, true).some((p) => Math.abs(p[0]! - p[1]!) > 9) ? 'You can jump, so you must, and as far as it goes.' : 'That checker cannot go there.'))
  },
  applyAction(prev, id, { path }) {
    const s = structuredClone(prev)
    const side = s.turn
    const from = path[0]!, to = path.at(-1)!
    const c = s.cells[from]!
    const took = Math.abs(path[1]! - from) > 9 ? path.slice(1).map((q, i) => between(path[i]!, q)) : []
    s.cells[from] = 0
    for (const q of took) s.cells[q] = 0
    const crowned = !isKing(c) && Math.floor(to / N) === farRow(side)
    s.cells[to] = crowned ? ((c + 2) as Cell) : c
    s.last = { path, took, side, crowned }
    s.moves++
    s.quiet = took.length || !isKing(c) ? 0 : s.quiet + 1
    if (!s.quiet) s.seen = []
    s.turn = (1 - side) as Side
    const key = \`\${s.cells.join('')}\${s.turn}\`
    s.seen.push(key)
    const events: GameEvent[] = [{ kind: crowned ? 'crown' : took.length ? 'capture' : 'move', playerId: id, text: \`\${s.names[id]} \${took.length ? \`jumped \${plural(took.length, 'checker')}\` : \`moved to \${squareName(to)}\`}\${crowned ? ' and got a king' : ''}\` }]
    if (!count(s, s.turn)) s.over = { winner: side, why: 'captured' }
    else if (!legalPaths(s.cells, s.turn, true).length) s.over = { winner: side, why: 'blocked' }
    else if (s.quiet >= QUIET || s.seen.filter((k) => k === key).length >= 3) s.over = { winner: null, why: 'draw' }
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, sides: s.sides, cells: s.cells, turn: s.turn, last: s.last, left: [count(s, 0), count(s, 1)], over: s.over,
    must: s.config.forced && !s.over && s.cells.some((c, q) => sideOf(c) === s.turn && jumps(s.cells, q).length > 0),
    tally: Object.fromEntries(s.order.map((id) => { const side = s.sides.indexOf(id) as Side; return [id, \`\${SIDE[side]}, \${count(s, side)} left\`] })),
    progress: { label: 'Captured', text: \`\${24 - count(s, 0) - count(s, 1)} of 24\`, value: (24 - count(s, 0) - count(s, 1)) / 24 },
  }),
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (!s.over && s.order.length > 1) return null
    const winners = s.order.length === 1 ? s.order : s.over!.winner === null ? [] : [s.sides[s.over!.winner]!]
    const left = (id: string) => count(s, s.sides.indexOf(id) as Side)
    return {
      outcome: winners.length ? 'win' : 'draw', winnerIds: winners,
      reason: s.order.length === 1 ? 'The other player left' : s.over!.why === 'captured' ? 'Every enemy checker was captured' : s.over!.why === 'blocked' ? 'The other side cannot move' : 'Nobody was getting anywhere',
      ranking: rankBy(s.order, (id) => (winners.includes(id) ? 1 : winners.length ? 0 : 0.5), (id) => \`\${plural(left(id), 'checker')} left\`),
      stats: [{ label: 'Moves', value: String(s.moves) }, { label: 'Captured', value: String(24 - count(s, 0) - count(s, 1)) }, { label: 'Kings on the board', value: String(s.cells.filter(isKing).length) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.over) return { state: s, events: [] }
    s.order = s.order.filter((x) => x !== id)
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};