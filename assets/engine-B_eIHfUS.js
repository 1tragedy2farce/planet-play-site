var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt } from '../../../shared/rng'
import { highestStarts, judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

/** Six arms of 14 holes make the gamepath. */
export const TRACK = 84
/** A marble's place is counted from its own Start: -1 is Base, 0 is Start, 84 to 87 are the four Home holes, 99 is the Center. */
export const BASE = -1
export const CENTER = 99
/** Star holes, counted from a player's own Start. The last one leads to that player's Home. */
export const STARS = [7, 21, 35, 49, 63, 77]
export const config = z.strictObject({ mode: z.enum(['single', 'partners', 'teams']), marbles: z.union([z.literal(4), z.literal(3), z.literal(2)]) })
export type Config = z.infer<typeof config>
export interface Way { marble: number; to: number; path: number[] }
export interface State extends Seats {
  config: Config
  arms: Record<string, number>
  /** Players with the same number win together. */
  team: Record<string, number>
  marbles: Record<string, number[]>
  /** Who rolls. */
  turn: string
  /** Who moves: a teammate, once all the roller's own marbles are home. */
  mover: string
  phase: 'choose' | 'roll' | 'move' | 'done'
  die: number | null
  rolls: number
  opening: { starter: string; total: number }
  last: { playerId: string; marble: number; path: number[]; text: string; n: number } | null
  aggravated: number
  shortcuts: number
  winners: string[]
}
export type Action = { type: 'roll' } | { type: 'for'; player: string } | { type: 'move'; marble: number; to: number }
export interface Public extends PanelInfo { config: Config; arms: State['arms']; team: State['team']; marbles: State['marbles']; turn: string; mover: string; phase: State['phase']; die: number | null; rolls: number; opening: State['opening']; last: State['last']; winners: string[] }

/** The hole on the shared gamepath, \`CENTER\`, or null in Base and Home. */
export const holeOf = (arm: number, at: number) => (at === CENTER ? CENTER : at < 0 || at >= TRACK ? null : (arm * 14 + at) % TRACK)
/** Every way to use a number. A path lists each hole that is counted, the last one is where the marble lands. */
export function ways(marbles: readonly number[], die: number): Way[] {
  const end = TRACK + 3
  const out: Way[] = []
  const add = (marble: number, path: number[]) => { if (!path.some((p) => marbles.includes(p)) && path.at(-1)! <= Math.max(end, CENTER) && !out.some((w) => w.marble === marble && w.to === path.at(-1))) out.push({ marble, to: path.at(-1)!, path }) }
  marbles.forEach((at, marble) => {
    if (at === BASE) { if ((die === 1 || die === 6) && marbles.indexOf(BASE) === marble) add(marble, [0]); return }
    if (at === CENTER) { if (die === 1) for (const s of STARS) add(marble, [s]); return }
    const along = (from: number, n: number) => Array.from({ length: n }, (_, i) => from + i + 1)
    if (at + die <= end) add(marble, along(at, die))
    if (STARS.includes(at + die - 1)) add(marble, [...along(at, die - 1), CENTER])
    if (STARS.includes(at)) for (let hops = 1; hops <= die && at + hops * 14 <= 77; hops++) add(marble, [...Array.from({ length: hops }, (_, i) => at + (i + 1) * 14), ...along(at + hops * 14, die - hops)])
  })
  return out
}
const inHome = (s: Pick<State, 'marbles'>, id: string) => s.marbles[id]!.filter((p) => p >= TRACK && p !== CENTER).length
const allHome = (s: Pick<State, 'marbles' | 'config'>, id: string) => inHome(s, id) === s.config.marbles
const mates = (s: State, id: string) => s.order.filter((o) => s.team[o] === s.team[id] && !allHome(s, o))
const steps = (s: State, id: string) => s.marbles[id]!.reduce((n, at) => n + (at === CENTER ? 60 : at + 1), 0)
/** Starts a turn: usually to roll for your own marbles, otherwise for a teammate. */
function begin(s: State, id: string) {
  s.turn = id
  const left = mates(s, id)
  s.mover = left.includes(id) ? id : left[0]!
  s.phase = left.includes(id) || left.length === 1 ? 'roll' : 'choose'
}
/** Which arm everybody sits at, so that two players or partners face each other. */
const SEATS: Record<number, number[]> = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5] }
export const modeFor = (c: Config, n: number): Config['mode'] => (c.mode === 'partners' && (n === 4 || n === 6) ? 'partners' : c.mode === 'teams' && n === 6 ? 'teams' : 'single')

export const engine: GameDefinition<State, Action, Config> = {
  id: 'drat',
  version: '1.0.0',
  title: 'Drat!',
  tagline: 'So close to home, and then this. Plays by the rules of Aggravation.',
  description: 'Roll your four marbles round the penny arcade’s finest table. Hop from star to star, dare the hole in the middle, and send everybody else’s marbles back to Base with one small, satisfying click.',
  galaxy: 'Family Games',
  solarSystem: 'Race Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 6,
  engineLimits: { min: 2, max: 6 },
  estimatedDuration: [25, 60],
  difficulty: 'easy',
  ageGuidance: '6+',
  mechanics: ['Race', 'Dice', 'Shortcuts'],
  tags: ['family', 'race', 'teams'],
  components: ['Gameboard with six arms', 'Die', '24 marbles'],
  objective: 'Move all your marbles around the board from Base to Home.',
  credits: 'Original edition with its own art and wording. Plays by the rules of Aggravation. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: \`Be the first to move all \${c.marbles} of your marbles around the board from Base to Home. \${c.mode === 'single' ? '' : 'Teammates win together, when all of their marbles are Home.'}\`.trim() },
    { title: 'Setup', body: 'Everybody has their marbles in their own Base. The highest roll goes first, then play passes to the left.' },
    { title: 'Starting a marble', body: 'You need a 1 or a 6 to move a marble from Base into your Start hole. It can go on from there on your next roll.' },
    { title: 'Moving', body: 'Roll the die and move one marble clockwise by that many holes, or start a new one. Every 6 gives you an extra turn.' },
    { title: 'Your own marbles', body: 'You cannot jump over or land on your own marbles. If one is in the way of the full count, choose another marble.' },
    { title: 'Aggravation', body: 'You may jump over other marbles. If you land on one by exact count, it goes back to its Base. That works everywhere except in Base and Home.' },
    { title: 'Star holes', body: 'If a marble stands in a Star hole, it may go from star to star on your next roll, one star for each count. Leave the stars wherever you like and use the rest of the count on the path.' },
    { title: 'The Center hole', body: 'From a Star hole, one more step leads into the Center, by exact count. The only way out is a 1, to any Star hole you like. It is quick, but nobody is safe there.' },
    { title: 'Home', body: 'Turn into your Home just before your own Start hole. You need the exact count, and you cannot jump your own marbles there either.' },
    ...(c.mode === 'partners' ? [{ title: 'Partners', body: 'With 4 or 6 players, partners sit opposite each other. You can send your partner back too! When all your marbles are Home, you go on rolling for your partner. With other numbers everybody plays alone.' }] : []),
    ...(c.mode === 'teams' ? [{ title: 'Teams', body: 'With 6 players, there are two teams of three, sitting in turn. When all your marbles are Home, say which teammate your roll is for before you roll. With other numbers everybody plays alone.' }] : []),
  ],
  defaultConfiguration: { mode: 'single', marbles: 4 },
  configurationSchema: config,
  configurationFields: [
    { key: 'mode', type: 'choice', label: 'Who plays with whom', help: 'Partners need 4 or 6 players, teams of three need 6.', options: [{ value: 'single', label: 'Everybody for themselves' }, { value: 'partners', label: 'Partners' }, { value: 'teams', label: 'Two teams of three' }] },
    { key: 'marbles', type: 'choice', label: 'Marbles each', help: 'Fewer marbles make a quicker game.', options: [{ value: 4, label: '4' }, { value: 3, label: '3' }, { value: 2, label: '2, quick' }] },
  ],
  artwork: { skin: 'drat', planet: 'banded', landscape: 'mesas', primary: '#C8432F', secondary: '#20505A', accent: '#F6E3B4', sky: '#E9A84C', ground: '#5A2A1E' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const n = seats.order.length
    const arms = SEATS[n]!
    const mode = modeFor(config, n)
    const opening = highestStarts(rng, seats.order, 1)
    return {
      ...seats, config, arms: Object.fromEntries(seats.order.map((id, i) => [id, arms[i]!])), team: Object.fromEntries(seats.order.map((id, i) => [id, mode === 'partners' ? i % (n / 2) : mode === 'teams' ? i % 2 : i])),
      marbles: Object.fromEntries(seats.order.map((id) => [id, Array.from({ length: config.marbles }, () => BASE)])), turn: opening.starter, mover: opening.starter, phase: 'roll', die: null, rolls: 0, opening, last: null, aggravated: 0, shortcuts: 0, winners: [],
    }
  },
  getActivePlayers: (s) => (s.phase === 'done' ? [] : [s.phase === 'move' ? s.mover : s.turn]),
  getLegalActions(s, id) {
    if (!this.getActivePlayers(s).includes(id)) return []
    if (s.phase === 'roll') return [{ type: 'roll' }]
    if (s.phase === 'choose') return mates(s, id).map((player) => ({ type: 'for', player }))
    return ways(s.marbles[id]!, s.die!).map(({ marble, to }) => ({ type: 'move', marble, to }))
  },
  validateAction(s, id, action) { return judge(this, s, id, action, (a) => (s.phase === 'roll' ? 'Roll the die first.' : s.phase === 'choose' ? 'Say who you roll for.' : a.type === 'roll' ? 'Move a marble first.' : \`That marble cannot go there with a \${s.die}.\`)) },
  applyAction(prev, id, a, rng) {
    const s = structuredClone(prev)
    const name = s.names[id]!
    const events: GameEvent[] = []
    if (a.type === 'for') { s.mover = a.player; s.phase = 'roll'; events.push({ kind: 'turn', playerId: id, text: \`\${name} rolls for \${s.names[a.player]}\` }); return { state: s, events } }
    const next = () => begin(s, s.die === 6 ? s.turn : nextAfter(s.order, s.turn))
    if (a.type === 'roll') {
      s.die = randomInt(rng, 1, 6)
      s.rolls++
      const can = ways(s.marbles[s.mover]!, s.die).length
      events.push({ kind: 'roll', playerId: id, text: \`\${name} rolls a \${s.die}\${can ? '' : s.die === 6 ? '. No marble can move, but it is another turn' : ', and no marble can move'}\` })
      s.last = { playerId: s.mover, marble: -1, path: [], text: events[0]!.text, n: s.rolls }
      if (can) s.phase = 'move'
      else next()
      return { state: s, events }
    }
    const from = s.marbles[id]![a.marble]!
    const way = ways(s.marbles[id]!, s.die!).find((w) => w.marble === a.marble && w.to === a.to)!
    s.marbles[id]![a.marble] = a.to
    const short = a.to === CENTER || from === CENTER || (STARS.includes(from) && way.path.some((p, i) => i === 0 && p === from + 14))
    if (short) s.shortcuts++
    const text = from === BASE ? \`\${name} starts a marble\` : a.to === CENTER ? \`\${name} drops into the Center\` : from === CENTER ? \`\${name} gets out of the Center\` : a.to >= TRACK && from < TRACK ? \`\${name} brings a marble Home\` : short ? \`\${name} hops along the stars\` : \`\${name} moves \${s.die}\`
    s.last = { playerId: id, marble: a.marble, path: [from, ...way.path], text, n: s.rolls }
    events.push({ kind: 'move', playerId: id, text })
    const hole = holeOf(s.arms[id]!, a.to)
    if (hole !== null) for (const o of s.order) if (o !== id) s.marbles[o]!.forEach((at, i) => { if (holeOf(s.arms[o]!, at) === hole) { s.marbles[o]![i] = BASE; s.aggravated++; events.push({ kind: 'capture', playerId: o, text: \`Drat! \${s.names[o]}’s marble goes back to Base\` }) } })
    if (!mates(s, id).length) {
      s.winners = s.order.filter((o) => s.team[o] === s.team[id])
      s.phase = 'done'
      events.push({ kind: 'win', playerId: id, text: \`\${s.winners.map((w) => s.names[w]).join(' and ')} \${s.winners.length > 1 ? 'have' : 'has'} every marble Home\` })
    } else next()
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, arms: s.arms, team: s.team, marbles: s.marbles, turn: s.turn, mover: s.mover, phase: s.phase, die: s.die, rolls: s.rolls, opening: s.opening, last: s.last, winners: s.winners,
    tally: Object.fromEntries(s.order.map((id) => [id, \`\${inHome(s, id)} of \${s.config.marbles} Home\`])),
  }),
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const score = (id: string) => inHome(s, id) * 1000 + steps(s, id)
    return {
      outcome: 'win', winnerIds: s.winners, reason: s.winners.every((w) => allHome(s, w)) ? 'All marbles Home' : 'The others left',
      ranking: rankBy(s.order, score, (id) => \`\${plural(inHome(s, id), 'marble')} Home\`, s.winners).map((r) => ({ ...r, score: inHome(s, r.playerId), rank: s.winners.includes(r.playerId) ? 1 : r.rank })),
      stats: [{ label: 'Rolls', value: String(s.rolls) }, { label: 'Marbles sent back', value: String(s.aggravated) }, { label: 'Shortcuts', value: String(s.shortcuts) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    const next = nextAfter(s.order, id)
    const mine = s.turn === id || s.mover === id
    s.order = s.order.filter((x) => x !== id)
    for (const o of [s.arms, s.marbles]) delete o[id]
    if (s.last?.playerId === id) s.last = null
    const teams = new Set(s.order.map((o) => s.team[o]))
    if (teams.size === 1) { s.winners = s.order; s.phase = 'done' }
    // A leaver's teammates may all be home already.
    else if (s.order.some((o) => !mates(s, o).length)) { const t = s.team[s.order.find((o) => !mates(s, o).length)!]; s.winners = s.order.filter((o) => s.team[o] === t); s.phase = 'done' }
    else if (mine) begin(s, s.turn === id ? next : s.turn)
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};