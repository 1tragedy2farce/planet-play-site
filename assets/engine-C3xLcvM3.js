var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt } from '../../../shared/rng'
import { highestStarts, judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

export const config = z.strictObject({ goal: z.union([z.literal(2), z.literal(3)]) })
export type Config = z.infer<typeof config>
/** Spaces in each column, the number at the top included. */
export const HEIGHT: Record<number, number> = { 2: 3, 3: 5, 4: 7, 5: 9, 6: 11, 7: 13, 8: 11, 9: 9, 10: 7, 11: 5, 12: 3 }
export const COLUMNS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
export const MARKERS = 3
export interface State extends Seats {
  config: Config
  /** How high every player's square is in each column. */
  squares: Record<string, Record<number, number>>
  won: Record<number, string>
  /** This turn's markers and how high they are. */
  markers: Record<number, number>
  phase: 'start' | 'pick' | 'choose' | 'blown' | 'done'
  turn: string
  dice: number[]
  rolls: number
  turns: number
  longest: number
  blown: number
  last: { playerId: string; how: 'blown' | 'stopped'; cols: number[] } | null
}
/** The two numbers made, or just one of them if there is no marker for both. \`split\` says which die goes with the first. */
export type Action = { type: 'roll' } | { type: 'pick'; split: number; cols: number[] } | { type: 'stop' }
export interface Public extends PanelInfo { config: Config; squares: State['squares']; won: State['won']; markers: State['markers']; phase: State['phase']; turn: string; dice: number[]; rolls: number; turns: number; last: State['last'] }

export const pairOf = (dice: readonly number[], split: number): [number, number] => { const a = dice[0]! + dice[split]!; return [a, dice.reduce((x, y) => x + y, 0) - a] }
type Spot = Pick<State, 'squares' | 'won' | 'markers' | 'turn'>
/** Moves a marker up a column, or places one. Null if that is not possible. */
export function climb(s: Spot, col: number): Record<number, number> | null {
  if (s.won[col]) return null
  const at = s.markers[col]
  if (at === undefined && Object.keys(s.markers).length >= MARKERS) return null
  const to = (at ?? s.squares[s.turn]?.[col] ?? 0) + 1
  return to > HEIGHT[col]! ? null : { ...s.markers, [col]: to }
}
/** What a split allows: both numbers if possible, else either one. */
export function options(s: Spot, dice: readonly number[]): { split: number; cols: number[] }[] {
  const seen = new Set<string>()
  return [1, 2, 3].flatMap((split) => {
    const [a, b] = pairOf(dice, split)
    const key = [a, b].sort((x, y) => x - y).join()
    if (seen.has(key)) return []
    seen.add(key)
    const one = climb(s, a)
    if (one && climb({ ...s, markers: one }, b)) return [{ split, cols: [a, b] }]
    return [...new Set([a, b])].flatMap((c) => (climb(s, c) ? [{ split, cols: [c] }] : []))
  })
}
const owned = (s: Pick<State, 'won'>, id: string) => Object.values(s.won).filter((x) => x === id).length
const steps = (s: State, id: string) => Object.entries(s.squares[id]!).reduce((t, [c, h]) => t + h / HEIGHT[Number(c)]!, 0)

export const engine: GameDefinition<State, Action, Config> = {
  id: 'summit-fever',
  version: '1.0.0',
  title: 'Summit Fever',
  tagline: 'One more pitch before dark? Plays by the rules of Can’t Stop.',
  description: 'Four dice, eleven routes and a mountain that forgives nothing. Climb as long as you dare, then make camp. Slip, and everything since your last camp is lost.',
  galaxy: 'The Classics',
  solarSystem: 'Dice Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [20, 35],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Dice', 'Push your luck', 'Racing'],
  tags: ['family', 'dice'],
  components: ['Board with 11 columns', '3 markers', '4 dice', 'Coloured squares'],
  objective: 'Be first to reach the top of three columns.',
  credits: 'Played to the rules of Can’t Stop (Parker Brothers, 1980). Mountain poster artwork made for Planet Play. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: \`Be the first to win \${c.goal === 3 ? 'three' : 'two'} columns by reaching the number at the top.\` },
    { title: 'Your turn', body: 'Roll all four dice and split them into two pairs. Each pair adds up to a number, and that is the column you climb in.' },
    { title: 'Markers', body: 'There are three markers. In a new column, place one on the space above your own square, or on the bottom space if you have none there. In a column that has a marker, move it up one space. If both numbers are the same, go up two.' },
    { title: 'You must climb', body: 'If you can use both numbers, you must. If there is only one marker left for two new columns, choose one of them.' },
    { title: 'Roll or stop', body: 'After climbing you may roll again or stop. When you stop, your squares move up to the markers and stay there.' },
    { title: 'Blowing it', body: 'If a roll does not let you place or move any marker, you have blown it. The markers come off and your turn is over. Squares from earlier turns stay.' },
    { title: 'Winning a column', body: 'Stop with a marker on the number at the top and the column is yours. The others take their squares out of it, and nobody can use it again. A marker at the top is not safe until you stop.' },
    { title: 'First player', body: 'Everyone throws two dice. The highest total goes first.' },
  ],
  defaultConfiguration: { goal: 3 },
  configurationSchema: config,
  configurationFields: [{ key: 'goal', type: 'choice', label: 'Columns to win', help: 'The rulebook asks for three.', options: [{ value: 2, label: '2, quick' }, { value: 3, label: '3' }] }],
  artwork: { skin: 'summit-fever', planet: 'banded', landscape: 'mesas', primary: '#F2682C', secondary: '#1D3A4C', accent: '#FBE9C8', sky: '#F4A94E', ground: '#24506A' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    return { ...seats, config, squares: Object.fromEntries(seats.order.map((id) => [id, {}])), won: {}, markers: {}, phase: 'start', turn: highestStarts(rng, seats.order, 2).starter, dice: [], rolls: 0, turns: 0, longest: 0, blown: 0, last: null }
  },
  getActivePlayers: (s) => (s.phase === 'done' || s.phase === 'blown' || s.order.length < 2 ? [] : [s.turn]),
  getLegalActions(s, id) {
    if (!this.getActivePlayers(s).includes(id)) return []
    if (s.phase === 'pick') return options(s, s.dice).map((o) => ({ type: 'pick', ...o }))
    return [{ type: 'roll' }, ...(s.phase === 'choose' ? [{ type: 'stop' } as const] : [])]
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, () => (s.phase === 'pick' ? 'The dice do not allow that. If you can use both numbers, you must.' : s.phase === 'start' ? 'Roll the dice first.' : 'Roll again or stop.'))
  },
  applyAction(prev, id, a, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const who = s.names[id]!
    if (a.type === 'roll') {
      s.dice = [1, 2, 3, 4].map(() => randomInt(rng, 1, 6))
      s.rolls++
      s.last = null
      events.push({ kind: 'roll', playerId: id, text: \`\${who} rolled \${s.dice.join(', ')}\` })
      if (options(s, s.dice).length) s.phase = 'pick'
      else { s.phase = 'blown'; s.blown++; s.last = { playerId: id, how: 'blown', cols: Object.keys(s.markers).map(Number) }; events.push({ kind: 'alert', playerId: id, text: \`\${who} has blown it\` }) }
    } else if (a.type === 'pick') {
      for (const c of a.cols) s.markers = climb(s, c)!
      s.phase = 'choose'
      events.push({ kind: 'move', playerId: id, text: \`\${who} climbs in \${a.cols[0] === a.cols[1] ? \`\${a.cols[0]} twice\` : a.cols.join(' and ')}\` })
    } else {
      const cols = Object.keys(s.markers).map(Number)
      for (const c of cols) {
        s.squares[id]![c] = s.markers[c]!
        if (s.markers[c] !== HEIGHT[c]) continue
        s.won[c] = id
        for (const o of Object.keys(s.squares)) if (o !== id) delete s.squares[o]![c]
        events.push({ kind: 'crown', playerId: id, text: \`\${who} wins column \${c}\` })
      }
      s.longest = Math.max(s.longest, s.rolls)
      s.last = { playerId: id, how: 'stopped', cols }
      if (!events.length) events.push({ kind: 'place', playerId: id, text: \`\${who} stops after \${plural(s.rolls, 'roll')}\` })
      if (owned(s, id) >= s.config.goal) { s.phase = 'done'; s.markers = {} } else next(s)
    }
    return { state: s, events }
  },
  getTimedStep: (s) => (s.phase === 'blown' && s.order.length > 1 ? { afterMs: 3200, key: \`blown-\${s.turns}\` } : null),
  applyTimedStep(prev) { const s = structuredClone(prev); next(s); return { state: s, events: [] } },
  getPublicState: (s): Public => {
    const top = Math.max(0, ...s.order.map((id) => owned(s, id)))
    return {
      config: s.config, order: s.order, squares: s.squares, won: s.won, markers: s.markers, phase: s.phase, turn: s.turn, dice: s.dice, rolls: s.rolls, turns: s.turns, last: s.last,
      tally: Object.fromEntries(s.order.map((id) => [id, \`\${owned(s, id)} of \${s.config.goal}\`])),
      progress: { label: 'Leader', text: \`\${top} of \${plural(s.config.goal, 'column')}\`, value: top / s.config.goal },
    }
  },
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done' && s.order.length > 1) return null
    const winners = [s.order.length === 1 ? s.order[0]! : s.turn]
    return {
      outcome: 'win', winnerIds: winners, reason: s.order.length === 1 ? 'The others left' : \`First to win \${s.config.goal} columns\`,
      ranking: rankBy(s.order, (id) => owned(s, id) * 100 + steps(s, id), (id) => plural(owned(s, id), 'column'), winners).map((r) => ({ ...r, score: owned(s, r.playerId) })),
      stats: [{ label: 'Turns', value: String(s.turns + 1) }, { label: 'Longest run', value: plural(s.longest, 'roll') }, { label: 'Turns blown', value: String(s.blown) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    if (s.turn === id) next(s)
    s.order = s.order.filter((x) => x !== id)
    // Columns they won stay won. Their other squares go back in the box.
    s.squares[id] = Object.fromEntries(Object.entries(s.squares[id]!).filter(([c]) => s.won[Number(c)] === id))
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
function next(s: State) { Object.assign(s, { markers: {}, dice: [], rolls: 0, phase: 'start', turn: nextAfter(s.order, s.turn), turns: s.turns + 1 }) }
`;export{e as default};