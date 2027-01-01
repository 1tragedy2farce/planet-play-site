var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle, type Rng } from '../../../shared/rng'
import { judge, nextAfter, saves, seatsOf, type Seats } from '../../kit/engine'
import { least, TILES, turned, turnsOf } from './tiles'

export const config = z.strictObject({ bonus: z.boolean() })
export type Config = z.infer<typeof config>
export const N = 6
export const HAND = 3
/** A marker waits at the edge of an open square: \`cell\` is the square it will cross next, \`point\` where its path enters. */
export interface Spot { cell: number; point: number }
export interface Laid { tile: number; turn: number; by: string }
const OUT = [[0, -1], [0, -1], [1, 0], [1, 0], [0, 1], [0, 1], [-1, 0], [-1, 0]] as const
/** The same point, seen from the square next door. */
const FACING = [5, 4, 7, 6, 1, 0, 3, 2] as const
export const across = ({ cell, point }: Spot): Spot | null => {
  const x = (cell % N) + OUT[point]![0], y = Math.floor(cell / N) + OUT[point]![1]
  return x < 0 || y < 0 || x >= N || y >= N ? null : { cell: y * N + x, point: FACING[point]! }
}
/** The 48 start marks round the edge, clockwise from the top left. */
export const STARTS: Spot[] = [
  ...Array.from({ length: N }, (_, x) => [0, 1].map((point) => ({ cell: x, point }))),
  ...Array.from({ length: N }, (_, y) => [2, 3].map((point) => ({ cell: y * N + N - 1, point }))),
  ...Array.from({ length: N }, (_, i) => [4, 5].map((point) => ({ cell: (N - 1) * N + N - 1 - i, point }))),
  ...Array.from({ length: N }, (_, i) => [6, 7].map((point) => ({ cell: (N - 1 - i) * N, point }))),
].flat()
export interface Trip { id: string; /** Every tile crossed, in order. */ steps: { cell: number; from: number; to: number }[]; /** Where it ends, or null at the edge of the board. */ end: Spot | null; met: string | null }
type Board = (Laid | null)[]
/** Moves everybody who waits at a square that has just been filled. */
export function trips(board: Board, spots: Record<string, Spot>, cell: number): Trip[] {
  const waiting = Object.entries(spots).filter(([, p]) => p.cell === cell)
  return waiting.map(([id, start]) => {
    const steps: Trip['steps'] = []
    let at: Spot | null = start
    while (at && board[at.cell]) {
      const laid: Laid = board[at.cell]!
      const to = turned(TILES[laid.tile]!, laid.turn)[at.point]!
      steps.push({ cell: at.cell, from: at.point, to })
      const other = at.cell === cell ? waiting.find(([o, p]) => o !== id && p.point === to) : undefined
      if (other) return { id, steps, end: null, met: other[0] }
      at = across({ cell: at.cell, point: to })
    }
    return { id, steps, end: at, met: null }
  })
}
export interface State extends Seats {
  config: Config
  board: Board
  spots: Record<string, Spot>
  /** Where each path began, also of players who are out. */
  starts: Record<string, Spot>
  hands: Record<string, number[]>
  pile: number[]
  dragon: string | null
  turn: string
  phase: 'start' | 'tile' | 'swap' | 'done'
  /** Tiles of players who have just gone out, for the elimination bonus. */
  spoils: number[]
  /** Players who are out, with the number of the tile that did it. The last ones come last. */
  out: { id: string; at: number }[]
  laid: number
  last: { playerId: string; cell: number; trips: Trip[] } | null
  winners: string[]
  reason: string
}
export type Action = { type: 'start'; mark: number } | { type: 'tile'; tile: number; turn: number } | { type: 'swap'; give: number; take: number } | { type: 'keep' }
export interface Public extends PanelInfo { config: Config; board: Board; spots: State['spots']; starts: State['starts']; counts: Record<string, number>; pile: number; dragon: string | null; turn: string; phase: State['phase']; out: State['out']; laid: number; last: State['last']; winners: string[] }
export interface Private { hand: number[]; spoils: number[] }

/** What happens to a player who lays this tile. */
export function fate(s: Pick<State, 'board' | 'spots'>, id: string, tile: number, turn: number): Trip {
  const cell = s.spots[id]!.cell
  const board = [...s.board]
  board[cell] = { tile, turn, by: id }
  return trips(board, s.spots, cell).find((t) => t.id === id)!
}
/** Every way to lay a tile. Going over the edge is only allowed when nothing else is possible. */
export function plays(s: Pick<State, 'board' | 'spots'>, id: string, hand: readonly number[]): { tile: number; turn: number }[] {
  const all = hand.flatMap((tile) => turnsOf(tile).map((turn) => ({ tile, turn })))
  const safe = all.filter(({ tile, turn }) => { const t = fate(s, id, tile, turn); return t.end || t.met })
  return safe.length ? safe : all
}
export const alive = (s: Pick<State, 'order' | 'out'>) => s.order.filter((id) => !s.out.some((o) => o.id === id))
/** Everybody with fewer than three tiles draws, one at a time. The Dragon tile marks who is first in line when the pile was empty. */
function draw(s: State, from: string) {
  const live = alive(s)
  if (live.length < 2) return
  if (s.order.length === 2) { const h = s.hands[from]; if (h && h.length < HAND && s.pile.length) h.push(s.pile.pop()!); return }
  let id = s.dragon ?? from
  if (!live.includes(id)) id = nextAfter(s.order, id, (x) => live.includes(x))
  for (let idle = 0; idle < live.length; id = nextAfter(s.order, id, (x) => live.includes(x))) {
    const h = s.hands[id]!
    if (h.length >= HAND) { idle++; continue }
    if (!s.pile.length) { s.dragon ??= id; return }
    if (s.dragon === id) s.dragon = null
    h.push(s.pile.pop()!)
    idle = 0
  }
}
type Say = (kind: string, text: string, id?: string) => void
/** Puts players out. The Dragon tile goes on to the next one who needs tiles. */
function putOut(s: State, ids: string[]) {
  for (const id of ids) {
    s.out.push({ id, at: s.laid })
    delete s.spots[id]
    s.spoils.push(...s.hands[id]!)
    s.hands[id] = []
  }
  if (s.dragon && ids.includes(s.dragon)) { const live = alive(s); const next = live.length ? nextAfter(s.order, s.dragon, (x) => live.includes(x) && s.hands[x]!.length < HAND) : s.dragon; s.dragon = live.includes(next) ? next : null }
}
function finish(s: State, winners: string[], reason: string, say: Say) { s.phase = 'done'; s.winners = winners; s.reason = reason; s.spoils = []; say('win', reason, winners.length === 1 ? winners[0] : undefined) }
/** Shuffles what is left of the tiles of players who went out into the pile, draws, and goes to the next player with a tile. */
function endTurn(s: State, rng: Rng, say: Say) {
  if (s.spoils.length || s.phase === 'swap') { s.pile = shuffle(rng, [...s.pile, ...s.spoils]); s.spoils = [] }
  draw(s, s.turn)
  const live = alive(s)
  if (live.every((id) => !s.hands[id]!.length)) return finish(s, live, 'All the tiles are on the board', say)
  s.turn = nextAfter(s.order, s.turn, (id) => live.includes(id) && s.hands[id]!.length > 0)
  s.phase = 'tile'
}

export const engine: GameDefinition<State, Action, Config> = {
  id: 'stray-stitch',
  version: '1.0.0',
  title: 'Stray Stitch',
  tagline: 'Follow your thread, and stay on the cloth. Plays by the rules of Tsuro.',
  description: 'Every patch you sew on carries your thread a little further, and everybody else’s too. Keep yours on the cloth longer than all the others.',
  galaxy: 'The Classics',
  solarSystem: 'Abstract Strategy',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 8,
  engineLimits: { min: 2, max: 8 },
  estimatedDuration: [10, 20],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Tile laying', 'Path building', 'Elimination'],
  tags: ['party size', 'quick to learn', 'secret hand'],
  components: ['Board of 36 squares', '35 path tiles', '8 markers', 'Dragon tile'],
  objective: 'Be the last player whose path has not reached the edge.',
  credits: 'Original edition with its own art and wording. Plays by the rules of Tsuro. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'Keep your path away from the edge of the board. The last marker on the board wins.' },
    { title: 'Setup', body: 'Everybody has three path tiles, and picks one of the start marks round the edge for their marker. Chance decides who begins.' },
    { title: '1. Play a path tile', body: 'Lay one of your tiles on the open square in front of your marker, turned any way you like. You may not send yourself over the edge if you can avoid it.' },
    { title: '2. Move the markers', body: 'Your marker follows its path to the end. So does every other marker beside the new tile. Whoever reaches the edge of the board is out. If two paths join, both players are out.' },
    { title: '3. Draw tiles', body: 'Draw back up to three. Later, everybody with fewer than three draws in turn. If the pile is empty, the first one who needed a tile takes the Dragon tile, and will be first to draw when there are tiles again. With two players there is no Dragon tile, and only the player whose turn it is draws.' },
    { title: 'Going out', body: \`The tiles of a player who is out go back into the pile.\${c.bonus ? ' Before that, the player who laid the tile may swap tiles from their own hand for some of these. This is not used with two players.' : ''}\` },
    { title: 'The end', body: 'If the last markers go out together, those players share the win. If all the tiles are laid, everybody still on the board shares it.' },
  ],
  defaultConfiguration: { bonus: false },
  configurationSchema: config,
  configurationFields: [{ key: 'bonus', type: 'boolean', label: 'Elimination bonus', help: 'Whoever puts somebody out may swap tiles with that hand. For three or more players.' }],
  artwork: { skin: 'stray-stitch', planet: 'ringed', landscape: 'dunes', primary: '#C7412F', secondary: '#233A66', accent: '#F3EBDA', sky: '#8FA6C9', ground: '#16243F' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const pile = shuffle(rng, TILES.map((_, i) => i))
    return { ...seats, config, board: Array(N * N).fill(null), spots: {}, starts: {}, hands: Object.fromEntries(seats.order.map((id) => [id, pile.splice(0, HAND)])), pile, dragon: null, turn: seats.order[randomInt(rng, 0, seats.order.length - 1)]!, phase: 'start', spoils: [], out: [], laid: 0, last: null, winners: [], reason: '' }
  },
  getActivePlayers: (s) => (s.phase === 'done' ? [] : [s.turn]),
  getLegalActions(s, id) {
    if (s.phase === 'done' || s.turn !== id) return []
    if (s.phase === 'start') { const taken = Object.values(s.starts).map((p) => \`\${p.cell},\${p.point}\`); return STARTS.flatMap((p, mark) => (taken.includes(\`\${p.cell},\${p.point}\`) ? [] : [{ type: 'start', mark } as const])) }
    if (s.phase === 'swap') return [{ type: 'keep' }, ...s.hands[id]!.flatMap((give) => s.spoils.map((take) => ({ type: 'swap', give, take }) as const))]
    return plays(s, id, s.hands[id]!).map((p) => ({ type: 'tile', ...p }))
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => (s.phase === 'start' ? 'Choose a free start mark.' : s.phase === 'swap' ? 'Swap a tile, or go on.' : a.type === 'tile' && s.hands[id]?.includes(a.tile as number) && [0, 1, 2, 3].includes(a.turn as number) ? (least(a.tile as number, a.turn as number) !== a.turn ? 'Turned like that it looks the same as before.' : 'That would send you over the edge, and you have another choice.') : 'That tile is not in your hand.'))
  },
  applyAction(prev, id, a, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const say: Say = (kind, text, who) => events.push({ kind, text, ...(who ? { playerId: who } : {}) })
    const name = s.names[id]!
    if (a.type === 'start') {
      s.spots[id] = { ...STARTS[a.mark]! }
      s.starts[id] = { ...STARTS[a.mark]! }
      say('place', \`\${name} has a start mark\`, id)
      s.turn = nextAfter(s.order, id)
      if (s.order.every((x) => s.spots[x])) s.phase = 'tile'
      return { state: s, events }
    }
    if (a.type === 'swap') {
      s.hands[id]![s.hands[id]!.indexOf(a.give)] = a.take
      s.spoils.splice(s.spoils.indexOf(a.take), 1)
      say('flip', \`\${name} swaps a tile\`, id)
      // A tile that was given away cannot come back, so this always ends.
      s.pile.unshift(a.give)
      if (!s.spoils.length) endTurn(s, rng, say)
      return { state: s, events }
    }
    if (a.type === 'keep') { endTurn(s, rng, say); return { state: s, events } }
    const cell = s.spots[id]!.cell
    s.hands[id]!.splice(s.hands[id]!.indexOf(a.tile), 1)
    s.board[cell] = { tile: a.tile, turn: a.turn, by: id }
    s.laid++
    const moved = trips(s.board, s.spots, cell)
    s.last = { playerId: id, cell, trips: moved }
    say('place', \`\${name} lays a tile\`, id)
    const gone = moved.filter((t) => !t.end)
    for (const t of moved) if (t.end) s.spots[t.id] = t.end
    for (const t of gone) say('miss', t.met ? \`The path of \${s.names[t.id]} runs into \${s.names[t.met]}\` : \`\${s.names[t.id]} reaches the edge and is out\`, t.id)
    putOut(s, gone.map((t) => t.id))
    const live = alive(s)
    if (!live.length) finish(s, gone.map((t) => t.id), 'The last markers went out together', say)
    else if (live.length === 1) finish(s, live, \`Only \${s.names[live[0]!]} is left on the board\`, say)
    else if (s.config.bonus && s.order.length > 2 && s.spoils.length && live.includes(id) && s.hands[id]!.length) s.phase = 'swap'
    else endTurn(s, rng, say)
    return { state: s, events }
  },
  getPublicState: (s): Public => {
    const live = alive(s)
    return {
      config: s.config, order: s.order, board: s.board, spots: s.spots, starts: s.starts, counts: Object.fromEntries(s.order.map((id) => [id, s.hands[id]!.length])), pile: s.pile.length, dragon: s.dragon, turn: s.turn, phase: s.phase, out: s.out, laid: s.laid, last: s.last, winners: s.winners,
      tally: Object.fromEntries(s.order.map((id) => [id, live.includes(id) ? 'On the cloth' : 'Out'])), progress: { label: 'Tiles', text: \`\${s.laid} of \${TILES.length} laid\`, value: s.laid / TILES.length },
    }
  },
  getPlayerState: (s, id): Private => ({ hand: s.hands[id] ?? [], spoils: s.phase === 'swap' && s.turn === id ? s.spoils : [] }),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const when = (id: string) => (s.winners.includes(id) ? Infinity : (s.out.find((o) => o.id === id)?.at ?? 0))
    const longest = Math.max(0, ...s.order.map((id) => pathOf(s, id).length))
    return {
      outcome: 'win', winnerIds: s.winners, reason: s.reason,
      ranking: [...s.order].sort((a, b) => when(b) - when(a)).map((playerId) => ({ playerId, rank: 1 + s.order.filter((o) => when(o) > when(playerId)).length, score: pathOf(s, playerId).length, detail: s.winners.includes(playerId) ? 'Still on the cloth' : \`Out at tile \${when(playerId)}\` })),
      stats: [{ label: 'Tiles laid', value: String(s.laid) }, { label: 'Longest path', value: plural(longest, 'tile') }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (s.phase === 'done' || !s.order.includes(id)) return { state: s, events: [] }
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    const say: Say = (kind, text, who) => events.push({ kind, text, ...(who ? { playerId: who } : {}) })
    const live = alive(s).filter((x) => x !== id)
    const next = nextAfter(s.order, id, (x) => live.includes(x) && (s.phase === 'start' || s.hands[x]!.length > 0))
    if (alive(s).includes(id)) putOut(s, [id])
    s.pile.unshift(...s.spoils)
    s.spoils = []
    s.order = s.order.filter((x) => x !== id)
    s.out = s.out.filter((o) => o.id !== id)
    delete s.hands[id]
    delete s.starts[id]
    if (s.dragon === id) s.dragon = null
    if (s.last?.playerId === id || s.last?.trips.some((t) => t.id === id)) s.last = null
    if (live.length === 1) finish(s, live, \`Only \${s.names[live[0]!]} is left on the board\`, say)
    else if (s.turn === id) { s.turn = next; s.phase = s.phase === 'start' && !live.every((x) => s.spots[x]) ? 'start' : 'tile' } else if (s.phase === 'start' && live.every((x) => s.spots[x])) s.phase = 'tile'
    if (s.phase === 'tile' && !s.hands[s.turn]?.length) { if (live.some((x) => s.hands[x]!.length)) s.turn = nextAfter(s.order, s.turn, (x) => s.hands[x]!.length > 0 && live.includes(x)); else finish(s, live, 'All the tiles are on the board', say) }
    return { state: s, events }
  },
}
/** The whole path of a player so far, tile by tile. */
export function pathOf(s: Pick<State, 'board' | 'starts'>, id: string): { cell: number; from: number; to: number }[] {
  const steps: { cell: number; from: number; to: number }[] = []
  let at: Spot | null = s.starts[id] ?? null
  const seen = new Set<string>()
  while (at && s.board[at.cell] && !seen.has(\`\${at.cell},\${at.point}\`)) {
    seen.add(\`\${at.cell},\${at.point}\`)
    const { tile, turn } = s.board[at.cell]!
    const to = turned(TILES[tile]!, turn)[at.point]!
    steps.push({ cell: at.cell, from: at.point, to })
    at = across({ cell: at.cell, point: to })
  }
  return steps
}
`;export{e as default};