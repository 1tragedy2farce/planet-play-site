var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, type Rng } from '../../../shared/rng'
import { judge, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

export const config = z.strictObject({ points: z.union([z.literal(1), z.literal(3), z.literal(5), z.literal(7)]), cube: z.boolean() })
export type Config = z.infer<typeof config>
export type Side = 0 | 1
/** Point 0 is White's ace point and 23 is Black's. White moves down, Black up. Positive counts are White, negative Black. */
export interface Position { board: number[]; bar: [number, number]; off: [number, number] }
/** \`from\` is -1 for the bar. \`to\` is -1 for a checker borne off. */
export interface Hop { from: number; to: number; die: number; hit: boolean }
export interface State extends Seats, Position {
  config: Config
  /** White, then Black. */
  sides: [string, string]
  phase: 'roll' | 'offer' | 'move' | 'scored' | 'done'
  turn: Side
  dice: number[]
  left: number[]
  /** The hops made this turn, and the positions before each of them. */
  hops: Hop[]
  undo: (Position & { left: number[] })[]
  /** The hops of the turn before, for the TV. */
  trail: { side: Side; hops: Hop[] } | null
  opening: [number, number] | null
  /** The doubling cube: its value and who holds it. */
  cube: number
  holder: Side | null
  score: [number, number]
  game: number
  won: { side: Side; how: 'game' | 'gammon' | 'backgammon' | 'dropped'; points: number } | null
  turns: number
  hits: number
}
export type Action = { type: 'roll' } | { type: 'double' } | { type: 'take' } | { type: 'drop' } | { type: 'move'; from: number; die: number } | { type: 'undo' } | { type: 'end' } | { type: 'next' }
export interface Public extends PanelInfo, Position {
  config: Config; sides: [string, string]; phase: State['phase']; turn: Side; dice: number[]; left: number[]; hops: Hop[]; trail: State['trail']; opening: State['opening']; cube: number; holder: Side | null; score: [number, number]; game: number; won: State['won']; pips: [number, number]; turns: number; stuck: boolean
}
export const SIDE = ['White', 'Black'] as const
export const mine = (p: Position, side: Side, at: number) => Math.max(0, side ? -p.board[at]! : p.board[at]!)
/** Points still to go to bear off from a point, 1 to 24. */
export const distance = (side: Side, at: number) => (side ? 24 - at : at + 1)
const landing = (side: Side, from: number, die: number) => (from < 0 ? (side ? die - 1 : 24 - die) : side ? from + die : from - die)
const home = (p: Position, side: Side) => !p.bar[side] && p.board.every((_, i) => distance(side, i) <= 6 || !mine(p, side, i))

export function hop(p: Position, side: Side, from: number, die: number): Hop | null {
  if (from < 0 ? !p.bar[side] : p.bar[side] || !mine(p, side, from)) return null
  const to = landing(side, from, die)
  if (to >= 0 && to < 24) { const foe = mine(p, (1 - side) as Side, to); return foe > 1 ? null : { from, to, die, hit: foe === 1 } }
  if (!home(p, side)) return null
  const d = distance(side, from)
  if (die > d && p.board.some((_, i) => distance(side, i) > d && mine(p, side, i))) return null
  return { from, to: -1, die, hit: false }
}
export function after(p: Position, side: Side, h: Hop): Position {
  const board = [...p.board], bar: [number, number] = [...p.bar], off: [number, number] = [...p.off]
  const one = side ? -1 : 1
  if (h.from < 0) bar[side]--; else board[h.from]! -= one
  if (h.to < 0) off[side]++
  else if (h.hit) { board[h.to] = one; bar[1 - side]!++ } else board[h.to]! += one
  return { board, bar, off }
}
const hopsFor = (p: Position, side: Side, die: number) => [-1, ...p.board.keys()].flatMap((from) => hop(p, side, from, die) ?? [])
/** The most dice that can still be used from here. */
function depth(p: Position, side: Side, left: readonly number[]): number {
  let best = 0
  for (const die of new Set(left)) {
    const rest = [...left]
    rest.splice(rest.indexOf(die), 1)
    for (const h of hopsFor(p, side, die)) { best = Math.max(best, 1 + depth(after(p, side, h), side, rest)); if (best === left.length) return best }
  }
  return best
}
/** You must use both dice if you can, and the higher one if only one of the two can be used. */
export function legalHops(p: Position, side: Side, left: readonly number[]): Hop[] {
  const most = depth(p, side, left)
  if (!most) return []
  const all = [...new Set(left)].flatMap((die) => { const rest = [...left]; rest.splice(rest.indexOf(die), 1); return hopsFor(p, side, die).filter((h) => 1 + depth(after(p, side, h), side, rest) === most) })
  const high = Math.max(...all.map((h) => h.die))
  return most === 1 && left.length === 2 ? all.filter((h) => h.die === high) : all
}
export const pips = (p: Position, side: Side) => p.board.reduce((t, _, i) => t + mine(p, side, i) * distance(side, i), p.bar[side] * 25)

const opening = (): Position => {
  const board = Array<number>(24).fill(0)
  for (const [at, n] of [[23, 2], [12, 5], [7, 3], [5, 5]] as const) { board[at] = n; board[23 - at] = -n }
  return { board, bar: [0, 0], off: [0, 0] }
}
function begin(s: State, rng: Rng, events: GameEvent[]) {
  let a = 0, b = 0
  while (a === b) { a = randomInt(rng, 1, 6); b = randomInt(rng, 1, 6) }
  const turn: Side = a > b ? 0 : 1
  Object.assign(s, opening(), { phase: 'move', turn, dice: [a, b], left: [a, b], hops: [], undo: [], trail: null, opening: [a, b], cube: 1, holder: null, won: null, game: s.game + 1 })
  events.push({ kind: 'roll', playerId: s.sides[turn], text: \`\${s.names[s.sides[turn]]} throws the higher die and starts with \${Math.max(a, b)} and \${Math.min(a, b)}\` })
}
function win(s: State, side: Side, how: NonNullable<State['won']>['how'], events: GameEvent[]) {
  const points = s.cube * (how === 'gammon' ? 2 : how === 'backgammon' ? 3 : 1)
  s.won = { side, how, points }
  s.score[side] += points
  s.phase = s.score[side] >= s.config.points ? 'done' : 'scored'
  const who = s.names[s.sides[side]]!
  events.push({ kind: 'match', playerId: s.sides[side], text: how === 'dropped' ? \`The double is refused. \${who} scores \${plural(points, 'point')}\` : how === 'game' ? \`\${who} bears off the last checker and scores \${plural(points, 'point')}\` : \`\${who} wins a \${how}, worth \${plural(points, 'point')}\` })
}
/** A double is only of use in a longer match, and while the doubler still needs more than the cube shows. */
export const mayDouble = (s: State) => s.config.cube && s.config.points > 1 && s.phase === 'roll' && s.cube < 64 && s.holder !== 1 - s.turn && s.score[s.turn] + s.cube < s.config.points

export const engine: GameDefinition<State, Action, Config> = {
  id: 'backgammon',
  version: '1.0.0',
  title: 'Backgammon',
  tagline: 'A race, a gamble and a strong coffee.',
  description: 'Bring fifteen checkers home and off the board before your rival does, hitting anything left alone on the way. Raise the stakes with the doubling cube if you dare.',
  galaxy: 'The Classics',
  solarSystem: 'Race Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 2,
  engineLimits: { min: 2, max: 2 },
  estimatedDuration: [10, 40],
  difficulty: 'medium',
  ageGuidance: '8+',
  mechanics: ['Dice', 'Racing', 'Doubling'],
  tags: ['two-player', 'dice', 'traditional'],
  components: ['Board with 24 points', '30 checkers', 'Dice', 'Doubling cube'],
  objective: 'Be first to bear off all your checkers.',
  credits: 'A traditional game. Inlaid wood and coffee house artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: \`Bring all 15 of your checkers to your home board and then off the board, before your opponent does.\${c.points > 1 ? \` Play on until somebody has \${c.points} points.\` : ''}\` },
    { title: 'Start', body: 'Each player throws one die. The higher number goes first and plays both dice. After that, throw both dice on your turn.' },
    { title: 'Moving', body: 'Each die moves one checker that many points towards your home board. You may use both for the same checker if it can also land on the way. A point is open unless two or more enemy checkers stand on it. Doubles are played four times.' },
    { title: 'You must move', body: 'Use both dice if you can. If only one of the two can be used, use the higher one if possible. If you cannot move at all, your turn is over. You can take moves back until you end your turn.' },
    { title: 'Hitting', body: 'Land on a single enemy checker to hit it. It goes to the bar, and must come back in through your home board before its owner may move anything else.' },
    { title: 'Bearing off', body: 'Once all your checkers are in your home board, a die takes one off from the point with that number. If the number is higher than your farthest checker needs, take that one off. If you are hit, bring that checker home again first.' },
    ...(c.points > 1 ? [{ title: 'Points', body: 'A win is worth 1 point. It is a gammon and counts double if your opponent has not borne off a single checker. It is a backgammon and counts triple if they also still have a checker in your home board or on the bar.' }] : []),
    ...(c.points > 1 && c.cube ? [{ title: 'Doubling cube', body: 'Before you throw, you may offer to double the points of this game. Your opponent takes the cube and plays on, or drops it and loses the points it showed before. Whoever took it is the only one who may double again.' }] : []),
  ],
  defaultConfiguration: { points: 3, cube: true },
  configurationSchema: config,
  configurationFields: [
    { key: 'points', type: 'choice', label: 'Play to', help: 'One point is a single game.', options: [{ value: 1, label: 'A single game' }, { value: 3, label: '3 points' }, { value: 5, label: '5 points' }, { value: 7, label: '7 points' }] },
    { key: 'cube', type: 'boolean', label: 'Doubling cube', help: 'Used when playing to 3 points or more.' },
  ],
  artwork: { skin: 'backgammon', planet: 'banded', landscape: 'mesas', primary: '#1F8A84', secondary: '#4A2718', accent: '#F2DFB8', sky: '#20343A', ground: '#6B3A22' },

  createInitialState({ players, config, rng }) {
    const s: State = { ...seatsOf(players), ...opening(), config, sides: [players[0]!.id, players[1]!.id], phase: 'roll', turn: 0, dice: [], left: [], hops: [], undo: [], trail: null, opening: null, cube: 1, holder: null, score: [0, 0], game: 0, won: null, turns: 0, hits: 0 }
    begin(s, rng, [])
    return s
  },
  getActivePlayers: (s) => (s.phase === 'done' || s.order.length < 2 ? [] : s.phase === 'scored' ? [...s.sides] : [s.sides[s.phase === 'offer' ? 1 - s.turn : s.turn]!]),
  getLegalActions(s, id) {
    if (!this.getActivePlayers(s).includes(id)) return []
    if (s.phase === 'scored') return [{ type: 'next' }]
    if (s.phase === 'offer') return [{ type: 'take' }, { type: 'drop' }]
    if (s.phase === 'roll') return [{ type: 'roll' }, ...(mayDouble(s) ? [{ type: 'double' } as const] : [])]
    const hops = legalHops(s, s.turn, s.left)
    return [...hops.map((h): Action => ({ type: 'move', from: h.from, die: h.die })), ...(hops.length ? [] : [{ type: 'end' } as const]), ...(s.undo.length ? [{ type: 'undo' } as const] : [])]
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => {
      if (a.type === 'double') return 'You cannot double now.'
      if (a.type === 'end' && s.phase === 'move') return 'You can still use a die, so you must.'
      if (a.type !== 'move' || s.phase !== 'move') return s.phase === 'roll' ? 'Throw the dice first.' : 'That is not a move in this game.'
      if (s.bar[s.turn] && a.from !== -1) return 'Your checker on the bar has to come in first.'
      return typeof a.from === 'number' && typeof a.die === 'number' && s.left.includes(a.die) && hop(s, s.turn, a.from, a.die) ? 'You must play so that you can use as many dice as possible.' : 'That checker cannot move there.'
    })
  },
  applyAction(prev, id, a, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const who = s.names[id]!
    if (a.type === 'next') begin(s, rng, events)
    else if (a.type === 'double') { s.phase = 'offer'; events.push({ kind: 'offer', playerId: id, text: \`\${who} doubles to \${s.cube * 2}\` }) }
    else if (a.type === 'take') { s.cube *= 2; s.holder = (1 - s.turn) as Side; s.phase = 'roll'; events.push({ kind: 'match', playerId: id, text: \`\${who} takes the cube. This game counts \${s.cube}\` }) }
    else if (a.type === 'drop') win(s, s.turn, 'dropped', events)
    else if (a.type === 'roll') {
      const [x, y] = [randomInt(rng, 1, 6), randomInt(rng, 1, 6)]
      Object.assign(s, { dice: [x, y], left: x === y ? [x, x, x, x] : [x, y], phase: 'move', hops: [], undo: [], opening: null })
      events.push({ kind: 'roll', playerId: id, text: \`\${who} threw \${x === y ? \`double \${x}\` : \`\${x} and \${y}\`}\` })
      if (!legalHops(s, s.turn, s.left).length) events.push({ kind: 'miss', playerId: id, text: \`\${who} cannot move\` })
    } else if (a.type === 'move') {
      const h = hop(s, s.turn, a.from, a.die)!
      s.undo.push({ board: [...s.board], bar: [...s.bar], off: [...s.off], left: [...s.left] })
      Object.assign(s, after(s, s.turn, h))
      s.left.splice(s.left.indexOf(a.die), 1)
      s.hops.push(h)
      if (s.off[s.turn] === 15) {
        const foe = (1 - s.turn) as Side
        s.hits += s.hops.filter((x) => x.hit).length
        const far = s.bar[foe] > 0 || s.board.some((_, i) => distance(s.turn, i) <= 6 && mine(s, foe, i) > 0)
        win(s, s.turn, s.off[foe] ? 'game' : far ? 'backgammon' : 'gammon', events)
      } else events.push({ kind: h.hit ? 'capture' : h.to < 0 ? 'bank' : 'move', playerId: id, text: h.hit ? \`\${who} hits a checker\` : h.to < 0 ? \`\${who} bears one off\` : \`\${who} moves \${plural(a.die, 'point')}\` })
    } else if (a.type === 'undo') { const p = s.undo.pop()!; Object.assign(s, p); s.hops.pop(); events.push({ kind: 'move', playerId: id, text: \`\${who} takes a move back\` }) }
    else {
      s.hits += s.hops.filter((h) => h.hit).length
      Object.assign(s, { trail: { side: s.turn, hops: s.hops }, hops: [], undo: [], left: [], turn: 1 - s.turn, phase: 'roll', turns: s.turns + 1 })
    }
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, sides: s.sides, board: s.board, bar: s.bar, off: s.off, phase: s.phase, turn: s.turn, dice: s.dice, left: s.left, hops: s.hops, trail: s.trail, opening: s.opening, cube: s.cube, holder: s.holder, score: s.score, game: s.game, won: s.won, pips: [pips(s, 0), pips(s, 1)], turns: s.turns,
    stuck: s.phase === 'move' && !s.hops.length && !legalHops(s, s.turn, s.left).length,
    tally: Object.fromEntries(s.order.map((id) => { const x = s.sides.indexOf(id) as Side; return [id, s.config.points > 1 ? plural(s.score[x], 'point') : \`\${s.off[x]} off\`] })),
    progress: s.config.points > 1 ? { label: \`Game \${s.game}\`, text: \`Playing to \${s.config.points}\`, value: Math.max(...s.score) / s.config.points > 1 ? 1 : Math.max(...s.score) / s.config.points } : { label: 'Borne off', text: \`\${Math.max(...s.off)} of 15\`, value: Math.max(...s.off) / 15 },
  }),
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done' && s.order.length > 1) return null
    const points = (id: string) => s.score[s.sides.indexOf(id) as Side]
    const winner = s.order.length === 1 ? s.order[0]! : s.sides[s.won!.side]
    const how = s.won?.how
    return {
      outcome: 'win', winnerIds: [winner], reason: s.order.length === 1 ? 'The other player left' : how === 'gammon' ? 'Won with a gammon' : how === 'backgammon' ? 'Won with a backgammon' : how === 'dropped' ? 'The double was refused' : 'All checkers borne off',
      ranking: rankBy(s.order, points, (id) => plural(points(id), 'point'), [winner]),
      stats: [{ label: 'Games', value: String(s.game) }, { label: 'Turns', value: String(s.turns) }, { label: 'Checkers hit', value: String(s.hits) }],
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