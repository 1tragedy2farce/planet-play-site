var e=`import { z } from 'zod'
import { matchesLegal, no, ok, plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, seededRng } from '../../../shared/rng'

export const liarsConfig = z.strictObject({
  startingDice: z.number().int().min(2).max(6),
  wildOnes: z.boolean(),
  spotOn: z.boolean(),
})
export type LiarsConfig = z.infer<typeof liarsConfig>

export interface Bid { playerId: string; count: number; face: number }
export interface Showdown {
  call: 'liar' | 'spot-on'
  callerId: string
  bid: Bid
  /** How many dice matched, wild ones included. */
  found: number
  /** Who pays or gains a die. */
  changedId: string
  change: -1 | 0 | 1
}
export interface LiarsState {
  config: LiarsConfig
  /** Everybody who started, in seating order. Players without dice stay here so the ranking is complete. */
  order: string[]
  names: Record<string, string>
  /** Secret until a showdown. */
  dice: Record<string, number[]>
  turn: string
  bid: Bid | null
  round: number
  phase: 'bid' | 'showdown' | 'done'
  showdown: Showdown | null
  /** Player ids in the order they went out. */
  out: string[]
  bids: number
  calls: number
  caught: number
  /** Secret: the source of the next roll, refreshed whenever a player calls. */
  seed: number
  walkover: boolean
}
export type LiarsAction = { type: 'bid'; count: number; face: number } | { type: 'liar' } | { type: 'spot-on' }

export interface LiarsPublic extends PanelInfo {
  config: LiarsConfig
  diceLeft: Record<string, number>
  totalDice: number
  turn: string
  bid: Bid | null
  round: number
  phase: LiarsState['phase']
  showdown: Showdown | null
  /** Everyone's dice, only while the cups are lifted. */
  revealed: Record<string, number[]> | null
}
export interface LiarsPrivate { dice: number[] }

const FACES = ['', 'one', 'two', 'three', 'four', 'five', 'six']
export const faceName = (face: number, count: number) => (count === 1 ? FACES[face]! : face === 6 ? 'sixes' : \`\${FACES[face]}s\`)
export const bidText = (b: { count: number; face: number }) => \`\${b.count} \${faceName(b.face, b.count)}\`
export const matches = (die: number, face: number, wildOnes: boolean) => die === face || (wildOnes && die === 1)
/** A raise is more dice of any face, or the same number of a higher face. */
export const raises = (bid: { count: number; face: number } | null, count: number, face: number) => !bid || count > bid.count || (count === bid.count && face > bid.face)

const living = (s: LiarsState) => s.order.filter((id) => s.dice[id]!.length > 0)
const total = (s: LiarsState) => s.order.reduce((n, id) => n + s.dice[id]!.length, 0)
const after = (s: LiarsState, id: string) => {
  const from = s.order.indexOf(id)
  for (let i = 1; i <= s.order.length; i++) {
    const next = s.order[(from + i) % s.order.length]!
    if (s.dice[next]!.length) return next
  }
  return id
}
function rollAll(s: LiarsState) {
  const rng = seededRng(s.seed)
  for (const id of s.order) s.dice[id] = s.dice[id]!.map(() => randomInt(rng, 1, 6))
  s.seed = Math.floor(rng.next() * 2 ** 32)
}
const freshSeed = (rng: { next(): number }) => Math.floor(rng.next() * 2 ** 32)

export const engine: GameDefinition<LiarsState, LiarsAction, LiarsConfig> = {
  id: 'liars-dice',
  version: '1.0.0',
  title: 'Liar’s Dice',
  tagline: 'Everyone has a cup. Somebody is lying.',
  description: 'Shake your dice, keep them under your cup and bid on what the whole table is hiding. Raise the bid, or call the last bidder a liar and lift the cups.',
  galaxy: 'Party Games',
  solarSystem: 'Dice Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 6,
  engineLimits: { min: 2, max: 6 },
  estimatedDuration: [10, 25],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Bluffing', 'Bidding', 'Hidden dice', 'Player elimination'],
  tags: ['party', 'family'],
  components: ['Dice', 'Dice cups'],
  objective: 'Be the last player with dice.',
  credits: 'Traditional dice game. Tavern artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Be the last player who still has dice.' },
    { title: 'Setup', body: \`Everyone starts with \${plural(c.startingDice, 'die', 'dice')} and a cup. At the start of each round all dice are rolled in secret. Only your own phone shows yours.\` },
    { title: 'Bidding', body: 'On your turn, bid how many dice of one face there are under all the cups together, such as "four fives". Each new bid must raise the last one: either more dice of any face, or the same number of a higher face.' },
    ...(c.wildOnes ? [{ title: 'Ones are wild', body: 'Every one counts as whatever face was bid.' }] : []),
    { title: 'Calling liar', body: 'Instead of raising, you can call the last bidder a liar. All cups are lifted and the matching dice counted. If there are at least as many as the bid, the bid was good and you lose a die. If there are fewer, the bidder loses a die.' },
    ...(c.spotOn ? [{ title: 'Calling spot on', body: \`You can instead claim that the last bid is exactly right. If it is, you win back one die, up to \${c.startingDice}. If it is not, you lose one.\` }] : []),
    { title: 'The next round', body: 'Whoever lost or won back a die bids first in the next round. If that player is out, the player to their left starts.' },
    { title: 'Winning', body: 'A player with no dice is out. The last player with dice wins.' },
  ],
  defaultConfiguration: { startingDice: 5, wildOnes: true, spotOn: false },
  configurationSchema: liarsConfig,
  configurationFields: [
    { key: 'startingDice', type: 'integer', label: 'Dice each', help: 'Fewer dice make a shorter game.', min: 2, max: 6 },
    { key: 'wildOnes', type: 'boolean', label: 'Wild ones', help: 'Ones count as any face.' },
    { key: 'spotOn', type: 'boolean', label: 'Spot on', help: 'Players may claim that a bid is exactly right to win back a die.' },
  ],
  artwork: { skin: 'liars-dice', planet: 'banded', landscape: 'mesas', primary: '#D9A441', secondary: '#8E2F2B', accent: '#F3E3BD', sky: '#24140D', ground: '#5A3218' },

  createInitialState({ players, config, rng }) {
    const s: LiarsState = {
      config, order: players.map((p) => p.id), names: Object.fromEntries(players.map((p) => [p.id, p.name])),
      dice: Object.fromEntries(players.map((p) => [p.id, Array<number>(config.startingDice).fill(1)])),
      turn: players[0]!.id, bid: null, round: 1, phase: 'bid', showdown: null, out: [], bids: 0, calls: 0, caught: 0, seed: freshSeed(rng), walkover: false,
    }
    rollAll(s)
    return s
  },
  getActivePlayers: (s) => (s.phase === 'bid' ? [s.turn] : []),
  getLegalActions(s, id) {
    if (s.phase !== 'bid' || s.turn !== id) return []
    const out: LiarsAction[] = s.bid ? [{ type: 'liar' }, ...(s.config.spotOn ? [{ type: 'spot-on' } as const] : [])] : []
    for (let count = s.bid?.count ?? 1; count <= total(s); count++)
      for (let face = 1; face <= 6; face++) if (raises(s.bid, count, face)) out.push({ type: 'bid', count, face })
    return out
  },
  validateAction(s, id, action) {
    if (s.phase === 'done') return no('This game is over.')
    if (!s.order.includes(id)) return no('You are not playing in this game.')
    if (!s.dice[id]!.length) return no('You are out of dice.')
    if (s.phase === 'showdown') return no('The cups are up. The next round starts in a moment.')
    if (s.turn !== id) return no(\`It is \${s.names[s.turn]}'s turn.\`)
    if (matchesLegal(this.getLegalActions(s, id), action)) return ok
    const a = (action ?? {}) as { type?: unknown; count?: unknown }
    if (a.type === 'liar' || a.type === 'spot-on') return no(s.bid ? 'That call is not used in this game.' : 'Nobody has bid yet, so there is nothing to call.')
    if (a.type === 'bid' && typeof a.count === 'number' && a.count > total(s)) return no(\`There are only \${total(s)} dice on the table.\`)
    if (a.type === 'bid' && s.bid) return no(\`That does not raise \${bidText(s.bid)}.\`)
    return no('That is not a move in this game.')
  },
  applyAction(prev, id, action, rng) {
    const s = structuredClone(prev)
    const me = s.names[id]!
    if (action.type === 'bid') {
      s.bid = { playerId: id, count: action.count, face: action.face }
      s.bids++
      s.turn = after(s, id)
      return { state: s, events: [{ kind: 'place', playerId: id, text: \`\${me} bid \${bidText(action)}\` }] }
    }
    const bid = s.bid!
    const found = Object.values(s.dice).flat().filter((d) => matches(d, bid.face, s.config.wildOnes)).length
    const bidder = s.names[bid.playerId]!
    s.calls++
    let changedId = id
    let change: -1 | 0 | 1 = -1
    const events: GameEvent[] = []
    if (action.type === 'liar') {
      const lie = found < bid.count
      if (lie) { changedId = bid.playerId; s.caught++ }
      events.push({ kind: 'flip', playerId: id, text: \`\${me} called \${bidder} a liar\` }, { kind: 'capture', playerId: changedId, text: \`\${found} found. \${s.names[changedId]} loses a die\` })
    } else {
      const exact = found === bid.count
      if (exact) change = s.dice[id]!.length < s.config.startingDice ? 1 : 0
      events.push({ kind: 'flip', playerId: id, text: \`\${me} called spot on\` }, { kind: exact ? 'match' : 'capture', playerId: id, text: \`\${found} found. \${me} \${change === 1 ? 'wins back a die' : exact ? 'was right' : 'loses a die'}\` })
    }
    s.showdown = { call: action.type, callerId: id, bid, found, changedId, change }
    s.phase = 'showdown'
    s.seed = freshSeed(rng)
    return { state: s, events }
  },
  getTimedStep: (s) => (s.phase === 'showdown' ? { afterMs: 7500, key: \`showdown-\${s.round}\` } : null),
  applyTimedStep(prev) {
    const s = structuredClone(prev)
    const { changedId, change } = s.showdown!
    const events: GameEvent[] = []
    // The player may have left while the cups were up.
    if (s.order.includes(changedId) && s.dice[changedId]!.length) {
      if (change === -1) s.dice[changedId]!.pop()
      if (change === 1) s.dice[changedId]!.push(1)
      if (!s.dice[changedId]!.length) {
        s.out.push(changedId)
        events.push({ kind: 'miss', playerId: changedId, text: \`\${s.names[changedId]} is out of dice\` })
      }
    }
    return newRound(s, s.order.includes(changedId) ? changedId : s.turn, events)
  },
  getPublicState(s): LiarsPublic {
    const left = Object.fromEntries(s.order.map((id) => [id, s.dice[id]!.length]))
    return {
      config: s.config, order: s.order, diceLeft: left, totalDice: total(s), turn: s.turn, bid: s.bid, round: s.round, phase: s.phase, showdown: s.showdown,
      revealed: s.phase === 'bid' ? null : s.dice,
      tally: Object.fromEntries(s.order.map((id) => [id, left[id] ? plural(left[id], 'die', 'dice') : 'Out'])),
    }
  },
  getPlayerState: (s, id): LiarsPrivate => ({ dice: s.dice[id] ?? [] }),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const winner = living(s)[0]!
    const places = [winner, ...[...s.out].reverse().filter((id) => s.order.includes(id))]
    return {
      outcome: 'win', winnerIds: [winner],
      reason: s.walkover ? 'Everyone else left the table' : \`Last one with dice, \${s.dice[winner]!.length} left\`,
      ranking: places.map((playerId, i) => ({ playerId, rank: i + 1, score: s.dice[playerId]!.length, detail: plural(s.dice[playerId]!.length, 'die', 'dice') })),
      stats: [{ label: 'Rounds', value: String(s.round) }, { label: 'Bids', value: String(s.bids) }, { label: 'Lies caught', value: String(s.caught) }],
    }
  },
  serializeState: (s) => JSON.stringify(s),
  restoreState: (d) => JSON.parse(d) as LiarsState,
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    const next = after(s, id)
    const playing = s.dice[id]!.length > 0
    s.order = s.order.filter((x) => x !== id)
    s.out = s.out.filter((x) => x !== id)
    delete s.dice[id]
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    if (living(s).length === 1) {
      s.phase = 'done'
      s.walkover = true
      return { state: s, events }
    }
    if (s.turn === id) s.turn = next
    // Their dice are gone, so a bid made while they were there is no longer fair.
    if (playing && s.phase === 'bid') return newRound(s, s.turn, events)
    return { state: s, events }
  },
}

function newRound(s: LiarsState, starter: string, events: GameEvent[]) {
  s.bid = null
  s.showdown = null
  if (living(s).length === 1) {
    s.phase = 'done'
    return { state: s, events }
  }
  s.phase = 'bid'
  s.round++
  s.turn = s.dice[starter]!.length ? starter : after(s, starter)
  rollAll(s)
  events.push({ kind: 'roll', text: \`Round \${s.round}. \${s.names[s.turn]} bids first\` })
  return { state: s, events }
}
`;export{e as default};