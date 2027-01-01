var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt } from '../../../shared/rng'
import { judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { sidesOf, spins, stack, TILES, turn, turnHalf, type Kind } from './tiles'

export const config = z.strictObject({ farmers: z.boolean(), river: z.boolean(), abbot: z.boolean() })
export type Config = z.infer<typeof config>
/** A place on the table, "x,y", with y growing downwards. */
export type Key = string
export interface Meeple { owner: string; feature: number; abbot: boolean }
export interface Laid { t: number; turns: number; meeple?: Meeple }
export type Board = Record<Key, Laid>
export const MEEPLES = 7
export const JOB: Record<Kind, string> = { road: 'highwayman', city: 'knight', monastery: 'monk', garden: 'gardener', field: 'farmer' }
export interface Region { id: number; kind: Kind; cells: [Key, number][]; tiles: number; shields: number; open: number; meeples: { at: Key; owner: string; abbot: boolean }[]; /** Regions of the cities a field touches. */ cities: number[]; done: boolean }
export interface Award { kind: Kind; at: Key[]; points: number; owners: string[] }
export interface State extends Seats {
  config: Config
  board: Board
  stack: number[]
  tile: number | null
  /** Where the River goes on, the edge it comes in by, and the way of its last bend. */
  flow: { at: Key; from: number; bend: number } | null
  turn: string
  phase: 'tile' | 'meeple' | 'done'
  placed: Key | null
  score: Record<string, number>
  won: Record<string, Record<Kind, number>>
  meeples: Record<string, number>
  abbots: Record<string, number>
  last: { playerId: string; at: Key | null; awards: Award[]; boxed: number[]; n: number } | null
  final: Award[]
  turns: number
}
export type Action = { type: 'place'; at: Key; turns: number } | { type: 'meeple'; feature: number; abbot: boolean } | { type: 'abbot' } | { type: 'skip' }
export interface Public extends PanelInfo { config: Config; board: Board; left: number; tile: number | null; turn: string; phase: State['phase']; placed: Key | null; spots: Key[]; score: State['score']; won: State['won']; meeples: State['meeples']; abbots: State['abbots']; last: State['last']; final: Award[]; turns: number }

export const at = (x: number, y: number): Key => \`\${x},\${y}\`
export const xy = (k: Key): [number, number] => { const i = k.indexOf(','); return [+k.slice(0, i), +k.slice(i + 1)] }
const STEP = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const
export const beside = (k: Key, side: number): Key => { const [x, y] = xy(k), [a, b] = STEP[side]!; return at(x + a, y + b) }
const ring = (k: Key): Key[] => { const [x, y] = xy(k); return [-1, 0, 1].flatMap((b) => [-1, 0, 1].map((a) => at(x + a, y + b))).filter((n) => n !== k) }
/** The half edge of the neighbor that a half edge meets. */
const ACROSS = [5, 4, 7, 6, 1, 0, 3, 2]

/** Every road, city, field, monastery and garden on the table, joined over the tiles. */
export function regions(board: Board): Region[] {
  const keys = Object.keys(board), parent = new Map<string, string>()
  const find = (n: string): string => { let r = n; while (parent.get(r) !== r) r = parent.get(r)!; parent.set(n, r); return r }
  const feature = (k: Key, edge: number, half: boolean) => { const { t, turns } = board[k]!; return TILES[t]!.features.findIndex((f) => (half ? f.kind === 'field' && f.at.some((a) => turnHalf(a, turns) === edge) : (f.kind === 'city' || f.kind === 'road') && f.at.some((a) => turn(a, turns) === edge))) }
  for (const k of keys) TILES[board[k]!.t]!.features.forEach((_, i) => parent.set(\`\${k}/\${i}\`, \`\${k}/\${i}\`))
  const open = new Map<string, number>()
  for (const k of keys) TILES[board[k]!.t]!.features.forEach((f, i) => {
    for (const a of f.at) {
      const half = f.kind === 'field', edge = half ? turnHalf(a, board[k]!.turns) : turn(a, board[k]!.turns), n = beside(k, half ? edge >> 1 : edge)
      if (!board[n]) { open.set(\`\${k}/\${i}\`, (open.get(\`\${k}/\${i}\`) ?? 0) + 1); continue }
      const j = feature(n, half ? ACROSS[edge]! : (edge + 2) % 4, half)
      if (j >= 0) parent.set(find(\`\${k}/\${i}\`), find(\`\${n}/\${j}\`))
    }
  })
  const out = new Map<string, Region>(), idOf = (n: string) => out.get(find(n))!
  for (const k of keys) TILES[board[k]!.t]!.features.forEach((f, i) => {
    const root = find(\`\${k}/\${i}\`)
    let r = out.get(root)
    if (!r) out.set(root, (r = { id: out.size, kind: f.kind, cells: [], tiles: 0, shields: 0, open: 0, meeples: [], cities: [], done: false }))
    if (!r.cells.some(([c]) => c === k)) r.tiles++
    r.cells.push([k, i])
    r.shields += f.shield ? 1 : 0
    r.open += open.get(\`\${k}/\${i}\`) ?? 0
    const m = board[k]!.meeple
    if (m?.feature === i) r.meeples.push({ at: k, owner: m.owner, abbot: m.abbot })
  })
  for (const r of out.values()) {
    if (r.kind === 'monastery' || r.kind === 'garden') { r.open = ring(r.cells[0]![0]).filter((n) => !board[n]).length; r.tiles = 9 - r.open }
    r.done = r.open === 0 && r.kind !== 'field'
    if (r.kind === 'field') r.cities = [...new Set(r.cells.flatMap(([k, i]) => (TILES[board[k]!.t]!.features[i]!.cities ?? []).map((c) => idOf(\`\${k}/\${c}\`).id)))]
  }
  return [...out.values()]
}
/** What a region is worth as it stands. */
export function worth(r: Region, all: Region[]): number {
  if (r.kind === 'city') return (r.tiles + r.shields) * (r.done ? 2 : 1)
  return r.kind === 'field' ? 3 * r.cities.filter((c) => all.find((x) => x.id === c)!.done).length : r.tiles
}
/** The players with the most meeples in a region. */
export const owners = (r: Region): string[] => { const n = new Map<string, number>(); for (const m of r.meeples) n.set(m.owner, (n.get(m.owner) ?? 0) + 1); const top = Math.max(...n.values()); return [...n].filter(([, c]) => c === top).map(([id]) => id) }

const riverAt = (t: number, turns: number) => (TILES[t]!.river ?? []).map((s) => turn(s, turns))
/** Does this tile continue the landscape here? */
export function fits(board: Board, t: number, k: Key, turns: number): boolean {
  if (board[k]) return false
  const sides = sidesOf(t, turns)
  let touching = 0
  for (let i = 0; i < 4; i++) { const n = board[beside(k, i)]; if (!n) continue; touching++; if (sidesOf(n.t, n.turns)[(i + 2) % 4] !== sides[i]) return false }
  return touching > 0
}
/** The River runs on from its end, and never bends the same way twice in a row. */
const bendOf = (from: number, out: number) => (out === (from + 2) % 4 ? 0 : out === (from + 1) % 4 ? 1 : -1)
export function places(s: Pick<State, 'board' | 'flow'>, t: number): { at: Key; turns: number }[] {
  if (s.flow) return spins(t).filter((n) => { const run = riverAt(t, n), out = run.find((x) => x !== s.flow!.from); if (!run.includes(s.flow!.from)) return false; const b = out === undefined ? 0 : bendOf(s.flow!.from, out); return !b || b !== s.flow!.bend }).map((turns) => ({ at: s.flow!.at, turns }))
  const free = [...new Set(Object.keys(s.board).flatMap((k) => [0, 1, 2, 3].map((i) => beside(k, i))))].filter((k) => !s.board[k])
  return free.flatMap((k) => spins(t).filter((n) => fits(s.board, t, k, n)).map((turns) => ({ at: k, turns })))
}
/** What the player may do with a meeple on the tile just laid. */
function stand(s: State, id: string): Action[] {
  if (!s.placed) return []
  const all = regions(s.board), out: Action[] = []
  TILES[s.board[s.placed]!.t]!.features.forEach((f, i) => {
    if ((f.kind === 'field' && !s.config.farmers) || all.find((r) => r.cells.some(([k, j]) => k === s.placed && j === i))!.meeples.length) return
    if (s.meeples[id]! > 0 && f.kind !== 'garden') out.push({ type: 'meeple', feature: i, abbot: false })
    if (s.config.abbot && s.abbots[id]! > 0 && (f.kind === 'garden' || f.kind === 'monastery')) out.push({ type: 'meeple', feature: i, abbot: true })
  })
  if (Object.values(s.board).some((l) => l.meeple?.abbot && l.meeple.owner === id)) out.push({ type: 'abbot' })
  return out
}
type Say = (kind: string, text: string, id?: string) => void
const give = (s: State, a: Award) => { for (const id of a.owners) { s.score[id]! += a.points; s.won[id]![a.kind] += a.points } }
function home(s: State, k: Key) { const m = s.board[k]!.meeple!; if (m.abbot) s.abbots[m.owner]!++; else s.meeples[m.owner]!++; delete s.board[k]!.meeple }
const award = (r: Region, all: Region[]): Award => ({ kind: r.kind, at: [...new Set(r.cells.map(([k]) => k))], points: worth(r, all), owners: owners(r) })
const names = (s: State, l: string[]) => l.map((id) => s.names[id]).join(' and ')
function finish(s: State, say: Say) {
  const all = regions(s.board)
  for (const r of all) if (r.meeples.length) { const a = award(r, all); if (a.points) { s.final.push(a); give(s, a) } }
  s.phase = 'done'
  s.tile = null
  say('win', 'The last tile is laid. Final scoring!')
}
/** Draws the next tile. One that fits nowhere goes back to the box. */
function draw(s: State, say: Say) {
  for (;;) {
    const t = s.stack.shift()
    if (t === undefined) return finish(s, say)
    if (places(s, t).length) { s.tile = t; s.phase = 'tile'; return }
    s.last?.boxed.push(t)
    say('discard', 'A tile that fits nowhere goes back to the box')
  }
}

export const engine: GameDefinition<State, Action, Config> = {
  id: 'bastide',
  version: '1.0.0',
  title: 'Bastide',
  tagline: 'Tile by tile, a walled town and its land. Plays by the rules of Carcassonne.',
  description: 'Draw a tile, fit it into the landscape and decide whether one of your seven meeples stays there. Roads, cities, monasteries and fields all score, if you get your people back in time.',
  galaxy: 'The Classics',
  solarSystem: 'Tile Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 5,
  engineLimits: { min: 2, max: 5 },
  estimatedDuration: [30, 45],
  difficulty: 'medium',
  ageGuidance: '7+',
  mechanics: ['Tile laying', 'Area control', 'Strategy'],
  tags: ['modern classic', 'family', 'landscape'],
  components: ['72 Land tiles', '12 River tiles', '7 meeples for each player', 'An abbot for each player'],
  objective: 'Score the most points with your meeples on roads, in cities, in monasteries and on fields.',
  credits: 'Original edition with its own art and wording. Plays by the rules of Carcassonne. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'Score the most points. You score during the game for what is completed, and at the end for the rest.' },
    { title: 'Placing a tile', body: 'Draw a tile and place it so that it continues the landscape: road to road, city to city, field to field. A tile that fits nowhere goes back to the box, and you draw another.' },
    { title: 'Placing a meeple', body: \`You may put one of your seven meeples on the tile you just placed: as a highwayman on a road, a knight in a city\${c.farmers ? ', a monk in a monastery or a farmer on a field' : ' or a monk in a monastery'}. Not where a meeple already stands anywhere along the same road\${c.farmers ? ', city or field' : ' or city'}.\` },
    { title: 'Scoring a feature', body: 'A road closed at both ends scores 1 point a tile. A city closed all round scores 2 points a tile and 2 for each coat of arms. A monastery with tiles all around scores 9. Then the meeples come home.' },
    { title: 'Many meeples in one feature', body: 'It can happen when a new tile joins two roads or cities. Most meeples score all the points. If tied, all those players score in full.' },
    ...(c.farmers ? [{ title: 'Farmers', body: 'A farmer stays until the end of the game. Then the field scores 3 points for each completed city it touches.' }] : []),
    ...(c.abbot ? [{ title: 'The abbot', body: 'Everybody has an abbot as well, for monasteries and gardens. A garden scores like a monastery. In a turn without placing a meeple you may take your abbot back and score what the place is worth right now.' }] : []),
    ...(c.river ? [{ title: 'The River', body: 'The game starts with the twelve River tiles, from the spring to the lake. The river must not bend the same way twice in a row.' }] : []),
    { title: 'The end', body: \`When the last tile is placed, meeples still on the table score too: 1 point a tile for roads, 1 a tile and 1 a coat of arms for cities, 1 for the monastery and 1 for each tile around it\${c.farmers ? ', and the farmers' : ''}.\` },
  ],
  defaultConfiguration: { farmers: true, river: false, abbot: false },
  configurationSchema: config,
  configurationFields: [
    { key: 'farmers', type: 'boolean', label: 'Farmers', help: 'Meeples on fields score at the end. The rulebook advises to leave them out for the first few games.' },
    { key: 'river', type: 'boolean', label: 'The River', help: 'Start with twelve River tiles in place of the start tile.' },
    { key: 'abbot', type: 'boolean', label: 'The abbot', help: 'One abbot each, and gardens on eight tiles.' },
  ],
  artwork: { skin: 'bastide', planet: 'forest', landscape: 'peaks', primary: '#C75B39', secondary: '#16394A', accent: '#F0D9A0', sky: '#2F7F74', ground: '#0E2430' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const each = <T>(f: () => T) => Object.fromEntries(seats.order.map((id) => [id, f()]))
    const deal = stack(rng, config)
    const s: State = {
      ...seats, config, board: { '0,0': { t: deal.start, turns: 0 } }, stack: deal.stack, tile: null, flow: config.river ? { at: '0,1', from: 0, bend: 0 } : null, turn: seats.order[randomInt(rng, 0, seats.order.length - 1)]!, phase: 'tile', placed: null,
      score: each(() => 0), won: each(() => ({ road: 0, city: 0, monastery: 0, garden: 0, field: 0 })), meeples: each(() => MEEPLES), abbots: each(() => (config.abbot ? 1 : 0)), last: null, final: [], turns: 0,
    }
    draw(s, () => {})
    return s
  },
  getActivePlayers: (s) => (s.phase === 'done' ? [] : [s.turn]),
  getLegalActions(s, id) {
    if (s.phase === 'done' || s.turn !== id) return []
    return s.phase === 'tile' ? places(s, s.tile!).map((p) => ({ type: 'place', ...p })) : [...stand(s, id), { type: 'skip' }]
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => {
      if (a.type === 'place') return s.phase === 'tile' ? 'The tile does not continue the landscape there.' : 'You have placed your tile.'
      if (s.phase === 'tile') return 'Place your tile first.'
      if (a.type === 'abbot') return 'You have no abbot on the table.'
      const f = a.type === 'meeple' && Number.isInteger(a.feature) ? TILES[s.board[s.placed!]!.t]!.features[a.feature as number] : undefined
      if (f?.kind === 'field' && !s.config.farmers) return 'This game is played without farmers.'
      return s.meeples[id] ? 'Somebody is already there.' : 'You have no meeples left.'
    })
  },
  applyAction(prev, id, a) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const say: Say = (kind, text, who) => events.push({ kind, text, ...(who ? { playerId: who } : {}) })
    const name = s.names[id]!
    if (a.type === 'place') {
      const t = s.tile!
      s.board[a.at] = { t, turns: a.turns }
      s.placed = a.at
      s.tile = null
      if (s.flow) { const out = riverAt(t, a.turns).find((x) => x !== s.flow!.from), b = out === undefined ? 0 : bendOf(s.flow.from, out); s.flow = out === undefined ? null : { at: beside(a.at, out), from: (out + 2) % 4, bend: b || s.flow.bend } }
      s.last = { playerId: id, at: a.at, awards: [], boxed: [], n: (s.last?.n ?? 0) + 1 }
      s.phase = 'meeple'
      say('place', \`\${name} places a tile\`, id)
      if (stand(s, id).length) return { state: s, events }
    } else if (a.type === 'meeple') {
      const kind = TILES[s.board[s.placed!]!.t]!.features[a.feature]!.kind
      s.board[s.placed!]!.meeple = { owner: id, feature: a.feature, abbot: a.abbot }
      if (a.abbot) s.abbots[id]!--; else s.meeples[id]!--
      say('claim', \`\${name} places \${a.abbot ? 'the abbot' : \`a \${JOB[kind]}\`}\`, id)
    } else if (a.type === 'abbot') {
      const k = Object.keys(s.board).find((x) => s.board[x]!.meeple?.abbot && s.board[x]!.meeple!.owner === id)!
      const all = regions(s.board), w = award(all.find((r) => r.meeples.some((m) => m.at === k && m.abbot))!, all)
      give(s, w); s.last!.awards.push(w); home(s, k)
      say('score', \`\${name} calls the abbot home for \${plural(w.points, 'point')}\`, id)
    }
    // Scoring ends every turn, whoever closed the feature.
    const all = regions(s.board)
    for (const r of all) if (r.done && r.meeples.length) {
      const w = award(r, all)
      give(s, w)
      s.last!.awards.push(w)
      for (const m of r.meeples) home(s, m.at)
      say('score', \`\${names(s, w.owners)} \${w.owners.length > 1 ? 'score' : 'scores'} \${w.points} for a \${r.kind}\`, w.owners[0])
    }
    s.placed = null
    s.turns++
    s.turn = nextAfter(s.order, id)
    draw(s, say)
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, board: s.board, left: s.stack.length, tile: s.tile, turn: s.turn, phase: s.phase, placed: s.placed, spots: s.tile === null ? [] : [...new Set(places(s, s.tile).map((p) => p.at))], score: s.score, won: s.won, meeples: s.meeples, abbots: s.abbots, last: s.last, final: s.final, turns: s.turns,
    tally: Object.fromEntries(s.order.map((id) => [id, plural(s.score[id]!, 'point')])), progress: { label: 'Tiles left', text: String(s.stack.length + (s.tile === null ? 0 : 1)), value: Object.keys(s.board).length / (Object.keys(s.board).length + s.stack.length + (s.tile === null ? 0 : 1)) },
  }),
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const best = Math.max(...s.order.map((id) => s.score[id]!))
    const label: Record<Kind, string> = { road: 'roads', city: 'cities', monastery: 'monasteries', garden: 'gardens', field: 'fields' }
    const biggest = regions(s.board).filter((r) => r.kind === 'city').reduce((n, r) => Math.max(n, r.tiles), 0)
    return {
      outcome: 'win', winnerIds: s.order.filter((id) => s.score[id] === best), reason: s.order.length < 2 ? 'The others left' : 'The land is complete',
      ranking: rankBy(s.order, (id) => s.score[id]!, (id) => \`\${plural(s.score[id]!, 'point')}: \${(Object.keys(label) as Kind[]).filter((k) => s.won[id]![k]).map((k) => \`\${label[k]} \${s.won[id]![k]}\`).join(', ') || 'nothing yet'}\`),
      stats: [{ label: 'Tiles', value: String(Object.keys(s.board).length) }, { label: 'Biggest city', value: plural(biggest, 'tile') }, { label: 'Final scoring', value: plural(s.final.reduce((n, a) => n + a.points * a.owners.length, 0), 'point') }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (s.phase === 'done' || !s.order.includes(id)) return { state: s, events: [] }
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    const next = nextAfter(s.order, id)
    for (const l of Object.values(s.board)) if (l.meeple?.owner === id) delete l.meeple
    s.order = s.order.filter((x) => x !== id)
    for (const a of s.last?.awards ?? []) a.owners = a.owners.filter((x) => x !== id)
    if (s.last?.playerId === id) s.last = null
    if (s.order.length < 2) { s.phase = 'done'; s.tile = null; return { state: s, events } }
    if (s.turn === id) { s.turn = next; if (s.phase === 'meeple') { s.placed = null; draw(s, (kind, text) => events.push({ kind, text })) } }
    return { state: s, events }
  },
}
`;export{e as default};