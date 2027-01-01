var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { judge, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

export const COLS = 7
export const ROWS = 6
export const config = z.strictObject({ bestOf: z.union([z.literal(1), z.literal(3), z.literal(5)]) })
export type Config = z.infer<typeof config>
export interface State extends Seats {
  config: Config
  /** Row by row from the top. null is empty, otherwise the seat (0 or 1) whose checker it is. */
  cells: (0 | 1 | null)[]
  seats: [string, string]
  turn: 0 | 1
  /** Who opened this game. The other player opens the next one. */
  opener: 0 | 1
  wins: [number, number]
  drawn: number
  game: number
  phase: 'play' | 'between' | 'done'
  line: number[]
  winner: 0 | 1 | null
  last: number | null
  dropped: number
}
export type Action = { type: 'drop'; column: number }
export interface Public extends PanelInfo { config: Config; cells: State['cells']; seats: [string, string]; turn: string; wins: [number, number]; game: number; phase: State['phase']; line: number[]; winner: string | null; last: number | null }

const landing = (cells: State['cells'], column: number) => {
  for (let r = ROWS - 1; r >= 0; r--) if (cells[r * COLS + column] === null) return r * COLS + column
  return -1
}
/** Every cell of a line of four or more through this one. */
export function lineThrough(cells: State['cells'], cell: number): number[] {
  const who = cells[cell]
  const out = new Set<number>()
  for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]] as const) {
    const run = [cell]
    for (const d of [1, -1]) {
      let [x, y] = [(cell % COLS) + dx * d, Math.floor(cell / COLS) + dy * d]
      while (x >= 0 && y >= 0 && x < COLS && y < ROWS && cells[y * COLS + x] === who) { run.push(y * COLS + x); x += dx * d; y += dy * d }
    }
    if (run.length >= 4) run.forEach((c) => out.add(c))
  }
  return [...out]
}
const need = (c: Config) => (c.bestOf + 1) / 2

export const engine: GameDefinition<State, Action, Config> = {
  id: 'four-in-a-row',
  version: '1.0.0',
  title: 'Four in a Row',
  tagline: 'Drop, stack, block. Plays by the rules of Connect Four.',
  description: 'Drop your checkers down the slots of an upright grid. Four in a row wins, and every checker you drop gives the next one a place to stand.',
  galaxy: 'The Classics',
  solarSystem: 'Strategy Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 2,
  engineLimits: { min: 2, max: 2 },
  estimatedDuration: [5, 10],
  difficulty: 'easy',
  ageGuidance: '6+',
  mechanics: ['Four in a row', 'Blocking', 'Strategy'],
  tags: ['two-player', 'family', 'quick'],
  components: ['Upright grid, 7 by 6', '42 checkers'],
  objective: 'Get four of your checkers in a row before your opponent does.',
  credits: 'Four-in-a-row played to the rules of Connect Four. Fairground artwork made for Planet Play. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'Be first to get four of your checkers in a row: across, up and down, or diagonally.' },
    { title: 'Setup', body: 'The grid stands upright, seven slots wide and six rows high. Each player has 21 checkers.' },
    { title: 'Your turn', body: 'Drop one checker down any slot that is not full. It falls to the lowest empty space. Turns alternate.' },
    { title: 'Winning', body: 'Four in a row wins at once. If all 42 spaces fill up first, the game is drawn.' },
    ...(c.bestOf > 1 ? [{ title: 'The match', body: \`Win \${need(c)} games to win the match. Whoever started one game goes second in the next. Drawn games are played again.\` }] : [{ title: 'Playing again', body: 'Whoever started should go second in the next game.' }]),
  ],
  defaultConfiguration: { bestOf: 3 },
  configurationSchema: config,
  configurationFields: [{ key: 'bestOf', type: 'choice', label: 'Match', help: 'The starting player changes after every game.', options: [{ value: 1, label: 'One game' }, { value: 3, label: 'Best of 3' }, { value: 5, label: 'Best of 5' }] }],
  artwork: { skin: 'four-in-a-row', planet: 'banded', landscape: 'mesas', primary: '#F2B134', secondary: '#1F6F78', accent: '#FFF1D0', sky: '#3A1420', ground: '#7A2331' },

  createInitialState: ({ players, config }) => ({
    ...seatsOf(players), config, cells: Array(COLS * ROWS).fill(null), seats: [players[0]!.id, players[1]!.id], turn: 0, opener: 0, wins: [0, 0], drawn: 0, game: 1, phase: 'play', line: [], winner: null, last: null, dropped: 0,
  }),
  getActivePlayers: (s) => (s.phase === 'play' ? [s.seats[s.turn]] : []),
  getLegalActions: (s, id) => (s.phase === 'play' && s.seats[s.turn] === id ? Array.from({ length: COLS }, (_, column) => column).filter((c) => landing(s.cells, c) >= 0).map((column) => ({ type: 'drop', column })) : []),
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => (typeof a.column === 'number' && a.column >= 0 && a.column < COLS ? 'That slot is full.' : 'That is not one of the slots.'))
  },
  applyAction(prev, id, { column }) {
    const s = structuredClone(prev)
    const cell = landing(s.cells, column)
    s.cells[cell] = s.turn
    s.last = cell
    s.dropped++
    const events: GameEvent[] = [{ kind: 'place', playerId: id, text: \`\${s.names[id]} dropped into slot \${column + 1}\` }]
    const line = lineThrough(s.cells, cell)
    if (line.length) {
      s.line = line
      s.winner = s.turn
      s.wins[s.turn]!++
      s.phase = s.wins[s.turn]! >= need(s.config) ? 'done' : 'between'
      events.push({ kind: 'round-win', playerId: id, text: \`Four in a row for \${s.names[id]}\` })
    } else if (!s.cells.includes(null)) {
      s.drawn++
      // A single game may end level. In a match a drawn game is simply replayed, a few times at most.
      s.phase = s.config.bestOf === 1 || s.drawn >= 5 ? 'done' : 'between'
      events.push({ kind: 'miss', text: 'The grid is full. Nobody wins this one' })
    } else s.turn = (1 - s.turn) as 0 | 1
    return { state: s, events }
  },
  getTimedStep: (s) => (s.phase === 'between' ? { afterMs: 5000, key: \`game-\${s.game}\` } : null),
  applyTimedStep(prev) {
    const s = structuredClone(prev)
    s.opener = s.turn = (1 - s.opener) as 0 | 1
    Object.assign(s, { cells: Array(COLS * ROWS).fill(null), line: [], winner: null, last: null, phase: 'play', game: s.game + 1 })
    return { state: s, events: [{ kind: 'start', text: \`Game \${s.game}. \${s.names[s.seats[s.turn]]} goes first\` }] }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, cells: s.cells, seats: s.seats, turn: s.seats[s.turn], wins: s.wins, game: s.game, phase: s.phase, line: s.line, winner: s.winner === null ? null : s.seats[s.winner], last: s.last,
    ...(s.config.bestOf > 1 ? { tally: Object.fromEntries(s.order.map((id) => [id, plural(s.wins[s.seats.indexOf(id) as 0 | 1], 'win')])) } : {}),
  }),
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const wins = (id: string) => s.wins[s.seats.indexOf(id) as 0 | 1]
    const left = s.order.length === 1
    const winners = left ? s.order : s.order.filter((id) => wins(id) > Math.min(...s.wins))
    return {
      outcome: winners.length ? 'win' : 'draw', winnerIds: winners,
      reason: left ? 'The other player left' : !winners.length ? 'The grid is full' : s.config.bestOf === 1 ? 'Four in a row' : \`Won the match \${Math.max(...s.wins)} to \${Math.min(...s.wins)}\`,
      ranking: rankBy(s.order, wins, (id) => plural(wins(id), 'win'), winners),
      stats: [{ label: 'Games', value: String(s.game) }, { label: 'Checkers dropped', value: String(s.dropped) }, { label: 'Drawn games', value: String(s.drawn) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    s.order = s.order.filter((x) => x !== id)
    s.phase = 'done'
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};