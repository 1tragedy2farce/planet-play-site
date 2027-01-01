var e=`import { z } from 'zod'
import { ok, plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle, type Rng } from '../../../shared/rng'
import { judge, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { BOMB, FIELDS, FLAG, homeCells, mobile, NAMES, neighbours, rowFrom, SCOUT, strike, type Field, type Outcome, type Size } from './army'

/** Turns without an attack after which the game is a draw. */
export const QUIET = 200
export const config = z.strictObject({ size: z.enum(['full', 'short']), aggressor: z.boolean(), silent: z.boolean(), rescue: z.boolean() })
export type Config = z.infer<typeof config>
export interface Piece { id: number; side: 0 | 1; rank: number; cell: number; /** Has already brought a piece back. */ rescued?: boolean }
export interface Clash { playerId: string; from: number; to: number; attacker: number; /** Null when a silent defence keeps it secret. */ defender: number | null; outcome: Outcome; n: number }
export interface State extends Seats {
  config: Config
  seats: [string, string]
  ready: [boolean, boolean]
  /** Pieces still on the field. Ranks are secret. */
  field: Piece[]
  /** Pieces taken from each side. */
  lost: [Piece[], Piece[]]
  turn: 0 | 1
  phase: 'place' | 'play' | 'rescue' | 'done'
  rescuer: number | null
  rescues: [number, number]
  /** Each side's last two moves, to stop pieces shuttling to and fro. */
  trail: [Step[], Step[]]
  last: Clash | null
  moved: { from: number; to: number } | null
  turns: number
  quiet: number
  strikes: number
  winner: 0 | 1 | null
  reason: string
}
interface Step { id: number; from: number; to: number }
export type Action = { type: 'swap'; a: number; b: number } | { type: 'shuffle' } | { type: 'ready' } | { type: 'move'; from: number; to: number } | { type: 'rescue'; rank: number; cell: number } | { type: 'skip' }
export interface Public extends PanelInfo {
  config: Config; seats: [string, string]; ready: [boolean, boolean]; turn: 0 | 1; phase: State['phase']; last: Clash | null; moved: State['moved']; quiet: number; turns: number; winner: 0 | 1 | null
  /** Where pieces stand. Ranks appear only when the game is over. */
  field: { id: number; side: 0 | 1; cell: number; rank?: number }[]
  /** Captured ranks, or only how many when defence is silent. */
  lost: [number[] | null, number[] | null]; lostCount: [number, number]
}
export interface Private { ranks: Record<number, number>; lost: number[] }

const f = (s: Pick<State, 'config'>): Field => FIELDS[s.config.size]
const sideOf = (s: State, id: string) => s.seats.indexOf(id) as 0 | 1
const at = (s: State, cell: number) => s.field.find((p) => p.cell === cell)

/** A sensible random line-up: the Flag on the back row, Bombs near it, some Scouts up front. */
export function lineUp(field: Field, side: 0 | 1, rng: Rng): Piece[] {
  const cells = homeCells(field, side)
  const back = cells.filter((c) => rowFrom(field, side, c) === 0)
  const flag = back[randomInt(rng, 0, back.length - 1)]!
  const guard = shuffle(rng, neighbours(field.n, flag).filter((c) => cells.includes(c)))
  const rest = shuffle(rng, cells.filter((c) => c !== flag && !guard.includes(c)))
  const bombs = field.army.filter((r) => r === BOMB).length
  const mined = [...guard, ...rest.filter((c) => rowFrom(field, side, c) < field.rows - 1)].slice(0, bombs)
  const open = [...guard, ...rest].filter((c) => !mined.includes(c))
  const others = shuffle(rng, field.army.filter((r) => r !== BOMB && r !== FLAG))
  const pieces = [{ rank: FLAG, cell: flag }, ...mined.map((cell) => ({ rank: BOMB, cell })), ...others.map((rank, i) => ({ rank, cell: open[i]! }))]
  // Numbered by where they stand, so a number says nothing about a rank.
  return pieces.sort((a, b) => a.cell - b.cell).map((p, i) => ({ id: side * 100 + i, side, ...p }))
}
/** Where a piece may go: one step, or any distance in a straight line for a Scout. It may end on an enemy. */
export function reach(s: State, p: Piece): number[] {
  if (!mobile(p.rank)) return []
  const { n, lakes } = f(s)
  const out: number[] = []
  for (const first of neighbours(n, p.cell)) {
    const step = first - p.cell
    for (let c = first; ; c += step) {
      const there = at(s, c)
      if (lakes.includes(c) || there?.side === p.side) break
      out.push(c)
      if (there || p.rank !== SCOUT || !neighbours(n, c).includes(c + step)) break
    }
  }
  return out
}
/** The third of three turns in a row between the same two squares. */
const shuttles = (s: State, p: Piece, to: number) => {
  const [a, b] = s.trail[p.side].slice(-2)
  return !!a && !!b && a.id === p.id && b.id === p.id && a.from === p.cell && a.to === to && b.from === to && b.to === p.cell
}
function moves(s: State, side: 0 | 1): Action[] {
  const all = s.field.filter((p) => p.side === side).flatMap((p) => reach(s, p).map((to) => ({ p, to })))
  const fresh = all.filter(({ p, to }) => !shuttles(s, p, to))
  return (fresh.length ? fresh : all).map(({ p, to }) => ({ type: 'move', from: p.cell, to }))
}
const saveable = (s: State, side: 0 | 1) => [...new Set(s.lost[side].map((p) => p.rank))].filter((r) => r !== BOMB)
const halfCells = (s: State, side: 0 | 1) => { const { n, lakes } = f(s); return Array.from({ length: n * n }, (_, c) => c).filter((c) => rowFrom(f(s), side, c) < n / 2 && !lakes.includes(c) && !at(s, c)) }
const swap = z.strictObject({ type: z.literal('swap'), a: z.number().int(), b: z.number().int() })

export const engine: GameDefinition<State, Action, Config> = {
  id: 'snow-marshal',
  version: '1.0.0',
  title: 'Snow Marshal',
  tagline: 'Hide the Flag, bluff the rest. Plays by the rules of Stratego.',
  description: 'Two snow forts, two frozen ponds and an army whose ranks only you can see. Send Scouts across the ice, keep the Spy near trouble and find out where they hid the Flag.',
  galaxy: 'The Classics',
  solarSystem: 'Strategy Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 2,
  engineLimits: { min: 2, max: 2 },
  estimatedDuration: [30, 60],
  difficulty: 'medium',
  ageGuidance: '8+',
  mechanics: ['Hidden ranks', 'Bluffing', 'Grid movement'],
  tags: ['two-player', 'strategy'],
  components: ['40 pieces on each side', 'A field with two lakes'],
  objective: 'Capture your opponent’s Flag.',
  credits: 'Played to the rules of Stratego (1996). Snow fort artwork made for Planet Play. Unofficial. Not connected with the publisher.',
  simultaneous: true,
  rules: (c) => [
    { title: 'Goal', body: 'Be first to capture the enemy Flag.' },
    { title: 'Your army', body: c.size === 'full' ? '33 pieces that move: 1 Marshal (10), 1 General (9), 2 Colonels (8), 3 Majors (7), 4 Captains (6), 4 Lieutenants (5), 4 Sergeants (4), 5 Miners (3), 8 Scouts (2) and 1 Spy (S). Seven that do not: 6 Bombs and 1 Flag.' : 'Ten pieces: Marshal (10), General (9), 2 Miners (3), 2 Scouts (2), Spy (S), 2 Bombs and the Flag. The field is 8 by 8.' },
    { title: 'Setting up', body: \`Place your pieces in the last \${f({ config: c }).rows} rows on your side. Only your phone shows their ranks. Red moves first.\` },
    { title: 'Moving', body: 'Move one piece one square forward, back or sideways, never diagonally, and never onto a lake or over a piece. A piece may not go to and fro between the same two squares three turns running.' },
    { title: 'Attacking', body: \`Move onto an enemy piece to attack it. Both ranks are called out and the lower one is captured. \${c.aggressor ? 'If they are equal, the attacker wins.' : 'If they are equal, both are.'} A winning attacker takes the square and a winning defender stays put. You never have to attack.\` },
    { title: 'Scout', body: 'Moves any number of free squares in a straight line, and may attack at the end of it. That gives away that it is a Scout.' },
    { title: 'Bomb and Miner', body: 'Any piece that strikes a Bomb is lost and the Bomb stays. Only a Miner can clear it.' },
    { title: 'Spy', body: 'Captures the Marshal, but only if the Spy attacks first. Anything else that meets the Spy captures it.' },
    ...(c.silent ? [{ title: 'Silent defence', body: 'Only the attacker’s rank is called out. The defender’s stays secret, unless a Scout attacked. Captured pieces are not shown either.' }] : []),
    ...(c.rescue ? [{ title: 'Rescue', body: 'When you move a piece onto the enemy’s back row, you may bring back one captured piece and place it on any free square of your half. Not with a Scout, not a Bomb, only twice in a game and never twice with the same piece.' }] : []),
    { title: 'Winning', body: \`Capture the Flag. You also win if your opponent cannot move or attack. After \${QUIET} turns in a row without an attack the game is a draw.\` },
  ],
  defaultConfiguration: { size: 'full', aggressor: false, silent: false, rescue: false },
  configurationSchema: config,
  configurationFields: [
    { key: 'size', type: 'choice', label: 'Battle', help: 'The short battle has ten pieces a side on a smaller field.', options: [{ value: 'full', label: 'Full army' }, { value: 'short', label: 'Short battle' }] },
    { key: 'aggressor', type: 'boolean', label: 'Aggressor advantage', help: 'Tournament rule: when equal ranks meet, the attacker wins.' },
    { key: 'silent', type: 'boolean', label: 'Silent defence', help: 'Tournament rule: only the attacker’s rank is called out.' },
    { key: 'rescue', type: 'boolean', label: 'Rescue', help: 'Tournament rule: reach the far row to bring back a captured piece.' },
  ],
  artwork: { skin: 'snow-marshal', planet: 'banded', landscape: 'mesas', primary: '#F27D52', secondary: '#4C7FB8', accent: '#F4FAFF', sky: '#1C2B4A', ground: '#9DB9D6' },

  createInitialState({ players, config, rng }) {
    const field = FIELDS[config.size]
    return { ...seatsOf(players), config, seats: [players[0]!.id, players[1]!.id], ready: [false, false], field: [...lineUp(field, 0, rng), ...lineUp(field, 1, rng)], lost: [[], []], turn: 0, phase: 'place', rescuer: null, rescues: [0, 0], trail: [[], []], last: null, moved: null, turns: 0, quiet: 0, strikes: 0, winner: null, reason: '' }
  },
  getActivePlayers: (s) => (s.phase === 'place' ? s.seats.filter((id, i) => !s.ready[i] && s.order.includes(id)) : s.phase === 'done' ? [] : [s.seats[s.turn]]),
  getLegalActions(s, id) {
    if (!this.getActivePlayers(s).includes(id)) return []
    if (s.phase === 'place') return [{ type: 'ready' }, { type: 'shuffle' }]
    if (s.phase === 'rescue') return [{ type: 'skip' }, ...saveable(s, s.turn).flatMap((rank) => halfCells(s, s.turn).map((cell): Action => ({ type: 'rescue', rank, cell })))]
    return moves(s, s.turn)
  },
  validateAction(s, id, action) {
    const p = swap.safeParse(action)
    const side = sideOf(s, id)
    if (p.success && s.phase === 'place' && side >= 0 && !s.ready[side] && [p.data.a, p.data.b].every((c) => at(s, c)?.side === side || homeCells(f(s), side).includes(c)) && p.data.a !== p.data.b) return ok
    return judge(this, s, id, action, (a) => {
      const piece = typeof a.from === 'number' ? at(s, a.from) : undefined
      return a.type !== 'move' ? 'That is not a move in this game.' : piece?.side !== s.turn ? 'Choose one of your own pieces.' : !mobile(piece.rank) ? \`The \${NAMES[piece.rank]} cannot move.\` : typeof a.to === 'number' && reach(s, piece).includes(a.to) ? 'You cannot go to and fro three turns running.' : 'That piece cannot go there.'
    })
  },
  applyAction(prev, id, action, rng) {
    const s = structuredClone(prev)
    const me = s.names[id]!
    const side = sideOf(s, id)
    const foe = (1 - side) as 0 | 1
    const events: GameEvent[] = []
    switch (action.type) {
      case 'swap': {
        const [a, b] = [at(s, action.a), at(s, action.b)]
        if (a) a.cell = action.b
        if (b) b.cell = action.a
        return { state: s, events }
      }
      case 'shuffle': s.field = [...s.field.filter((p) => p.side !== side), ...lineUp(f(s), side, rng)]; return { state: s, events }
      case 'ready': {
        s.ready[side] = true
        // Number the pieces afresh by where they stand, so swaps leave no trace.
        s.field.filter((p) => p.side === side).sort((a, b) => a.cell - b.cell).forEach((p, i) => { p.id = side * 100 + i })
        s.field.sort((a, b) => a.id - b.id)
        events.push({ kind: 'place', playerId: id, text: \`\${me} is ready for battle\` })
        if (s.ready[foe]) { s.phase = 'play'; events.push({ kind: 'start', text: \`\${s.names[s.seats[0]]} moves first\` }) }
        return { state: s, events }
      }
      case 'skip': return { state: s, events: next(s) }
      case 'rescue': {
        const back = s.lost[side].findIndex((p) => p.rank === action.rank)
        const [p] = s.lost[side].splice(back, 1)
        // A new number, so nobody can tell which of the captured pieces has come back.
        s.field.push({ id: side * 100 + 50 + s.rescues[side], side, rank: p!.rank, cell: action.cell })
        s.rescues[side]++
        s.field.find((x) => x.id === s.rescuer)!.rescued = true
        events.push({ kind: 'crown', playerId: id, text: \`\${me} brought a piece back\` })
        return { state: s, events: [...events, ...next(s)] }
      }
    }
    const p = at(s, action.from)!
    const enemy = at(s, action.to)
    s.trail[side] = [...s.trail[side], { id: p.id, from: action.from, to: action.to }].slice(-2)
    s.moved = { from: action.from, to: action.to }
    s.turns++
    s.quiet++
    s.last = null
    if (enemy) {
      const outcome = strike(p.rank, enemy.rank, s.config.aggressor)
      const hide = s.config.silent && p.rank !== SCOUT && enemy.rank !== FLAG
      s.last = { playerId: id, from: action.from, to: action.to, attacker: p.rank, defender: hide ? null : enemy.rank, outcome, n: s.turns }
      s.quiet = 0
      s.strikes++
      const gone = outcome === 'attacker' ? [enemy] : outcome === 'defender' ? [p] : [p, enemy]
      s.field = s.field.filter((x) => !gone.includes(x))
      for (const g of gone) s.lost[g.side].push(g)
      if (outcome === 'attacker') p.cell = action.to
      const them = hide ? 'the defender' : \`a \${NAMES[enemy.rank]}\`
      events.push({ kind: 'capture', playerId: id, text: \`\${me}’s \${NAMES[p.rank]} \${enemy.rank === FLAG ? 'captured the Flag!' : outcome === 'attacker' ? \`beat \${them}\` : outcome === 'defender' ? \`lost to \${them}\` : \`and \${them} fell together\`}\` })
      if (enemy.rank === FLAG) { Object.assign(s, { phase: 'done', winner: side, reason: 'Captured the Flag' }); return { state: s, events } }
    } else { p.cell = action.to; events.push({ kind: 'move', playerId: id, text: \`\${me} moved\` }) }
    const home = !enemy && p.cell === action.to && rowFrom(f(s), foe, p.cell) === 0
    if (s.config.rescue && home && p.rank !== SCOUT && !p.rescued && s.rescues[side] < 2 && saveable(s, side).length && halfCells(s, side).length) { s.phase = 'rescue'; s.rescuer = p.id; return { state: s, events } }
    return { state: s, events: [...events, ...next(s)] }
  },
  getPublicState(s): Public {
    const over = s.phase === 'done'
    return {
      config: s.config, order: s.order, seats: s.seats, ready: s.ready, turn: s.turn, phase: s.phase, last: s.last, moved: s.moved, quiet: s.quiet, turns: s.turns, winner: s.winner,
      // While pieces are being placed only the filled rows show, not who was swapped with whom.
      field: s.phase === 'place' ? s.seats.flatMap((_, side) => s.field.filter((p) => p.side === side).map((p) => p.cell).sort((a, b) => a - b).map((cell, i) => ({ id: side * 100 + i, side: side as 0 | 1, cell })))
        : s.field.map((p) => ({ id: p.id, side: p.side, cell: p.cell, ...(over ? { rank: p.rank } : {}) })),
      lost: s.lost.map((l) => (s.config.silent && !over ? null : l.map((p) => p.rank).sort((a, b) => b - a))) as Public['lost'], lostCount: [s.lost[0].length, s.lost[1].length],
      tally: Object.fromEntries(s.seats.map((id, i) => [id, s.phase === 'place' ? (s.ready[i] ? 'Ready' : 'Placing') : \`\${i ? 'Blue' : 'Red'}, \${s.field.filter((p) => p.side === i).length} left\`])),
    }
  },
  getPlayerState(s, id): Private {
    const side = sideOf(s, id)
    const own = s.field.filter((p) => p.side === side)
    return { ranks: Object.fromEntries(own.map((p) => [p.cell, p.rank])), lost: side < 0 ? [] : s.lost[side].map((p) => p.rank).sort((a, b) => b - a) }
  },
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const taken = (id: string) => s.lost[1 - sideOf(s, id)]!.length
    const won = s.winner === null ? [] : [s.seats[s.winner]]
    return {
      outcome: won.length ? 'win' : 'draw', winnerIds: won, reason: s.reason, ranking: rankBy(s.order, taken, (id) => plural(taken(id), 'capture'), won),
      stats: [{ label: 'Turns', value: String(s.turns) }, { label: 'Attacks', value: String(s.strikes) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    s.order = s.order.filter((x) => x !== id)
    Object.assign(s, { phase: 'done', winner: sideOf(s, s.order[0]!), reason: 'The other player left' })
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
export type { Size }

/** The other side's turn, unless they cannot move or nothing has happened for a long time. */
function next(s: State): GameEvent[] {
  const foe = (1 - s.turn) as 0 | 1
  s.phase = 'play'
  s.rescuer = null
  if (!moves(s, foe).length) {
    Object.assign(s, { phase: 'done', winner: moves(s, s.turn).length ? s.turn : null, reason: 'No pieces left that can move' })
    return [{ kind: 'round-win', playerId: s.seats[s.turn], text: \`\${s.names[s.seats[foe]]} cannot move\` }]
  }
  if (s.quiet >= QUIET) { Object.assign(s, { phase: 'done', winner: null, reason: \`\${QUIET} turns without an attack\` }); return [{ kind: 'miss', text: 'A draw. Nobody has attacked for a long time' }] }
  s.turn = foe
  return []
}
`;export{e as default};