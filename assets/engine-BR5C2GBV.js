var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt } from '../../../shared/rng'
import { judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

export const config = z.strictObject({ pieces: z.union([z.literal(2), z.literal(3), z.literal(4)]), partners: z.boolean() })
export type Config = z.infer<typeof config>
/** Spaces around the board. Every player enters 17 spaces after the one before. */
export const TRACK = 68
/** Steps from the entering space: 0 to 63 on the track, 64 to 70 on the red path, 71 the centre. In the corner a piece is at -1. */
export const LAST = 63
export const HOME = 71
export interface State extends Seats {
  config: Config
  /** The side of the board each player sits at, 0 to 3. */
  side: Record<string, number>
  at: Record<string, number[]>
  phase: 'roll' | 'move' | 'stuck' | 'done'
  turn: string
  dice: [number, number] | null
  left: number[]
  last: { playerId: string; piece: number; from: number; to: number; sent: { playerId: string; piece: number } | null } | null
  winner: string | null
  turns: number
  captures: number
}
/** \`use\` is one die, or both of them added together. */
export type Action = { type: 'roll' } | { type: 'move'; piece: number; use: number[] }
export interface Public extends PanelInfo { config: Config; side: Record<string, number>; at: Record<string, number[]>; phase: State['phase']; turn: string; dice: State['dice']; left: number[]; last: State['last']; winner: string | null; turns: number }

export const seatsFor = (n: number) => (n === 2 ? [0, 2] : Array.from({ length: n }, (_, i) => i))
/** The space on the shared track, 0 to 67. */
export const spaceOf = (side: number, step: number) => (side * 17 + step) % TRACK
/** Blue safety spaces: where players enter, where they turn off to the centre, and one between. */
export const safe = (space: number) => [0, 7, 12].includes(space % 17)
export const partnerOf = (s: Pick<State, 'config' | 'side' | 'at'>, id: string) => (s.config.partners && Object.keys(s.side).length === 4 ? Object.keys(s.side).find((o) => s.side[o] === (s.side[id]! + 2) % 4)! : null)
const friends = (s: State, a: string, b: string) => a === b || partnerOf(s, a) === b
const standing = (s: State, space: number) => Object.keys(s.at).flatMap((id) => s.at[id]!.flatMap((step, piece) => (step >= 0 && step <= LAST && spaceOf(s.side[id]!, step) === space ? [{ id, piece }] : [])))
/** Two pieces of one player, or of two partners, close a space to everybody. */
export const blocked = (s: State, space: number) => standing(s, space).length > 1

/** Where a piece would land, or null if it may not make that move. */
export function target(s: State, id: string, piece: number, count: number): number | null {
  const from = s.at[id]![piece]!
  if (from === HOME) return null
  const to = from < 0 ? (count === 5 ? 0 : -1) : from + count
  if (to < 0 || to > HOME) return null
  const side = s.side[id]!
  for (let step = Math.max(0, from + 1); step <= Math.min(to, LAST); step++) if (blocked(s, spaceOf(side, step))) return null
  // On the red path two pieces of the same player may stand together, and nobody passes anybody else there.
  if (to <= LAST) { const space = spaceOf(side, to); if (safe(space) && standing(s, space).some((x) => !friends(s, id, x.id))) return null }
  return to
}
const uses = (s: State): number[][] => [...new Set(s.left)].map((d) => [d]).concat(s.left.length === 2 ? [[...s.left]] : [])
const sum = (use: readonly number[]) => use.reduce((a, b) => a + b, 0)
const moves = (s: State): Action[] => uses(s).flatMap((use) => s.at[s.turn]!.flatMap((_, piece): Action[] => (target(s, s.turn, piece, sum(use)) === null ? [] : [{ type: 'move', piece, use }])))
const home = (s: State, id: string) => s.at[id]!.filter((x) => x === HOME).length

function after(s: State, events: GameEvent[]) {
  if (moves(s).length && s.left.length) { s.phase = 'move'; return }
  if (s.left.length) { s.phase = 'stuck'; events.push({ kind: 'miss', playerId: s.turn, text: \`\${s.names[s.turn]} cannot use \${s.left.length > 1 ? 'the dice' : \`the \${s.left[0]}\`}\` }); return }
  s.phase = 'roll'
  if (s.dice![0] === s.dice![1]) events.push({ kind: 'bonus', playerId: s.turn, text: \`Doubles! \${s.names[s.turn]} throws again\` })
  else pass(s)
}
function pass(s: State) { s.turn = nextAfter(s.order, s.turn); s.turns++; s.phase = 'roll'; s.left = [] }

export const engine: GameDefinition<State, Action, Config> = {
  id: 'marigold-road',
  version: '1.0.0',
  title: 'Marigold Road',
  tagline: 'Lead your elephants home. Plays by the rules of Parcheesi.',
  description: 'Four elephants each, one long road around the palace gardens and a red carpet to the courtyard. Block the way in pairs, send strays back to their corner, and get everybody home.',
  galaxy: 'The Classics',
  solarSystem: 'Race Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [25, 50],
  difficulty: 'easy',
  ageGuidance: '6+',
  mechanics: ['Dice', 'Racing', 'Blocking'],
  tags: ['family', 'dice'],
  components: ['Board with 68 spaces', '16 playing pieces', '2 dice'],
  objective: 'Be first to bring all your pieces to the centre.',
  credits: 'Played to the rules of Parcheesi (Parker Brothers, Toronto), which grew out of the ancient Indian game Pachisi. Block print and elephant artwork made for Planet Play. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: \`Be the first to bring all \${c.pieces} of your pieces around the board and up your red path to the centre.\` },
    { title: 'Entering', body: 'Your pieces wait in your corner. A five lets one of them onto your blue entering space: either a 5 on one die, or two dice that add up to 5. Two fives let in two.' },
    { title: 'Moving', body: 'Throw both dice. Move one piece for each die, or one piece for the total. Pieces go around counterclockwise, then turn up their own red path. The centre has to be reached by exact count. If you can move, you must.' },
    { title: 'Capturing', body: 'Land on a cream space with a single enemy piece to send it back to its corner. It needs another five to come in again.' },
    { title: 'Safety spaces', body: 'Pieces on blue spaces cannot be captured, and nobody else may stop there while they stand on it. You may pass them. Nobody can follow you up your red path.' },
    { title: 'Blockades', body: 'Two of your pieces on one space of the track make a blockade. Nobody can land on it or pass it, not even you.' },
    { title: 'Doubles', body: 'Doubles give you another throw, as long as you could use both dice.' },
    ...(c.partners ? [{ title: 'Partners', body: 'With four players, those opposite each other are partners. Partners can make a blockade together and do not capture each other, but each moves only their own pieces. When one of them has everybody home, both win.' }] : []),
  ],
  defaultConfiguration: { pieces: 4, partners: false },
  configurationSchema: config,
  configurationFields: [
    { key: 'pieces', type: 'choice', label: 'Pieces each', help: 'Fewer pieces make a shorter game.', options: [{ value: 2, label: '2, quick' }, { value: 3, label: '3' }, { value: 4, label: '4, as in the rules' }] },
    { key: 'partners', type: 'boolean', label: 'Partners', help: 'With four players, those sitting opposite play together.' },
  ],
  artwork: { skin: 'marigold-road', planet: 'banded', landscape: 'mesas', primary: '#F0A11E', secondary: '#5B1F4A', accent: '#FBEBD2', sky: '#7A2A52', ground: '#C4502E' },

  createInitialState({ players, config, rng }) {
    const order = players.map((p) => p.id)
    const sides = seatsFor(order.length)
    return {
      ...seatsOf(players), config, side: Object.fromEntries(order.map((id, i) => [id, sides[i]!])), at: Object.fromEntries(order.map((id) => [id, Array<number>(config.pieces).fill(-1)])),
      phase: 'roll', turn: order[randomInt(rng, 0, order.length - 1)]!, dice: null, left: [], last: null, winner: null, turns: 0, captures: 0,
    }
  },
  getActivePlayers: (s) => (s.phase === 'done' || s.phase === 'stuck' || s.order.length < 2 ? [] : [s.turn]),
  getLegalActions: (s, id) => (s.order.length < 2 || s.turn !== id ? [] : s.phase === 'roll' ? [{ type: 'roll' }] : s.phase === 'move' ? moves(s) : []),
  validateAction(s, id, action) {
    return judge(this, s, id, action, () => (s.phase === 'roll' ? 'Throw the dice first.' : 'That piece cannot make that move.'))
  },
  applyAction(prev, id, a, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const who = s.names[id]!
    if (a.type === 'roll') {
      s.dice = [randomInt(rng, 1, 6), randomInt(rng, 1, 6)]
      s.left = [...s.dice]
      events.push({ kind: 'roll', playerId: id, text: \`\${who} threw \${s.dice[0]} and \${s.dice[1]}\` })
      after(s, events)
      return { state: s, events }
    }
    const from = s.at[id]![a.piece]!
    const to = target(s, id, a.piece, sum(a.use))!
    let sent: NonNullable<State['last']>['sent'] = null
    if (to <= LAST) {
      const there = standing(s, spaceOf(s.side[id]!, to)).find((x) => !friends(s, id, x.id))
      if (there) { sent = { playerId: there.id, piece: there.piece }; s.at[there.id]![there.piece] = -1; s.captures++ }
    }
    s.at[id]![a.piece] = to
    for (const d of a.use) s.left.splice(s.left.indexOf(d), 1)
    s.last = { playerId: id, piece: a.piece, from, to, sent }
    events.push({ kind: sent ? 'capture' : from < 0 ? 'place' : 'move', playerId: id, text: sent ? \`\${who} sent a piece of \${s.names[sent.playerId]} back\` : from < 0 ? \`\${who} brought in a piece\` : to === HOME ? \`\${who} has \${home(s, id)} of \${s.config.pieces} home\` : \`\${who} moved \${plural(sum(a.use), 'space')}\` })
    if (home(s, id) === s.config.pieces) { s.phase = 'done'; s.winner = id; events.push({ kind: 'match', playerId: id, text: \`\${who} has everybody home\` }) } else after(s, events)
    return { state: s, events }
  },
  getTimedStep: (s) => (s.phase === 'stuck' && s.order.length > 1 ? { afterMs: 2600, key: \`stuck-\${s.turns}-\${s.dice}-\${s.left.length}\` } : null),
  applyTimedStep(prev) { const s = structuredClone(prev); pass(s); return { state: s, events: [] } },
  getPublicState: (s): Public => {
    const most = Math.max(...s.order.map((id) => home(s, id)))
    return {
      config: s.config, order: s.order, side: s.side, at: s.at, phase: s.phase, turn: s.turn, dice: s.dice, left: s.left, last: s.last, winner: s.winner, turns: s.turns,
      tally: Object.fromEntries(s.order.map((id) => [id, \`\${home(s, id)} home\`])),
      progress: { label: 'Leader', text: \`\${most} of \${s.config.pieces} home\`, value: most / s.config.pieces },
    }
  },
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done' && s.order.length > 1) return null
    const mate = s.winner ? partnerOf(s, s.winner) : null
    const winners = s.order.length === 1 ? s.order : s.order.filter((id) => id === s.winner || id === mate)
    const steps = (id: string) => home(s, id) * 1000 + s.at[id]!.reduce((t, x) => t + x + 1, 0)
    return {
      outcome: 'win', winnerIds: winners, reason: s.order.length === 1 ? 'The others left' : mate ? 'The first partner has everybody home' : 'Everybody is home',
      ranking: rankBy(s.order, steps, (id) => \`\${home(s, id)} of \${s.config.pieces} home\`, winners).map((r) => ({ ...r, score: home(s, r.playerId) })),
      stats: [{ label: 'Turns', value: String(s.turns + 1) }, { label: 'Pieces sent back', value: String(s.captures) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    if (s.turn === id) pass(s)
    s.order = s.order.filter((x) => x !== id)
    s.at[id] = s.at[id]!.map((x) => (x === HOME ? x : -1))
    if (s.last?.playerId === id || s.last?.sent?.playerId === id) s.last = null
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};