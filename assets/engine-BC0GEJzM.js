var e=`import { z } from 'zod'
import { matchesLegal, no, ok, plural, type GameDefinition, type GameEvent, type GameResult } from '../../shared/game'

export const stellarConfig = z
  .strictObject({
    boardSize: z.number().int().min(3).max(10),
    lineLength: z.number().int().min(3).max(6),
    bestOf: z.union([z.literal(1), z.literal(3), z.literal(5), z.literal(7)]),
    gravity: z.boolean(),
  })
  .refine((c) => c.lineLength <= c.boardSize, {
    message: 'The winning line cannot be longer than the board',
    path: ['lineLength'],
  })
export type StellarConfig = z.infer<typeof stellarConfig>

export interface StellarState {
  config: StellarConfig
  order: string[]
  names: Record<string, string>
  /** Seat index per cell, or -1 when empty. Row-major. */
  cells: number[]
  turn: number
  starter: number
  round: number
  wins: number[]
  draws: number
  phase: 'play' | 'between' | 'done'
  line: number[]
  lastCell: number | null
  roundWinner: number | null
  moves: number
  forfeit: string | null
}

export type StellarAction = { type: 'place'; cell: number }

const DIRECTIONS = [[0, 1], [1, 0], [1, 1], [1, -1]] as const

export function findLine(cells: number[], size: number, length: number, last: number): number[] {
  const seat = cells[last]
  const row = Math.floor(last / size)
  const col = last % size
  const found = new Set<number>()
  for (const [dr, dc] of DIRECTIONS) {
    const run = [last]
    for (const sign of [1, -1]) {
      for (let i = 1; i < size; i++) {
        const r = row + dr * i * sign
        const c = col + dc * i * sign
        if (r < 0 || c < 0 || r >= size || c >= size || cells[r * size + c] !== seat) break
        run.push(r * size + c)
      }
    }
    if (run.length >= length) run.forEach((x) => found.add(x))
  }
  return [...found].sort((a, b) => a - b)
}

const openCells = (s: StellarState): number[] => {
  const n = s.config.boardSize
  const out: number[] = []
  s.cells.forEach((v, i) => {
    if (v !== -1) return
    // With gravity on, a star needs the floor or another star beneath it.
    if (s.config.gravity && i + n < n * n && s.cells[i + n] === -1) return
    out.push(i)
  })
  return out
}

const seriesOver = (s: StellarState) => {
  const need = Math.floor(s.config.bestOf / 2) + 1
  return Math.max(...s.wins) >= need || s.round >= s.config.bestOf
}

export const cellName = (cell: number, size: number) =>
  \`\${String.fromCharCode(65 + (cell % size))}\${Math.floor(cell / size) + 1}\`

export const stellarLines: GameDefinition<StellarState, StellarAction, StellarConfig> = {
  id: 'stellar-lines',
  version: '1.0.0',
  title: 'Stellar Lines',
  tagline: 'Draw a constellation before your rival does.',
  description:
    'Noughts and crosses, written in the stars. Take turns lighting up the night sky and be the first to connect an unbroken line. It takes a minute to play and works at any age.',
  galaxy: 'The Classics',
  solarSystem: 'Abstract Strategy',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 2,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [1, 5],
  difficulty: 'easy',
  ageGuidance: '4+',
  mechanics: ['Line building', 'Alternating turns', 'Perfect information'],
  tags: ['quick', 'family', 'strategy'],
  components: ['One star chart', 'Comet marks', 'Ringed-planet marks'],
  objective: 'Connect a straight line of your own marks.',
  credits: 'Traditional game (noughts and crosses). Artwork and engine made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: \`Be first to connect \${c.lineLength} of your marks in a straight line: across, down or diagonally.\` },
    { title: 'On your turn', body: c.gravity ? 'Choose a column. Your mark falls to the lowest empty space in it.' : \`Place one mark on any empty space of the \${c.boardSize} by \${c.boardSize} chart. Marks never move.\` },
    { title: 'Draws', body: 'If the chart fills up with no line, nobody wins the round.' },
    { title: 'Series', body: c.bestOf === 1 ? 'A single round decides the game.' : \`Best of \${c.bestOf}. The starting player changes every round, and a drawn round still counts as played.\` },
  ],
  defaultConfiguration: { boardSize: 3, lineLength: 3, bestOf: 1, gravity: false },
  configurationSchema: stellarConfig,
  configurationFields: [
    { key: 'boardSize', type: 'integer', label: 'Chart size', help: 'Spaces along each side of the board.', min: 3, max: 10 },
    { key: 'lineLength', type: 'integer', label: 'Winning line', help: 'How many marks in a row win the round.', min: 3, max: 6 },
    { key: 'bestOf', type: 'choice', label: 'Series', help: 'How many rounds to play.', options: [1, 3, 5, 7].map((v) => ({ value: v, label: v === 1 ? 'One round' : \`Best of \${v}\` })) },
    { key: 'gravity', type: 'boolean', label: 'Gravity', help: 'Marks fall to the bottom of their column.' },
  ],
  artwork: { planet: 'ice', landscape: 'crystals', primary: '#45D9FF', secondary: '#3B6BFF', accent: '#F5F7FF', sky: '#0A1E4A', ground: '#123A7A' },
  template: { name: 'Line-up game', blurb: 'Players take turns filling a grid, racing to connect a line.' },

  createInitialState({ players, config }) {
    return {
      config,
      order: players.map((p) => p.id),
      names: Object.fromEntries(players.map((p) => [p.id, p.name])),
      cells: Array(config.boardSize ** 2).fill(-1),
      turn: 0, starter: 0, round: 1,
      wins: players.map(() => 0), draws: 0,
      phase: 'play', line: [], lastCell: null, roundWinner: null, moves: 0, forfeit: null,
    }
  },
  getActivePlayers: (s) => (s.phase === 'play' ? [s.order[s.turn]!] : []),
  getLegalActions(s, playerId) {
    if (s.phase !== 'play' || s.order[s.turn] !== playerId) return []
    return openCells(s).map((cell) => ({ type: 'place', cell }))
  },
  validateAction(s, playerId, action) {
    if (s.phase === 'done') return no('This game is over.')
    if (s.phase === 'between') return no('The next round is about to start.')
    if (!s.order.includes(playerId)) return no('You are not playing in this game.')
    if (s.order[s.turn] !== playerId) return no(\`It is \${s.names[s.order[s.turn]!]}'s turn.\`)
    if (matchesLegal(this.getLegalActions(s, playerId), action)) return ok
    const cell = (action as { cell?: unknown } | null)?.cell
    if (typeof cell === 'number' && s.cells[cell] !== undefined && s.cells[cell] !== -1) return no('That space is already taken.')
    if (s.config.gravity) return no('With gravity on, marks must rest on the floor or on another mark.')
    return no('That is not a space on this chart.')
  },
  applyAction(prev, playerId, { cell }) {
    const s = structuredClone(prev)
    const seat = s.turn
    const size = s.config.boardSize
    s.cells[cell] = seat
    s.lastCell = cell
    s.moves++
    const events: GameEvent[] = [{ kind: 'place', playerId, text: \`\${s.names[playerId]} marked \${cellName(cell, size)}\` }]
    const line = findLine(s.cells, size, s.config.lineLength, cell)
    const full = s.cells.every((c) => c !== -1)
    if (line.length || full) {
      s.line = line
      s.roundWinner = line.length ? seat : null
      if (line.length) s.wins[seat]!++
      else s.draws++
      s.phase = seriesOver(s) ? 'done' : 'between'
      const which = s.config.bestOf > 1 ? \`round \${s.round}\` : 'the round'
      events.push(line.length
        ? { kind: 'round-win', playerId, text: \`\${s.names[playerId]} connected a line and won \${which}\` }
        : { kind: 'round-draw', text: \`The chart is full. Nobody won \${which}\` })
    } else s.turn = (s.turn + 1) % s.order.length
    return { state: s, events }
  },
  getTimedStep: (s) => (s.phase === 'between' ? { afterMs: 3200, key: \`round-\${s.round}\` } : null),
  applyTimedStep(prev) {
    const s = structuredClone(prev)
    s.round++
    s.starter = (s.starter + 1) % s.order.length
    Object.assign(s, { turn: s.starter, cells: s.cells.map(() => -1), line: [], lastCell: null, roundWinner: null, phase: 'play' })
    return { state: s, events: [{ kind: 'round-start', text: \`Round \${s.round}: \${s.names[s.order[s.turn]!]} starts\` }] }
  },
  getPublicState: (s) => s,
  getPlayerState: (s, id) => ({ seat: s.order.indexOf(id) }),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const best = Math.max(...s.wins)
    let winners = s.order.filter((_, i) => s.wins[i] === best)
    if (s.forfeit) winners = s.order.filter((id) => id !== s.forfeit)
    const draw = winners.length !== 1
    return {
      outcome: draw ? 'draw' : 'win',
      winnerIds: draw ? [] : winners,
      reason: s.forfeit ? \`\${s.names[s.forfeit]} left the game\` : draw ? 'The stars are evenly matched' : s.config.bestOf > 1 ? \`Won \${plural(best, 'round')}\` : \`Connected \${s.config.lineLength} in a line\`,
      ranking: s.order
        .map((playerId, i) => ({
          playerId, score: s.wins[i]!, detail: plural(s.wins[i]!, 'round') + ' won',
          rank: draw ? 1 + s.wins.filter((w) => w > s.wins[i]!).length : winners[0] === playerId ? 1 : 2 + s.wins.filter((w, j) => w > s.wins[i]! && s.order[j] !== winners[0]).length,
        }))
        .sort((a, b) => a.rank - b.rank),
      stats: [
        { label: 'Marks placed', value: String(s.moves) },
        { label: 'Rounds', value: String(s.round) },
        { label: 'Drawn rounds', value: String(s.draws) },
      ],
    }
  },
  serializeState: (s) => JSON.stringify(s),
  restoreState: (d) => JSON.parse(d) as StellarState,
  removePlayer(prev, playerId) {
    const s = structuredClone(prev)
    const seat = s.order.indexOf(playerId)
    if (seat < 0 || s.phase === 'done') return { state: s, events: [] }
    const events: GameEvent[] = [{ kind: 'left', playerId, text: \`\${s.names[playerId]} left the game\` }]
    if (s.order.length === 2) {
      s.forfeit = playerId
      s.phase = 'done'
      return { state: s, events }
    }
    // With 3 or 4 players the rest carry on; the leaver's marks stay as obstacles (seat 9).
    const renumber = (v: number) => (v === seat ? 9 : v > seat && v !== 9 ? v - 1 : v)
    s.cells = s.cells.map(renumber)
    if (s.roundWinner !== null) s.roundWinner = renumber(s.roundWinner)
    s.order.splice(seat, 1)
    s.wins.splice(seat, 1)
    if (s.turn > seat) s.turn--
    s.turn %= s.order.length
    if (s.starter > seat) s.starter--
    s.starter %= s.order.length
    return { state: s, events }
  },
}
`;export{e as default};