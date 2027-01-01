var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { judge, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

export const config = z.strictObject({ size: z.union([z.literal(9), z.literal(13), z.literal(19)]), opening: z.enum(['empty', 'crossed']), handicap: z.union([z.literal(0), z.literal(2), z.literal(3), z.literal(4), z.literal(5), z.literal(6), z.literal(7), z.literal(8), z.literal(9)]), komi: z.union([z.literal(0), z.literal(5.5), z.literal(6.5), z.literal(7.5)]) })
export type Config = z.infer<typeof config>
export type Side = 0 | 1
/** 0 is empty, 1 is a black stone and 2 a white one. */
export type Cell = 0 | 1 | 2
export interface State extends Seats {
  config: Config
  /** Black, then White. */
  sides: [string, string]
  cells: Cell[]
  phase: 'play' | 'mark' | 'done'
  turn: Side
  passes: number
  /** A number for every position there has been, because none may come back. */
  past: number[]
  taken: [number, number]
  last: { at: number; took: number[]; side: Side } | null
  moves: number
  /** Stones both players take off before counting, and who agrees with that. */
  dead: number[]
  agreed: string[]
  resumed: number
  resigned: Side | null
}
export type Action = { type: 'place'; at: number } | { type: 'pass' } | { type: 'resign' } | { type: 'mark'; at: number } | { type: 'agree' } | { type: 'resume' }
export interface Public extends PanelInfo {
  config: Config; sides: [string, string]; cells: Cell[]; phase: State['phase']; turn: Side; passes: number; taken: [number, number]; last: State['last']; moves: number; dead: number[]; agreed: string[]; resigned: Side | null
  /** Once counting begins: whose every place is, and the totals. */
  land: Cell[] | null; score: [number, number] | null
}
export const SIDE = ['Black', 'White'] as const
export const LETTERS = 'ABCDEFGHJKLMNOPQRST'
export const placeName = (at: number, n: number) => \`\${LETTERS[at % n]}\${n - Math.floor(at / n)}\`
export const beside = (at: number, n: number) => [at % n ? at - 1 : -1, at % n < n - 1 ? at + 1 : -1, at - n, at + n < n * n ? at + n : -1].filter((x) => x >= 0)
/** The marked places, in the order handicap stones are laid. */
export function stars(n: number): number[] {
  const e = n > 9 ? 3 : 2, f = n - 1 - e, m = (n - 1) / 2
  return [[f, e], [e, f], [f, f], [e, e], [e, m], [f, m], [m, e], [m, f], [m, m]].map(([x, y]) => y! * n + x!)
}
export function handicapAt(n: number, k: number): number[] {
  const p = stars(n)
  if (k < 2) return []
  return k === 5 || k === 7 ? [...p.slice(0, k - 1), p[8]!] : p.slice(0, k)
}
/** A mass of connected stones and the empty places next to it. */
export function mass(cells: readonly Cell[], n: number, at: number): { stones: number[]; free: Set<number> } {
  const stones = [at], seen = new Set(stones), free = new Set<number>()
  for (const q of stones) for (const x of beside(q, n)) { if (!cells[x]) free.add(x); else if (cells[x] === cells[at] && !seen.has(x)) { seen.add(x); stones.push(x) } }
  return { stones, free }
}
const mark = (cells: readonly Cell[]) => { let a = 5381, b = 52711; for (const c of cells) { a = (Math.imul(a, 33) ^ c) >>> 0; b = (Math.imul(b, 31) + c + 1) >>> 0 } return a * 2097152 + (b & 2097151) }

/** What happens when a stone is laid, or why it may not be. */
export function lay(s: Pick<State, 'cells' | 'past' | 'config'>, at: number, side: Side): { cells: Cell[]; took: number[] } | 'taken' | 'suicide' | 'ko' {
  const n = s.config.size
  if (s.cells[at] !== 0) return 'taken'
  const cells = [...s.cells]
  cells[at] = (side + 1) as Cell
  const took = [...new Set(beside(at, n).flatMap((x) => { if (cells[x] !== 2 - side) return []; const m = mass(cells, n, x); return m.free.size ? [] : m.stones }))]
  for (const q of took) cells[q] = 0
  if (!took.length && !mass(cells, n, at).free.size) return 'suicide'
  return took.length && s.past.includes(mark(cells)) ? 'ko' : { cells, took }
}
/** Whose every place is once the dead stones are off: its stone, or the only colour around its empty area. */
export function count(cells: readonly Cell[], n: number, dead: readonly number[]): Cell[] {
  const land = cells.map((c, q): Cell => (dead.includes(q) ? 0 : c))
  const bare = [...land]
  for (let q = 0; q < land.length; q++) {
    if (bare[q] || land[q]) continue
    const area = [q], seen = new Set(area), touch = new Set<Cell>()
    for (const x of area) for (const y of beside(x, n)) { if (bare[y]) touch.add(bare[y]!); else if (!seen.has(y)) { seen.add(y); area.push(y) } }
    if (touch.size === 1) for (const x of area) land[x] = [...touch][0]!
  }
  return land
}
const totals = (s: State): [number, number] => { const land = count(s.cells, s.config.size, s.dead); return [land.filter((c) => c === 1).length, land.filter((c) => c === 2).length + s.config.komi] }

export const engine: GameDefinition<State, Action, Config> = {
  id: 'go',
  version: '1.0.0',
  title: 'Go',
  tagline: 'Black, white and nearly endless.',
  description: 'Lay stones one by one, wall off territory and surround whatever strays into it. The rules fit on a page, and people have studied the game for three thousand years.',
  galaxy: 'The Classics',
  solarSystem: 'Strategy Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 2,
  engineLimits: { min: 2, max: 2 },
  estimatedDuration: [15, 90],
  difficulty: 'hard',
  ageGuidance: '8+',
  mechanics: ['Strategy', 'Territory', 'Capturing'],
  tags: ['two-player', 'strategy', 'traditional'],
  components: ['Board', 'Black and white stones'],
  objective: 'Occupy or control more of the board than your opponent.',
  credits: 'A traditional game. Moss garden and river stone artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Occupy and control more places than your opponent. A place is a point where two lines cross.' },
    { title: 'Setup', body: \`\${c.opening === 'crossed' ? 'Two black and two white stones start on the marked places near the corners, each colour on a diagonal.' : 'The board starts empty.'}\${c.handicap > 1 ? \` Black begins with \${c.handicap} handicap stones on the marked places, and White moves first.\` : ' Black moves first.'}\${c.komi ? \` White gets \${c.komi} extra points\${c.handicap > 1 ? '' : ' because Black moves first'}.\` : ''}\` },
    { title: 'Your turn', body: 'Lay one stone on any empty place, or pass. Stones never move, but they can be captured.' },
    { title: 'Mass', body: 'Stones of one colour that are next to each other along the lines form a mass. Diagonals do not connect.' },
    { title: 'Capturing', body: 'When every place next to an enemy mass along the lines is taken, the whole mass is captured and comes off the board.' },
    { title: 'Not allowed', body: 'You may not fill the last empty place of your own mass, unless that captures something. You may also not bring back a position that has been on the board before, so two players cannot take the same stone back and forth.' },
    { title: 'Eyes', body: 'An empty place inside your mass is an eye. A mass with two eyes can never be captured.' },
    { title: 'The end', body: 'When both players pass one after the other, the game stops. Tap stones that could not avoid being captured. They come off once you both agree. If you cannot agree, play on.' },
    { title: 'Counting', body: 'You get one point for each of your stones on the board and one for each empty place that only your stones surround. The higher total wins.' },
  ],
  defaultConfiguration: { size: 9, opening: 'empty', handicap: 0, komi: 6.5 },
  configurationSchema: config,
  configurationFields: [
    { key: 'size', type: 'choice', label: 'Board', help: 'The full board is 19 by 19. The small one is best for a first game.', options: [{ value: 9, label: '9 by 9' }, { value: 13, label: '13 by 13' }, { value: 19, label: '19 by 19' }] },
    { key: 'opening', type: 'choice', label: 'Opening', help: 'The old way starts with two stones each on the marked places.', options: [{ value: 'empty', label: 'Empty board' }, { value: 'crossed', label: 'Two stones each' }] },
    { key: 'handicap', type: 'choice', label: 'Handicap', help: 'Extra stones at the start for a weaker Black player.', options: [0, 2, 3, 4, 5, 6, 7, 8, 9].map((v) => ({ value: v, label: v ? \`\${v} stones\` : 'None' })) },
    { key: 'komi', type: 'choice', label: 'Points for White', help: 'Makes up for Black’s first move. With a half there are no draws.', options: [{ value: 0, label: 'None' }, { value: 5.5, label: '5½' }, { value: 6.5, label: '6½' }, { value: 7.5, label: '7½' }] },
  ],
  artwork: { skin: 'go', planet: 'banded', landscape: 'mesas', primary: '#6E8B4A', secondary: '#23302A', accent: '#EFE6CF', sky: '#2C3B38', ground: '#4D5B39' },

  createInitialState({ players, config }) {
    const n = config.size
    const cells = Array<Cell>(n * n).fill(0)
    const [a, b, c, d] = stars(n) as [number, number, number, number]
    if (config.opening === 'crossed') { cells[a] = cells[b] = 1; cells[c] = cells[d] = 2 }
    for (const q of handicapAt(n, config.handicap)) cells[q] = 1
    return { ...seatsOf(players), config, sides: [players[0]!.id, players[1]!.id], cells, phase: 'play', turn: config.handicap > 1 ? 1 : 0, passes: 0, past: [mark(cells)], taken: [0, 0], last: null, moves: 0, dead: [], agreed: [], resumed: 0, resigned: null }
  },
  getActivePlayers: (s) => (s.phase === 'done' || s.order.length < 2 ? [] : s.phase === 'mark' ? s.sides.filter((id) => !s.agreed.includes(id)) : [s.sides[s.turn]]),
  getLegalActions(s, id) {
    if (!this.getActivePlayers(s).includes(id)) return []
    if (s.phase === 'mark') {
      const seen = new Set<number>()
      const heads = s.cells.flatMap((c, q) => { if (!c || seen.has(q)) return []; for (const x of mass(s.cells, s.config.size, q).stones) seen.add(x); return [q] })
      return [{ type: 'agree' }, ...heads.map((at): Action => ({ type: 'mark', at })), ...(s.resumed < 3 ? [{ type: 'resume' } as const] : [])]
    }
    return [...s.cells.flatMap((c, at): Action[] => (c || typeof lay(s, at, s.turn) === 'string' ? [] : [{ type: 'place', at }])), { type: 'pass' }, { type: 'resign' }]
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => {
      if (a.type !== 'place' || s.phase !== 'play' || typeof a.at !== 'number' || !Number.isInteger(a.at) || a.at < 0 || a.at >= s.cells.length) return s.phase === 'mark' ? 'The game has stopped. Agree on the captured stones, or play on.' : 'That is not a move in this game.'
      const why = lay(s, a.at, s.turn)
      return why === 'suicide' ? 'That stone would have no empty place next to its mass.' : why === 'ko' ? 'That would bring back an earlier position. Play somewhere else first.' : 'There is a stone there already.'
    })
  },
  applyAction(prev, id, a) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const who = s.names[id]!
    const n = s.config.size
    if (a.type === 'place') {
      const { cells, took } = lay(s, a.at, s.turn) as { cells: Cell[]; took: number[] }
      s.cells = cells
      s.past.push(mark(cells))
      s.taken[s.turn] += took.length
      s.last = { at: a.at, took, side: s.turn }
      s.passes = 0
      s.moves++
      events.push({ kind: took.length ? 'capture' : 'place', playerId: id, text: \`\${who} played \${placeName(a.at, n)}\${took.length ? \` and captured \${plural(took.length, 'stone')}\` : ''}\` })
      s.turn = (1 - s.turn) as Side
    } else if (a.type === 'pass') {
      s.passes++
      s.moves++
      s.last = null
      s.turn = (1 - s.turn) as Side
      events.push({ kind: 'pass', playerId: id, text: \`\${who} passed\` })
      if (s.passes >= 2) { Object.assign(s, { phase: 'mark', dead: [], agreed: [] }); events.push({ kind: 'reveal', text: 'Both passed. Which stones are captured?' }) }
    } else if (a.type === 'resign') { s.phase = 'done'; s.resigned = s.turn; events.push({ kind: 'match', playerId: id, text: \`\${who} resigns\` }) }
    else if (a.type === 'mark') {
      const { stones } = mass(s.cells, n, a.at)
      const off = stones.every((q) => s.dead.includes(q))
      s.dead = off ? s.dead.filter((q) => !stones.includes(q)) : [...s.dead, ...stones]
      s.agreed = []
      events.push({ kind: 'move', playerId: id, text: \`\${who} marked \${plural(stones.length, 'stone')} as \${off ? 'staying' : 'captured'}\` })
    } else if (a.type === 'resume') { Object.assign(s, { phase: 'play', passes: 0, dead: [], agreed: [], resumed: s.resumed + 1 }); events.push({ kind: 'move', playerId: id, text: \`\${who} wants to play on\` }) }
    else {
      s.agreed.push(id)
      if (s.agreed.length < 2) events.push({ kind: 'move', playerId: id, text: \`\${who} agrees\` })
      else { s.phase = 'done'; events.push({ kind: 'match', text: 'Both agree. Counting the places' }) }
    }
    return { state: s, events }
  },
  getPublicState(s): Public {
    const open = s.phase !== 'play'
    const full = s.cells.filter(Boolean).length
    return {
      config: s.config, order: s.order, sides: s.sides, cells: s.cells, phase: s.phase, turn: s.turn, passes: s.passes, taken: s.taken, last: s.last, moves: s.moves, dead: s.dead, agreed: s.agreed, resigned: s.resigned,
      land: open ? count(s.cells, s.config.size, s.dead) : null, score: open ? totals(s) : null,
      tally: Object.fromEntries(s.order.map((id) => { const x = s.sides.indexOf(id) as Side; return [id, \`\${SIDE[x]}, \${s.taken[x]} captured\`] })),
      progress: { label: 'Board filled', text: \`\${Math.round((full / s.cells.length) * 100)}%\`, value: full / s.cells.length },
    }
  },
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done' && s.order.length > 1) return null
    const score = totals(s)
    const points = (id: string) => score[s.sides.indexOf(id) as Side]
    const margin = Math.abs(score[0] - score[1])
    const winners = s.order.length === 1 ? s.order : s.resigned !== null ? [s.sides[1 - s.resigned]!] : margin ? [s.sides[score[0] > score[1] ? 0 : 1]] : []
    return {
      outcome: winners.length ? 'win' : 'draw', winnerIds: winners,
      reason: s.order.length === 1 ? 'The other player left' : s.resigned !== null ? 'Resignation' : margin ? \`Won by \${plural(margin, 'point')}\` : 'Both control the same number of places',
      ranking: rankBy(s.order, points, (id) => plural(points(id), 'point'), winners),
      stats: [{ label: 'Moves', value: String(s.moves) }, { label: 'Stones captured', value: String(s.taken[0] + s.taken[1]) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    s.order = s.order.filter((x) => x !== id)
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};