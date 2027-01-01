var e=`import { z } from 'zod'
import { shuffle } from '../../../shared/rng'
import { award, finish, goto, partyGame, paceField, paceSchema, ranking, type PartyPublic, type PartyState, type Shown } from '../../party/engine'
import { STATEMENTS } from './statements'

const ROUNDS = 3
/** The stake begins here and falls a step at a time while people think. */
export const STAKE = 1000
export const STEP = 90
export const FLOOR = 100
export const FIRST = 250

export const config = z.strictObject({ statements: z.number().int().min(3).max(10), pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'ready' | 'ask' | 'reveal' | 'break'
interface Answer { by: string; truth: boolean; stake: number }
export interface State extends PartyState<Config, Phase> {
  round: number
  number: number
  /** Secret: numbers of statements still to come. */
  pile: number[]
  now: number
  stake: number
  /** In the order they came in. */
  answers: Answer[]
  gained: Record<string, number>
  right: Record<string, number>
}
export const action = z.discriminatedUnion('type', [z.strictObject({ type: z.literal('ready') }), z.strictObject({ type: z.literal('answer'), truth: z.boolean() })])
export type Action = z.infer<typeof action>
export interface Public extends PartyPublic<Phase> {
  config: Config
  round: number
  number: number
  text: string | null
  stake: number
  /** Who has answered. What they said is shown only afterwards. */
  end: { truth: boolean; why: string; answers: Answer[]; gained: Record<string, number>; fastest: string | null } | null
}
export interface Private { answer: boolean | null; stake: number }
const statement = (s: State) => STATEMENTS[s.now]!

function ask(s: State) {
  s.now = s.pile.pop()!
  s.answers = []
  s.gained = {}
  s.stake = STAKE
  goto(s, 'ask')
}
function settle(s: State, say: (kind: string, text: string, id?: string) => void) {
  const first = s.answers.find((a) => a.truth === statement(s).truth)
  for (const a of s.answers) {
    const good = a.truth === statement(s).truth
    s.gained[a.by] = good ? a.stake + (a === first ? FIRST : 0) : -a.stake
    if (good) s.right[a.by] = (s.right[a.by] ?? 0) + 1
    award(s, a.by, s.gained[a.by]!)
  }
  say(statement(s).truth ? 'match' : 'capture', statement(s).truth ? 'True!' : 'Baloney!')
  if (first) say('move', \`\${s.names[first.by]} was the first to get it right\`, first.by)
  goto(s, 'reveal')
}

export const engine = partyGame<Config, State, Action>({
  id: 'baloney',
  version: '1.0.0',
  title: 'Baloney!',
  tagline: 'Is it true, or is it lunch meat?',
  description: 'Statements come sliding down the deli counter. Slap down TRUE or BALONEY before your friends do. The faster you are, the more you stand to win, or lose.',
  solarSystem: 'Quick Thinking',
  minPlayers: 1,
  maxPlayers: 8,
  estimatedDuration: [5, 10],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Speed', 'Trivia'],
  tags: ['party', 'trivia', 'quick', 'solo'],
  components: [\`\${STATEMENTS.length} statements\`],
  objective: 'Tell facts from baloney, fast.',
  credits: 'Plays by the rules of Lie Swatter. Unofficial, not connected with its publisher. Statements and artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Score the most points by telling true statements from false ones, fast.' },
    { title: 'Playing', body: 'A statement appears. Tap TRUE or BALONEY. You only get one answer.' },
    { title: 'Points', body: \`Every statement starts at \${STAKE.toLocaleString('en-US')} points, and the number falls while you think.\\nRight: you win the number that was showing.\\nWrong: you lose it.\\nThe first right answer earns \${FIRST} more.\\nNo answer: nothing happens.\` },
    { title: 'Winning', body: \`There are \${ROUNDS} rounds of \${c.statements} statements. The highest total wins.\` },
  ],
  defaults: { statements: 6, pace: 'normal' },
  config,
  fields: [{ key: 'statements', type: 'integer', label: 'Statements in a round', help: \`There are \${ROUNDS} rounds.\`, min: 3, max: 10 }, paceField],
  artwork: { skin: 'baloney', planet: 'banded', landscape: 'mesas', primary: '#E8707A', secondary: '#3F8F5B', accent: '#FFE9B8', sky: '#40171C', ground: '#7B2F2A' },
  action,

  begin: (base, rng) => ({ ...base, phase: 'ready', round: 1, number: 1, pile: shuffle(rng, STATEMENTS.map((_, i) => i)), now: 0, stake: STAKE, answers: [], gained: {}, right: {} }),
  phases: {
    // Everybody has a hand on the counter before the first one, because every second counts.
    ready: {
      ms: 30_000,
      who: (s) => s.order,
      legal: () => [{ type: 'ready' }],
      check: (_s, _id, a) => (a.type === 'ready' ? null : 'Wait for the first statement.'),
      next: ask,
    },
    ask: {
      ms: 1500,
      who: (s) => s.order,
      legal: () => [{ type: 'answer', truth: true }, { type: 'answer', truth: false }],
      check: (_s, _id, a) => (a.type === 'answer' ? null : 'True, or baloney?'),
      take(s, id, a, say) { if (a.type === 'answer') { s.answers.push({ by: id, truth: a.truth, stake: s.stake }); say('place', \`\${s.names[id]} has answered\`, id) } },
      next(s, say) {
        // Called both when everybody is in and once for each tick of the clock.
        if (s.order.every((id) => s.done.includes(id)) || s.stake <= FLOOR) return settle(s, say)
        s.stake -= STEP
        s.step++
      },
    },
    reveal: {
      ms: 6500,
      next(s, say) {
        s.number++
        if (s.number <= s.config.statements) return ask(s)
        if (s.round === ROUNDS) return finish(s, 'The deli is closed')
        s.round++
        s.number = 1
        say('start', \`Round \${s.round}\`)
        goto(s, 'break')
      },
    },
    break: { ms: 5000, next: ask },
  },
  show: (s): Shown<Public> => ({
    config: s.config, round: s.round, number: s.number, text: s.phase === 'ask' || s.phase === 'reveal' ? statement(s).text : null, stake: s.stake,
    end: s.phase === 'reveal' ? { truth: statement(s).truth, why: statement(s).why, answers: s.answers, gained: s.gained, fastest: s.answers.find((a) => a.truth === statement(s).truth)?.by ?? null } : null,
    progress: { label: \`Round \${s.round} of \${ROUNDS}\`, text: \`Statement \${s.number} of \${s.config.statements}\`, value: ((s.round - 1) * s.config.statements + s.number - 1) / (ROUNDS * s.config.statements) },
  }),
  mine: (s, id): Private => { const a = s.answers.find((x) => x.by === id); return { answer: a?.truth ?? null, stake: a?.stake ?? 0 } },
  result: (s) => ({ ...ranking(s), stats: [{ label: 'Statements', value: \`\${ROUNDS * s.config.statements}\` }] }),
})
`;export{e as default};