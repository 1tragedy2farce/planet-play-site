var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { judge, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { buds, covers, fault, N, SIZE, spots, type Spot } from './pieces'

export const COLOURS = ['blue', 'yellow', 'red', 'green'] as const
export const config = z.strictObject({ teams: z.boolean() })
export type Config = z.infer<typeof config>
export interface State extends Seats {
  config: Config
  seats: string[]
  /** 400 squares: the colour planted there, or -1. */
  grid: number[]
  /** Pieces still to place, by colour. */
  left: number[][]
  out: boolean[]
  /** Colour to move. */
  turn: number
  /** With three players the fourth colour is shared. This seat plays it next. */
  sharer: number
  lastPiece: (number | null)[]
  last: { playerId: string; colour: number; cells: number[]; n: number } | null
  placed: number
  done: boolean
  walkover: boolean
}
export type Action = { type: 'place' } & Spot
export interface Public extends PanelInfo {
  config: Config; seats: string[]; grid: number[]; left: number[][]; out: boolean[]; turn: number; player: string; owners: (string | null)[]; points: number[]; last: State['last']; done: boolean; teams: boolean
}

/** Who a colour belongs to. The shared fourth colour of a three-player game belongs to nobody. */
const ownerOf = (s: Pick<State, 'seats'>, colour: number): string | null => (s.seats.length === 2 ? s.seats[colour % 2]! : s.seats[colour] ?? null)
const playerOf = (s: State, colour: number) => ownerOf(s, colour) ?? s.seats[s.sharer]!
const paired = (s: State) => s.seats.length === 4 && s.config.teams
const canGrow = (s: State, colour: number) => { const from = buds(s.grid, colour); return s.left[colour]!.some((p) => spots(s.grid, colour, p, from, true).length) }
/** Squares left over count against you. Everything planted is worth 15, and 5 more if the single square went last. */
export const pointsFor = (left: readonly number[], lastPiece: number | null) => (left.length ? -left.reduce((n, p) => n + SIZE[p]!, 0) : lastPiece === 0 ? 20 : 15)
const colourPoints = (s: State, c: number) => pointsFor(s.left[c]!, s.lastPiece[c]!)
const scoreOf = (s: State, id: string) => {
  const seat = s.seats.indexOf(id)
  const mine = s.seats.length === 2 || paired(s) ? [seat % 2, (seat % 2) + 2] : [seat]
  return mine.reduce((n, c) => n + colourPoints(s, c), 0)
}

export const engine: GameDefinition<State, Action, Config> = {
  id: 'corner-plots',
  version: '1.0.0',
  title: 'Corner Plots',
  tagline: 'Good neighbours only meet at the corners. Plays by the rules of Blokus.',
  description: 'Four gardeners share one square of earth. Every new bed must touch your own at a corner and never along a side, and the garden fills up faster than you think.',
  galaxy: 'The Classics',
  solarSystem: 'Strategy Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [20, 30],
  difficulty: 'easy',
  ageGuidance: '7+',
  mechanics: ['Placing shapes', 'Blocking'],
  tags: ['family', 'spatial'],
  components: ['A 20 by 20 garden', '21 different beds in each of four colours'],
  objective: 'Plant as many of your 21 beds as you can.',
  credits: 'Played to the rules of Blokus (2008). Garden artwork made for Planet Play. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'Fit as many of your 21 pieces on the board as you can.' },
    { title: 'Colours', body: \`The order of play is always blue, yellow, red, green.\\nTwo players: one plays blue and red, the other yellow and green.\\nThree players: one colour each. You take turns to play green, and its score is ignored.\\nFour players: one colour each.\${c.teams ? ' Blue and red are a team against yellow and green.' : ''}\` },
    { title: 'First piece', body: 'Your first piece must cover a corner square of the board.' },
    { title: 'Every other piece', body: 'It must touch another piece of its own colour at a corner, and never along an edge. Different colours may touch in any way. You may turn a piece and flip it over. Once placed, it stays.' },
    { title: 'Stuck', body: 'A colour that cannot place any more pieces is out, and the others play on. The game ends when all are out.' },
    { title: 'Scoring', body: 'Lose 1 point for every square in the pieces you have left. If you placed them all, score 15, and 5 more if the single square went last.' },
    { title: 'Winning', body: \`The highest score wins.\${c.teams ? ' With four players, team mates add their scores together.' : ''} With two players, add up your two colours.\` },
  ],
  defaultConfiguration: { teams: false },
  configurationSchema: config,
  configurationFields: [{ key: 'teams', type: 'boolean', label: 'Teams of two', help: 'With four players, the first and third play against the second and fourth.' }],
  artwork: { skin: 'corner-plots', planet: 'banded', landscape: 'mesas', primary: '#E8A33D', secondary: '#4F7A3A', accent: '#FBF3DE', sky: '#23371F', ground: '#6B4A2F' },

  createInitialState: ({ players, config }) => ({
    ...seatsOf(players), config, seats: players.map((p) => p.id), grid: Array<number>(N * N).fill(-1), left: COLOURS.map(() => SIZE.map((_, i) => i)), out: COLOURS.map(() => false),
    turn: 0, sharer: 0, lastPiece: COLOURS.map(() => null), last: null, placed: 0, done: false, walkover: false,
  }),
  getActivePlayers: (s) => (s.done ? [] : [playerOf(s, s.turn)]),
  getLegalActions(s, id) {
    if (s.done || playerOf(s, s.turn) !== id) return []
    const from = buds(s.grid, s.turn)
    return s.left[s.turn]!.flatMap((p) => spots(s.grid, s.turn, p, from).map((x): Action => ({ type: 'place', ...x })))
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => {
      const [piece, way, cell] = [a.piece, a.way, a.cell]
      if (typeof piece !== 'number' || typeof way !== 'number' || typeof cell !== 'number' || !s.left[s.turn]!.includes(piece)) return 'You do not have that piece.'
      const f = fault(s.grid, s.turn, piece, way, cell)
      return f === 'taken' ? 'Something is already there.' : f === 'side' ? 'It may not touch your own colour along an edge.' : f === 'corner' ? (s.grid.includes(s.turn) ? 'It must touch your own colour at a corner.' : 'Your first piece must cover a corner of the board.') : 'It does not fit on the board there.'
    })
  },
  applyAction(prev, id, action) {
    const s = structuredClone(prev)
    const c = s.turn
    const cells = covers(action.piece, action.way, action.cell)!
    for (const x of cells) s.grid[x] = c
    s.left[c] = s.left[c]!.filter((p) => p !== action.piece)
    s.lastPiece[c] = action.piece
    s.placed++
    s.last = { playerId: id, colour: c, cells, n: s.placed }
    const events: GameEvent[] = [{ kind: 'place', playerId: id, text: \`\${s.names[id]} planted \${plural(cells.length, \`\${COLOURS[c]} square\`)}\` }]
    if (!s.left[c]!.length) { s.out[c] = true; events.push({ kind: 'crown', playerId: id, text: \`Every \${COLOURS[c]} piece is planted\` }) }
    if (ownerOf(s, c) === null) s.sharer = nextSharer(s)
    events.push(...advance(s))
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, seats: s.seats, grid: s.grid, left: s.left, out: s.out, turn: s.turn, player: playerOf(s, s.turn), owners: COLOURS.map((_, c) => ownerOf(s, c)), points: COLOURS.map((_, c) => colourPoints(s, c)), last: s.last, done: s.done, teams: paired(s),
    tally: Object.fromEntries(s.order.map((id) => [id, \`\${COLOURS.flatMap((name, c) => (ownerOf(s, c) === id ? [name] : [])).join(' and ')}\`])),
    progress: { label: 'Pieces placed', text: \`\${s.placed} of 84\`, value: s.placed / 84 },
  }),
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (!s.done) return null
    const best = Math.max(...s.order.map((id) => scoreOf(s, id)))
    const winners = s.order.filter((id) => scoreOf(s, id) === best)
    const draw = winners.length > 1 && !(paired(s) && winners.length === 2 && s.seats.indexOf(winners[0]!) % 2 === s.seats.indexOf(winners[1]!) % 2)
    return {
      outcome: draw ? 'draw' : 'win', winnerIds: draw ? [] : winners, reason: s.walkover ? 'Everybody else left' : draw ? \`Level on \${best}\` : best > 0 ? 'Planted every piece' : \`Only \${plural(-best, 'square')} left over\`,
      ranking: rankBy(s.order, (id) => scoreOf(s, id), (id) => { const n = scoreOf(s, id); return plural(n, 'point').replace('-', '−') }),
      stats: [{ label: 'Pieces placed', value: String(s.placed) }, { label: 'Garden filled', value: \`\${Math.round(s.grid.filter((g) => g >= 0).length / 4)}%\` }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.done) return { state: s, events: [] }
    const was = playerOf(s, s.turn) === id
    s.order = s.order.filter((x) => x !== id)
    COLOURS.forEach((_, c) => { if (ownerOf(s, c) === id) s.out[c] = true })
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    if (s.order.length === 1) Object.assign(s, { done: true, walkover: true })
    else {
      if (s.seats[s.sharer] === id) s.sharer = nextSharer(s)
      if (was && s.out[s.turn]) events.push(...advance(s))
    }
    return { state: s, events }
  },
}
function nextSharer(s: State) { for (let i = 1; ; i++) { const k = (s.sharer + i) % s.seats.length; if (s.order.includes(s.seats[k]!)) return k } }
/** On to the next colour that can still place a piece. */
function advance(s: State): GameEvent[] {
  const events: GameEvent[] = []
  for (let i = 1; i <= 4; i++) {
    const c = (s.turn + i) % 4
    if (s.out[c]) continue
    if (canGrow(s, c)) { s.turn = c; return events }
    s.out[c] = true
    events.push({ kind: 'miss', playerId: ownerOf(s, c) ?? undefined, text: \`\${COLOURS[c]![0]!.toUpperCase()}\${COLOURS[c]!.slice(1)} cannot place any more\` } as GameEvent)
  }
  s.done = true
  return events
}
`;export{e as default};