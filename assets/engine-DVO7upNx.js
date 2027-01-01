var e=`import { z } from 'zod'
import { matchesLegal, no, ok, type GameDefinition, type GameEvent, type GameResult } from '../../shared/game'

export const draughtsConfig = z.strictObject({
  boardSize: z.union([z.literal(6), z.literal(8), z.literal(10)]),
  mandatoryCapture: z.boolean(),
  menCaptureBackward: z.boolean(),
  flyingKings: z.boolean(),
  objective: z.enum(['capture', 'giveaway']),
  drawAfter: z.union([z.literal(20), z.literal(40), z.literal(60)]),
})
export type DraughtsConfig = z.infer<typeof draughtsConfig>

/** 0 empty, 1/2 dark man/king (seat 0, moves first, up the board), 3/4 light man/king (seat 1). */
export type Piece = 0 | 1 | 2 | 3 | 4
export const seatOf = (p: Piece) => (p === 0 ? -1 : p <= 2 ? 0 : 1)
export const isKing = (p: Piece) => p === 2 || p === 4

export interface DraughtsState {
  config: DraughtsConfig
  order: string[]
  names: Record<string, string>
  board: Piece[]
  turn: number
  /** Square of the piece that is midway through a multiple capture. */
  chain: number | null
  /** Each player's moves since the last capture or advance by a man. */
  quietMoves: number
  positions: Record<string, number>
  captured: [number, number]
  crowned: [number, number]
  moves: number
  last: { from: number; to: number; captured: number | null } | null
  drawOffer: string | null
  outcome: { winner: number | null; reason: string } | null
}

export type DraughtsMove = { type: 'move'; from: number; to: number }
export type DraughtsAction =
  | DraughtsMove
  | { type: 'end-turn' }
  | { type: 'offer-draw' }
  | { type: 'accept-draw' }
  | { type: 'decline-draw' }
  | { type: 'resign' }

interface Step { from: number; to: number; captured: number | null }

export const squareName = (sq: number, size: number) =>
  \`\${String.fromCharCode(65 + (sq % size))}\${size - Math.floor(sq / size)}\`

function stepsFrom(s: DraughtsState, from: number): { quiet: Step[]; captures: Step[] } {
  const { boardSize: n, flyingKings, menCaptureBackward } = s.config
  const piece = s.board[from]!
  const seat = seatOf(piece)
  const king = isKing(piece)
  const forward = seat === 0 ? -1 : 1
  const row = Math.floor(from / n)
  const col = from % n
  const quiet: Step[] = []
  const captures: Step[] = []
  const at = (r: number, c: number) => (r < 0 || c < 0 || r >= n || c >= n ? null : s.board[r * n + c]!)
  for (const dr of [-1, 1])
    for (const dc of [-1, 1]) {
      const mayStep = king || dr === forward
      const mayCapture = king || dr === forward || menCaptureBackward
      if (king && flyingKings) {
        let i = 1
        while (at(row + dr * i, col + dc * i) === 0) {
          quiet.push({ from, to: (row + dr * i) * n + col + dc * i, captured: null })
          i++
        }
        const hit = at(row + dr * i, col + dc * i)
        if (hit !== null && seatOf(hit) === 1 - seat) {
          const captured = (row + dr * i) * n + col + dc * i
          for (let j = i + 1; at(row + dr * j, col + dc * j) === 0; j++)
            captures.push({ from, to: (row + dr * j) * n + col + dc * j, captured })
        }
        continue
      }
      const near = at(row + dr, col + dc)
      if (near === 0 && mayStep) quiet.push({ from, to: (row + dr) * n + col + dc, captured: null })
      if (near !== null && near !== 0 && seatOf(near) === 1 - seat && mayCapture && at(row + 2 * dr, col + 2 * dc) === 0)
        captures.push({ from, to: (row + 2 * dr) * n + col + 2 * dc, captured: (row + dr) * n + col + dc })
    }
  return { quiet, captures }
}

export function legalSteps(s: DraughtsState): Step[] {
  if (s.outcome) return []
  if (s.chain !== null) return stepsFrom(s, s.chain).captures
  const quiet: Step[] = []
  const captures: Step[] = []
  s.board.forEach((p, i) => {
    if (seatOf(p) !== s.turn) return
    const x = stepsFrom(s, i)
    quiet.push(...x.quiet)
    captures.push(...x.captures)
  })
  return captures.length && s.config.mandatoryCapture ? captures : [...captures, ...quiet]
}

const positionKey = (s: DraughtsState) => \`\${s.turn}:\${s.board.join('')}\`

function passTurn(s: DraughtsState, events: GameEvent[]) {
  s.chain = null
  s.turn = 1 - s.turn
  const key = positionKey(s)
  s.positions[key] = (s.positions[key] ?? 0) + 1
  const giveaway = s.config.objective === 'giveaway'
  const nextName = s.names[s.order[s.turn]!]!
  if (legalSteps(s).length === 0) {
    const empty = !s.board.some((p) => seatOf(p) === s.turn)
    s.outcome = {
      winner: giveaway ? s.turn : 1 - s.turn,
      reason: empty ? (giveaway ? \`\${nextName} gave away every piece\` : 'Captured every piece') : giveaway ? \`\${nextName} has no moves left\` : \`\${nextName} has no legal moves\`,
    }
  } else if (s.positions[key]! >= 3) s.outcome = { winner: null, reason: 'The same position came up three times' }
  else if (s.quietMoves >= s.config.drawAfter * 2) s.outcome = { winner: null, reason: \`\${s.config.drawAfter} moves each without progress\` }
  if (s.outcome) events.push({ kind: 'end', text: s.outcome.reason })
}

export const orbitalDraughts: GameDefinition<DraughtsState, DraughtsAction, DraughtsConfig> = {
  id: 'orbital-draughts',
  version: '1.0.0',
  title: 'Orbital Draughts',
  tagline: 'Leap, capture and crown your fleet.',
  description:
    'English draughts on a polished board in high orbit. Slide your discs along the diagonals, chain captures together and crown a king on the far side. Easy to learn, deep enough for a lifetime.',
  galaxy: 'Strategy',
  solarSystem: 'Abstract Strategy',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 2,
  engineLimits: { min: 2, max: 2 },
  estimatedDuration: [10, 30],
  difficulty: 'medium',
  ageGuidance: '7+',
  mechanics: ['Diagonal movement', 'Mandatory capture', 'Promotion'],
  tags: ['strategy'],
  components: ['One 8 by 8 board', '12 dark discs', '12 light discs'],
  objective: 'Capture or trap all of your opponent’s discs.',
  credits: 'Traditional game (English draughts). Artwork and engine made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: c.objective === 'giveaway' ? 'Reverse rules: win by losing all of your discs, or by having no legal move.' : 'Capture all of the opposing discs, or leave your opponent with no legal move.' },
    { title: 'Moving', body: \`The dark side moves first. Discs move one space diagonally forward onto an empty dark square. \${c.flyingKings ? 'Kings fly any distance along a clear diagonal.' : 'Kings move one space in any diagonal direction.'}\` },
    { title: 'Capturing', body: \`Jump over a neighbouring enemy disc into the empty square behind it. \${c.menCaptureBackward ? 'Ordinary discs may capture backwards too.' : 'Ordinary discs only capture forwards.'} \${c.mandatoryCapture ? 'If you can capture, you must, and you keep jumping with the same disc while more captures are available. You may choose which capture to make.' : 'Captures are optional, and you may stop after any jump.'}\` },
    { title: 'Kings', body: 'A disc that reaches the far row becomes a king. Being crowned ends your turn.' },
    { title: 'Draws', body: \`The game is drawn if the same position occurs three times, after \${c.drawAfter} moves each with no capture and no advance by an ordinary disc, or when both players agree.\` },
  ],
  defaultConfiguration: { boardSize: 8, mandatoryCapture: true, menCaptureBackward: false, flyingKings: false, objective: 'capture', drawAfter: 40 },
  configurationSchema: draughtsConfig,
  configurationFields: [
    { key: 'boardSize', type: 'choice', label: 'Board', help: 'A smaller board makes a faster game.', options: [{ value: 6, label: '6 by 6' }, { value: 8, label: '8 by 8' }, { value: 10, label: '10 by 10' }] },
    { key: 'objective', type: 'choice', label: 'How to win', help: 'Giveaway turns the game upside down.', options: [{ value: 'capture', label: 'Capture all' }, { value: 'giveaway', label: 'Giveaway' }] },
    { key: 'mandatoryCapture', type: 'boolean', label: 'Must capture', help: 'Players have to take a capture when one is available.' },
    { key: 'menCaptureBackward', type: 'boolean', label: 'Backward captures', help: 'Ordinary discs may capture backwards.' },
    { key: 'flyingKings', type: 'boolean', label: 'Flying kings', help: 'Kings travel any distance along a diagonal.' },
    { key: 'drawAfter', type: 'choice', label: 'Draw limit', help: 'Moves each without progress before the game is drawn.', options: [20, 40, 60].map((v) => ({ value: v, label: \`\${v} moves\` })) },
  ],
  artwork: { planet: 'ringed', landscape: 'mesas', primary: '#FF9A5A', secondary: '#8E3B6E', accent: '#FFE0B0', sky: '#2B1238', ground: '#5B2340' },

  createInitialState({ players, config }) {
    const n = config.boardSize
    const rows = n / 2 - 1
    const board = Array.from({ length: n * n }, (_, i): Piece => {
      const r = Math.floor(i / n)
      if ((r + (i % n)) % 2 === 0) return 0 // light squares are never used
      return r < rows ? 3 : r >= n - rows ? 1 : 0
    })
    const s: DraughtsState = {
      config, order: players.map((p) => p.id),
      names: Object.fromEntries(players.map((p) => [p.id, p.name])),
      board, turn: 0, chain: null, quietMoves: 0, positions: {},
      captured: [0, 0], crowned: [0, 0], moves: 0, last: null, drawOffer: null, outcome: null,
    }
    s.positions[positionKey(s)] = 1
    return s
  },
  getActivePlayers: (s) => (s.outcome ? [] : [s.order[s.turn]!]),
  getLegalActions(s, playerId) {
    if (s.outcome || !s.order.includes(playerId)) return []
    const out: DraughtsAction[] = []
    if (s.order[s.turn] === playerId) {
      out.push(...legalSteps(s).map(({ from, to }): DraughtsAction => ({ type: 'move', from, to })))
      if (s.chain !== null && !s.config.mandatoryCapture) out.push({ type: 'end-turn' })
    }
    if (s.drawOffer && s.drawOffer !== playerId) out.push({ type: 'accept-draw' }, { type: 'decline-draw' })
    else if (!s.drawOffer) out.push({ type: 'offer-draw' })
    out.push({ type: 'resign' })
    return out
  },
  validateAction(s, playerId, action) {
    if (s.outcome) return no('This game is over.')
    if (!s.order.includes(playerId)) return no('You are not playing in this game.')
    if (matchesLegal(this.getLegalActions(s, playerId), action)) return ok
    const a = (action ?? {}) as Partial<DraughtsMove>
    if (s.order[s.turn] !== playerId) return no(\`It is \${s.names[s.order[s.turn]!]}'s turn.\`)
    if ((a.type as string) === 'offer-draw') return no('A draw has already been offered.')
    if (a.type !== 'move' || typeof a.from !== 'number' || typeof a.to !== 'number') return no('That action is not available right now.')
    const piece = s.board[a.from]
    if (!piece || seatOf(piece) !== s.turn) return no('That is not one of your discs.')
    if (s.chain !== null && a.from !== s.chain) return no('Keep capturing with the same disc.')
    if (s.config.mandatoryCapture && legalSteps(s).some((x) => x.captured !== null)) return no('You have a capture available, so you must take it.')
    return no('That disc cannot move there.')
  },
  applyAction(prev, playerId, action) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const me = s.names[playerId]!
    switch (action.type) {
      case 'move': {
        const step = legalSteps(s).find((x) => x.from === action.from && x.to === action.to)!
        const n = s.config.boardSize
        const seat = s.turn as 0 | 1
        const wasMan = !isKing(s.board[step.from]!)
        s.board[step.to] = s.board[step.from]!
        s.board[step.from] = 0
        s.last = step
        s.moves++
        s.drawOffer = s.drawOffer === playerId ? s.drawOffer : null
        s.quietMoves = step.captured !== null || wasMan ? 0 : s.quietMoves + 1
        if (step.captured !== null) {
          s.board[step.captured] = 0
          s.captured[seat]++
          s.positions = {}
          events.push({ kind: 'capture', playerId, text: \`\${me} captured on \${squareName(step.captured, n)}\` })
        } else events.push({ kind: 'move', playerId, text: \`\${me} moved \${squareName(step.from, n)} to \${squareName(step.to, n)}\` })
        const crowned = wasMan && Math.floor(step.to / n) === (seat === 0 ? 0 : n - 1)
        if (crowned) {
          s.board[step.to] = seat === 0 ? 2 : 4
          s.crowned[seat]++
          events.push({ kind: 'crown', playerId, text: \`\${me} crowned a king on \${squareName(step.to, n)}\` })
        }
        if (step.captured !== null && !crowned && stepsFrom(s, step.to).captures.length) s.chain = step.to
        else passTurn(s, events)
        break
      }
      case 'end-turn': passTurn(s, events); break
      case 'offer-draw': s.drawOffer = playerId; events.push({ kind: 'offer', playerId, text: \`\${me} offered a draw\` }); break
      case 'decline-draw': s.drawOffer = null; events.push({ kind: 'offer', playerId, text: \`\${me} declined the draw\` }); break
      case 'accept-draw': s.outcome = { winner: null, reason: 'Both players agreed to a draw' }; events.push({ kind: 'end', text: 'Both players agreed to a draw' }); break
      case 'resign': s.outcome = { winner: 1 - s.order.indexOf(playerId), reason: \`\${me} resigned\` }; events.push({ kind: 'end', playerId, text: \`\${me} resigned\` }); break
    }
    return { state: s, events }
  },
  getPublicState: ({ positions: _, ...s }) => ({ ...s, movable: [...new Set(legalSteps(asFull(s)).map((x) => x.from))] }),
  getPlayerState: (s, id) => ({ seat: s.order.indexOf(id) }),
  getGameResult(s): GameResult | null {
    if (!s.outcome) return null
    const w = s.outcome.winner
    return {
      outcome: w === null ? 'draw' : 'win',
      winnerIds: w === null ? [] : [s.order[w]!],
      reason: s.outcome.reason,
      ranking: s.order
        .map((playerId, i) => ({ playerId, rank: w === null || w === i ? 1 : 2, score: s.captured[i]!, detail: \`\${s.captured[i]} captured, \${s.crowned[i]} crowned\` }))
        .sort((a, b) => a.rank - b.rank),
      stats: [
        { label: 'Moves', value: String(s.moves) },
        { label: 'Discs captured', value: String(s.captured[0] + s.captured[1]) },
        { label: 'Kings crowned', value: String(s.crowned[0] + s.crowned[1]) },
      ],
    }
  },
  serializeState: (s) => JSON.stringify(s),
  restoreState: (d) => JSON.parse(d) as DraughtsState,
  removePlayer(prev, playerId) {
    const s = structuredClone(prev)
    const seat = s.order.indexOf(playerId)
    if (seat < 0 || s.outcome) return { state: s, events: [] }
    s.outcome = { winner: 1 - seat, reason: \`\${s.names[playerId]} left the game\` }
    return { state: s, events: [{ kind: 'left', playerId, text: s.outcome.reason }] }
  },
}

// legalSteps never reads \`positions\`, so the public copy can go without it.
const asFull = (s: Omit<DraughtsState, 'positions'>) => s as DraughtsState
`;export{e as default};