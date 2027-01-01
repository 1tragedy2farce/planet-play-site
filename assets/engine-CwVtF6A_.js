var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { judge, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

export const config = z.strictObject({ showMoves: z.boolean(), boardSize: z.union([z.literal(6), z.literal(8), z.literal(10)]) })
export type Config = z.infer<typeof config>
/** 0 is empty, 1 is black and 2 is white. */
export type Cell = 0 | 1 | 2
export interface State extends Seats {
  config: Config
  cells: Cell[]
  /** Seat of the player to move. Seat 0 plays black. */
  turn: 0 | 1
  /** Who was black and white at the start, kept even if somebody leaves. */
  sides: [string, string]
  last: { cell: number; flipped: number[]; side: Cell } | null
  passed: string | null
  moves: number
  biggest: number
  over: boolean
}
export type Action = { type: 'place'; cell: number }
export interface Public extends PanelInfo { config: Config; cells: Cell[]; turn: string; sides: [string, string]; counts: [number, number]; last: State['last']; passed: string | null; open: number[]; over: boolean }

export const squareName = (cell: number, n: number) => \`\${'ABCDEFGHIJ'[cell % n]}\${Math.floor(cell / n) + 1}\`
const WAYS = [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const

/** The discs a move would turn over: every unbroken row of enemy discs that ends at one of your own. */
export function outflanked(cells: readonly Cell[], n: number, cell: number, side: Cell): number[] {
  if (cells[cell] !== 0) return []
  const out: number[] = []
  for (const [dx, dy] of WAYS) {
    const row: number[] = []
    let [x, y] = [(cell % n) + dx, Math.floor(cell / n) + dy]
    while (x >= 0 && y >= 0 && x < n && y < n && cells[y * n + x] === 3 - side) { row.push(y * n + x); x += dx; y += dy }
    if (row.length && x >= 0 && y >= 0 && x < n && y < n && cells[y * n + x] === side) out.push(...row)
  }
  return out
}
export const openSquares = (s: Pick<State, 'cells' | 'config'>, side: Cell) => s.cells.flatMap((_, i) => (outflanked(s.cells, s.config.boardSize, i, side).length ? [i] : []))
const count = (s: State, side: Cell) => s.cells.filter((c) => c === side).length
const colour = (side: Cell) => (side === 1 ? 'Black' : 'White')

export const engine: GameDefinition<State, Action, Config> = {
  id: 'reversi',
  version: '1.0.0',
  title: 'Reversi',
  tagline: 'Trap a row, turn it over. Plays by the rules of Othello.',
  description: 'Place a disc so that a row of your rival’s discs is caught between two of yours, and the whole row changes colour. The lead can swing with the very last move.',
  galaxy: 'The Classics',
  solarSystem: 'Strategy Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 2,
  engineLimits: { min: 2, max: 2 },
  estimatedDuration: [15, 30],
  difficulty: 'medium',
  ageGuidance: '7+',
  mechanics: ['Strategy', 'Area majority', 'Flipping'],
  tags: ['two-player', 'strategy'],
  components: ['Board', '64 two-sided discs'],
  objective: 'Have the most discs of your colour when nobody can move.',
  credits: 'Reversi was first sold in the 1880s. The set-up and rules here follow Othello. Ink and paper artwork made for Planet Play. Unofficial. Not connected with the publisher of Othello.',
  rules: (c) => [
    { title: 'Goal', body: 'Have more discs of your colour than your opponent when the game ends.' },
    { title: 'Setup', body: \`The board has \${c.boardSize} by \${c.boardSize} squares. Two black and two white discs start in the middle, each colour on a diagonal. Black moves first.\` },
    { title: 'Your move', body: 'Place one disc so that it outflanks your opponent. That means a straight, unbroken row of one or more of their discs has your new disc at one end and another of your discs at the other. Rows can run across, down or diagonally.' },
    { title: 'Flipping', body: 'Every outflanked disc turns over to your colour, in every direction at once. You cannot choose to leave some. Only rows that end at the disc you just placed count, and a row cannot reach past one of your own discs.' },
    { title: 'No move', body: 'If you cannot outflank anything, your turn is skipped. If you can move, you must.' },
    { title: 'The end', body: 'The game is over when neither player can move, even if some squares are still empty. Count the discs: the majority wins, and the margin is the difference. Equal numbers are a draw.' },
  ],
  defaultConfiguration: { showMoves: true, boardSize: 8 },
  configurationSchema: config,
  configurationFields: [
    { key: 'showMoves', type: 'boolean', label: 'Show possible moves', help: 'Mark the squares where the player whose turn it is can place a disc.' },
    { key: 'boardSize', type: 'choice', label: 'Board', help: 'The standard board is 8 by 8.', options: [6, 8, 10].map((v) => ({ value: v, label: \`\${v} by \${v}\` })) },
  ],
  artwork: { skin: 'reversi', planet: 'banded', landscape: 'mesas', primary: '#C8412F', secondary: '#2B2A33', accent: '#EADFC8', sky: '#26242B', ground: '#6B5D4A' },

  createInitialState({ players, config }) {
    const n = config.boardSize
    const cells = Array<Cell>(n * n).fill(0)
    const m = n / 2
    // White at top left and bottom right of the middle, as in the rulebook's figure.
    cells[(m - 1) * n + m - 1] = 2; cells[m * n + m] = 2; cells[(m - 1) * n + m] = 1; cells[m * n + m - 1] = 1
    return { ...seatsOf(players), config, cells, turn: 0, sides: [players[0]!.id, players[1]!.id], last: null, passed: null, moves: 0, biggest: 0, over: false }
  },
  getActivePlayers: (s) => (s.over || s.order.length < 2 ? [] : [s.sides[s.turn]]),
  getLegalActions: (s, id) => (s.over || s.order.length < 2 || s.sides[s.turn] !== id ? [] : openSquares(s, (s.turn + 1) as Cell).map((cell) => ({ type: 'place', cell }))),
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => (typeof a.cell === 'number' && s.cells[a.cell] ? 'That square is taken.' : 'That square does not outflank anything.'))
  },
  applyAction(prev, id, { cell }) {
    const s = structuredClone(prev)
    const side = (s.turn + 1) as Cell
    const flipped = outflanked(s.cells, s.config.boardSize, cell, side)
    for (const c of [cell, ...flipped]) s.cells[c] = side
    s.last = { cell, flipped, side }
    s.moves++
    s.biggest = Math.max(s.biggest, flipped.length)
    s.passed = null
    const events: GameEvent[] = [{ kind: 'place', playerId: id, text: \`\${s.names[id]} played \${squareName(cell, s.config.boardSize)} and turned over \${flipped.length}\` }]
    if (openSquares(s, (3 - side) as Cell).length) s.turn = (1 - s.turn) as 0 | 1
    else if (openSquares(s, side).length) {
      s.passed = s.sides[1 - s.turn]!
      events.push({ kind: 'miss', playerId: s.passed, text: \`\${s.names[s.passed]} cannot move and misses a turn\` })
    } else {
      s.over = true
      events.push({ kind: 'match', text: 'Neither player can move' })
    }
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, cells: s.cells, turn: s.sides[s.turn], sides: s.sides, counts: [count(s, 1), count(s, 2)], last: s.last, passed: s.passed, over: s.over,
    open: s.over || !s.config.showMoves ? [] : openSquares(s, (s.turn + 1) as Cell),
    tally: Object.fromEntries(s.order.map((id) => { const side = (s.sides.indexOf(id) + 1) as Cell; return [id, \`\${colour(side)}, \${count(s, side)}\`] })),
    progress: { label: 'Board filled', text: \`\${s.cells.filter(Boolean).length} of \${s.cells.length}\`, value: s.cells.filter(Boolean).length / s.cells.length },
  }),
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (!s.over && s.order.length > 1) return null
    const discs = (id: string) => count(s, (s.sides.indexOf(id) + 1) as Cell)
    const best = Math.max(...s.order.map(discs))
    const winners = s.order.length === 1 ? s.order : s.order.filter((id) => discs(id) === best)
    const margin = Math.abs(count(s, 1) - count(s, 2))
    return {
      outcome: winners.length === 1 ? 'win' : 'draw', winnerIds: winners.length === 1 ? winners : [],
      reason: s.order.length === 1 ? 'The other player left' : winners.length === 1 ? \`Won by \${plural(margin, 'disc')}\` : 'Both colours have the same number of discs',
      ranking: rankBy(s.order, discs, (id) => plural(discs(id), 'disc')),
      stats: [{ label: 'Discs placed', value: String(s.moves) }, { label: 'Biggest flip', value: String(s.biggest) }, { label: 'Empty squares', value: String(count(s, 0)) }],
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