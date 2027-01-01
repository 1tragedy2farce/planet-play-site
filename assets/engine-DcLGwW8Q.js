var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { judge, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

export const config = z.strictObject({ stones: z.union([z.literal(3), z.literal(4), z.literal(5), z.literal(6)]), rest: z.enum(['finisher', 'owner']) })
export type Config = z.infer<typeof config>
export type Side = 0 | 1
/** Pits 0 to 5 and cala 6 belong to the first player, 7 to 12 and 13 to the second. Sowing goes up through the numbers. */
export const CALA = [6, 13] as const
export const pitsOf = (side: Side) => Array.from({ length: 6 }, (_, i) => side * 7 + i)
export const opposite = (pit: number) => 12 - pit
export interface State extends Seats {
  config: Config
  sides: [string, string]
  pits: number[]
  turn: Side
  last: { from: number; n: number; path: number[]; took: { pit: number; n: number } | null; again: boolean; swept: { to: Side; n: number } | null; before: number[] } | null
  moves: number
  best: number
  over: boolean
}
export type Action = { type: 'sow'; pit: number }
export interface Public extends PanelInfo { config: Config; sides: [string, string]; pits: number[]; turn: Side; last: State['last']; moves: number; over: boolean }

/** Where the stones of a pit go, one each. The opponent's cala is passed over. */
export function sow(pits: readonly number[], side: Side, from: number): number[] {
  const path: number[] = []
  for (let at = from; path.length < pits[from]!;) { at = (at + 1) % 14; if (at !== CALA[1 - side]) path.push(at) }
  return path
}
const empty = (pits: readonly number[], side: Side) => pitsOf(side).every((p) => !pits[p])
const total = (s: State) => 12 * s.config.stones

export const engine: GameDefinition<State, Action, Config> = {
  id: 'mancala',
  version: '1.0.0',
  title: 'Mancala',
  tagline: 'Scoop, sow and count your stones.',
  description: 'One of the oldest games there is. Scoop up a pit of stones, sow them around the board one by one, and land in just the right place to go again or empty your rival’s pit.',
  galaxy: 'The Classics',
  solarSystem: 'Strategy Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 2,
  engineLimits: { min: 2, max: 2 },
  estimatedDuration: [5, 15],
  difficulty: 'easy',
  ageGuidance: '6+',
  mechanics: ['Strategy', 'Sowing', 'Capturing'],
  tags: ['two-player', 'family', 'traditional'],
  components: ['Board with 12 pits and 2 calas', '48 stones'],
  objective: 'Have the most stones in your cala when one side is empty.',
  credits: 'A traditional game, in the form often called Kalaha. Mud cloth and carved wood artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Collect more stones in your cala than your opponent. Your cala is the big pit to the right of your six small ones.' },
    { title: 'Setup', body: \`Every small pit starts with \${plural(c.stones, 'stone')}. The colours do not matter.\` },
    { title: 'Sowing', body: 'Pick up all the stones from one of your six pits. Drop them one by one in the next pits to the right, going around the board. Drop one in your own cala when you pass it, and carry on into your opponent’s pits. Skip your opponent’s cala.' },
    { title: 'Go again', body: 'If your last stone lands in your own cala, you get another turn.' },
    { title: 'Capturing', body: 'If your last stone lands in an empty pit on your own side, you capture all the stones in the pit straight across from it. They go into your cala together with the stone that captured them. If the pit across is empty, nothing happens.' },
    { title: 'The end', body: \`The game is over when all six pits on one side are empty. \${c.rest === 'finisher' ? 'The player whose pits are empty also gets all the stones left on the other side.' : 'The other player keeps the stones left on their own side.'} The most stones wins.\` },
  ],
  defaultConfiguration: { stones: 4, rest: 'finisher' },
  configurationSchema: config,
  configurationFields: [
    { key: 'stones', type: 'choice', label: 'Stones in each pit', help: 'The usual number is 4. More stones make a longer game.', options: [3, 4, 5, 6].map((v) => ({ value: v, label: String(v) })) },
    { key: 'rest', type: 'choice', label: 'Stones left at the end', help: 'Rule sheets differ on who gets them.', options: [{ value: 'finisher', label: 'To the player who emptied their side' }, { value: 'owner', label: 'To the player whose side they are on' }] },
  ],
  artwork: { skin: 'mancala', planet: 'banded', landscape: 'mesas', primary: '#D9822B', secondary: '#2A1B14', accent: '#F3E5C8', sky: '#1F2E52', ground: '#8A4B24' },

  createInitialState({ players, config }) {
    return { ...seatsOf(players), config, sides: [players[0]!.id, players[1]!.id], pits: Array.from({ length: 14 }, (_, i) => (i % 7 === 6 ? 0 : config.stones)), turn: 0, last: null, moves: 0, best: 0, over: false }
  },
  getActivePlayers: (s) => (s.over || s.order.length < 2 ? [] : [s.sides[s.turn]]),
  getLegalActions: (s, id) => (s.over || s.order.length < 2 || s.sides[s.turn] !== id ? [] : pitsOf(s.turn).flatMap((pit) => (s.pits[pit] ? [{ type: 'sow', pit }] : []))),
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => (typeof a.pit === 'number' && pitsOf(s.turn).includes(a.pit) ? 'That pit is empty.' : 'Choose one of your own six pits.'))
  },
  applyAction(prev, id, { pit }) {
    const s = structuredClone(prev)
    const side = s.turn
    const own = CALA[side]
    const path = sow(s.pits, side, pit)
    const last: NonNullable<State['last']> = { from: pit, n: s.pits[pit]!, path, took: null, again: false, swept: null, before: [...s.pits] }
    const events: GameEvent[] = [{ kind: 'move', playerId: id, text: \`\${s.names[id]} sowed \${plural(last.n, 'stone')}\` }]
    s.pits[pit] = 0
    for (const p of path) s.pits[p]!++
    const end = path.at(-1)!
    if (end === own) last.again = true
    else if (pitsOf(side).includes(end) && s.pits[end] === 1 && s.pits[opposite(end)]) {
      const n = s.pits[opposite(end)]!
      last.took = { pit: end, n: n + 1 }
      s.pits[own]! += n + 1
      s.pits[opposite(end)] = 0; s.pits[end] = 0
      s.best = Math.max(s.best, n + 1)
      events.push({ kind: 'capture', playerId: id, text: \`\${s.names[id]} captured \${plural(n, 'stone')}\` })
    }
    const done = ([side, 1 - side] as Side[]).find((x) => empty(s.pits, x))
    if (done !== undefined) {
      const other = (1 - done) as Side
      const n = pitsOf(other).reduce((t, p) => t + s.pits[p]!, 0)
      for (const p of pitsOf(other)) s.pits[p] = 0
      const to = s.config.rest === 'finisher' ? done : other
      s.pits[CALA[to]]! += n
      last.swept = { to, n }
      last.again = false
      s.over = true
      events.push({ kind: 'match', playerId: s.sides[to], text: n ? \`\${s.names[s.sides[to]]} gets the last \${plural(n, 'stone')}\` : 'All the pits are empty' })
    } else if (last.again) events.push({ kind: 'bonus', playerId: id, text: \`\${s.names[id]} goes again\` })
    else s.turn = (1 - side) as Side
    s.last = last
    s.moves++
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, sides: s.sides, pits: s.pits, turn: s.turn, last: s.last, moves: s.moves, over: s.over,
    tally: Object.fromEntries(s.order.map((id) => [id, plural(s.pits[CALA[s.sides.indexOf(id) as Side]]!, 'stone')])),
    progress: { label: 'Collected', text: \`\${s.pits[6]! + s.pits[13]!} of \${total(s)}\`, value: (s.pits[6]! + s.pits[13]!) / total(s) },
  }),
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (!s.over && s.order.length > 1) return null
    const got = (id: string) => s.pits[CALA[s.sides.indexOf(id) as Side]]!
    const best = Math.max(...s.order.map(got))
    const winners = s.order.filter((id) => got(id) === best)
    const gap = Math.abs(s.pits[6]! - s.pits[13]!)
    return {
      outcome: winners.length === 1 ? 'win' : 'draw', winnerIds: winners.length === 1 ? winners : [],
      reason: s.order.length === 1 ? 'The other player left' : gap ? \`Won by \${plural(gap, 'stone')}\` : 'The same number of stones each',
      ranking: rankBy(s.order, got, (id) => plural(got(id), 'stone')),
      stats: [{ label: 'Turns', value: String(s.moves) }, { label: 'Biggest capture', value: String(s.best) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.over) return { state: s, events: [] }
    s.order = s.order.filter((x) => x !== id)
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};