var e=`import { z } from 'zod'
import { randomInt, shuffle } from '../../../shared/rng'
import { award, dice, finish, goto, partyGame, paceField, paceSchema, ranking, type PartyPublic, type PartyState, type Say, type Shown } from '../../party/engine'
import { ORDERS } from './orders'

/** Points for a jar by how many places it is off. */
export const POINTS = [100, 50, 25]
export const BINNED = 100
export const PERFECT = 300
/** Jars you may smash before the shelf gives way, when playing without end. */
export const SMASHES = 5
export const TEAMS = ['Crumbles', 'Turnovers'] as const

export const config = z.strictObject({ mode: z.enum(['teams', 'endless']), rounds: z.number().int().min(1).max(4), strays: z.boolean(), pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'ready' | 'drop' | 'landed' | 'check'
export interface State extends PartyState<Config, Phase> {
  endless: boolean
  side: Record<string, number>
  points: [number, number]
  round: number
  /** Whose shelf it is: 0 or 1. */
  turn: number
  deck: number[]
  drawn: number
  /** Number in ORDERS. */
  order_: number
  /** Jars in the order they fall. Numbers from \`jars.length\` up are strays. Secret. */
  queue: number[]
  /** How many of the queue have fallen. */
  fallen: number
  shelf: number[]
  bin: number[]
  smashed: number[]
  /** Where the falling jar is headed: a gap on the shelf, or -1 for the bin. */
  aim: number
  /** Counts jars for each team, so that everybody gets a turn. */
  hands: [number, number]
  last: { jar: number; good: boolean | null } | null
  gained: number
  placed: number
}
export const action = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('ready') }),
  z.strictObject({ type: z.literal('aim'), at: z.number().int().min(-1).max(20) }),
  z.strictObject({ type: z.literal('drop'), at: z.number().int().min(-1).max(20) }),
])
export type Action = z.infer<typeof action>
/** \`k\` only says when a jar fell, so it gives nothing away. */
export interface Jar { k: number; text: string; value: string | null; points: number | null }
export interface Public extends PartyPublic<Phase> {
  config: Config
  endless: boolean
  side: Record<string, number>
  points: [number, number]
  round: number
  turn: number
  ask: string
  from: string
  to: string
  shelf: Jar[]
  bin: Jar[]
  smashed: number
  falling: Jar | null
  by: string | null
  aim: number
  left: number
  last: { text: string; good: boolean } | null
  /** The right order, once the shelf is checked. */
  right: string[]
  gained: number
  perfect: boolean
}
export type Private = null

const set = (s: State) => ORDERS[s.order_]!
const isStray = (s: State, jar: number) => jar >= set(s).jars.length
const team = (s: State, t: number) => (s.endless ? s.order : s.order.filter((id) => s.side[id] === t))
const catcher = (s: State): string | undefined => { const t = team(s, s.turn); return t[s.hands[s.turn as 0 | 1] % Math.max(1, t.length)] }
const text = (s: State, jar: number) => (isStray(s, jar) ? set(s).strays[jar - set(s).jars.length]! : set(s).jars[jar]!.text)

function newShelf(s: State) {
  s.order_ = s.deck[s.drawn++ % s.deck.length]!
  const rng = dice(s)
  const { jars, strays } = set(s)
  // The first one is put on the shelf to begin with, so it has to belong there.
  const first = randomInt(rng, 1, jars.length - 2)
  const rest = [...jars.keys()].filter((i) => i !== first)
  s.queue = [first, ...shuffle(rng, [...rest, ...(s.config.strays ? strays.map((_, i) => jars.length + i) : [])])]
  Object.assign(s, { fallen: 1, shelf: [first], bin: [], smashed: s.endless ? s.smashed : [], aim: 1, last: null, gained: 0 })
  goto(s, 'ready')
}
function nextJar(s: State) { if (s.fallen < s.queue.length) { s.aim = s.shelf.length; goto(s, 'drop') } else check(s) }
/** Points for every jar on the shelf, by how far it is from its right place. */
export function marks(s: Pick<State, 'shelf' | 'order_'>): number[] {
  const n = ORDERS[s.order_]!.jars.length
  const mine = s.shelf.filter((j) => j < n)
  const right = [...mine].sort((a, b) => a - b)
  return s.shelf.map((j) => (j < n ? (POINTS[Math.abs(mine.indexOf(j) - right.indexOf(j))] ?? 0) : 0))
}
const perfect = (s: State) => s.queue.every((j) => (isStray(s, j) ? s.bin.includes(j) : s.shelf.includes(j))) && s.shelf.every((j, i) => !i || s.shelf[i - 1]! < j)
function check(s: State) {
  const binned = s.bin.filter((j) => isStray(s, j)).length * BINNED
  s.gained = (s.endless ? 0 : marks(s).reduce((a, b) => a + b, 0) + binned) + (perfect(s) ? PERFECT : 0)
  pay(s, s.gained)
  goto(s, 'check')
}
function pay(s: State, n: number) { s.points[s.turn as 0 | 1] += n; for (const id of team(s, s.turn)) award(s, id, n) }
function land(s: State, at: number, say: Say) {
  const jar = s.queue[s.fallen++]!
  s.hands[s.turn as 0 | 1]++
  const good = at < 0 ? isStray(s, jar) : !isStray(s, jar) && (at === 0 || s.shelf[at - 1]! < jar) && (at === s.shelf.length || s.shelf[at]! > jar)
  // With two teams nobody hears what was right until the shelf is checked.
  s.last = { jar, good: s.endless ? good : null }
  if (s.endless && !good) { s.smashed.push(s.smashed.length); say('miss', \`\${text(s, jar)} is all over the floor\`) }
  else {
    if (at < 0) s.bin.push(jar); else s.shelf.splice(at, 0, jar)
    if (s.endless) { s.placed++; pay(s, 100) }
    say('place', at < 0 ? \`\${text(s, jar)} goes to the pig\` : \`\${text(s, jar)} is on the shelf\`)
  }
  if (s.endless && s.smashed.length >= SMASHES) { s.fallen = s.queue.length; return finish(s, \`The shelf gave way after \${s.placed} jars\`) }
  goto(s, 'landed')
}

export const engine = partyGame<Config, State, Action>({
  id: 'apple-pie-order',
  version: '1.0.0',
  title: 'Apple-Pie Order',
  tagline: 'A place for every jar. Quickly, please.',
  description: 'Jars come tumbling into the pantry, one after another, and each has one right place on the shelf. Oldest to newest, lightest to heaviest. And some belong to the pig.',
  solarSystem: 'Party Games',
  minPlayers: 1,
  maxPlayers: 8,
  estimatedDuration: [8, 20],
  difficulty: 'easy',
  ageGuidance: '10+',
  mechanics: ['Sorting', 'Teams', 'Trivia'],
  tags: ['party', 'trivia', 'teams', 'solo'],
  components: [\`\${ORDERS.length} shelves to fill\`, 'A great many jars', 'One pig'],
  objective: 'Put falling things in the right order.',
  credits: 'Plays by the rules of Quixort. Unofficial, not connected with its publisher. Questions, wording and artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: c.mode === 'teams' ? 'Be the team with the most points. Alone, or if you choose the game without end, last as long as you can.' : 'Last as long as you can, together.' },
    { title: 'The shelf', body: 'Every shelf has an order, such as oldest to newest. One jar is already there.' },
    { title: 'Falling jars', body: \`Jars fall one at a time, and the players take turns to catch them. Choose a place on the shelf before the jar lands. If you do not press the button in time, it lands where you were aiming. Nothing can be moved afterwards.\${c.strays ? ' Two of the jars do not belong on the shelf at all. Give those to the pig.' : ''}\` },
    { title: 'Two teams', body: \`The teams take turns, \${c.rounds} \${c.rounds === 1 ? 'shelf' : 'shelves'} each. A jar in its right place is worth \${POINTS[0]}, one place off \${POINTS[1]}, two places off \${POINTS[2]}.\${c.strays ? \` A jar that did not belong and went to the pig is worth \${BINNED}.\` : ''} A perfect shelf earns \${PERFECT} more.\` },
    { title: 'Without end', body: \`Everybody fills the same shelf, and a new one follows. A jar in the right place is worth 100, and a perfect shelf \${PERFECT} more. A jar in the wrong place breaks. After \${SMASHES} broken jars the game is over. The jars fall faster on every shelf.\` },
  ],
  defaults: { mode: 'teams', rounds: 3, strays: true, pace: 'normal' },
  config,
  fields: [
    { key: 'mode', type: 'choice', label: 'Way to play', help: 'One player alone always plays without end.', options: [{ value: 'teams', label: 'Two teams' }, { value: 'endless', label: 'Without end' }] },
    { key: 'rounds', type: 'integer', label: 'Shelves for each team', help: 'Only for two teams.', min: 1, max: 4 },
    { key: 'strays', type: 'boolean', label: 'Jars for the pig', help: 'Two jars of every shelf do not belong there.' },
    paceField,
  ],
  artwork: { skin: 'apple-pie-order', planet: 'forest', landscape: 'islands', primary: '#3F8F7B', secondary: '#D9534A', accent: '#FFE9B8', sky: '#BFE0D2', ground: '#8C5A33' },
  action,

  begin(base, rng) {
    const s: State = { ...base, phase: 'ready', endless: base.config.mode === 'endless' || base.order.length < 2, side: Object.fromEntries(shuffle(rng, base.order).map((id, i) => [id, i % 2])), points: [0, 0], round: 1, turn: 0, deck: shuffle(rng, ORDERS.map((_, i) => i)), drawn: 0, order_: 0, queue: [], fallen: 0, shelf: [], bin: [], smashed: [], aim: 0, hands: [0, 0], last: null, gained: 0, placed: 0 }
    newShelf(s)
    s.step = 1
    return s
  },
  phases: {
    ready: {
      ms: 20_000,
      who: (s) => team(s, s.turn),
      legal: () => [{ type: 'ready' }],
      check: (_s, _id, a) => (a.type === 'ready' ? null : 'The jars are not falling yet.'),
      next: nextJar,
    },
    drop: {
      ms: (s) => (s.endless ? Math.max(6000, 17_000 - s.drawn * 1000) : 15_000),
      who: (s) => [catcher(s)!],
      legal: (s) => [...Array(s.shelf.length + 1).keys(), ...(s.config.strays ? [-1] : [])].map((at) => ({ type: 'drop', at })),
      check: (s, _id, a) => (a.type === 'ready' ? 'Catch the jar!' : a.at > s.shelf.length ? 'The shelf ends there.' : a.at < 0 && !s.config.strays ? 'The pig is not hungry today.' : null),
      take(s, _id, a) { if (a.type !== 'ready') s.aim = a.at; return a.type === 'aim' },
      next: (s, say) => land(s, s.aim, say),
    },
    landed: { ms: (s) => (s.endless ? 1600 : 1100), next: nextJar },
    check: {
      ms: 11_000,
      next(s) {
        if (!s.endless) { if (s.turn === 1) { if (s.round >= s.config.rounds) return finish(s, s.points[0] === s.points[1] ? 'Both pantries are equally tidy' : \`The \${TEAMS[s.points[0] > s.points[1] ? 0 : 1]} keep the tidiest pantry\`); s.round++ } s.turn = 1 - s.turn } else s.round++
        newShelf(s)
      },
    },
  },
  left(s) { if (!s.endless && !(team(s, 0).length && team(s, 1).length)) finish(s, 'One of the teams has gone home') },
  show(s): Shown<Public> {
    const end = s.phase === 'check'
    const n = set(s).jars.length
    const m = end ? marks(s) : []
    const key = (jar: number) => s.queue.indexOf(jar)
    const jar = (j: number, points: number | null): Jar => ({ k: key(j), text: text(s, j), value: end ? (isStray(s, j) ? 'does not belong' : set(s).jars[j]!.value) : null, points })
    return {
      config: s.config, endless: s.endless, side: s.side, points: s.points, round: s.round, turn: s.turn, ask: set(s).ask, from: set(s).from, to: set(s).to,
      shelf: s.shelf.map((j, i) => jar(j, end && !s.endless ? m[i]! : null)), bin: s.bin.map((j) => jar(j, end && !s.endless ? (isStray(s, j) ? BINNED : 0) : null)), smashed: s.smashed.length,
      falling: s.phase === 'drop' && s.fallen < s.queue.length ? { k: s.fallen, text: text(s, s.queue[s.fallen]!), value: null, points: null } : null, by: s.phase === 'drop' ? (catcher(s) ?? null) : null, aim: s.aim, left: s.queue.length - s.fallen,
      last: s.last && s.last.good !== null ? { text: text(s, s.last.jar), good: s.last.good } : null, right: end ? [...Array(n).keys()].map((j) => text(s, j)) : [], gained: end ? s.gained : 0, perfect: end && perfect(s),
      progress: { label: s.endless ? \`Shelf \${s.round}\` : \`Shelf \${s.round} of \${s.config.rounds}\`, text: s.endless ? \`\${s.placed} jars\` : \`The \${TEAMS[s.turn]}\`, value: s.endless ? s.fallen / s.queue.length : ((s.round - 1) * 2 + s.turn + s.fallen / s.queue.length) / (s.config.rounds * 2) },
    }
  },
  mine: (): Private => null,
  result: (s) => ({ ...ranking(s), stats: s.endless ? [{ label: 'Jars on the shelf', value: \`\${s.placed}\` }] : TEAMS.map((label, i) => ({ label, value: s.points[i as 0 | 1].toLocaleString('en-US') })) }),
})
`;export{e as default};