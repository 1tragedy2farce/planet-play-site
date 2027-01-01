var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { judge, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

export const SLOTS = 4
export const COLOURS = ['red', 'yellow', 'green', 'blue', 'white', 'violet'] as const
export const BLANK = -1
export const config = z.strictObject({ games: z.union([z.literal(2), z.literal(4), z.literal(6)]), rows: z.union([z.literal(8), z.literal(10), z.literal(12)]), blanks: z.boolean() })
export type Config = z.infer<typeof config>
export interface Guess { pegs: number[]; red: number; white: number }
export interface State extends Seats {
  config: Config
  seats: [string, string]
  maker: string
  game: number
  /** Secret until the game ends. */
  code: number[]
  /** The row being set up. The Codemaker's is secret. */
  row: number[]
  guesses: Guess[]
  phase: 'code' | 'guess' | 'reveal' | 'done'
  scores: Record<string, number>
  history: { maker: string; points: number; broken: boolean; rows: number }[]
  walkover: boolean
}
export type Action = { type: 'set'; slot: number; colour: number } | { type: 'submit' }
export interface Public extends PanelInfo {
  config: Config; seats: [string, string]; maker: string; decoder: string; game: number; phase: State['phase']; row: number[]; guesses: Guess[]; code: number[] | null
  scores: Record<string, number>; last: State['history'][number] | null
}
export interface Private { row: number[]; code: number[] | null }

/** Red for the right colour in the right place, white for the right colour somewhere else. A vacant hole counts as a colour. */
export function indicate(code: readonly number[], guess: readonly number[]): { red: number; white: number } {
  const red = code.filter((c, i) => c === guess[i]).length
  const count = (row: readonly number[], c: number) => row.filter((x) => x === c).length
  const shared = [...new Set(code)].reduce((n, c) => n + Math.min(count(code, c), count(guess, c)), 0)
  return { red, white: shared - red }
}
const decoderOf = (s: State) => s.seats.find((id) => id !== s.maker)!
const empty = () => Array<number>(SLOTS).fill(BLANK)

export const engine: GameDefinition<State, Action, Config> = {
  id: 'cipher-room',
  version: '1.0.0',
  title: 'Cipher Room',
  tagline: 'Four lamps, one secret. Plays by the rules of Mastermind.',
  description: 'One of you sets a secret code on your phone. The other sends guesses to the big receiver, which answers with red and white indicators and nothing more. Then you swap chairs.',
  galaxy: 'The Classics',
  solarSystem: 'Strategy Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 2,
  engineLimits: { min: 2, max: 2 },
  estimatedDuration: [10, 25],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Deduction', 'Hidden code'],
  tags: ['two-player', 'quick', 'logic'],
  components: ['Code pegs in 6 colours', 'Red and white indicator pegs'],
  objective: 'Break your opponent’s codes in fewer guesses than they need for yours.',
  credits: 'Played to the rules of Mastermind (2001 edition). Listening station artwork made for Planet Play. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'You take turns as Codemaker and Decoder. The Codemaker scores a point for every guess the Decoder needs, so set codes that are hard to break.' },
    { title: 'The code', body: \`The Codemaker sets a secret row of four code pegs, in any mix of the six colours. Colours may repeat.\${c.blanks ? ' One or more holes may be left blank, which works like a seventh colour.' : ''}\` },
    { title: 'Guessing', body: 'The Decoder places a row of four pegs. The answer appears beside it, and the row stays on the board.' },
    { title: 'Indicator pegs', body: \`Red: a peg of the right colour in the right place.\\nWhite: a peg of the right colour in the wrong place.\\nNothing: a peg that is not in the code.\${c.blanks ? '\\nA blank hole counts as a colour here too.' : ''}\\nThe indicators never say which peg they mean.\` },
    { title: 'Scoring', body: \`The game ends when the code is broken. The Codemaker scores one point for every row used. If \${c.rows} rows go by without the answer, the Codemaker scores \${c.rows} and one more.\` },
    { title: 'Winning', body: \`Swap roles after each game. After \${c.games} games the higher score wins.\` },
  ],
  defaultConfiguration: { games: 4, rows: 10, blanks: false },
  configurationSchema: config,
  configurationFields: [
    { key: 'games', type: 'choice', label: 'Games', help: 'Always an even number, so that both set the same number of codes.', options: [{ value: 2, label: '2 games' }, { value: 4, label: '4 games' }, { value: 6, label: '6 games' }] },
    { key: 'rows', type: 'choice', label: 'Guesses', help: 'How many tries the Decoder has.', options: [{ value: 8, label: '8' }, { value: 10, label: '10' }, { value: 12, label: '12' }] },
    { key: 'blanks', type: 'boolean', label: 'Advanced game', help: 'Holes in the code may be left blank, like a seventh colour.' },
  ],
  artwork: { skin: 'cipher-room', planet: 'banded', landscape: 'mesas', primary: '#F0A63A', secondary: '#6E3B1F', accent: '#F3E7C9', sky: '#17130F', ground: '#3A2A1D' },

  createInitialState: ({ players, config }) => ({
    ...seatsOf(players), config, seats: [players[0]!.id, players[1]!.id], maker: players[0]!.id, game: 1, code: [], row: empty(), guesses: [], phase: 'code',
    scores: Object.fromEntries(players.map((p) => [p.id, 0])), history: [], walkover: false,
  }),
  getActivePlayers: (s) => (s.phase === 'code' ? [s.maker] : s.phase === 'guess' ? [decoderOf(s)] : []),
  getLegalActions(s, id) {
    if (!this.getActivePlayers(s).includes(id)) return []
    const sets = s.row.flatMap((now, slot) => [BLANK, ...COLOURS.map((_, i) => i)].filter((c) => c !== now).map((colour): Action => ({ type: 'set', slot, colour })))
    return s.config.blanks || !s.row.includes(BLANK) ? [{ type: 'submit' }, ...sets] : sets
  },
  validateAction(s, id, action) { return judge(this, s, id, action, (a) => (a.type === 'submit' ? 'Fill all four holes first.' : 'That peg cannot go there.')) },
  applyAction(prev, id, action) {
    const s = structuredClone(prev)
    if (action.type === 'set') { s.row[action.slot] = action.colour; return { state: s, events: [] } }
    const me = s.names[id]!
    if (s.phase === 'code') {
      Object.assign(s, { code: s.row, row: empty(), phase: 'guess' })
      return { state: s, events: [{ kind: 'place', playerId: id, text: \`\${me} has set the code\` }] }
    }
    const answer = indicate(s.code, s.row)
    s.guesses.push({ pegs: s.row, ...answer })
    s.row = empty()
    const events: GameEvent[] = [{ kind: answer.red + answer.white ? 'flip' : 'miss', playerId: id, text: \`\${me} guessed: \${answer.red} red, \${answer.white} white\` }]
    const broken = answer.red === SLOTS
    if (broken || s.guesses.length === s.config.rows) {
      const points = s.guesses.length + (broken ? 0 : 1)
      s.scores[s.maker]! += points
      s.history.push({ maker: s.maker, points, broken, rows: s.guesses.length })
      s.phase = 'reveal'
      events.push({ kind: broken ? 'match' : 'round-win', playerId: broken ? id : s.maker, text: broken ? \`\${me} broke the code with \${plural(s.guesses.length, 'guess', 'guesses')}\` : \`The code held. \${plural(points, 'point')} for \${s.names[s.maker]}\` })
      if (s.game === s.config.games) s.phase = 'done'
    }
    return { state: s, events }
  },
  getTimedStep: (s) => (s.phase === 'reveal' ? { afterMs: 9000, key: \`game-\${s.game}\` } : null),
  applyTimedStep(prev) {
    const s = structuredClone(prev)
    Object.assign(s, { maker: decoderOf(s), game: s.game + 1, code: [], row: empty(), guesses: [], phase: 'code' })
    return { state: s, events: [{ kind: 'start', text: \`Game \${s.game}. \${s.names[s.maker]} is the Codemaker\` }] }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, seats: s.seats, maker: s.maker, decoder: decoderOf(s), game: s.game, phase: s.phase,
    // While the code is being set, everyone may see how many holes are filled but not with what.
    row: s.phase === 'guess' ? s.row : [], guesses: s.guesses, code: s.phase === 'reveal' || s.phase === 'done' ? s.code : null, scores: s.scores, last: s.history.at(-1) ?? null,
    tally: Object.fromEntries(s.order.map((id) => [id, plural(s.scores[id]!, 'point')])), progress: { label: 'Game', text: \`\${s.game} of \${s.config.games}\`, value: s.game / s.config.games },
  }),
  getPlayerState: (s, id): Private => (id === s.maker ? { row: s.phase === 'code' ? s.row : [], code: s.phase === 'code' ? null : s.code } : { row: s.phase === 'guess' ? s.row : [], code: null }),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const best = Math.max(...s.order.map((id) => s.scores[id]!))
    const winners = s.order.filter((id) => s.scores[id] === best)
    const draw = winners.length > 1
    const broken = s.history.filter((h) => h.broken)
    return {
      outcome: draw ? 'draw' : 'win', winnerIds: draw ? [] : winners, reason: s.walkover ? 'The other player left' : draw ? \`Level on \${plural(best, 'point')}\` : 'The harder codes to break',
      ranking: rankBy(s.order, (id) => s.scores[id]!, (id) => plural(s.scores[id]!, 'point')),
      stats: [{ label: 'Codes broken', value: \`\${broken.length} of \${s.history.length}\` }, { label: 'Fastest break', value: broken.length ? plural(Math.min(...broken.map((h) => h.rows)), 'guess', 'guesses') : 'None' }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    s.order = s.order.filter((x) => x !== id)
    Object.assign(s, { phase: 'done', walkover: true })
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};