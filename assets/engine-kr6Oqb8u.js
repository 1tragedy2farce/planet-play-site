var e=`import { z } from 'zod'
import { no, ok, plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { shuffle } from '../../../shared/rng'
import { judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

export const config = z.strictObject({ copies: z.union([z.literal(3), z.literal(2)]) })
export type Config = z.infer<typeof config>
export const COLOURS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'] as const
export const SHAPES = ['circle', 'crisscross', 'diamond', 'square', 'starburst', 'clover'] as const
export const HAND = 6
/** A tile is a number from 0 to 35: six colours times six shapes. */
export const colourOfTile = (t: number) => Math.floor(t / 6)
export const shapeOf = (t: number) => t % 6
export const nameOf = (t: number) => \`\${COLOURS[colourOfTile(t)]} \${SHAPES[shapeOf(t)]}\`
export interface Placed { tile: number; x: number; y: number }
export interface State extends Seats {
  config: Config
  bag: number[]
  hands: Record<string, number[]>
  grid: Placed[]
  scores: Record<string, number>
  turn: string
  /** Tiles the first player has to lay down, or 0 later on. */
  opening: number
  passes: number
  over: boolean
  finisher: string | null
  turns: number
  best: number
  sets: number
  last: { playerId: string; type: 'play' | 'trade' | 'pass'; at: Placed[]; points: number; n: number; lines: { cells: { x: number; y: number }[]; full: boolean }[] } | null
}
export type Action = { type: 'play'; at: Placed[] } | { type: 'trade'; tiles: number[] } | { type: 'pass' }
export interface Public extends PanelInfo { config: Config; grid: Placed[]; scores: Record<string, number>; hands: Record<string, number>; bag: number; turn: string; opening: number; turns: number; over: boolean; last: State['last'] }
export interface Private { hand: number[] }

const at = (x: number, y: number) => \`\${x},\${y}\`
/** One colour in different shapes, or one shape in different colours, and never more than six. */
export const fits = (tiles: readonly number[]) => tiles.length <= 6 && new Set(tiles).size === tiles.length && (new Set(tiles.map(colourOfTile)).size === 1 || new Set(tiles.map(shapeOf)).size === 1)
type Grid = Map<string, Placed>
export const gridOf = (g: readonly Placed[]): Grid => new Map(g.map((p) => [at(p.x, p.y), p]))
function line(g: Grid, p: { x: number; y: number }, dx: number, dy: number): Placed[] {
  let { x, y } = p
  while (g.has(at(x - dx, y - dy))) { x -= dx; y -= dy }
  const out: Placed[] = []
  for (let c = g.get(at(x, y)); c; c = g.get(at(x, y))) { out.push(c); x += dx; y += dy }
  return out
}
/** The lines a set of new tiles makes or adds to. */
export function linesOf(grid: readonly Placed[], put: readonly Placed[]): Placed[][] {
  const g = gridOf([...grid, ...put])
  const found = new Map<string, Placed[]>()
  for (const p of put) for (const [dx, dy] of [[1, 0], [0, 1]] as const) { const l = line(g, p, dx, dy); if (l.length > 1) found.set(\`\${dx}\${at(l[0]!.x, l[0]!.y)}\`, l) }
  return [...found.values()]
}
/** One point for each tile in each line, and six more for a line of six. */
export const pointsFor = (lines: readonly Placed[][]) => lines.reduce((t, l) => t + l.length + (l.length === 6 ? 6 : 0), 0) || 1

/** Why these tiles cannot be laid like this, or null if they can. */
export function wrong(grid: readonly Placed[], put: readonly Placed[]): string | null {
  if (!put.length) return 'Choose a tile first.'
  const g = gridOf(grid)
  if (put.some((p) => g.has(at(p.x, p.y))) || new Set(put.map((p) => at(p.x, p.y))).size < put.length) return 'There is a tile there already.'
  if (!fits(put.map((p) => p.tile))) return 'The tiles you play must share one colour or one shape, with no two the same.'
  const row = put.every((p) => p.y === put[0]!.y), col = put.every((p) => p.x === put[0]!.x)
  if (!row && !col) return 'Play your tiles in one line.'
  const all = gridOf([...grid, ...put])
  if (put.length > 1) { const l = line(all, put[0]!, row ? 1 : 0, row ? 0 : 1); if (!put.every((p) => l.includes(p))) return 'Your tiles must all be in the same line, without gaps.' }
  if (grid.length && !put.some((p) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => g.has(at(p.x + dx!, p.y + dy!))))) return 'Your tiles must touch the grid.'
  return linesOf(grid, put).every((l) => fits(l.map((p) => p.tile))) ? null : 'A line is all one colour or all one shape, and no tile may be in it twice.'
}
/** Empty places next to the grid. */
export function edges(grid: readonly Placed[]): { x: number; y: number }[] {
  if (!grid.length) return [{ x: 0, y: 0 }]
  const g = gridOf(grid)
  const out = new Map<string, { x: number; y: number }>()
  for (const p of grid) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const k = at(p.x + dx, p.y + dy); if (!g.has(k)) out.set(k, { x: p.x + dx, y: p.y + dy }) }
  return [...out.values()]
}
/** Where one more tile can go, after the ones already put down this turn. */
export const spotsFor = (grid: readonly Placed[], put: readonly Placed[], tile: number) => edges([...grid, ...put]).filter((p) => !wrong(grid, [...put, { tile, ...p }]))
/** The largest group in a hand that shares one colour or one shape, without doubles. */
export function group(hand: readonly number[]): number[] {
  const kinds = [...new Set(hand)]
  const sets = [0, 1, 2, 3, 4, 5].flatMap((k) => [kinds.filter((t) => colourOfTile(t) === k), kinds.filter((t) => shapeOf(t) === k)])
  return sets.reduce((a, b) => (b.length > a.length ? b : a))
}
const has = (hand: readonly number[], tiles: readonly number[]) => { const h = [...hand]; return tiles.every((t) => { const i = h.indexOf(t); if (i < 0) return false; h.splice(i, 1); return true }) }
const singles = (s: State): Action[] => [...new Set(s.hands[s.turn]!)].flatMap((tile) => spotsFor(s.grid, [], tile).map((p): Action => ({ type: 'play', at: [{ tile, ...p }] })))
function moves(s: State): Action[] {
  const hand = s.hands[s.turn]!
  if (s.opening) return [{ type: 'play', at: group(hand).map((tile, x) => ({ tile, x, y: 0 })) }]
  const out = singles(s)
  if (s.bag.length) out.push(...[...new Set(hand)].map((t): Action => ({ type: 'trade', tiles: [t] })))
  return out.length ? out : [{ type: 'pass' }]
}

export const engine: GameDefinition<State, Action, Config> = {
  id: 'sixpence-stamps',
  version: '1.0.0',
  title: 'Sixpence Stamps',
  tagline: 'Match a colour or a shape, never both. Plays by the rules of Qwirkle.',
  description: 'Six colours, six shapes and one enormous album page. Lay your stamps in lines that share a colour or a shape, score every line you touch, and be the one to finish a full set of six.',
  galaxy: 'Family Games',
  solarSystem: 'Tile Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [30, 60],
  difficulty: 'easy',
  ageGuidance: '6+',
  mechanics: ['Tile laying', 'Matching', 'Pattern building'],
  tags: ['family', 'strategy'],
  components: ['108 tiles, three of each of 36 kinds', 'Bag'],
  objective: 'Create and extend lines of colour and shape to score the most points.',
  credits: 'Original edition with its own art and wording. Plays by the rules of Qwirkle. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'Score the most points by making lines of tiles that share a colour or a shape.' },
    { title: 'Setup', body: \`There are \${36 * c.copies} tiles: six shapes in six colours, \${c.copies} of each. Everybody has six in a secret hand. Whoever has the most tiles that share a colour or shape, not counting doubles, starts by playing them.\` },
    { title: 'On your turn', body: 'Do one of these: play one tile, play several tiles that share one colour or one shape, or trade in tiles. Then draw back up to six.' },
    { title: 'Lines', body: 'Tiles that touch make a line. A line is all one colour with different shapes, or all one shape with different colours. So it never has the same tile twice and never more than six. All tiles you play in a turn go in the same line, but they do not have to touch each other.' },
    { title: 'Scoring', body: 'Score 1 point for every tile in every line you make or add to. One tile can count twice if it is in two lines.' },
    { title: 'A full set', body: 'A line of six is a full set. It scores 6 more points, so at least 12.' },
    { title: 'Trading', body: 'Instead of playing, put any of your tiles aside, draw the same number, and mix the old ones back into the bag. If you cannot play, you have to trade. If the bag is empty as well, you pass.' },
    { title: 'The end', body: 'When the bag is empty, play goes on without drawing. The first player to use up all their tiles ends the game and gets 6 points more. If nobody can play any more, the game ends without that bonus. The highest score wins.' },
  ],
  defaultConfiguration: { copies: 3 },
  configurationSchema: config,
  configurationFields: [{ key: 'copies', type: 'choice', label: 'Tiles', help: 'The full bag has 108 tiles. A smaller one makes a shorter game.', options: [{ value: 3, label: '108 tiles' }, { value: 2, label: '72 tiles, shorter' }] }],
  artwork: { skin: 'sixpence-stamps', planet: 'banded', landscape: 'islands', primary: '#B5382F', secondary: '#2C4A63', accent: '#F7EFDC', sky: '#5B86A3', ground: '#8C6A45' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const bag = shuffle(rng, Array.from({ length: 36 * config.copies }, (_, i) => i % 36))
    const hands = Object.fromEntries(seats.order.map((id) => [id, bag.splice(0, HAND)]))
    const size = (id: string) => group(hands[id]!).length
    const opening = Math.max(...seats.order.map(size))
    return { ...seats, config, bag, hands, grid: [], scores: Object.fromEntries(seats.order.map((id) => [id, 0])), turn: seats.order.find((id) => size(id) === opening)!, opening, passes: 0, over: false, finisher: null, turns: 0, best: 0, sets: 0, last: null }
  },
  getActivePlayers: (s) => (s.over || s.order.length < 2 ? [] : [s.turn]),
  getLegalActions: (s, id) => (s.over || s.order.length < 2 || s.turn !== id ? [] : moves(s)),
  validateAction(s, id, action) {
    const seat = judge(this, s, id, action, '-')
    if (seat.ok || seat.reason !== '-') return seat
    const a = action as Record<string, unknown> | null
    const hand = s.hands[id]!
    if (a && a.type === 'play' && Object.keys(a).length === 2) {
      const parsed = z.array(z.strictObject({ tile: z.int().min(0).max(35), x: z.int().min(-200).max(200), y: z.int().min(-200).max(200) })).min(1).max(6).safeParse(a.at)
      if (!parsed.success) return no('That is not a move in this game.')
      if (!has(hand, parsed.data.map((p) => p.tile))) return no('You do not have those tiles.')
      const why = wrong(s.grid, parsed.data)
      if (why) return no(why)
      return s.opening && parsed.data.length < s.opening ? no(\`Start with \${s.opening} tiles that share a colour or a shape.\`) : ok
    }
    if (a && a.type === 'trade' && Object.keys(a).length === 2) {
      const parsed = z.array(z.int()).min(1).max(6).safeParse(a.tiles)
      if (!parsed.success) return no('Choose the tiles you want to trade.')
      if (s.opening) return no('You have the most matching tiles, so you start by playing them.')
      if (!has(hand, parsed.data)) return no('You do not have those tiles.')
      return parsed.data.length > s.bag.length ? no(s.bag.length ? \`There \${s.bag.length === 1 ? 'is' : 'are'} only \${plural(s.bag.length, 'tile')} left in the bag.\` : 'The bag is empty.') : ok
    }
    return no(a?.type === 'pass' ? 'You can still play or trade.' : 'That is not a move in this game.')
  },
  applyAction(prev, id, a, rng) {
    const s = structuredClone(prev)
    const hand = s.hands[id]!
    const name = s.names[id]
    const events: GameEvent[] = []
    const drop = (tiles: readonly number[]) => { for (const t of tiles) hand.splice(hand.indexOf(t), 1) }
    s.turns++
    if (a.type === 'play') {
      const lines = linesOf(s.grid, a.at)
      const points = pointsFor(lines)
      const full = lines.filter((l) => l.length === 6).length
      drop(a.at.map((p) => p.tile))
      s.grid.push(...a.at)
      s.scores[id]! += points
      s.best = Math.max(s.best, points)
      s.sets += full
      s.opening = 0
      s.passes = 0
      s.last = { playerId: id, type: 'play', at: a.at, points, n: a.at.length, lines: lines.map((l) => ({ cells: l.map(({ x, y }) => ({ x, y })), full: l.length === 6 })) }
      events.push({ kind: full ? 'round-win' : 'place', playerId: id, text: \`\${name} plays \${plural(a.at.length, 'tile')} for \${plural(points, 'point')}\${full ? ', with a full set' : ''}\` })
      hand.push(...s.bag.splice(0, HAND - hand.length))
      if (!hand.length) { s.over = true; s.finisher = id; s.scores[id]! += 6; events.push({ kind: 'win', playerId: id, text: \`\${name} has used every tile and gets 6 points more\` }) }
    } else if (a.type === 'trade') {
      drop(a.tiles)
      hand.push(...s.bag.splice(0, a.tiles.length))
      s.bag = shuffle(rng, [...s.bag, ...a.tiles])
      s.passes = 0
      s.last = { playerId: id, type: 'trade', at: [], points: 0, n: a.tiles.length, lines: [] }
      events.push({ kind: 'flip', playerId: id, text: \`\${name} trades in \${plural(a.tiles.length, 'tile')}\` })
    } else {
      s.passes++
      s.last = { playerId: id, type: 'pass', at: [], points: 0, n: 0, lines: [] }
      events.push({ kind: 'miss', playerId: id, text: \`\${name} cannot play and passes\` })
      if (s.passes >= s.order.length) { s.over = true; events.push({ kind: 'win', text: 'Nobody can play any more' }) }
    }
    if (!s.over) s.turn = nextAfter(s.order, id)
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, grid: s.grid, scores: s.scores, hands: Object.fromEntries(s.order.map((id) => [id, s.hands[id]!.length])), bag: s.bag.length, turn: s.turn, opening: s.opening, turns: s.turns, over: s.over, last: s.last,
    tally: Object.fromEntries(s.order.map((id) => [id, plural(s.scores[id]!, 'point')])),
    progress: { label: 'Tiles left in the bag', text: String(s.bag.length), value: 1 - s.bag.length / (36 * s.config.copies) },
  }),
  getPlayerState: (s, id): Private => ({ hand: s.hands[id] ?? [] }),
  getGameResult(s): GameResult | null {
    if (!s.over && s.order.length > 1) return null
    const best = Math.max(...s.order.map((id) => s.scores[id]!))
    const winners = s.order.length === 1 ? s.order : s.order.filter((id) => s.scores[id] === best)
    return {
      outcome: winners.length === 1 ? 'win' : 'draw', winnerIds: winners.length === 1 ? winners : [],
      reason: !s.over ? 'The others left' : winners.length === 1 ? 'The highest score' : 'The same score',
      ranking: rankBy(s.order, (id) => s.scores[id]!, (id) => plural(s.scores[id]!, 'point')),
      stats: [{ label: 'Turns', value: String(s.turns) }, { label: 'Best turn', value: plural(s.best, 'point') }, { label: 'Full sets', value: String(s.sets) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.over) return { state: s, events: [] }
    const next = nextAfter(s.order, id)
    s.order = s.order.filter((x) => x !== id)
    s.bag.push(...s.hands[id]!)
    delete s.hands[id]
    if (s.turn === id) { s.turn = next; if (s.opening) { const size = (x: string) => group(s.hands[x]!).length; s.opening = Math.max(...s.order.map(size)); s.turn = s.order.find((x) => size(x) === s.opening)! } }
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};