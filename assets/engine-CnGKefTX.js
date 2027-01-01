var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle, type Rng } from '../../../shared/rng'
import { judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

export const config = z.strictObject({ wall: z.enum(['coloured', 'plain']) })
export type Config = z.infer<typeof config>
/** The five glazes, in the order of the top row of the wall. */
export const GLAZES = ['Sea', 'Honey', 'Clay', 'Plum', 'Milk'] as const
export const SIZE = 5
export const EACH = 20
/** Tiles on each Factory display. */
export const FILL = 4
export const DISPLAYS: Record<number, number> = { 2: 5, 3: 7, 4: 9 }
/** Points lost for each space of the floor line. */
export const FLOOR = [1, 1, 2, 2, 2, 3, 3]
/** The starting player marker, when it lies on a floor line. */
export const MARKER = -1
/** \`from\` for the center of the table, and \`line\` for the floor line. */
export const CENTER = -1
export const DROP = 5
export const colourAt = (row: number, col: number) => (col - row + SIZE) % SIZE
export const spaceFor = (row: number, glaze: number) => (glaze + row) % SIZE
export interface Line { glaze: number | null; n: number }
export type Wall = (number | null)[][]
export interface Studio { lines: Line[]; wall: Wall; floor: number[]; score: number }
/** What the last wall-tiling did for a player. */
export interface Tally { tiles: { row: number; col: number; points: number }[]; lost: number }
export interface State extends Seats {
  config: Config
  displays: number[][]
  center: number[]
  /** The marker lies in the center until somebody takes tiles there. */
  marker: boolean
  first: string
  bag: number[]
  lid: number[]
  boards: Record<string, Studio>
  turn: string
  phase: 'offer' | 'tiling' | 'done'
  round: number
  recap: Record<string, Tally>
  last: { playerId: string; from: number; glaze: number; n: number; line: number; dropped: number } | null
  bonus: Record<string, { rows: number; cols: number; sets: number }>
}
export type Action = { type: 'take'; from: number; glaze: number; line: number } | { type: 'lay'; col: number }
export interface Public extends PanelInfo { config: Config; displays: number[][]; center: number[]; marker: boolean; first: string; bag: number; boards: State['boards']; turn: string; phase: State['phase']; round: number; recap: State['recap']; last: State['last']; bonus: State['bonus']; waiting: string[] }

const blank = (): Studio => ({ lines: Array.from({ length: SIZE }, () => ({ glaze: null, n: 0 })), wall: Array.from({ length: SIZE }, () => Array(SIZE).fill(null)), floor: [], score: 0 })
/** May tiles of this glaze go on this pattern line? */
export const fits = (b: Studio, glaze: number, line: number) => line === DROP || (b.lines[line]!.n < line + 1 && (b.lines[line]!.glaze ?? glaze) === glaze && !b.wall[line]!.includes(glaze))
/** Free places on the wall for a glaze in a row. */
export function places(wall: Wall, row: number, glaze: number, plain: boolean): number[] {
  const free = (col: number) => wall[row]![col] === null
  return plain ? [0, 1, 2, 3, 4].filter((col) => free(col) && !wall[row]!.includes(glaze) && !wall.some((r) => r[col] === glaze)) : [spaceFor(row, glaze)].filter(free)
}
/** The points for a tile that has just been put on the wall. */
export function pointsFor(wall: Wall, row: number, col: number): number {
  const run = (dr: number, dc: number) => { let n = 0; for (let r = row + dr, c = col + dc; wall[r]?.[c] !== undefined && wall[r]![c] !== null; r += dr, c += dc) n++; return n }
  const across = run(0, 1) + run(0, -1), down = run(1, 0) + run(-1, 0)
  return (across ? across + 1 : 0) + (down ? down + 1 : 0) || 1
}
/** The first complete pattern line that still has to go on the wall. */
export const pending = (b: Studio) => b.lines.findIndex((l, i) => l.n === i + 1)
export const rowsDone = (wall: Wall) => wall.filter((r) => r.every((c) => c !== null)).length
export function goals(wall: Wall) {
  return { rows: rowsDone(wall), cols: [0, 1, 2, 3, 4].filter((c) => wall.every((r) => r[c] !== null)).length, sets: GLAZES.filter((_, g) => wall.every((r) => r.includes(g))).length }
}
function drop(s: State, b: Studio, tiles: number[]) { for (const t of tiles) { if (b.floor.length < FLOOR.length) b.floor.push(t); else if (t !== MARKER) s.lid.push(t) } }
/** Moves one tile of a complete line to the wall, and the rest to the lid. */
function lay(s: State, id: string, row: number, col: number) {
  const b = s.boards[id]!
  const glaze = b.lines[row]!.glaze!
  b.wall[row]![col] = glaze
  const points = pointsFor(b.wall, row, col)
  b.score += points
  s.recap[id]!.tiles.push({ row, col, points })
  s.lid.push(...Array(row).fill(glaze))
  b.lines[row] = { glaze: null, n: 0 }
}
/** Lays everything that leaves no choice. On the plain wall a line without a valid space falls on the floor. */
function settle(s: State, id: string) {
  const b = s.boards[id]!
  for (let row = pending(b); row >= 0; row = pending(b)) {
    const glaze = b.lines[row]!.glaze!
    const can = places(b.wall, row, glaze, s.config.wall === 'plain')
    if (!can.length) { b.lines[row] = { glaze: null, n: 0 }; drop(s, b, Array(row + 1).fill(glaze)) } else if (can.length === 1) lay(s, id, row, can[0]!)
    else return
  }
}
type Say = (kind: string, text: string, id?: string) => void
function refill(s: State, rng: Rng) {
  s.displays = s.displays.map(() => {
    const out: number[] = []
    while (out.length < FILL) {
      if (!s.bag.length) { if (!s.lid.length) break; s.bag = shuffle(rng, s.lid); s.lid = [] }
      out.push(s.bag.pop()!)
    }
    return out.sort((a, b) => a - b)
  })
}
/** After the last tile is taken: the walls, the floor lines, and then a new round or the end. */
function closeRound(s: State, rng: Rng, say: Say) {
  if (s.order.some((id) => pending(s.boards[id]!) >= 0)) { s.phase = 'tiling'; return }
  for (const id of s.order) {
    const b = s.boards[id]!
    const lost = Math.min(b.score, b.floor.reduce((n, _, i) => n + FLOOR[i]!, 0))
    b.score -= lost
    s.recap[id]!.lost = lost
    s.lid.push(...b.floor.filter((t) => t !== MARKER))
    b.floor = []
    const won = s.recap[id]!.tiles.reduce((n, t) => n + t.points, 0)
    if (won || lost) say(won >= lost ? 'match' : 'miss', \`\${s.names[id]}: \${won} for the wall\${lost ? \`, \${lost} off for the floor\` : ''}\`, id)
  }
  const over = s.order.some((id) => rowsDone(s.boards[id]!.wall))
  if (!over) refill(s, rng)
  if (over || s.displays.every((d) => !d.length)) {
    for (const id of s.order) { const b = s.boards[id]!; const g = goals(b.wall); s.bonus[id] = g; b.score += g.rows * 2 + g.cols * 7 + g.sets * 10 }
    s.phase = 'done'
    say('win', over ? 'A row of the wall is complete' : 'There are no tiles left')
    return
  }
  s.phase = 'offer'
  s.round++
  s.marker = true
  s.turn = s.first
  s.last = null
  say('round', \`Round \${s.round}. \${s.names[s.first]} starts\`)
}
const startTiling = (s: State, rng: Rng, say: Say) => { s.recap = Object.fromEntries(s.order.map((id) => [id, { tiles: [], lost: 0 }])); for (const id of s.order) settle(s, id); closeRound(s, rng, say) }

export const engine: GameDefinition<State, Action, Config> = {
  id: 'glaze-and-grout',
  version: '1.0.0',
  title: 'Glaze & Grout',
  tagline: 'Take all of one glaze, or leave it to them. Plays by the rules of Azul.',
  description: 'The old bathhouse gets new walls. Take tiles from the workshops, fill your pattern lines, and lay your wall so that every tile touches others. Whatever you cannot use ends up on the floor.',
  galaxy: 'The Classics',
  solarSystem: 'Modern Classics',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [30, 45],
  difficulty: 'medium',
  ageGuidance: '8+',
  mechanics: ['Drafting', 'Pattern building', 'Set collection'],
  tags: ['family', 'strategy'],
  components: ['4 player boards', '9 Factory displays', '100 tiles in 5 glazes', 'Starting player marker'],
  objective: 'Have the most points when somebody has finished a row of their wall.',
  credits: 'Original edition with its own art and wording. Plays by the rules of Azul. Unofficial. Not connected with the publisher.',
  simultaneous: true,
  rules: (c) => [
    { title: 'Goal', body: 'Have the most points. The game ends after the round in which somebody completes a row of five tiles on their wall.' },
    { title: 'Factory offer', body: 'On your turn, take all the tiles of one glaze from one Factory display, and the rest of that display goes to the center of the table. Or take all the tiles of one glaze from the center. The first one to take from the center also gets the starting player marker, which goes on their floor line.' },
    { title: 'Pattern lines', body: 'Put the tiles on one of your five pattern lines. The lines hold one, two, three, four and five tiles. A line holds only one glaze, and not one that is already in the same row of your wall. Tiles that do not fit go to your floor line. You may also put all of them there.' },
    { title: 'Wall-tiling', body: \`When all tiles are taken, each complete pattern line puts one tile on the wall and is emptied. Lines that are not complete stay as they are.\${c.wall === 'plain' ? ' You choose the space in the row, but no glaze may be in a column twice. If there is no space for it, the whole line falls on the floor.' : ''}\` },
    { title: 'Points', body: 'A tile that touches no other is worth 1 point. Otherwise it counts all the tiles in its unbroken row, itself included, and in the same way those in its column. The spaces of the floor line cost 1, 1, 2, 2, 2, 3 and 3 points, but nobody goes below 0.' },
    { title: 'Next round', body: 'Whoever took the starting player marker begins. The displays are filled again with four tiles each.' },
    { title: 'At the end', body: '2 extra points for each complete row, 7 for each complete column, and 10 for each glaze of which you have all five tiles. In a tie, the player with more complete rows wins.' },
  ],
  defaultConfiguration: { wall: 'coloured' },
  configurationSchema: config,
  configurationFields: [{ key: 'wall', type: 'choice', label: 'Wall', help: 'On the plain wall you choose where each glaze goes.', options: [{ value: 'coloured', label: 'With a pattern' }, { value: 'plain', label: 'Plain, for more freedom' }] }],
  artwork: { skin: 'glaze-and-grout', planet: 'banded', landscape: 'mesas', primary: '#C4623A', secondary: '#2E7C78', accent: '#F6EDDA', sky: '#A9CFC6', ground: '#4A2F33' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const first = seats.order[randomInt(rng, 0, seats.order.length - 1)]!
    const s: State = { ...seats, config, displays: Array.from({ length: DISPLAYS[seats.order.length]! }, () => []), center: [], marker: true, first, bag: shuffle(rng, GLAZES.flatMap((_, g) => Array<number>(EACH).fill(g))), lid: [], boards: Object.fromEntries(seats.order.map((id) => [id, blank()])), turn: first, phase: 'offer', round: 1, recap: {}, last: null, bonus: {} }
    refill(s, rng)
    return s
  },
  getActivePlayers: (s) => (s.phase === 'done' ? [] : s.phase === 'offer' ? [s.turn] : s.order.filter((id) => pending(s.boards[id]!) >= 0)),
  getLegalActions(s, id) {
    if (!this.getActivePlayers(s).includes(id)) return []
    const b = s.boards[id]!
    if (s.phase === 'tiling') { const row = pending(b); return places(b.wall, row, b.lines[row]!.glaze!, true).map((col) => ({ type: 'lay', col })) }
    return [s.center, ...s.displays].flatMap((tiles, i) => [...new Set(tiles)].flatMap((glaze) => [0, 1, 2, 3, 4, DROP].filter((line) => fits(b, glaze, line)).map((line) => ({ type: 'take', from: i - 1, glaze, line }) as const)))
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => {
      if (s.phase === 'tiling') return 'That glaze cannot go there.'
      const pile = a.from === CENTER ? s.center : s.displays[a.from as number]
      if (a.type !== 'take' || !pile?.includes(a.glaze as number)) return 'There are no such tiles there any more.'
      const l = s.boards[id]!.lines[a.line as number]
      if (!l) return 'That is not a pattern line.'
      return s.boards[id]!.wall[a.line as number]!.includes(a.glaze as number) ? 'That glaze is already in this row of your wall.' : l.n > (a.line as number) ? 'That line is full.' : 'A line holds only one glaze.'
    })
  },
  applyAction(prev, id, a, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const say: Say = (kind, text, who) => events.push({ kind, text, ...(who ? { playerId: who } : {}) })
    const b = s.boards[id]!
    if (a.type === 'lay') {
      lay(s, id, pending(b), a.col)
      settle(s, id)
      say('place', \`\${s.names[id]} lays a tile\`, id)
      closeRound(s, rng, say)
      return { state: s, events }
    }
    const pile = a.from === CENTER ? s.center : s.displays[a.from]!
    const n = pile.filter((t) => t === a.glaze).length
    const rest = pile.filter((t) => t !== a.glaze)
    if (a.from === CENTER) {
      s.center = rest
      if (s.marker) { s.marker = false; s.first = id; drop(s, b, [MARKER]) }
    } else { s.displays[a.from] = []; s.center = [...s.center, ...rest].sort((x, y) => x - y) }
    const room = a.line === DROP ? 0 : a.line + 1 - b.lines[a.line]!.n
    const kept = Math.min(room, n)
    if (kept) b.lines[a.line] = { glaze: a.glaze, n: b.lines[a.line]!.n + kept }
    drop(s, b, Array(n - kept).fill(a.glaze))
    s.last = { playerId: id, from: a.from, glaze: a.glaze, n, line: a.line, dropped: n - kept }
    say(n - kept ? 'miss' : 'place', \`\${s.names[id]} takes \${n} \${GLAZES[a.glaze]}\${n - kept ? \`, and \${n - kept} \${n - kept === 1 ? 'falls' : 'fall'} on the floor\` : ''}\`, id)
    if (s.center.length || s.displays.some((d) => d.length)) s.turn = nextAfter(s.order, id)
    else startTiling(s, rng, say)
    return { state: s, events }
  },
  getPublicState(s): Public {
    const best = Math.max(...s.order.map((id) => Math.max(...s.boards[id]!.wall.map((r) => r.filter((c) => c !== null).length))))
    return {
      config: s.config, order: s.order, displays: s.displays, center: s.center, marker: s.marker, first: s.first, bag: s.bag.length, boards: s.boards, turn: s.turn, phase: s.phase, round: s.round, recap: s.recap, last: s.last, bonus: s.bonus, waiting: this.getActivePlayers(s),
      tally: Object.fromEntries(s.order.map((id) => [id, plural(s.boards[id]!.score, 'point')])), progress: { label: 'Longest row', text: \`\${best} of \${SIZE}\`, value: best / SIZE },
    }
  },
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const score = (id: string) => s.boards[id]!.score, rows = (id: string) => rowsDone(s.boards[id]!.wall)
    const top = Math.max(...s.order.map(score))
    const tied = s.order.filter((id) => score(id) === top)
    const most = Math.max(...tied.map(rows))
    const winners = tied.filter((id) => rows(id) === most)
    return {
      outcome: 'win', winnerIds: winners, reason: tied.length > winners.length ? 'More complete rows broke the tie' : \`\${plural(top, 'point')}\`,
      ranking: rankBy(s.order, score, (id) => { const g = s.bonus[id] ?? goals(s.boards[id]!.wall); return \`\${plural(score(id), 'point')}, \${g.rows * 2 + g.cols * 7 + g.sets * 10} of them bonus\` }, winners),
      stats: [{ label: 'Rounds', value: String(s.round) }, { label: 'Tiles on the walls', value: String(s.order.reduce((n, id) => n + s.boards[id]!.wall.flat().filter((c) => c !== null).length, 0)) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (s.phase === 'done' || !s.order.includes(id)) return { state: s, events: [] }
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    const say: Say = (kind, text, who) => events.push({ kind, text, ...(who ? { playerId: who } : {}) })
    const next = nextAfter(s.order, id)
    const b = s.boards[id]!
    s.lid.push(...b.floor.filter((t) => t !== MARKER), ...b.lines.flatMap((l) => Array<number>(l.n).fill(l.glaze!)), ...b.wall.flat().filter((c) => c !== null))
    s.order = s.order.filter((x) => x !== id)
    delete s.boards[id]
    delete s.recap[id]
    if (s.first === id) s.first = next
    if (s.turn === id) s.turn = next
    if (s.last?.playerId === id) s.last = null
    if (s.order.length === 1) { s.phase = 'done'; say('win', 'Everyone else left the table') } else if (s.phase === 'tiling' && !this.getActivePlayers(s).length) closeRound(s, prevRng(s), say)
    return { state: s, events }
  },
}
/** Somebody leaving comes without dice, so the bag is shuffled from what is on the table. */
const prevRng = (s: State): Rng => { let a = s.round * 7919 + s.lid.length * 31 + s.bag.length; return { next: () => { a = (a * 48271 + 11) % 2147483647; return a / 2147483647 } } }
`;export{e as default};