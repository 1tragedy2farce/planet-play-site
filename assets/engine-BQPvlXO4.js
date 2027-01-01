var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { shuffle } from '../../../shared/rng'
import { judge, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

export const config = z.strictObject({ goal: z.union([z.literal(6), z.literal(4), z.literal(2)]) })
export type Config = z.infer<typeof config>
export interface Hex { q: number; r: number }
/** The 61 spaces, row by row from the top. */
export const SPACES: Hex[] = Array.from({ length: 9 }, (_, i) => i - 4).flatMap((r) => Array.from({ length: 9 }, (_, i) => i - 4).filter((q) => Math.abs(q + r) <= 4).map((q) => ({ q, r })))
const INDEX = new Map(SPACES.map((h, i) => [\`\${h.q},\${h.r}\`, i]))
export const at = (h: Hex): number | null => INDEX.get(\`\${h.q},\${h.r}\`) ?? null
/** The six directions, clockwise from the right. */
export const DIRS: Hex[] = [{ q: 1, r: 0 }, { q: 0, r: 1 }, { q: -1, r: 1 }, { q: -1, r: 0 }, { q: 0, r: -1 }, { q: 1, r: -1 }]
const go = (h: Hex, d: number, n = 1): Hex => ({ q: h.q + DIRS[d]!.q * n, r: h.r + DIRS[d]!.r * n })
/** The space next door, or null for the outer rim. */
export const next = (c: number, d: number, n = 1): number | null => at(go(SPACES[c]!, d, n))
/** No more than this many of your own marbles in one move. */
export const COLUMN = 3
/** Turns without a marble going off before the game is called. */
export const QUIET = 100
/** Whose marble lies on each space: 0 moves first, 1 second, null is free. */
export type Cells = (0 | 1 | null)[]
export const SETUP: Cells = SPACES.map(({ q, r }) => { const side = r < 0 ? 0 : 1; const row = Math.abs(r); const x = r < 0 ? q + r / 2 : -(q + r / 2); return row >= 3 || (row === 2 && Math.abs(x) <= 1) ? side : null })
export interface Action { type: 'move'; marbles: number[]; dir: number }
export interface Move { marbles: number[]; dir: number; kind: 'single' | 'in-line' | 'side-step' | 'sumito'; pushed: number[]; off: boolean }
export interface State extends Seats {
  config: Config
  cells: Cells
  /** How many marbles each side has lost to the outer rim. */
  lost: [number, number]
  turn: string
  turns: number
  quiet: number
  last: (Move & { playerId: string }) | null
  ending: null | { winner: string | null; reason: string }
}
export interface Public extends PanelInfo { config: Config; cells: Cells; lost: [number, number]; turn: string; turns: number; last: State['last']; ending: State['ending'] }

/** The straight columns of one to three marbles of one side. */
export function columns(cells: Cells, side: 0 | 1): number[][] {
  const out: number[][] = []
  cells.forEach((v, c) => {
    if (v !== side) return
    out.push([c])
    for (const d of [0, 1, 2]) { const line = [c]; for (let n = 1; n < COLUMN; n++) { const x = next(c, d, n); if (x === null || cells[x] !== side) break; line.push(x); out.push([...line]) } }
  })
  return out.map((l) => l.sort((a, b) => a - b))
}
/** What a move does, or the reason it is not allowed. */
export function look(cells: Cells, marbles: number[], dir: number): Move | string {
  const side = cells[marbles[0]!]
  if (side === null || side === undefined || marbles.some((m) => cells[m] !== side)) return 'Choose your own marbles.'
  const axis = marbles.length === 1 ? null : [0, 1, 2, 3, 4, 5].find((d) => marbles.length <= COLUMN && [0, 1, 2].slice(0, marbles.length).every((n) => marbles.includes(next(marbles[0]!, d, n) ?? -1)))
  if (axis === undefined) return 'A column is two or three marbles in a straight line.'
  const move = { marbles, dir }
  if (axis !== null && axis % 3 !== dir % 3) {
    const to = marbles.map((m) => next(m, dir))
    if (to.some((t) => t === null)) return 'You cannot push your own marbles off.'
    return to.every((t) => cells[t!] === null) ? { ...move, kind: 'side-step', pushed: [], off: false } : 'A side-step needs free spaces, and it cannot push.'
  }
  const front = marbles.find((m) => !marbles.includes(next(m, dir) ?? -1))!
  const pushed: number[] = []
  let t = next(front, dir)
  if (t === null) return 'You cannot push your own marbles off.'
  while (t !== null && cells[t] === 1 - side) { pushed.push(t); t = next(t, dir) }
  if (!pushed.length) return t !== null && cells[t] === null ? { ...move, kind: axis === null ? 'single' : 'in-line', pushed, off: false } : 'Another marble of yours is in the way.'
  if (pushed.length >= marbles.length) return marbles.length === 1 ? 'A single marble cannot push.' : 'You need more marbles in line than they have.'
  if (t !== null && cells[t] === side) return 'Their marbles are held between yours.'
  return { ...move, kind: 'sumito', pushed, off: t === null }
}
export const moves = (cells: Cells, side: 0 | 1): Move[] => columns(cells, side).flatMap((m) => [0, 1, 2, 3, 4, 5].flatMap((d) => { const r = look(cells, m, d); return typeof r === 'string' ? [] : [r] }))
export const sideOf = (s: Pick<Seats, 'order'>, id: string) => s.order.indexOf(id) as 0 | 1

export const engine: GameDefinition<State, Action, Config> = {
  id: 'shove-off',
  version: '1.0.0',
  title: 'Shove Off!',
  tagline: 'Two bird colonies, one rock. Plays by the rules of Abalone.',
  description: 'Puffins and gulls share a sea stack that is far too small. Line up two or three of your marbles, outnumber the others, and push them over the edge.',
  galaxy: 'The Classics',
  solarSystem: 'Abstract Strategy',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 2,
  engineLimits: { min: 2, max: 2 },
  estimatedDuration: [15, 30],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Strategy', 'Pushing', 'Grid movement'],
  tags: ['two-player', 'quick to learn'],
  components: ['Board of 61 spaces', '14 puffin marbles', '14 gull marbles'],
  objective: 'Push the other player’s marbles off the board, six in the usual game.',
  credits: 'Original edition with its own art and wording. Plays by the rules of Abalone. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: \`Be the first to push \${c.goal} of the other player’s marbles off the board, into the outer rim. Here the rim is the sea.\` },
    { title: 'Your turn', body: 'Move one marble, or a column of two or three of your marbles, by one space. A column is a straight line of marbles that touch. All its marbles move the same way.' },
    { title: 'In-line and side-step', body: 'An in-line move goes along the column, into a free space. A side-step moves the whole column sideways, and every marble needs a free space.' },
    { title: 'Sumito', body: 'If your column faces fewer marbles in the same line, you can push them one space: two push one, and three push one or two. Behind them must be a free space or the edge.' },
    { title: 'What cannot push', body: 'A single marble never pushes. A side-step never pushes. Equal numbers block each other, and nobody moves more than three of their own. Marbles held between yours cannot be pushed.' },
    { title: 'The end', body: \`The game ends when a player has lost \${c.goal} marbles. If no marble goes off for \${QUIET} turns in a row, whoever lost fewer wins.\` },
  ],
  defaultConfiguration: { goal: 6 },
  configurationSchema: config,
  configurationFields: [{ key: 'goal', type: 'choice', label: 'Marbles to push off', help: 'Six is the usual game.', options: [{ value: 6, label: 'Six' }, { value: 4, label: 'Four' }, { value: 2, label: 'Two, for a quick game' }] }],
  artwork: { skin: 'shove-off', planet: 'ice', landscape: 'islands', primary: '#E8743B', secondary: '#1E3440', accent: '#F4F1E6', sky: '#9CC7D3', ground: '#4F6B4E' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(shuffle(rng, players))
    return { ...seats, config, cells: [...SETUP], lost: [0, 0], turn: seats.order[0]!, turns: 0, quiet: 0, last: null, ending: null }
  },
  getActivePlayers: (s) => (s.ending ? [] : [s.turn]),
  getLegalActions: (s, id) => (s.ending || s.turn !== id ? [] : moves(s.cells, sideOf(s, id)).map(({ marbles, dir }) => ({ type: 'move', marbles, dir }))),
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => {
      const m = a.marbles
      if (a.type !== 'move' || !Array.isArray(m) || !m.length || !m.every((x) => Number.isInteger(x) && x >= 0 && x < SPACES.length) || ![0, 1, 2, 3, 4, 5].includes(a.dir as number)) return 'That is not a move in this game.'
      if (s.cells[m[0] as number] !== sideOf(s, id)) return 'Choose your own marbles.'
      const r = look(s.cells, m as number[], a.dir as number)
      return typeof r === 'string' ? r : 'Name the marbles in order.'
    })
  },
  applyAction(prev, id, a) {
    const s = structuredClone(prev)
    const side = sideOf(s, id), other = (1 - side) as 0 | 1
    const m = look(s.cells, a.marbles, a.dir) as Move
    const events: GameEvent[] = []
    for (const c of [...m.pushed, ...m.marbles]) s.cells[c] = null
    for (const c of m.pushed) { const t = next(c, a.dir); if (t !== null) s.cells[t] = other }
    for (const c of m.marbles) s.cells[next(c, a.dir)!] = side
    s.last = { ...m, playerId: id }
    s.turns++
    s.quiet++
    const name = s.names[id]!, foe = s.names[s.order[other]!]!
    if (m.off) {
      s.lost[other]++
      s.quiet = 0
      events.push({ kind: 'hit', playerId: id, text: \`\${name} pushes a marble of \${foe} into the sea\` })
    } else events.push({ kind: m.pushed.length ? 'match' : 'move', playerId: id, text: m.pushed.length ? \`Sumito! \${name} pushes \${m.marbles.length} against \${m.pushed.length}\` : m.kind === 'side-step' ? \`\${name} side-steps with \${m.marbles.length}\` : \`\${name} moves \${plural(m.marbles.length, 'marble')}\` })
    if (s.lost[other] >= s.config.goal) s.ending = { winner: id, reason: \`\${plural(s.config.goal, 'marble')} pushed off\` }
    else if (s.quiet >= QUIET) s.ending = { winner: s.lost[0] === s.lost[1] ? null : s.order[s.lost[0] < s.lost[1] ? 0 : 1]!, reason: \`No marble went off for \${QUIET} turns\` }
    // Boxed in completely: very rare, and the rules do not name it.
    else if (!moves(s.cells, other).length) s.ending = { winner: id, reason: \`\${foe} cannot move\` }
    if (s.ending) events.push({ kind: 'win', ...(s.ending.winner ? { playerId: s.ending.winner } : {}), text: s.ending.reason })
    else s.turn = s.order[other]!
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, cells: s.cells, lost: s.lost, turn: s.turn, turns: s.turns, last: s.last, ending: s.ending,
    tally: Object.fromEntries(s.order.map((id, i) => [id, \`\${s.lost[1 - i]} of \${s.config.goal} pushed off\`])),
    progress: { label: 'Closest to the end', text: \`\${Math.max(...s.lost)} of \${s.config.goal} off\`, value: Math.max(...s.lost) / s.config.goal },
  }),
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (!s.ending) return null
    const off = (id: string) => s.lost[1 - sideOf(s, id)]!
    const winners = s.ending.winner ? [s.ending.winner] : []
    return {
      outcome: winners.length ? 'win' : 'draw', winnerIds: winners, reason: s.ending.reason,
      ranking: rankBy(s.order, off, (id) => \`\${plural(off(id), 'marble')} pushed off\`, winners),
      stats: [{ label: 'Turns', value: String(s.turns) }, { label: 'Marbles in the sea', value: String(s.lost[0] + s.lost[1]) }, { label: 'Marbles still up', value: String(s.cells.filter((c) => c !== null).length) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (s.ending || !s.order.includes(id)) return { state: s, events: [] }
    s.ending = { winner: s.order.find((x) => x !== id)!, reason: \`\${s.names[id]} left the game\` }
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};