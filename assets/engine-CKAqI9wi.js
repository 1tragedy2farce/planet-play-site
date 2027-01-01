var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle } from '../../../shared/rng'
import { judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

export const config = z.strictObject({ cards: z.union([z.literal(0), z.literal(3), z.literal(6)]), open: z.boolean() })
export type Config = z.infer<typeof config>
export const N = 7
/** Paths of a tile as bits: 1 up, 2 right, 4 down, 8 left. \`item\` is a treasure, or -1. */
export interface Tile { ways: number; item: number }
/** 0 to 11 stand on the 12 fixed T tiles, 12 to 17 on loose corners, 18 to 23 on loose T tiles. Drawings are in \`pieces.tsx\`. */
export const TREASURES = ['Teacup', 'Parasol', 'Watering can', 'Silver key', 'Lantern', 'Pocket watch', 'Straw hat', 'Violin', 'Birdcage', 'Love letter', 'Spectacles', 'Sundial', 'Snail', 'Hedgehog', 'Robin', 'Frog', 'Butterfly', 'Bumblebee', 'Rose', 'Toadstool', 'Strawberry', 'Pear', 'Acorn', 'Snowdrop'] as const
export const FIXED: Record<number, number> = { 0: 6, 2: 14, 4: 14, 6: 12, 14: 7, 16: 7, 18: 14, 20: 13, 28: 7, 30: 11, 32: 13, 34: 13, 42: 3, 44: 11, 46: 11, 48: 9 }
/** The four corners, clockwise from the bottom left. */
export const CORNERS = [42, 0, 6, 48]
export const spin = (ways: number, times = 1): number => (times % 4 ? spin(((ways << 1) & 15) | (ways >> 3), (times % 4) - 1) : ways)
/** Arrows 0 to 2 are above columns 2, 4 and 6, then 3 to 5 on the right, 6 to 8 below and 9 to 11 on the left. */
export const ARROWS = 12
export const across = (arrow: number) => (arrow + 6) % ARROWS
/** The seven squares a tile pushes through, starting where it goes in. */
export function lane(arrow: number): number[] {
  const k = (arrow % 3) * 2 + 1
  const line = Array.from({ length: N }, (_, i) => (Math.floor(arrow / 3) % 2 ? k * N + i : i * N + k))
  return arrow < 3 || arrow > 8 ? line : line.reverse()
}
export interface State extends Seats {
  config: Config
  grid: Tile[]
  spare: Tile
  /** The arrow where the last tile came out. It is closed for one turn. */
  closed: number | null
  home: Record<string, number>
  at: Record<string, number>
  /** Treasures still to find, the next one first. */
  cards: Record<string, number[]>
  found: Record<string, number[]>
  phase: 'slide' | 'walk' | 'done'
  turn: string
  turns: number
  winner: string | null
  slide: { arrow: number; n: number } | null
  last: { playerId: string; path: number[]; item: number | null } | null
}
export type Action = { type: 'slide'; arrow: number; turn: number } | { type: 'go'; to: number }
export interface Public extends PanelInfo { config: Config; grid: Tile[]; spare: Tile; closed: number | null; home: State['home']; at: State['at']; left: Record<string, number>; found: State['found']; open: Record<string, number[]> | null; phase: State['phase']; turn: string; turns: number; winner: string | null; slide: State['slide']; last: State['last'] }
export interface Private { cards: number[] }

/** The grid after pushing a tile in. */
export function push(grid: readonly Tile[], tile: Tile, arrow: number): { grid: Tile[]; out: Tile } {
  const l = lane(arrow)
  const next = [...grid]
  l.forEach((c, i) => { next[c] = i ? grid[l[i - 1]!]! : tile })
  return { grid: next, out: grid[l[N - 1]!]! }
}
/** Where a piece on \`c\` stands after that. Off the edge means in at the other side. */
export const carried = (c: number, arrow: number) => { const l = lane(arrow); const i = l.indexOf(c); return i < 0 ? c : l[(i + 1) % N]! }
/** Every square that can be walked to, with the square before it. */
export function reach(grid: readonly Tile[], from: number): Map<number, number> {
  const seen = new Map([[from, from]])
  for (const c of seen.keys()) [[-1, 0], [0, 1], [1, 0], [0, -1]].forEach(([dy, dx], d) => {
    const x = (c % N) + dx!, y = Math.floor(c / N) + dy!
    const t = y * N + x
    if (x >= 0 && y >= 0 && x < N && y < N && !seen.has(t) && grid[c]!.ways & (1 << d) && grid[t]!.ways & (1 << (d + 2) % 4)) seen.set(t, c)
  })
  return seen
}
export function walk(grid: readonly Tile[], from: number, to: number): number[] {
  const back = reach(grid, from)
  const path = [to]
  while (path[0] !== from) path.unshift(back.get(path[0]!)!)
  return path
}
const turns = (t: Tile) => [0, 1, 2, 3].filter((k) => ![0, 1, 2, 3].slice(0, k).some((j) => spin(t.ways, j) === spin(t.ways, k)))
const moves = (s: State): Action[] => (s.phase === 'slide' ? Array.from({ length: ARROWS }, (_, arrow) => arrow).filter((a) => a !== s.closed).flatMap((arrow) => turns(s.spare).map((turn): Action => ({ type: 'slide', arrow, turn }))) : [...reach(s.grid, s.at[s.turn]!).keys()].map((to): Action => ({ type: 'go', to })))
/** What a player is after now: treasures, or nothing more than the way home. */
const wanted = (s: State, id: string) => (s.config.open ? s.cards[id]! : s.cards[id]!.slice(0, 1))
const share = (c: Config, n: number) => { const all = Math.floor(24 / n); return c.cards ? Math.min(c.cards, all) : all }

export const engine: GameDefinition<State, Action, Config> = {
  id: 'wandering-hedges',
  version: '1.0.0',
  title: 'Wandering Hedges',
  tagline: 'The maze moves. So must you. Plays by the rules of Labyrinth.',
  description: 'The garden party ran late, everybody left something behind in the hedge maze, and now that the moon is up the hedges have started to wander. Push a piece of maze in, find your way to your treasure, and be the first one home with all of them.',
  galaxy: 'Family Games',
  solarSystem: 'Tile Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [20, 40],
  difficulty: 'easy',
  ageGuidance: '7+',
  mechanics: ['Moving maze', 'Route planning', 'Secret goals'],
  tags: ['family', 'strategy'],
  components: ['Board with 16 fixed path tiles', '34 path tiles', '24 treasure cards', '4 playing pieces'],
  objective: 'Find all your treasures and return to your starting square first.',
  credits: 'Original edition with its own art and wording. Plays by the rules of Labyrinth. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'Be the first to find all your treasures and return to your starting square.' },
    { title: 'Setup', body: \`The loose path tiles are mixed between the 16 fixed ones, and one is left over. The treasure cards are divided: \${[2, 3, 4].map((n) => \`\${share(c, n)} each for \${n} players\`).join(', ')}. \${c.open ? 'You see all your cards and may find them in any order.' : 'You see only your first card. The next one is shown when you have found it.'}\` },
    { title: '1. Move the maze', body: 'Push the extra tile in at one of the 12 arrows, turned any way you like. The tile that falls out on the other side is the extra tile for the next player. You must always do this first, even if you can already reach your treasure. You cannot push it back in where it just came out.' },
    { title: 'Falling off', body: 'If a piece is pushed off the board, it goes on the tile that was just put in, on the other side. That does not count as a move.' },
    { title: '2. Move your piece', body: 'Walk along the open paths as far as you like, or stay where you are. Several pieces may share a square.' },
    { title: 'Treasures', body: \`If you end your move on \${c.open ? 'any of your treasures' : 'the treasure on your card'}, you have found it.\${c.open ? '' : ' You look for the next one on your next turn.'}\` },
    { title: 'The end', body: 'When you have found everything, go back to the corner where you started. The first one there wins.' },
  ],
  defaultConfiguration: { cards: 0, open: false },
  configurationSchema: config,
  configurationFields: [
    { key: 'cards', type: 'choice', label: 'Treasures for each player', help: 'The full game divides all 24. Fewer make a shorter game.', options: [{ value: 0, label: 'All 24, divided' }, { value: 6, label: '6 each' }, { value: 3, label: '3 each, quick' }] },
    { key: 'open', type: 'boolean', label: 'For younger children', help: 'See all your treasures at once and find them in any order.' },
  ],
  artwork: { skin: 'wandering-hedges', planet: 'forest', landscape: 'islands', primary: '#E3B54B', secondary: '#1F4A3D', accent: '#EAF3E2', sky: '#1C2B52', ground: '#2F6B45' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const n = seats.order.length
    const loose: Tile[] = shuffle(rng, [...Array.from({ length: 12 }, () => ({ ways: 5, item: -1 })), ...Array.from({ length: 10 }, () => ({ ways: 3, item: -1 })), ...Array.from({ length: 6 }, (_, i) => ({ ways: 3, item: 12 + i })), ...Array.from({ length: 6 }, (_, i) => ({ ways: 7, item: 18 + i }))].map((t) => ({ ...t, ways: spin(t.ways, randomInt(rng, 0, 3)) })))
    let item = 0
    const grid = Array.from({ length: N * N }, (_, c): Tile => (FIXED[c] === undefined ? loose.pop()! : { ways: FIXED[c]!, item: CORNERS.includes(c) ? -1 : item++ }))
    const deck = shuffle(rng, TREASURES.map((_, i) => i))
    const home = Object.fromEntries(seats.order.map((id, i) => [id, CORNERS[n === 2 ? i * 2 : i]!]))
    return { ...seats, config, grid, spare: loose[0]!, closed: null, home, at: { ...home }, cards: Object.fromEntries(seats.order.map((id) => [id, deck.splice(0, share(config, n))])), found: Object.fromEntries(seats.order.map((id) => [id, []])), phase: 'slide', turn: seats.order[0]!, turns: 0, winner: null, slide: null, last: null }
  },
  getActivePlayers: (s) => (s.phase === 'done' || s.order.length < 2 ? [] : [s.turn]),
  getLegalActions: (s, id) => (s.phase === 'done' || s.order.length < 2 || s.turn !== id ? [] : moves(s)),
  validateAction(s, id, action) { return judge(this, s, id, action, (a) => (s.phase === 'slide' ? (a.type === 'go' ? 'Move the maze first.' : a.arrow === s.closed && s.closed !== null ? 'The tile just came out there. Choose another arrow.' : 'Choose an arrow.') : a.type === 'slide' ? 'You have moved the maze. Now move your piece.' : 'There is no open path to that square.')) },
  applyAction(prev, id, a) {
    const s = structuredClone(prev)
    const name = s.names[id]
    const events: GameEvent[] = []
    if (a.type === 'slide') {
      const { grid, out } = push(s.grid, { ...s.spare, ways: spin(s.spare.ways, a.turn) }, a.arrow)
      s.grid = grid
      s.spare = out
      s.closed = across(a.arrow)
      for (const p of Object.keys(s.at)) s.at[p] = carried(s.at[p]!, a.arrow)
      s.slide = { arrow: a.arrow, n: s.turns }
      s.last = null
      s.phase = 'walk'
      events.push({ kind: 'move', playerId: id, text: \`\${name} moves the maze\` })
      return { state: s, events }
    }
    const path = walk(s.grid, s.at[id]!, a.to)
    s.at[id] = a.to
    const item = s.grid[a.to]!.item
    const hit = wanted(s, id).includes(item)
    if (hit) { s.cards[id] = s.cards[id]!.filter((x) => x !== item); s.found[id]!.push(item) }
    s.last = { playerId: id, path, item: hit ? item : null }
    s.turns++
    events.push(hit ? { kind: 'match', playerId: id, text: \`\${name} found: \${TREASURES[item]}\` } : { kind: 'move', playerId: id, text: path.length > 1 ? \`\${name} walks \${plural(path.length - 1, 'square')}\` : \`\${name} stays there\` })
    if (!s.cards[id]!.length && a.to === s.home[id]) { s.winner = id; s.phase = 'done'; events.push({ kind: 'win', playerId: id, text: \`\${name} is home with every treasure\` }) } else { s.turn = nextAfter(s.order, id); s.phase = 'slide' }
    return { state: s, events }
  },
  getPublicState: (s): Public => {
    const total = Object.values(s.cards)[0]!.length + Object.values(s.found)[0]!.length
    const best = Math.max(...s.order.map((id) => s.found[id]!.length))
    return {
      config: s.config, order: s.order, grid: s.grid, spare: s.spare, closed: s.closed, home: s.home, at: s.at, left: Object.fromEntries(s.order.map((id) => [id, s.cards[id]!.length])), found: s.found, open: s.config.open ? s.cards : null, phase: s.phase, turn: s.turn, turns: s.turns, winner: s.winner, slide: s.slide, last: s.last,
      tally: Object.fromEntries(s.order.map((id) => [id, s.cards[id]!.length ? \`\${s.found[id]!.length} of \${total}\` : 'Going home'])), progress: { label: 'Leader', text: \`\${best} of \${total} treasures\`, value: best / total },
    }
  },
  getPlayerState: (s, id): Private => ({ cards: s.cards[id] ? wanted(s, id) : [] }),
  getGameResult(s): GameResult | null {
    if (!s.winner && s.order.length > 1) return null
    const got = (id: string) => s.found[id]!.length
    const winners = s.winner ? [s.winner] : s.order
    return {
      outcome: 'win', winnerIds: winners, reason: s.winner ? 'First one home with every treasure' : 'The others left',
      ranking: rankBy(s.order, got, (id) => plural(got(id), 'treasure'), winners),
      stats: [{ label: 'Turns', value: String(s.turns) }, { label: 'Treasures found', value: String(s.order.reduce((t, id) => t + got(id), 0)) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.winner) return { state: s, events: [] }
    if (s.turn === id) { s.turn = nextAfter(s.order, id); s.phase = 'slide' }
    s.order = s.order.filter((x) => x !== id)
    for (const o of [s.at, s.home, s.cards, s.found]) delete o[id]
    if (s.last?.playerId === id) s.last = null
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};