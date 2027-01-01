var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt } from '../../../shared/rng'
import { highestStarts, judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

/** 28 spaces round the track, with the four Start spaces 7 apart. */
export const TRACK = 28
/** A peg's place is counted from its own Start: -1 is Home, 0 is Start, 28 to 31 are the four Finish spaces. */
export const HOME = -1
export const END = 31
export const config = z.strictObject({ playOn: z.boolean(), easyStart: z.boolean() })
export type Config = z.infer<typeof config>
export interface State extends Seats {
  config: Config
  sides: Record<string, number>
  pegs: Record<string, number[]>
  turn: string
  phase: 'pop' | 'move' | 'done'
  die: number | null
  pops: number
  opening: { starter: string; total: number }
  last: { playerId: string; note: string; die: number; n: number } | null
  /** Players with all four pegs in Finish, in the order they got there. */
  finished: string[]
  sentHome: number
  walkover: boolean
}
export type Action = { type: 'pop' } | { type: 'move'; peg: number }
export interface Public extends PanelInfo { config: Config; sides: Record<string, number>; pegs: Record<string, number[]>; turn: string; phase: State['phase']; die: number | null; pops: number; opening: State['opening']; last: State['last']; finished: string[] }

/** The space on the shared track, or null in Home and Finish. */
export const spaceOf = (side: number, at: number) => (at < 0 || at >= TRACK ? null : (side * 7 + at) % TRACK)
const done = (s: Pick<State, 'pegs'>, id: string) => s.pegs[id]!.filter((p) => p >= TRACK).length
/** Pegs that can use this number. Pegs in Home are alike, so only the first is offered. */
export function movable(s: Pick<State, 'pegs' | 'config'>, id: string, die: number): number[] {
  const mine = s.pegs[id]!
  return mine.flatMap((at, i) => {
    if (at === HOME) return (die === 6 || (s.config.easyStart && die === 1)) && mine.indexOf(HOME) === i && !mine.includes(0) ? [i] : []
    const to = at + die
    return to <= END && !mine.includes(to) ? [i] : []
  })
}
const steps = (s: State, id: string) => s.pegs[id]!.reduce((n, at) => n + at + 1, 0)

export const engine: GameDefinition<State, Action, Config> = {
  id: 'fizz-pop',
  version: '1.0.0',
  title: 'Fizz Pop',
  tagline: 'Pop the bubble, race the counter. Plays by the rules of Trouble.',
  description: 'Press the bubble to pop the die and race four pegs round the soda fountain. Land on a rival and they fizz all the way back home.',
  galaxy: 'Family Games',
  solarSystem: 'Race Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [20, 45],
  difficulty: 'easy',
  ageGuidance: '5+',
  mechanics: ['Race', 'Dice', 'Bumping'],
  tags: ['family', 'kids', 'race'],
  components: ['Track of 28 spaces', 'Pop-up die', '16 pegs'],
  objective: 'Be first to bring all four of your pegs into your Finish line.',
  credits: 'Played to the rules of Trouble (1986, 1993). Soda fountain artwork made for Planet Play. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'Be first to move all four of your pegs once around the board and into your Finish line.' },
    { title: 'Who starts', body: 'Everyone pops the die once. The highest number goes first, then play passes to the left.' },
    { title: 'Your turn', body: 'Pop the die, then move one peg that many spaces clockwise if you can.' },
    { title: 'Getting out', body: \`You need a 6\${c.easyStart ? ' or a 1' : ''} to move a peg from Home to your Start space. If your own peg is still on Start, you must use the number on a peg that is already on the track.\` },
    { title: 'Sixes', body: 'Every 6 gives you another pop and another move.' },
    { title: 'Counting', body: 'Count every space, whether it is empty or not. You may pass any peg, but you cannot land on your own.' },
    { title: 'Sending pegs home', body: 'Land on a rival’s peg and it goes back to its Home to start again. This works on Start spaces too.' },
    { title: 'Finish line', body: 'After one lap a peg turns into your own Finish line, where it is safe. You need the exact number to get in and to move up inside it.' },
    { title: 'Winning', body: \`The first player with all four pegs in Finish wins.\${c.playOn ? ' The others play on for second and third place.' : ''}\` },
  ],
  defaultConfiguration: { playOn: true, easyStart: false },
  configurationSchema: config,
  configurationFields: [
    { key: 'playOn', type: 'boolean', label: 'Play for second and third', help: 'Keep going after somebody wins, until only one player is left.' },
    { key: 'easyStart', type: 'boolean', label: 'A 1 also starts a peg', help: 'House rule for a quicker game.' },
  ],
  artwork: { skin: 'fizz-pop', planet: 'banded', landscape: 'mesas', primary: '#FF7A59', secondary: '#2AA7A0', accent: '#FFE9D2', sky: '#14343A', ground: '#8B2E3C' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const spots = players.length === 2 ? [0, 2] : [0, 1, 2, 3]
    const opening = highestStarts(rng, seats.order, 1)
    return {
      ...seats, config, sides: Object.fromEntries(seats.order.map((id, i) => [id, spots[i]!])), pegs: Object.fromEntries(seats.order.map((id) => [id, [HOME, HOME, HOME, HOME]])),
      turn: opening.starter, phase: 'pop', die: null, pops: 0, opening, last: null, finished: [], sentHome: 0, walkover: false,
    }
  },
  getActivePlayers: (s) => (s.phase === 'done' ? [] : [s.turn]),
  getLegalActions: (s, id) => (s.phase === 'done' || s.turn !== id ? [] : s.phase === 'pop' ? [{ type: 'pop' }] : movable(s, id, s.die!).map((peg) => ({ type: 'move', peg }))),
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => (s.phase === 'pop' ? 'Pop the die first.' : a.type === 'pop' ? 'Move a peg first.' : \`That peg cannot move \${s.die}.\`))
  },
  applyAction(prev, id, action, rng) {
    const s = structuredClone(prev)
    const me = s.names[id]!
    const events: GameEvent[] = []
    const say = (kind: string, text: string) => { s.last = { playerId: id, note: text, die: s.die!, n: s.pops }; events.push({ kind, playerId: id, text }) }
    const next = () => {
      s.phase = 'pop'
      const can = (x: string) => !s.finished.includes(x)
      if (s.die !== 6 || !can(id)) s.turn = nextAfter(s.order, id, can)
    }
    if (action.type === 'pop') {
      s.die = randomInt(rng, 1, 6)
      s.pops++
      if (movable(s, id, s.die).length) { say('roll', \`\${me} popped a \${s.die}\`); s.phase = 'move' }
      else { say('roll', \`\${me} popped a \${s.die} and cannot move\${s.die === 6 ? ', but goes again' : ''}\`); next() }
      return { state: s, events }
    }
    const from = s.pegs[id]![action.peg]!
    const to = from === HOME ? 0 : from + s.die!
    s.pegs[id]![action.peg] = to
    say('move', from === HOME ? \`\${me} brought a peg out\` : to >= TRACK && from < TRACK ? \`\${me} reached the Finish line\` : \`\${me} moved \${s.die}\`)
    const space = spaceOf(s.sides[id]!, to)
    if (space !== null) for (const o of s.order) if (o !== id) s.pegs[o]!.forEach((at, i) => {
      if (spaceOf(s.sides[o]!, at) === space) { s.pegs[o]![i] = HOME; s.sentHome++; events.push({ kind: 'capture', playerId: o, text: \`\${s.names[o]}’s peg goes back Home\` }) }
    })
    if (done(s, id) === 4) {
      s.finished.push(id)
      events.push({ kind: 'crown', playerId: id, text: \`\${me} has all four pegs in Finish\` })
      if (!s.config.playOn || s.finished.length >= s.order.length - 1) { s.phase = 'done'; return { state: s, events } }
    }
    next()
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, sides: s.sides, pegs: s.pegs, turn: s.turn, phase: s.phase, die: s.die, pops: s.pops, opening: s.opening, last: s.last, finished: s.finished,
    tally: Object.fromEntries(s.order.map((id) => [id, \`\${done(s, id)} of 4 in\`])),
  }),
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const winner = s.finished[0] ?? s.order[0]!
    const place = (id: string) => { const f = s.finished.indexOf(id); return f < 0 ? steps(s, id) : 10_000 - f }
    return {
      outcome: 'win', winnerIds: [winner], reason: s.walkover ? 'Everyone else left the table' : 'All four pegs in Finish',
      ranking: rankBy(s.order, place, (id) => \`\${plural(done(s, id), 'peg')} in Finish\`).map((r) => ({ ...r, score: done(s, r.playerId) })),
      stats: [{ label: 'Pops', value: String(s.pops) }, { label: 'Pegs sent home', value: String(s.sentHome) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    const next = nextAfter(s.order, id, (x) => !s.finished.includes(x))
    s.order = s.order.filter((x) => x !== id)
    s.finished = s.finished.filter((x) => x !== id)
    delete s.pegs[id]
    if (s.last?.playerId === id) s.last = null
    const racing = s.order.filter((x) => !s.finished.includes(x))
    if (racing.length <= 1) { s.phase = 'done'; s.walkover = !s.finished.length }
    else if (s.turn === id) { s.turn = next; s.phase = 'pop'; s.die = null }
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};