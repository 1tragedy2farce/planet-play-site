var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle } from '../../../shared/rng'
import { judge, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { FACES, laid, PATCHES } from './patches'

export const config = z.strictObject({ bonus: z.boolean() })
export type Config = z.infer<typeof config>
export const SIZE = 9
/** The last space of the time board. Players start on space 0. */
export const END = 53
export const INCOME = [5, 11, 17, 23, 29, 35, 41, 47, 53]
export const LEATHER = [20, 26, 32, 44, 50]
export const EMPTY = -1
/** A special patch of one space. */
export const SPECIAL = 99
export interface State extends Seats {
  config: Config
  /** Patches in a circle. The neutral token stands just before the first one. */
  circle: number[]
  /** 81 spaces, row by row: the number of the patch that covers it. */
  quilts: Record<string, number[]>
  buttons: Record<string, number>
  at: Record<string, number>
  /** Special patches still on the time board. */
  leather: number[]
  /** Special patches that have to be placed now. */
  loose: number
  bonus: string | null
  turn: string
  /** Who reached the end first. */
  home: string | null
  last: { playerId: string; type: 'advance' | 'sew' | 'special'; patch?: number; from: number; to: number; gain: number; cells: number[]; n: number } | null
  phase: 'play' | 'done'
}
export type Action = { type: 'advance' } | { type: 'sew'; patch: number; x: number; y: number; turn: number; flip: boolean } | { type: 'special'; at: number }
export interface Public extends PanelInfo { config: Config; circle: number[]; quilts: State['quilts']; buttons: State['buttons']; income: Record<string, number>; at: State['at']; leather: number[]; loose: number; bonus: string | null; turn: string; last: State['last']; scores: Record<string, Score>; phase: State['phase'] }
export interface Score { buttons: number; bonus: number; empty: number; total: number }

/** The patches a player may choose from. */
export const offer = (circle: readonly number[]) => circle.slice(0, 3)
export function fits(quilt: readonly number[], patch: number, x: number, y: number, turn: number, flip: boolean): number[] | null {
  const cells = laid(patch, turn, flip).map(([cx, cy]) => [x + cx, y + cy] as const)
  if (cells.some(([cx, cy]) => cx < 0 || cy < 0 || cx >= SIZE || cy >= SIZE || quilt[cy * SIZE + cx] !== EMPTY)) return null
  return cells.map(([cx, cy]) => cy * SIZE + cx)
}
export function spots(quilt: readonly number[], patch: number): { x: number; y: number; turn: number; flip: boolean }[] {
  const out: { x: number; y: number; turn: number; flip: boolean }[] = []
  for (const { turn, flip, cells } of FACES[patch]!) for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) if (cells.every(([cx, cy]) => x + cx < SIZE && y + cy < SIZE && quilt[(y + cy) * SIZE + x + cx] === EMPTY)) out.push({ x, y, turn, flip })
  return out
}
export const incomeOf = (quilt: readonly number[]) => [...new Set(quilt)].reduce((n, p) => n + (PATCHES[p]?.income ?? 0), 0)
/** Is there a full square of 7 by 7? */
export function sevens(quilt: readonly number[]): boolean {
  for (let y = 0; y <= 2; y++) for (let x = 0; x <= 2; x++) if (Array.from({ length: 49 }, (_, i) => quilt[(y + Math.floor(i / 7)) * SIZE + x + (i % 7)]).every((p) => p !== EMPTY)) return true
  return false
}
const empties = (q: readonly number[]) => q.filter((p) => p === EMPTY).length
const scoreOf = (s: State, id: string): Score => { const empty = empties(s.quilts[id]!), bonus = s.bonus === id ? 7 : 0; return { buttons: s.buttons[id]!, bonus, empty, total: s.buttons[id]! + bonus - 2 * empty } }
const other = (s: State, id: string) => s.order.find((x) => x !== id) ?? id

export const engine: GameDefinition<State, Action, Config> = {
  id: 'button-box',
  version: '1.0.0',
  title: 'Button Box',
  tagline: 'Two quilts, one box of scraps. Plays by the rules of Patchwork.',
  description: 'Buy odd scraps of cloth with buttons and with time, and fit them into a quilt of nine by nine. Whoever is behind on the time board takes the next turn, so a small patch may be worth two.',
  galaxy: 'The Classics',
  solarSystem: 'Tile Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 2,
  engineLimits: { min: 2, max: 2 },
  estimatedDuration: [15, 30],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Tile laying', 'Puzzle', 'Economy'],
  tags: ['two-player', 'puzzle', 'cozy'],
  components: ['2 quilt boards of 81 spaces', '33 patches', '5 special patches', 'Time board', 'Buttons', 'A special tile'],
  objective: 'Have the most buttons after paying two for every empty space of your quilt.',
  credits: 'Original edition with its own art and wording. Plays by the rules of Patchwork. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'At the end you score 1 point for each button you have and lose 2 points for each empty space of your quilt board.' },
    { title: 'Whose turn', body: 'It is always the player whose time token is farther behind. That can be the same player several times in a row. If both tokens are on one space, the one that came last goes.' },
    { title: 'Advance and receive buttons', body: 'Move your time token to the space right in front of the other one, and get 1 button for each space.' },
    { title: 'Take and place a patch', body: 'Choose one of the three patches after the neutral token. The token moves to its place. Pay the buttons on the label, place the patch on free spaces of your quilt board, turned or flipped as you like, and move your time token by the hourglass on the label.' },
    { title: 'The time board', body: 'When you move onto or past a button, you get as many buttons as there are on your patches. The first to move onto or past a special patch takes it and places it at once. Those are the only patches of one space.' },
    ...(c.bonus ? [{ title: 'The special tile', body: 'The first player with a completely filled square of 7 by 7 gets it. It is worth 7 points.' }] : []),
    { title: 'The end', body: 'The game ends when both time tokens are on the last space. If you would go past it, you stop there and only get buttons for the spaces you moved. If you are tied, the player who got there first wins.' },
  ],
  defaultConfiguration: { bonus: true },
  configurationSchema: config,
  configurationFields: [{ key: 'bonus', type: 'boolean', label: 'Special tile', help: '7 points for the first full square of 7 by 7.' }],
  artwork: { skin: 'button-box', planet: 'banded', landscape: 'mesas', primary: '#D9573F', secondary: '#4A2F22', accent: '#F6E7C6', sky: '#8FB7A3', ground: '#2B1A14' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const ring = shuffle(rng, PATCHES.map((_, i) => i))
    const small = ring.indexOf(0)
    const each = <T>(f: () => T) => Object.fromEntries(seats.order.map((id) => [id, f()]))
    return { ...seats, config, circle: [...ring.slice(small + 1), ...ring.slice(0, small + 1)], quilts: each(() => Array.from({ length: SIZE * SIZE }, () => EMPTY)), buttons: each(() => 5), at: each(() => 0), leather: [...LEATHER], loose: 0, bonus: null, turn: seats.order[randomInt(rng, 0, seats.order.length - 1)]!, home: null, last: null, phase: 'play' }
  },
  getActivePlayers: (s) => (s.phase === 'done' ? [] : [s.turn]),
  getLegalActions(s, id) {
    if (s.phase === 'done' || s.turn !== id) return []
    const quilt = s.quilts[id]!
    if (s.loose) return quilt.flatMap((p, at): Action[] => (p === EMPTY ? [{ type: 'special', at }] : []))
    return [{ type: 'advance' }, ...offer(s.circle).filter((p) => PATCHES[p]!.cost <= s.buttons[id]!).flatMap((patch) => spots(quilt, patch).map((t): Action => ({ type: 'sew', patch, ...t })))]
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => {
      if (s.loose) return 'Place your special patch first.'
      if (a.type !== 'sew' || typeof a.patch !== 'number') return 'That is not a move in this game.'
      if (!offer(s.circle).includes(a.patch)) return 'You can only take one of the next three patches.'
      return PATCHES[a.patch]!.cost > s.buttons[id]! ? 'You do not have enough buttons.' : 'The patch does not fit there.'
    })
  },
  applyAction(prev, id, a) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const say = (kind: string, text: string, who?: string) => events.push({ kind, text, ...(who ? { playerId: who } : {}) })
    const name = s.names[id]!, quilt = s.quilts[id]!, from = s.at[id]!, rival = other(s, id)
    let gain = 0, cells: number[] = []
    const travel = (steps: number) => {
      const to = Math.min(END, from + steps)
      s.at[id] = to
      const pay = INCOME.filter((x) => x > from && x <= to).length * incomeOf(quilt)
      if (pay) { s.buttons[id]! += pay; gain += pay; say('coins', \`\${name} gets \${plural(pay, 'button')} of income\`, id) }
      const found = s.leather.filter((x) => x > from && x <= to)
      s.leather = s.leather.filter((x) => !found.includes(x))
      s.loose = Math.min(found.length, empties(quilt))
      if (s.loose) say('claim', \`\${name} finds a special patch\`, id)
      if (to === END && s.home === null) s.home = id
      return to - from
    }
    if (a.type === 'advance') {
      const moved = travel(s.at[rival]! + 1 - from)
      s.buttons[id]! += moved
      gain += moved
      say('move', \`\${name} moves on and gets \${plural(moved, 'button')}\`, id)
    } else if (a.type === 'sew') {
      const p = PATCHES[a.patch]!
      cells = fits(quilt, a.patch, a.x, a.y, a.turn, a.flip)!
      const i = s.circle.indexOf(a.patch)
      s.circle = [...s.circle.slice(i + 1), ...s.circle.slice(0, i)]
      s.buttons[id]! -= p.cost
      for (const c of cells) quilt[c] = a.patch
      say('place', \`\${name} takes a patch for \${plural(p.cost, 'button')}\`, id)
      travel(p.time)
    } else { quilt[a.at] = SPECIAL; cells = [a.at]; s.loose--; say('place', \`\${name} places a special patch\`, id) }
    if (s.config.bonus && s.bonus === null && sevens(quilt)) { s.bonus = id; say('win', \`\${name} fills a square of 7 by 7\`, id) }
    s.last = { playerId: id, type: a.type, ...(a.type === 'sew' ? { patch: a.patch } : {}), from, to: s.at[id]!, gain, cells, n: (s.last?.n ?? 0) + 1 }
    if (!s.loose) {
      if (s.order.every((o) => s.at[o] === END)) { s.phase = 'done'; say('win', 'Both quilts are done') }
      else if (s.at[id]! > s.at[rival]!) s.turn = rival
    }
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, circle: s.circle, quilts: s.quilts, buttons: s.buttons, income: Object.fromEntries(s.order.map((id) => [id, incomeOf(s.quilts[id]!)])), at: s.at, leather: s.leather, loose: s.loose, bonus: s.bonus, turn: s.turn, last: s.last, scores: Object.fromEntries(s.order.map((id) => [id, scoreOf(s, id)])), phase: s.phase,
    tally: Object.fromEntries(s.order.map((id) => [id, plural(s.buttons[id]!, 'button')])), progress: { label: 'Time board', text: \`\${Math.min(...s.order.map((id) => s.at[id]!))} of \${END}\`, value: Math.min(...s.order.map((id) => s.at[id]!)) / END },
  }),
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const total = (id: string) => scoreOf(s, id).total
    const best = Math.max(...s.order.map(total))
    const tied = s.order.filter((id) => total(id) === best)
    const winners = tied.length > 1 ? tied.filter((id) => id === s.home) : tied
    const detail = (id: string) => { const x = scoreOf(s, id); return \`\${x.total}: \${plural(x.buttons, 'button')}\${x.bonus ? ' + 7' : ''} − \${2 * x.empty} for \${plural(x.empty, 'empty space')}\` }
    return { outcome: 'win', winnerIds: winners, reason: s.order.length < 2 ? 'The other player left' : tied.length > 1 ? 'Level on points, but first to the last space' : 'The better quilt', ranking: rankBy(s.order, total, detail, winners), stats: s.order.map((id) => ({ label: s.names[id]!, value: \`\${new Set(s.quilts[id]!.filter((p) => p !== EMPTY && p !== SPECIAL)).size} patches\` })) }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (s.phase === 'done' || !s.order.includes(id)) return { state: s, events: [] }
    s.order = s.order.filter((x) => x !== id)
    s.phase = 'done'
    if (s.last?.playerId === id) s.last = null
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};