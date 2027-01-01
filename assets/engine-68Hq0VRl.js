var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { shuffle, type Rng } from '../../../shared/rng'
import { judge, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

export const config = z.strictObject({ duel: z.boolean(), middle: z.boolean(), harmony: z.boolean(), dynasty: z.boolean() })
export type Config = z.infer<typeof config>
export type Land = 'wheat' | 'forest' | 'water' | 'grass' | 'swamp' | 'mine'
export const LANDS: Record<Land, { name: string; one: string }> = { wheat: { name: 'Wheat fields', one: 'Wheat' }, forest: { name: 'Forests', one: 'Forest' }, water: { name: 'Lakes', one: 'Lake' }, grass: { name: 'Meadows', one: 'Meadow' }, swamp: { name: 'Swamps', one: 'Swamp' }, mine: { name: 'Mines', one: 'Mine' } }
export interface Half { land: Land; crowns: number }
const L: Record<string, Land> = { w: 'wheat', f: 'forest', l: 'water', g: 'grass', s: 'swamp', m: 'mine' }
/** The 48 dominoes in the order of their numbers. The better ones have the higher numbers. */
export const DOMINOES: [Half, Half][] = 'w0w0 w0w0 f0f0 f0f0 f0f0 f0f0 l0l0 l0l0 l0l0 g0g0 g0g0 s0s0 w0f0 w0l0 w0g0 w0s0 f0l0 f0g0 w1f0 w1l0 w1g0 w1s0 w1m0 f1w0 f1w0 f1w0 f1w0 f1l0 f1g0 l1w0 l1w0 l1f0 l1f0 l1f0 l1f0 w0g1 l0g1 w0s1 g0s1 m1w0 w0g2 l0g2 g0s2 w0s2 m2w0 s0m2 s0m2 w0m3'.split(' ').map((d) => [{ land: L[d[0]!]!, crowns: +d[1]! }, { land: L[d[2]!]!, crowns: +d[3]! }])
export interface Square extends Half { x: number; y: number; domino: number }
export const TURNS = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const
export interface Slot { domino: number; king: string | null }
export interface State extends Seats {
  config: Config
  pile: number[]
  /** The line being played, and the line to choose from. Both in the order of their numbers. */
  line: Slot[]
  next: Slot[]
  /** Kings in the order they act. */
  queue: string[]
  lands: Record<string, Square[]>
  discards: Record<string, number>
  phase: 'first' | 'place' | 'pick' | 'between' | 'done'
  /** How many kings of the line have acted. */
  step: number
  round: number
  rounds: number
  game: number
  past: Record<string, number>[]
  last: { playerId: string; domino: number; how: 'pick' | 'place' | 'discard' } | null
}
export type Action = { type: 'pick'; slot: number } | { type: 'place'; x: number; y: number; turn: number } | { type: 'discard' } | { type: 'next' }
export interface Score { lands: { land: Land; squares: number; crowns: number; points: number }[]; middle: number; harmony: number; total: number }
export interface Public extends PanelInfo { config: Config; size: number; pile: number; line: Slot[]; next: Slot[]; turn: string | null; hand: number | null; lands: State['lands']; discards: State['discards']; phase: State['phase']; step: number; round: number; rounds: number; game: number; past: State['past']; scores: Record<string, Score>; last: State['last']; queue: string[] }

export const isDuel = (s: Pick<State, 'config' | 'order'>) => s.config.duel && s.order.length === 2
export const sizeOf = (s: Pick<State, 'config' | 'order'>) => (isDuel(s) ? 7 : 5)
export const box = (land: readonly { x: number; y: number }[]) => { const xs = [0, ...land.map((q) => q.x)], ys = [0, ...land.map((q) => q.y)]; return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) } }
/** Why a domino cannot lie there, or null when it can. */
export function trouble(land: readonly Square[], size: number, domino: number, x: number, y: number, turn: number): string | null {
  const [dx, dy] = TURNS[turn]!
  const [a, b] = DOMINOES[domino]!
  const put = [{ x, y, land: a.land }, { x: x + dx, y: y + dy, land: b.land }]
  if (put.some((p) => (p.x === 0 && p.y === 0) || land.some((q) => q.x === p.x && q.y === p.y))) return 'That space is taken.'
  const b4 = box([...land, ...put])
  if (b4.x1 - b4.x0 >= size || b4.y1 - b4.y0 >= size) return \`That is outside the \${size} by \${size} grid.\`
  const joins = put.some((p) => TURNS.some(([ex, ey]) => { const nx = p.x + ex, ny = p.y + ey; return (nx === 0 && ny === 0) || land.some((q) => q.x === nx && q.y === ny && q.land === p.land) }))
  return joins ? null : 'It has to touch your castle, or the same kind of land.'
}
/** Every way to lay a domino. */
export function spots(land: readonly Square[], size: number, domino: number): { x: number; y: number; turn: number }[] {
  const out: { x: number; y: number; turn: number }[] = []
  const same = (() => { const [a, b] = DOMINOES[domino]!; return a.land === b.land && a.crowns === b.crowns })()
  for (let y = 1 - size; y < size; y++) for (let x = 1 - size; x < size; x++) for (const turn of same ? [0, 1] : [0, 1, 2, 3]) if (!trouble(land, size, domino, x, y, turn)) out.push({ x, y, turn })
  return out
}
/** Groups of connected squares of the same land. */
export function properties(land: readonly Square[]): Square[][] {
  const left = new Set(land)
  const out: Square[][] = []
  while (left.size) {
    const group: Square[] = []
    const todo = [[...left][0]!]
    left.delete(todo[0]!)
    while (todo.length) { const q = todo.pop()!; group.push(q); for (const o of left) if (o.land === q.land && Math.abs(o.x - q.x) + Math.abs(o.y - q.y) === 1) { left.delete(o); todo.push(o) } }
    out.push(group)
  }
  return out
}
const crownsIn = (g: readonly Square[]) => g.reduce((n, q) => n + q.crowns, 0)
export function scoreOf(c: Config, size: number, land: readonly Square[], discards: number): Score {
  const lands = properties(land).map((g) => ({ land: g[0]!.land, squares: g.length, crowns: crownsIn(g), points: g.length * crownsIn(g) })).sort((a, b) => b.points - a.points || b.squares - a.squares)
  const { x0, x1, y0, y1 } = box(land)
  const half = (size - 1) / 2
  const middle = c.middle && x0 === -half && x1 === half && y0 === -half && y1 === half ? 10 : 0
  const harmony = c.harmony && land.length === size * size - 1 && !discards ? 5 : 0
  return { lands, middle, harmony, total: lands.reduce((n, l) => n + l.points, 0) + middle + harmony }
}
export const turnOf = (s: State): string | null => (s.phase === 'done' ? null : s.phase === 'between' ? (s.order[0] ?? null) : s.phase === 'first' ? s.queue[s.step]! : s.line[s.step]!.king)
const kingsPer = (n: number) => (n === 2 ? 2 : 1)
const deal = (s: State, n: number): Slot[] => s.pile.splice(0, n).sort((a, b) => a - b).map((domino) => ({ domino, king: null }))
/** Sets the table for one game, and shuffles the kings for the first choice. */
function setUp(s: State, rng: Rng) {
  const n = s.order.length
  const kings = n * kingsPer(n)
  const all = shuffle(rng, DOMINOES.map((_, i) => i))
  s.pile = all.slice(0, isDuel(s) ? 48 : n * 12)
  s.rounds = s.pile.length / kings
  s.next = deal(s, kings)
  s.line = []
  s.queue = shuffle(rng, s.order.flatMap((id) => Array<string>(kingsPer(n)).fill(id)))
  s.lands = Object.fromEntries(s.order.map((id) => [id, []]))
  s.discards = Object.fromEntries(s.order.map((id) => [id, 0]))
  s.phase = 'first'
  s.step = 0
  s.round = 0
  s.last = null
}
const scores = (s: State) => Object.fromEntries(s.order.map((id) => [id, scoreOf(s.config, sizeOf(s), s.lands[id]!, s.discards[id]!)]))
const total = (s: State, id: string) => s.past.reduce((n, p) => n + (p[id] ?? 0), 0) + (s.phase === 'between' || (s.phase === 'done' && s.past.length) ? 0 : scores(s)[id]!.total)
type Say = (kind: string, text: string, id?: string) => void
/** On to the next king, the next line, or the end. */
function goOn(s: State, say: Say) {
  s.step++
  // Kings of somebody who left are skipped.
  while (s.step < s.line.length && !s.line[s.step]!.king) s.step++
  if (s.step < s.line.length) { s.phase = 'place'; return }
  if (s.next.length) {
    s.line = s.next
    s.step = -1
    s.round++
    s.next = s.round < s.rounds ? deal(s, Math.min(s.line.length, s.pile.length)) : []
    return goOn(s, say)
  }
  if (s.config.dynasty) {
    const now = scores(s)
    s.past.push(Object.fromEntries(s.order.map((id) => [id, now[id]!.total])))
    say('round', \`Round \${s.game} of the Dynasty is over\`)
    if (s.game < 3) { s.phase = 'between'; return }
  }
  s.phase = 'done'
  say('win', 'All the dominoes are laid')
}

export const engine: GameDefinition<State, Action, Config> = {
  id: 'domesday-dominoes',
  version: '1.0.0',
  title: 'Domesday Dominoes',
  tagline: 'Pick well now, or pick first next. Plays by the rules of Kingdomino.',
  description: 'The royal clerks are coming to write down who owns what. Take a domino of land each round and fit it round your castle, so that wide fields and many crowns end up side by side.',
  galaxy: 'The Classics',
  solarSystem: 'Modern Classics',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [15, 25],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Tile laying', 'Drafting', 'Pattern building'],
  tags: ['family', 'quick to learn'],
  components: ['48 dominoes', '4 castles', '8 kings'],
  objective: 'Build the kingdom that is worth the most prestige points.',
  credits: 'Original edition with its own art and wording. Plays by the rules of Kingdomino. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: \`Lay your dominoes round your castle in a grid of 5 by 5 squares\${c.duel ? ', or 7 by 7 with two players,' : ''} so that they are worth as many prestige points as possible.\` },
    { title: 'The first line', body: 'A line of dominoes lies on the table, sorted by number. The kings are drawn in a random order, and each one chooses a domino. With two players, everybody has two kings.' },
    { title: 'Your turn', body: 'The king on the lowest number goes first. Add the domino it stands on to your kingdom, then put the king on a free domino of the next line. Low numbers let you go early, high numbers have better land.' },
    { title: 'Connecting', body: 'A domino has to touch your castle, or touch the same kind of land with at least one of its halves. Diagonals do not count. If it cannot fit anywhere, it is discarded.' },
    { title: 'Prestige points', body: 'A property is a group of connected squares of the same land. It is worth its number of squares times its number of crowns. Without a crown it is worth nothing.' },
    ...(c.middle ? [{ title: 'The Middle Kingdom', body: '10 extra points if your castle is in the center of your kingdom.' }] : []),
    ...(c.harmony ? [{ title: 'Harmony', body: '5 extra points if your kingdom is complete, with no domino discarded.' }] : []),
    { title: 'The end', body: \`The game ends with the last domino.\${c.dynasty ? ' In a Dynasty you play three rounds, and the points are added up.' : ''} In a tie, the player with the largest property wins, then the one with the most crowns.\` },
  ],
  defaultConfiguration: { duel: false, middle: false, harmony: false, dynasty: false },
  configurationSchema: config,
  configurationFields: [
    { key: 'middle', type: 'boolean', label: 'The Middle Kingdom', help: '10 extra points for a castle in the center.' },
    { key: 'harmony', type: 'boolean', label: 'Harmony', help: '5 extra points for a complete kingdom.' },
    { key: 'dynasty', type: 'boolean', label: 'Dynasty', help: 'Three rounds in a row, points added up.' },
    { key: 'duel', type: 'boolean', label: 'The Mighty Duel', help: 'For two players: all 48 dominoes and a grid of 7 by 7.' },
  ],
  artwork: { skin: 'domesday-dominoes', planet: 'cratered', landscape: 'mesas', primary: '#A8322D', secondary: '#2F4E7A', accent: '#F3E6C4', sky: '#C9B98E', ground: '#3F2E22' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const s: State = { ...seats, config, pile: [], line: [], next: [], queue: [], lands: {}, discards: {}, phase: 'first', step: 0, round: 0, rounds: 0, game: 1, past: [], last: null }
    setUp(s, rng)
    return s
  },
  getActivePlayers: (s) => { const t = turnOf(s); return t ? [t] : [] },
  getLegalActions(s, id) {
    if (turnOf(s) !== id) return []
    if (s.phase === 'between') return [{ type: 'next' }]
    if (s.phase === 'place') { const can = spots(s.lands[id]!, sizeOf(s), s.line[s.step]!.domino); return can.length ? can.map((p) => ({ type: 'place', ...p })) : [{ type: 'discard' }] }
    return s.next.flatMap((o, slot) => (o.king ? [] : [{ type: 'pick', slot } as const]))
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => {
      if (s.phase !== 'place') return s.phase === 'between' ? 'Start the next round first.' : 'Choose a free domino.'
      if (a.type === 'discard') return 'It still fits in your kingdom.'
      return a.type === 'place' && Number.isInteger(a.x) && Number.isInteger(a.y) && [0, 1, 2, 3].includes(a.turn as number) ? (trouble(s.lands[id]!, sizeOf(s), s.line[s.step]!.domino, a.x as number, a.y as number, a.turn as number) ?? 'Turn it the other way round. It looks the same.') : 'Add your domino first.'
    })
  },
  applyAction(prev, id, a, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const say: Say = (kind, text, who) => events.push({ kind, text, ...(who ? { playerId: who } : {}) })
    const name = s.names[id]!
    if (a.type === 'next') { s.game++; setUp(s, rng); say('round', \`Round \${s.game} of the Dynasty\`); return { state: s, events } }
    if (a.type === 'pick') {
      const slot = s.next[a.slot]!
      slot.king = id
      s.last = { playerId: id, domino: slot.domino, how: 'pick' }
      say('claim', \`\${name} chooses number \${slot.domino + 1}\`, id)
      if (s.phase === 'first') { if (++s.step >= s.queue.length) { s.step = s.line.length; goOn(s, say) } } else goOn(s, say)
      return { state: s, events }
    }
    const { domino } = s.line[s.step]!
    if (a.type === 'place') {
      const [dx, dy] = TURNS[a.turn]!
      const [p, q] = DOMINOES[domino]!
      s.lands[id]!.push({ ...p, x: a.x, y: a.y, domino }, { ...q, x: a.x + dx, y: a.y + dy, domino })
      say('place', \`\${name} adds \${LANDS[p.land].one}\${p.land === q.land ? '' : \` and \${LANDS[q.land].one}\`}\`, id)
    } else { s.discards[id]!++; say('miss', \`\${name} has no room for number \${domino + 1}\`, id) }
    s.last = { playerId: id, domino, how: a.type }
    if (s.next.some((o) => !o.king)) s.phase = 'pick'
    else goOn(s, say)
    return { state: s, events }
  },
  getPublicState(s): Public {
    const turn = turnOf(s)
    return {
      config: s.config, order: s.order, size: sizeOf(s), pile: s.pile.length, line: s.line, next: s.next, turn, hand: s.phase === 'place' ? s.line[s.step]!.domino : null, lands: s.lands, discards: s.discards, phase: s.phase, step: s.step, round: s.round, rounds: s.rounds, game: s.game, past: s.past, scores: scores(s), last: s.last, queue: s.phase === 'first' ? s.queue.slice(s.step) : [],
      tally: Object.fromEntries(s.order.map((id) => [id, plural(total(s, id), 'point')])), progress: { label: s.config.dynasty ? \`Round \${s.game} of 3\` : 'Dominoes', text: s.round ? \`Line \${s.round} of \${s.rounds}\` : 'First choice', value: s.round / s.rounds },
    }
  },
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const sum = (id: string) => total(s, id)
    const largest = (id: string) => Math.max(0, ...properties(s.lands[id]!).map((g) => g.length)), crowns = (id: string) => crownsIn(s.lands[id]!)
    const keep = (ids: string[], f: (id: string) => number) => { const top = Math.max(...ids.map(f)); return ids.filter((id) => f(id) === top) }
    const tied = keep(s.order, sum), wide = keep(tied, largest), winners = keep(wide, crowns)
    return {
      outcome: 'win', winnerIds: winners, reason: tied.length === winners.length ? plural(sum(winners[0]!), 'prestige point') : wide.length < tied.length ? 'The largest property broke the tie' : 'More crowns broke the tie',
      ranking: rankBy(s.order, sum, (id) => \`\${plural(sum(id), 'point')}, \${plural(crowns(id), 'crown')}\`, winners),
      stats: [{ label: 'Largest property', value: plural(Math.max(...s.order.map(largest)), 'square') }, { label: 'Discarded', value: plural(Object.values(s.discards).reduce((a, b) => a + b, 0), 'domino', 'dominoes') }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (s.phase === 'done' || !s.order.includes(id)) return { state: s, events: [] }
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    const say: Say = (kind, text, who) => events.push({ kind, text, ...(who ? { playerId: who } : {}) })
    const mine = turnOf(s) === id
    const n = s.order.length
    // The grid stays as large as it was, even if a duel ends here.
    s.order = s.order.filter((x) => x !== id)
    delete s.lands[id]
    delete s.discards[id]
    if (s.last?.playerId === id) s.last = null
    for (const o of [...s.line, ...s.next]) if (o.king === id) o.king = null
    if (s.order.length === 1 || n <= 2) { s.phase = 'done'; say('win', 'Everyone else left the table'); return { state: s, events } }
    // One king fewer means one domino fewer in every line that is still to come.
    if (s.phase === 'first') {
      const before = s.queue.slice(0, s.step).filter((x) => x === id).length
      s.queue = s.queue.filter((x) => x !== id)
      s.step -= before
      const free = s.next.findIndex((o) => !o.king)
      if (free >= 0) s.next.splice(free, 1)
      if (s.step >= s.queue.length) { s.step = s.line.length; goOn(s, say) }
    } else if (s.phase !== 'between') {
      const free = s.next.findIndex((o) => !o.king)
      if (free >= 0) s.next.splice(free, 1)
      if (mine) goOn(s, say)
      else if (s.phase === 'pick' && !s.next.some((o) => !o.king)) goOn(s, say)
    }
    return { state: s, events }
  },
}
`;export{e as default};