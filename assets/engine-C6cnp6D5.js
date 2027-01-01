var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { judge, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { dead, inCheck, keyOf, kindOf, legalMoves, NAME, notation, play, squareName, START, type Kind, type Move, type Position, type Side } from './moves'

export const config = z.strictObject({ clock: z.enum(['none', 'blitz', 'rapid', 'long']), hints: z.boolean() })
export type Config = z.infer<typeof config>
/** Seconds for the whole game, and seconds added after every move. */
export const TIMES: Record<Config['clock'], [number, number]> = { none: [0, 0], blitz: [300, 3], rapid: [900, 10], long: [2700, 0] }
export type Ending = 'mate' | 'stalemate' | 'dead' | 'agreed' | 'repeated' | 'fifty' | 'resigned' | 'time' | 'time-draw'
export interface State extends Seats {
  config: Config
  /** White, then Black. */
  sides: [string, string]
  at: Position
  /** Every position since the last capture or pawn move, to find repetitions. */
  seen: string[]
  /** Single moves since the last capture or pawn move. */
  quiet: number
  last: (Move & { side: Side; piece: string; took: string | null; text: string }) | null
  line: string[]
  lost: string
  /** Who has offered a draw, and when each side last did. */
  offer: Side | null
  offered: [number, number]
  /** Seconds left. */
  left: [number, number]
  over: { how: Ending; winner: Side | null } | null
}
export type Action = ({ type: 'move' } & Move) | { type: 'offer' } | { type: 'accept' } | { type: 'decline' } | { type: 'claim' } | { type: 'resign' }
export interface Public extends PanelInfo {
  config: Config; sides: [string, string]; board: string; turn: Side; check: number | null; last: State['last']; line: string[]; lost: string; offer: Side | null; left: [number, number]; over: State['over']
  /** Why a draw could be claimed now, if it can. */
  claim: 'repeated' | 'fifty' | null
}
export const SIDE = ['White', 'Black'] as const
/** Moves you have to wait before you may offer another draw. */
const PATIENCE = 10
const times = (s: State) => s.seen.filter((k) => k === s.seen.at(-1)).length
const claimable = (s: State): Public['claim'] => (times(s) >= 3 ? 'repeated' : s.quiet >= 100 ? 'fifty' : null)
const bare = (board: string, side: Side) => ![...board].some((c) => c !== ' ' && (c < 'a' ? 0 : 1) === side && kindOf(c) !== 'k')
const WHY: Record<Ending, string> = { mate: 'Checkmate', stalemate: 'Stalemate: no legal move, but no check', dead: 'Neither side has enough pieces to checkmate', agreed: 'Draw by agreement', repeated: 'The same position came up again and again', fifty: 'Too many moves without a capture or a pawn move', resigned: 'Resignation', time: 'Out of time', 'time-draw': 'Out of time, but the other side has only a king' }

function finish(s: State, how: Ending, winner: Side | null, events: GameEvent[]) {
  s.over = { how, winner }
  s.offer = null
  events.push({ kind: 'match', ...(winner === null ? {} : { playerId: s.sides[winner] }), text: winner === null ? \`Draw. \${WHY[how]}\` : \`\${WHY[how]}. \${s.names[s.sides[winner]]} wins\` })
}

export const engine: GameDefinition<State, Action, Config> = {
  id: 'chess',
  version: '1.0.0',
  title: 'Chess',
  tagline: 'Two kings, one hall, no luck at all.',
  description: 'The full game by the official laws, with carved ivory and dark oak pieces in a hall by the northern sea. Castling, en passant, promotion and every kind of draw are looked after for you.',
  galaxy: 'The Classics',
  solarSystem: 'Strategy Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 2,
  engineLimits: { min: 2, max: 2 },
  estimatedDuration: [20, 60],
  difficulty: 'hard',
  ageGuidance: '6+',
  mechanics: ['Strategy', 'Capturing', 'Perfect information'],
  tags: ['two-player', 'strategy', 'traditional'],
  components: ['Chessboard', '16 white pieces', '16 black pieces', 'Clock'],
  objective: 'Checkmate your opponent’s king.',
  credits: 'A traditional game, played to the FIDE Laws of Chess of 2023. Carved pieces and hall drawn for Planet Play. Unofficial. Not connected with FIDE.',
  // The clock changes the state every second. A move is judged on the board as it is, so it never comes too late for that.
  simultaneous: true,
  rules: (c) => [
    { title: 'Goal', body: 'Attack your opponent’s king so that no move can save it. That is checkmate, and it wins the game.' },
    { title: 'Turns', body: 'White moves first, then you take turns. Move one piece to an empty square, or to a square with an enemy piece, which is captured. Only a knight may jump over other pieces.' },
    { title: 'The pieces', body: 'King: one square any way.\\nQueen: any distance in a straight or diagonal line.\\nRook: any distance along a file or rank.\\nBishop: any distance diagonally.\\nKnight: two squares one way and one to the side.\\nPawn: one square forward, or two from its first square. It captures one square diagonally forward.' },
    { title: 'Castling', body: 'Once a game, move your king two squares towards a rook, and the rook jumps to the other side of it. Neither may have moved before, nothing may stand between them, and the king may not be in check, pass through check or end in check.' },
    { title: 'En passant', body: 'If a pawn moves two squares and lands beside an enemy pawn, that pawn may capture it as if it had moved only one. This is only possible on the very next move.' },
    { title: 'Promotion', body: 'A pawn that reaches the far rank becomes a queen, rook, bishop or knight of your choice.' },
    { title: 'Check', body: 'A king under attack is in check, and you must end the check at once. You may never leave or put your own king in check. Your phone only allows legal moves.' },
    { title: 'Draws', body: 'The game is drawn if a player has no legal move but is not in check (stalemate), if neither side could ever give checkmate, or if you agree. You may claim a draw when the same position comes up for the third time, or after 50 moves each without a capture or pawn move. It is drawn by itself at the fifth time, or after 75 moves each.' },
    ...(c.clock === 'none' ? [] : [{ title: 'Clock', body: \`Each player has \${plural(TIMES[c.clock][0] / 60, 'minute')} for the whole game\${TIMES[c.clock][1] ? \`, and gets \${TIMES[c.clock][1]} seconds more after every move\` : ''}. Run out and you lose, unless your opponent has only a king left. Then it is a draw.\` }]),
  ],
  defaultConfiguration: { clock: 'none', hints: true },
  configurationSchema: config,
  configurationFields: [
    { key: 'clock', type: 'choice', label: 'Clock', help: 'Time for each player for the whole game.', options: [{ value: 'none', label: 'No clock' }, { value: 'blitz', label: '5 minutes, +3 seconds a move' }, { value: 'rapid', label: '15 minutes, +10 seconds a move' }, { value: 'long', label: '45 minutes' }] },
    { key: 'hints', type: 'boolean', label: 'Show possible moves', help: 'Mark the squares a chosen piece can go to.' },
  ],
  artwork: { skin: 'chess', planet: 'banded', landscape: 'mesas', primary: '#B5452F', secondary: '#24313A', accent: '#EFE3C6', sky: '#1B252D', ground: '#5C4632' },

  createInitialState({ players, config }) {
    const t = TIMES[config.clock][0]
    return { ...seatsOf(players), config, sides: [players[0]!.id, players[1]!.id], at: START, seen: [keyOf(START)], quiet: 0, last: null, line: [], lost: '', offer: null, offered: [-PATIENCE * 2, -PATIENCE * 2], left: [t, t], over: null }
  },
  getActivePlayers: (s) => (s.over || s.order.length < 2 ? [] : [s.sides[s.offer === null ? s.at.turn : 1 - s.offer]!]),
  getLegalActions(s, id) {
    if (!this.getActivePlayers(s).includes(id)) return []
    if (s.offer !== null) return [{ type: 'accept' }, { type: 'decline' }]
    return [...legalMoves(s.at).map((m): Action => ({ type: 'move', ...m })), ...(claimable(s) ? [{ type: 'claim' } as const] : []), ...(s.line.length - s.offered[s.at.turn] >= PATIENCE * 2 ? [{ type: 'offer' } as const] : []), { type: 'resign' }]
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => {
      if (a.type === 'offer') return 'You offered a draw not long ago.'
      if (a.type === 'claim') return 'A draw cannot be claimed in this position.'
      if (a.type !== 'move' || s.offer !== null) return s.offer !== null ? 'Answer the offer of a draw first.' : 'That is not a move in this game.'
      return inCheck(s.at) ? 'Your king is in check, and that does not help.' : 'That piece cannot go there.'
    })
  },
  applyAction(prev, id, a) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const side = s.sides.indexOf(id) as Side
    const other = (1 - side) as Side
    if (a.type === 'resign') finish(s, 'resigned', other, events)
    else if (a.type === 'claim') finish(s, claimable(s)!, null, events)
    else if (a.type === 'offer') { s.offer = side; s.offered[side] = s.line.length; events.push({ kind: 'offer', playerId: id, text: \`\${s.names[id]} offers a draw\` }) }
    else if (a.type === 'accept') finish(s, 'agreed', null, events)
    else if (a.type === 'decline') { s.offer = null; events.push({ kind: 'refuse', playerId: id, text: \`\${s.names[id]} plays on\` }) }
    else {
      const m: Move = { from: a.from, to: a.to, ...(a.promote ? { promote: a.promote } : {}) }
      const text = notation(s.at, m)
      const piece = s.at.board[m.from]!
      const pawn = kindOf(piece) === 'p'
      const took = pawn && m.to === s.at.passing ? (side ? 'P' : 'p') : s.at.board[m.to] === ' ' ? null : s.at.board[m.to]!
      s.at = play(s.at, m)
      s.quiet = pawn || took ? 0 : s.quiet + 1
      if (!s.quiet) s.seen = []
      s.seen.push(keyOf(s.at))
      s.last = { ...m, side, piece, took, text }
      s.line.push(text)
      if (took) s.lost += took
      s.left[side] += TIMES[s.config.clock][1]
      const castled = text.startsWith('0-0')
      events.push({ kind: a.promote ? 'crown' : took ? 'capture' : 'move', playerId: id, text: castled ? \`\${s.names[id]} castled\` : \`\${s.names[id]}: \${NAME[kindOf(piece)]} \${took ? \`takes \${NAME[kindOf(took)]} on\` : 'to'} \${squareName(m.to)}\${a.promote ? \`, now a \${NAME[a.promote as Kind]}\` : ''}\` })
      const check = inCheck(s.at)
      if (!legalMoves(s.at).length) finish(s, check ? 'mate' : 'stalemate', check ? side : null, events)
      else if (dead(s.at.board)) finish(s, 'dead', null, events)
      else if (times(s) >= 5) finish(s, 'repeated', null, events)
      else if (s.quiet >= 150) finish(s, 'fifty', null, events)
      else if (check) events.push({ kind: 'alert', playerId: s.sides[other], text: 'Check!' })
    }
    return { state: s, events }
  },
  getTimedStep: (s) => (s.config.clock === 'none' || s.over || s.order.length < 2 ? null : { afterMs: 1000, key: \`\${s.line.length}-\${s.offer}-\${s.left[s.at.turn]}\` }),
  applyTimedStep(prev) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const side = s.at.turn
    s.left[side] = Math.max(0, s.left[side] - 1)
    if (!s.left[side]) { const other = (1 - side) as Side; if (bare(s.at.board, other)) finish(s, 'time-draw', null, events); else finish(s, 'time', other, events) }
    return { state: s, events }
  },
  getPublicState(s): Public {
    const check = inCheck(s.at)
    const count = Math.ceil(s.line.length / 2)
    return {
      config: s.config, order: s.order, sides: s.sides, board: s.at.board, turn: s.at.turn, check: check ? s.at.board.indexOf(s.at.turn ? 'k' : 'K') : null, last: s.last, line: s.line.slice(-16), lost: s.lost, offer: s.offer, left: s.left, over: s.over, claim: s.over ? null : claimable(s),
      tally: Object.fromEntries(s.order.map((id) => [id, SIDE[s.sides.indexOf(id)]!])),
      progress: { label: 'Move', text: String(Math.max(1, count)), value: Math.min(1, s.lost.length / 30) },
    }
  },
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (!s.over && s.order.length > 1) return null
    const winners = s.order.length === 1 ? s.order : s.over!.winner === null ? [] : [s.sides[s.over!.winner]!]
    return {
      outcome: winners.length ? 'win' : 'draw', winnerIds: winners, reason: s.over ? WHY[s.over.how] : 'The other player left',
      ranking: rankBy(s.order, (id) => (winners.includes(id) ? 1 : winners.length ? 0 : 0.5), (id) => SIDE[s.sides.indexOf(id)]!),
      stats: [{ label: 'Moves', value: String(Math.ceil(s.line.length / 2)) }, { label: 'Pieces captured', value: String(s.lost.length) }, ...(s.last ? [{ label: 'Last move', value: s.last.text }] : [])],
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