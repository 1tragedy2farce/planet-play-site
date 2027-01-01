var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt } from '../../../shared/rng'
import { judge, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

export const config = z.strictObject({ ladybug: z.boolean(), mosquito: z.boolean(), pillbug: z.boolean() })
export type Config = z.infer<typeof config>
export const BUGS = ['queen', 'spider', 'beetle', 'grasshopper', 'ant', 'ladybug', 'mosquito', 'pillbug'] as const
export type Bug = (typeof BUGS)[number]
export const INFO: Record<Bug, { name: string; many: string; n: number; moves: string }> = {
  queen: { name: 'Queen Bee', many: 'Queen Bees', n: 1, moves: 'Crawls one space. Surround the other one to win.' },
  spider: { name: 'Spider', many: 'Spiders', n: 2, moves: 'Crawls exactly three spaces around the hive.' },
  beetle: { name: 'Beetle', many: 'Beetles', n: 2, moves: 'Goes one space, and may climb on top of other bugs.' },
  grasshopper: { name: 'Grasshopper', many: 'Grasshoppers', n: 3, moves: 'Jumps in a straight line over one or more bugs to the first empty space.' },
  ant: { name: 'Ant', many: 'Ants', n: 3, moves: 'Crawls as far as it likes around the hive.' },
  ladybug: { name: 'Ladybug', many: 'Ladybugs', n: 1, moves: 'Goes up, one space along the top, and down again.' },
  mosquito: { name: 'Mosquito', many: 'Mosquitoes', n: 1, moves: 'Moves like any bug it touches. On top of the hive it is a Beetle.' },
  pillbug: { name: 'Pillbug', many: 'Pillbugs', n: 1, moves: 'Crawls one space, or lifts a bug beside it over to another empty space beside it.' },
}
export interface Piece { bug: Bug; side: 0 | 1 }
/** A cell of the grid, in axial coordinates "q,r". */
export type Cell = string
/** The six directions, clockwise. A step in direction d passes between the cells in d-1 and d+1. */
export const DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]] as const
export const near = (c: Cell, d: number): Cell => { const i = c.indexOf(','), [q, r] = DIRS[(d + 6) % 6]!; return \`\${+c.slice(0, i) + q},\${+c.slice(i + 1) + r}\` }
export const around = (c: Cell) => [0, 1, 2, 3, 4, 5].map((d) => near(c, d))
/** Bugs in a cell, from the ground up. */
export type Hive = Record<Cell, Piece[]>
export interface State extends Seats {
  config: Config
  sides: [string, string]
  hive: Hive
  reserve: [Record<Bug, number>, Record<Bug, number>]
  turn: 0 | 1
  /** Turns each side has taken. */
  taken: [number, number]
  /** The cell of a bug that was moved in the last turn. It is resting now. */
  resting: Cell | null
  /** How often each position has been seen. */
  seen: Record<string, number>
  offer: 0 | 1 | null
  offered: [number, number]
  last: { playerId: string; type: 'place' | 'move' | 'lift'; bug: Bug; from?: Cell; to: Cell; n: number } | null
  over: { winner: 0 | 1 | null; reason: string } | null
}
export type Action = { type: 'place'; bug: Bug; at: Cell } | { type: 'move'; from: Cell; to: Cell } | { type: 'lift'; by: Cell; from: Cell; to: Cell } | { type: 'pass' } | { type: 'offer' } | { type: 'accept' } | { type: 'decline' }
export interface Public extends PanelInfo { config: Config; sides: State['sides']; hive: Hive; reserve: State['reserve']; turn: 0 | 1; taken: State['taken']; resting: Cell | null; offer: State['offer']; last: State['last']; over: State['over']; queens: [number | null, number | null]; mustQueen: boolean }

const height = (h: Hive, c: Cell) => h[c]?.length ?? 0
const top = (h: Hive, c: Cell) => h[c]?.[h[c]!.length - 1]
/** Does the hive stay in one piece without the bug at the bottom of this cell? */
export function pinned(h: Hive, c: Cell): boolean {
  if (height(h, c) !== 1) return false
  const cells = Object.keys(h).filter((x) => x !== c)
  if (cells.length < 2) return false
  const seen = new Set([cells[0]!]), todo = [cells[0]!]
  while (todo.length) for (const x of around(todo.pop()!)) if (x !== c && h[x] && !seen.has(x)) { seen.add(x); todo.push(x) }
  return seen.size < cells.length
}
/** The hive with the top bug of a cell in the air. */
function without(h: Hive, c: Cell): Hive { const { [c]: pile, ...rest } = h; return pile!.length > 1 ? { ...rest, [c]: pile!.slice(0, -1) } : rest }
/** One step from a level to a neighboring cell: is there a way through, and does it keep touching the hive? \`h\` is without the moving bug. */
function step(h: Hive, from: Cell, level: number, d: number): boolean {
  const l = height(h, near(from, d - 1)), r = height(h, near(from, d + 1)), at = Math.max(level, height(h, near(from, d)))
  return Math.min(l, r) <= at && (at > 0 || l > 0 || r > 0)
}
const six = [0, 1, 2, 3, 4, 5]
const crawls = (h: Hive, c: Cell) => six.filter((d) => !height(h, near(c, d)) && step(h, c, 0, d)).map((d) => near(c, d))
/** Where a kind of bug may go from a cell. \`h\` is without the bug, and \`level\` counts the bugs under it. */
function ways(h: Hive, bug: Bug, from: Cell, level: number): Cell[] {
  switch (bug) {
    case 'queen': case 'pillbug': return crawls(h, from)
    case 'beetle': return six.filter((d) => step(h, from, level, d)).map((d) => near(from, d))
    case 'grasshopper': return six.flatMap((d) => { let c = near(from, d); if (!height(h, c)) return []; while (height(h, c)) c = near(c, d); return [c] })
    case 'ant': { const seen = new Set([from]), todo = [from]; while (todo.length) for (const c of crawls(h, todo.pop()!)) if (!seen.has(c)) { seen.add(c); todo.push(c) } seen.delete(from); return [...seen] }
    case 'spider': { const out = new Set<Cell>(); const go = (path: Cell[]) => { if (path.length === 4) { out.add(path[3]!); return } for (const c of crawls(h, path[path.length - 1]!)) if (!path.includes(c)) go([...path, c]) }; go([from]); return [...out] }
    case 'ladybug': {
      const out = new Set<Cell>()
      for (const a of six) { const one = near(from, a); if (!height(h, one) || !step(h, from, 0, a)) continue
        for (const b of six) { const two = near(one, b); if (two === from || !height(h, two) || !step(h, one, height(h, one), b)) continue
          for (const c of six) { const end = near(two, c); if (end !== from && !height(h, end) && step(h, two, height(h, two), c)) out.add(end) } } }
      return [...out]
    }
    case 'mosquito': {
      if (level > 0) return ways(h, 'beetle', from, level)
      const kinds = new Set(around(from).flatMap((c) => top(h, c)?.bug ?? []))
      kinds.delete('mosquito')
      return [...new Set([...kinds].flatMap((k) => ways(h, k, from, 0)))]
    }
  }
}
/** All moves of the bug on top of a cell. */
export function movesFrom(h: Hive, c: Cell): Cell[] { return !h[c] || pinned(h, c) ? [] : ways(without(h, c), top(h, c)!.bug, c, h[c]!.length - 1) }
/** Has this bug the lifting power of the Pillbug? */
const lifts = (h: Hive, c: Cell) => { const b = top(h, c)!.bug; return b === 'pillbug' || (b === 'mosquito' && height(h, c) === 1 && around(c).some((x) => top(h, x)?.bug === 'pillbug')) }
function liftsBy(h: Hive, by: Cell, resting: Cell | null): { from: Cell; to: Cell }[] {
  if (height(h, by) !== 1 || !lifts(h, by) || by === resting) return []
  return six.flatMap((d) => {
    const from = near(by, d)
    if (height(h, from) !== 1 || from === resting || pinned(h, from)) return []
    const air = without(h, from)
    if (!step(air, from, 0, d + 3)) return []
    return six.filter((e) => e !== d && !height(air, near(by, e)) && step(air, by, 1, e)).map((e) => ({ from, to: near(by, e) }))
  })
}
/** Where a side may put a new bug. */
export function room(s: Pick<State, 'hive'>, side: 0 | 1): Cell[] {
  const cells = Object.keys(s.hive)
  if (!cells.length) return ['0,0']
  if (cells.length === 1 && s.hive[cells[0]!]!.length === 1 && s.hive[cells[0]!]![0]!.side !== side) return around(cells[0]!)
  return [...new Set(cells.flatMap(around))].filter((c) => !s.hive[c] && around(c).every((x) => { const t = top(s.hive, x); return !t || t.side === side }))
}
const queenAt = (h: Hive, side: 0 | 1) => Object.keys(h).find((c) => h[c]!.some((p) => p.bug === 'queen' && p.side === side)) ?? null
const mustQueen = (s: State) => s.taken[s.turn] >= 3 && s.reserve[s.turn].queen > 0
function options(s: State): Action[] {
  const side = s.turn, mine = s.reserve[side]
  const bugs = mustQueen(s) ? (['queen'] as Bug[]) : BUGS.filter((b) => mine[b] > 0 && !(b === 'queen' && !s.taken[side]))
  const out: Action[] = room(s, side).flatMap((at) => bugs.map((bug): Action => ({ type: 'place', bug, at })))
  if (!mine.queen) for (const c of Object.keys(s.hive)) {
    if (top(s.hive, c)!.side !== side || c === s.resting) continue
    for (const to of movesFrom(s.hive, c)) out.push({ type: 'move', from: c, to })
    for (const l of liftsBy(s.hive, c, s.resting)) out.push({ type: 'lift', by: c, ...l })
  }
  return out
}
/** The same shape in the same place on the grid counts as the same position, wherever the hive has wandered. */
function shape(s: State): string {
  const cells = Object.keys(s.hive).map((c) => ({ c, q: +c.split(',')[0]!, r: +c.split(',')[1]! }))
  const q0 = Math.min(...cells.map((x) => x.q)), r0 = Math.min(...cells.map((x) => x.r))
  return \`\${s.turn}|\${cells.map(({ c, q, r }) => \`\${q - q0},\${r - r0}:\${s.hive[c]!.map((p) => p.bug.slice(0, 1) + p.bug.slice(-1) + p.side).join('')}\`).sort().join(' ')}\`
}
const PATIENCE = 5
const hugged = (h: Hive, side: 0 | 1) => { const q = queenAt(h, side); return q === null ? null : around(q).filter((c) => h[c]).length }

export const engine: GameDefinition<State, Action, Config> = {
  id: 'leaf-litter',
  version: '1.0.0',
  title: 'Leaf Litter',
  tagline: 'Hem in the queen under the old oak. Plays by the rules of Hive.',
  description: 'There is no board: the bugs make one as they arrive. Every kind crawls, climbs or jumps in its own way, the hive may never break in two, and the first Queen Bee with a neighbor on all six sides has lost.',
  galaxy: 'The Classics',
  solarSystem: 'Abstract Strategy',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 2,
  engineLimits: { min: 2, max: 2 },
  estimatedDuration: [15, 30],
  difficulty: 'medium',
  ageGuidance: '9+',
  mechanics: ['Strategy', 'Movement', 'No luck'],
  tags: ['two-player', 'abstract', 'deep'],
  components: ['Two sets of 11 bugs', 'Ladybug, Mosquito and Pillbug to add'],
  objective: 'Surround the other Queen Bee on all six sides.',
  credits: 'Original edition with its own art and wording. Plays by the rules of Hive. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'A Queen Bee with bugs on all six sides loses, whatever color those bugs are. If both are surrounded at once, it is a draw. The same position for the third time is a draw too, or you agree on one.' },
    { title: 'Your turn', body: 'Place a new bug or move one that is in play. You pass only when you can do neither.' },
    { title: 'Placing', body: 'A new bug joins the hive where it touches your own color only. The second bug of the game is the exception. Your Queen Bee has to be in by your fourth turn, and cannot be your first bug.' },
    { title: 'Moving', body: 'Once your Queen Bee is in, you may move. The hive has to stay in one piece at all times, also while a bug is on its way. A bug that crawls needs room to slide through and has to keep touching the hive.' },
    { title: 'The bugs', body: \`\${BUGS.filter((b) => !(b in c) || c[b as keyof Config]).map((b) => \`\${INFO[b].name}: \${INFO[b].moves}\`).join(' ')} A bug with a Beetle on top cannot move, and the pile counts as the color on top.\` },
    ...(c.pillbug ? [{ title: 'Resting', body: 'A bug that was moved in the last turn rests: it cannot move, be lifted or lift. A Pillbug cannot lift a bug that is in a pile, or one that holds the hive together.' }] : []),
  ],
  defaultConfiguration: { ladybug: false, mosquito: false, pillbug: false },
  configurationSchema: config,
  configurationFields: (['ladybug', 'mosquito', 'pillbug'] as const).map((key) => ({ key, type: 'boolean' as const, label: \`Add the \${INFO[key].name}\`, help: INFO[key].moves })),
  artwork: { skin: 'leaf-litter', planet: 'forest', landscape: 'peaks', primary: '#C9762B', secondary: '#2B2A1C', accent: '#EFE3C2', sky: '#7C8B4A', ground: '#241C12' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const white = randomInt(rng, 0, 1)
    const set = () => Object.fromEntries(BUGS.map((b) => [b, b in config && !config[b as keyof Config] ? 0 : INFO[b].n])) as Record<Bug, number>
    return { ...seats, config, sides: [seats.order[white]!, seats.order[1 - white]!], hive: {}, reserve: [set(), set()], turn: 0, taken: [0, 0], resting: null, seen: {}, offer: null, offered: [-PATIENCE, -PATIENCE], last: null, over: null }
  },
  getActivePlayers: (s) => (s.over ? [] : [s.sides[s.offer === null ? s.turn : ((1 - s.offer) as 0 | 1)]]),
  getLegalActions(s, id) {
    if (s.over || this.getActivePlayers(s)[0] !== id) return []
    if (s.offer !== null) return [{ type: 'accept' }, { type: 'decline' }]
    const all = options(s)
    return [...(all.length ? all : [{ type: 'pass' } as const]), ...(s.taken[s.turn] - s.offered[s.turn] >= PATIENCE ? [{ type: 'offer' } as const] : [])]
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => {
      if (s.offer !== null) return 'Answer the offer of a draw first.'
      if (a.type === 'offer') return 'You offered a draw not long ago.'
      if (a.type === 'pass') return 'You can only pass when you cannot place or move.'
      if (a.type === 'place') return a.bug === 'queen' && !s.taken[s.turn] ? 'Your first bug cannot be the Queen Bee.' : mustQueen(s) ? 'Your Queen Bee has to come in now.' : 'A new bug may only touch your own color.'
      if (s.reserve[s.turn].queen) return 'Place your Queen Bee before you move.'
      const from = typeof a.from === 'string' ? a.from : ''
      return from === s.resting ? 'That bug was just moved and has to rest.' : s.hive[from] && pinned(s.hive, from) ? 'That bug holds the hive together.' : 'That bug cannot go there.'
    })
  },
  applyAction(prev, id, a) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const say = (kind: string, text: string, who?: string) => events.push({ kind, text, ...(who ? { playerId: who } : {}) })
    const name = s.names[id]!, side = s.turn
    const mark = (last: Omit<NonNullable<State['last']>, 'playerId' | 'n'>) => { s.last = { playerId: id, ...last, n: (s.last?.n ?? 0) + 1 } }
    if (a.type === 'offer') { s.offer = side; s.offered[side] = s.taken[side]; say('offer', \`\${name} offers a draw\`, id); return { state: s, events } }
    if (a.type === 'accept') { s.over = { winner: null, reason: 'Both sides agreed to a draw' }; say('draw', 'It is a draw'); return { state: s, events } }
    if (a.type === 'decline') { s.offer = null; say('refuse', \`\${name} plays on\`, id); return { state: s, events } }
    s.resting = null
    if (a.type === 'place') {
      s.reserve[side][a.bug]--
      s.hive[a.at] = [{ bug: a.bug, side }]
      mark({ type: 'place', bug: a.bug, to: a.at })
      say('place', \`\${name} brings in \${a.bug === 'queen' ? 'the Queen Bee' : /^[aeiou]/.test(a.bug) ? \`an \${INFO[a.bug].name}\` : \`a \${INFO[a.bug].name}\`}\`, id)
    } else if (a.type !== 'pass') {
      const piece = s.hive[a.from]!.pop()!
      if (!s.hive[a.from]!.length) delete s.hive[a.from]
      const on = height(s.hive, a.to) > 0
      ;(s.hive[a.to] ??= []).push(piece)
      s.resting = a.to
      mark({ type: a.type, bug: piece.bug, from: a.from, to: a.to })
      say('move', a.type === 'lift' ? \`\${name} lifts the \${INFO[piece.bug].name}\` : \`\${name} moves the \${INFO[piece.bug].name}\${on ? ' up' : ''}\`, id)
    } else say('pass', \`\${name} can do nothing and passes\`, id)
    s.taken[side]++
    s.turn = (1 - side) as 0 | 1
    const shut = ([0, 1] as const).filter((x) => hugged(s.hive, x) === 6)
    const key = shape(s)
    s.seen[key] = (s.seen[key] ?? 0) + 1
    if (shut.length === 2) { s.over = { winner: null, reason: 'Both Queen Bees are surrounded' }; say('draw', s.over.reason) }
    else if (shut.length) { const w = (1 - shut[0]!) as 0 | 1; s.over = { winner: w, reason: \`\${s.names[s.sides[shut[0]!]]}'s Queen Bee is surrounded\` }; say('win', s.over.reason, s.sides[w]) }
    else if (s.seen[key]! >= 3) { s.over = { winner: null, reason: 'The same position for the third time' }; say('draw', s.over.reason) }
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, sides: s.sides, hive: s.hive, reserve: s.reserve, turn: s.turn, taken: s.taken, resting: s.resting, offer: s.offer, last: s.last, over: s.over, queens: [hugged(s.hive, 0), hugged(s.hive, 1)], mustQueen: mustQueen(s),
    tally: Object.fromEntries(s.order.map((id) => { const n = hugged(s.hive, s.sides.indexOf(id) as 0 | 1); return [id, n === null ? 'No Queen yet' : \`Queen \${n}/6\`] })),
    progress: { label: 'Bugs in play', text: String(Object.values(s.hive).reduce((n, p) => n + p.length, 0)), value: Object.values(s.hive).reduce((n, p) => n + p.length, 0) / (Object.values(s.reserve).reduce((n, r) => n + Object.values(r).reduce((x, y) => x + y, 0), 0) + Object.values(s.hive).reduce((n, p) => n + p.length, 0)) },
  }),
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (!s.over) return null
    const side = (id: string) => s.sides.indexOf(id) as 0 | 1
    const winners = s.over.winner === null ? [] : [s.sides[s.over.winner]]
    return {
      outcome: winners.length ? 'win' : 'draw', winnerIds: winners, reason: s.over.reason,
      ranking: rankBy(s.order, () => 0, (id) => { const n = hugged(s.hive, side(id)); return n === null ? 'No Queen Bee in play' : \`Queen Bee with \${plural(n, 'neighbor')}\` }, winners),
      stats: [{ label: 'Turns', value: String(s.taken[0] + s.taken[1]) }, { label: 'Bugs in play', value: String(Object.values(s.hive).reduce((n, p) => n + p.length, 0)) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (s.over || !s.order.includes(id)) return { state: s, events: [] }
    s.over = { winner: (1 - s.sides.indexOf(id)) as 0 | 1, reason: \`\${s.names[id]} left the game\` }
    s.order = s.order.filter((x) => x !== id)
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};