var e=`import { z } from 'zod'
import { randomInt, shuffle } from '../../../shared/rng'
import { DOODLES, drawingSchema, type Drawing } from '../../party/drawing'
import { award, dice, finish, goto, partyGame, paceField, paceSchema, ranking, type PartyPublic, type PartyState, type Say, type Shown } from '../../party/engine'
import { line } from '../../party/text'
import { DRAW, MIX, SAMPLES, WRITE } from './prompts'

export const MAX_CLUE = 60
export const PENS = ['#3a1410', '#d8392b', '#2f8f4e', '#e39a1d']
/** Extra for being sure and close, and the price of being sure and far off. */
export const SURE = 500
/** Close enough, and too far, in hundredths of the scale. */
export const CLOSE = 10
export const FAR = 20
/** What a guess is worth, by its distance in hundredths of the scale. */
export const worth = (off: number) => Math.max(0, 1000 - off * 40)

export const config = z.strictObject({ rounds: z.number().int().min(1).max(3), scale: z.enum(['both', 'percent', 'ten']), pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'make' | 'guess' | 'reveal' | 'break'
type Kind = 'draw' | 'write' | 'mix'
interface Task { kind: Kind; /** Number in DRAW, WRITE or MIX. */ prompt: number; ten: boolean; value: number }
interface Dish { by: string; task: Task; drawing: Drawing | null; text: string | null }
export interface State extends PartyState<Config, Phase> {
  round: number
  decks: Record<Kind, number[]>
  drawn: number
  /** Secret until the reveal. */
  tasks: Record<string, Task>
  dishes: Dish[]
  at: number
  guesses: Record<string, { value: number; sure: boolean }>
  gained: Record<string, number>
}
export const action = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('draw'), drawing: drawingSchema }),
  z.strictObject({ type: z.literal('write'), text: line(MAX_CLUE) }),
  z.strictObject({ type: z.literal('pass') }),
  z.strictObject({ type: z.literal('guess'), value: z.number().int().min(0).max(100), sure: z.boolean() }),
])
export type Action = z.infer<typeof action>
export interface Ask { kind: Kind; ten: boolean; /** The prompt with a gap for the number. */ text: string; low: string; high: string }
export interface Public extends PartyPublic<Phase> {
  config: Config
  round: number
  kind: Kind
  dish: { by: string; ask: Ask; drawing: Drawing | null; text: string | null; number: number; of: number } | null
  /** The right place, and where everybody guessed. */
  answer: number | null
  guesses: { id: string; value: number; sure: boolean }[]
  gained: Record<string, number>
}
export interface Private { ask: (Ask & { value: number }) | null; guess: { value: number; sure: boolean } | null }

/** The last round is always the mix. Before it, drawing and writing take turns. */
const kindOf = (s: State): Kind => (s.round === s.config.rounds ? 'mix' : s.round % 2 ? 'draw' : 'write')
const dish = (s: State) => s.dishes[s.at]!
export const shown = (value: number, ten: boolean) => (ten ? \`\${value} out of 10\` : \`\${value}%\`)
function askOf(t: Task): Ask {
  if (t.kind === 'mix') { const [a, b] = MIX[t.prompt]!; return { kind: 'mix', ten: false, text: \`something that is {} \${a} and the rest \${b}\`, low: \`all \${b}\`, high: \`all \${a}\` } }
  const p = (t.kind === 'draw' ? DRAW : WRITE)[t.prompt]!
  return { kind: t.kind, ten: t.ten, ...p }
}
function deal(s: State) {
  const kind = kindOf(s)
  const rng = dice(s)
  s.tasks = {}
  for (const id of s.order) {
    const ten = kind !== 'mix' && (s.config.scale === 'ten' || (s.config.scale === 'both' && randomInt(rng, 0, 1) === 1))
    s.tasks[id] = { kind, prompt: s.decks[kind][s.drawn++ % s.decks[kind].length]!, ten, value: ten ? randomInt(rng, 1, 10) : randomInt(rng, 1, 19) * 5 }
  }
  s.dishes = []
  s.at = -1
}
export const distance = (t: { ten: boolean; value: number }, guess: number) => Math.abs(t.value - guess) * (t.ten ? 10 : 1)
function nextDish(s: State) {
  if (s.at + 1 < s.dishes.length) { s.at++; s.guesses = {}; s.gained = {}; return goto(s, 'guess') }
  if (s.round >= s.config.rounds) return finish(s, 'The kitchen is closed')
  s.round++
  deal(s)
  goto(s, 'break')
}
function score(s: State, say: Say) {
  const d = dish(s)
  s.gained = {}
  const base: number[] = []
  for (const [id, g] of Object.entries(s.guesses)) {
    if (!(id in s.scores)) continue
    const off = distance(d.task, g.value)
    base.push(worth(off))
    const change = worth(off) + (g.sure ? (off <= CLOSE ? SURE : off > FAR ? -SURE : 0) : 0)
    s.gained[id] = Math.max(0 - s.scores[id]!, change) || 0
    award(s, id, s.gained[id]!)
  }
  if (base.length && d.by in s.scores) { const n = Math.round(base.reduce((a, b) => a + b, 0) / base.length / 50) * 50; s.gained[d.by] = n; award(s, d.by, n) }
  say('match', \`It was \${shown(d.task.value, d.task.ten)}\`, d.by in s.scores ? d.by : undefined)
}

export const engine = partyGame<Config, State, Action>({
  id: 'mild-to-wild',
  version: '1.0.0',
  title: 'Mild to Wild',
  tagline: 'How hot is that, exactly?',
  description: 'Draw a hat that is 70% ridiculous. Write an excuse that is 3 out of 10 believable. Then see if anybody can taste how much you put in.',
  solarSystem: 'Drawing Games',
  minPlayers: 3,
  maxPlayers: 8,
  estimatedDuration: [15, 30],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Drawing', 'Writing', 'Guessing'],
  tags: ['party', 'drawing', 'funny', 'guessing'],
  components: [\`\${DRAW.length + WRITE.length + MIX.length} prompts\`, 'One very hot sauce', 'A glass of milk'],
  objective: 'Make clues that hit the right spot on the scale, and read those of others.',
  credits: 'Plays by the rules of Nonsensory. Unofficial, not connected with its publisher. Prompts, wording and artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Score the most points by making clues that others read well, and reading theirs.' },
    { title: 'Make a clue', body: \`Your phone gives you a prompt and a secret place on a scale, \${c.scale === 'ten' ? 'from 1 to 10' : c.scale === 'percent' ? 'in percent' : 'in percent or from 1 to 10'}, such as “a hat that is 70% ridiculous”. Draw or write something that hits it. Digits are not allowed.\` },
    { title: 'Guess', body: 'Everybody else sees the clue and the prompt without its number, and guesses the number.' },
    { title: 'Points', body: \`Spot on is worth 1,000. Every step of 5% takes off 200, so 25% away is worth nothing. One point out of ten counts as 10%.\\nThe maker of the clue gets the average of what the guesses were worth.\` },
    { title: 'Extra hot', body: \`Feeling sure? Add sauce to your guess. Within \${CLOSE}% it earns \${SURE} more. More than \${FAR}% away it costs you \${SURE}.\` },
    { title: 'Last round', body: 'Draw a blend of two things, such as 70% cat and the rest dragon. The others guess how much of the first is in it.' },
    { title: 'Winning', body: \`After \${c.rounds} \${c.rounds === 1 ? 'round' : 'rounds'} the highest total wins.\` },
  ],
  defaults: { rounds: 3, scale: 'both', pace: 'normal' },
  config,
  fields: [
    { key: 'rounds', type: 'integer', label: 'Rounds', help: 'The last one is always the blend.', min: 1, max: 3 },
    { key: 'scale', type: 'choice', label: 'Scale', help: 'How places on the scale are given.', options: [{ value: 'both', label: 'Both' }, { value: 'percent', label: 'Percent' }, { value: 'ten', label: '1 to 10' }] },
    paceField,
  ],
  artwork: { skin: 'mild-to-wild', planet: 'molten', landscape: 'dunes', primary: '#D8392B', secondary: '#2F8F4E', accent: '#FFD166', sky: '#5B1414', ground: '#8A3B12' },
  action,

  begin(base, rng) {
    const deck = (n: number) => shuffle(rng, Array.from({ length: n }, (_, i) => i))
    const s: State = { ...base, phase: 'make', round: 1, decks: { draw: deck(DRAW.length), write: deck(WRITE.length), mix: deck(MIX.length) }, drawn: 0, tasks: {}, dishes: [], at: -1, guesses: {}, gained: {} }
    deal(s)
    return s
  },
  phases: {
    make: {
      ms: (s) => (kindOf(s) === 'write' ? 60_000 : 90_000),
      who: (s) => s.order,
      legal: () => [{ type: 'pass' }],
      check(s, id, a) {
        if (a.type === 'pass') return null
        if (a.type !== (s.tasks[id]!.kind === 'write' ? 'write' : 'draw')) return s.tasks[id]!.kind === 'write' ? 'Write something first.' : 'Draw something first.'
        return a.type === 'write' && /\\d|percent|per cent|%/i.test(a.text) ? 'No numbers in your clue.' : null
      },
      take(s, id, a, say) {
        if (a.type !== 'draw' && a.type !== 'write') return
        s.dishes.push({ by: id, task: s.tasks[id]!, drawing: a.type === 'draw' ? a.drawing : null, text: a.type === 'write' ? a.text : null })
        say('place', \`\${s.names[id]} has served up\`, id)
      },
      next(s) { s.dishes = shuffle(dice(s), s.dishes); s.at = -1; nextDish(s) },
    },
    guess: {
      ms: 35_000,
      who: (s) => s.order.filter((id) => id !== dish(s).by),
      legal: (s) => (dish(s).task.ten ? [2, 5, 8] : [20, 50, 80]).flatMap((value) => [{ type: 'guess', value, sure: false }, { type: 'guess', value, sure: true }]),
      check: (s, _id, a) => (a.type !== 'guess' ? 'Guess first.' : dish(s).task.ten && (a.value < 1 || a.value > 10) ? 'Guess from 1 to 10.' : null),
      take(s, id, a, say) { if (a.type === 'guess') { s.guesses[id] = { value: a.value, sure: a.sure }; say('move', \`\${s.names[id]} has guessed\`, id) } },
      next(s, say) { score(s, say); goto(s, 'reveal') },
    },
    reveal: { ms: 8500, next: nextDish },
    break: { ms: 6000, next: (s) => goto(s, 'make') },
  },
  left(s, id) { s.dishes = s.dishes.filter((d, i) => d.by !== id || i <= s.at); delete s.tasks[id]; delete s.guesses[id] },
  show(s): Shown<Public> {
    const on = s.phase === 'guess' || s.phase === 'reveal'
    const end = s.phase === 'reveal'
    const d = on ? dish(s) : null
    return {
      config: s.config, round: s.round, kind: kindOf(s), answer: end ? d!.task.value : null, gained: end ? s.gained : {},
      dish: d && { by: d.by, ask: askOf(d.task), drawing: d.drawing, text: d.text, number: s.at + 1, of: s.dishes.length },
      guesses: end ? Object.entries(s.guesses).map(([id, g]) => ({ id, ...g })) : [],
      progress: { label: \`Round \${s.round} of \${s.config.rounds}\`, text: on ? \`Dish \${s.at + 1} of \${s.dishes.length}\` : 'Cooking', value: (s.round - 1 + (on ? (s.at + 1) / (s.dishes.length + 1) : 0)) / s.config.rounds },
    }
  },
  mine: (s, id): Private => ({ ask: s.phase === 'make' && s.tasks[id] ? { ...askOf(s.tasks[id]!), value: s.tasks[id]!.value } : null, guess: s.guesses[id] ?? null }),
  suggest(s, id, rng) {
    if (s.phase === 'make') return s.tasks[id]!.kind === 'write' ? { type: 'write', text: SAMPLES[randomInt(rng, 0, SAMPLES.length - 1)]! } : { type: 'draw', drawing: DOODLES[randomInt(rng, 0, DOODLES.length - 1)]! }
    if (s.phase === 'guess') return { type: 'guess', value: dish(s).task.ten ? randomInt(rng, 1, 10) : randomInt(rng, 0, 20) * 5, sure: randomInt(rng, 0, 2) === 0 }
    return null
  },
  result: (s) => ranking(s),
})
`;export{e as default};