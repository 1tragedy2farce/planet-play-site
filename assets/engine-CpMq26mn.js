var e=`import { z } from 'zod'
import { shuffle } from '../../../shared/rng'
import { bestLiked, checkLike, countLikes, layOut, like, newBluff, ownOption, planTurns, showBluff, type Bluff, type PublicBluff } from '../../party/bluff'
import { award, dice, finish, goto, partyGame, paceField, paceSchema, ranking, type PartyPublic, type PartyState, type Shown } from '../../party/engine'
import { line, same } from '../../party/text'
import { DOUBLES, FACTS, PAIRS } from './facts'

export const MAX_LIE = 40
const DRAWERS = 5

export const config = z.strictObject({ questions: z.number().int().min(1).max(5), last: z.enum(['one', 'gaps', 'pair']), pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'drawer' | 'lie' | 'pick' | 'reveal' | 'break'
export interface State extends PartyState<Config, Phase> {
  /** 1, 2, and 3 for the final question. */
  round: number
  question: number
  chooser: string
  turn: number
  /** Secret: numbers of facts still to come. */
  pile: number[]
  drawers: number[]
  fact: number
  bluff: Bluff
  /** Ready-made lies handed to players who asked. */
  help: Record<string, string[]>
  /** First parts of lies for a fact with two gaps. */
  half: Record<string, string>
  zapped: string[]
  /** What is left on the phone of a player who used the X-ray on this question. */
  narrowed: Record<string, number[]>
  likes: Record<string, number>
  gained: Record<string, number>
}
const option = z.number().int().min(0).max(20)
export const action = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('drawer'), drawer: option }),
  z.strictObject({ type: z.literal('lie'), text: line(MAX_LIE) }),
  z.strictObject({ type: z.literal('help') }),
  z.strictObject({ type: z.literal('skip') }),
  z.strictObject({ type: z.literal('pick'), option }),
  z.strictObject({ type: z.literal('like'), option }),
  z.strictObject({ type: z.literal('x-ray') }),
])
export type Action = z.infer<typeof action>
export interface Public extends PartyPublic<Phase> {
  config: Config
  round: number
  question: number
  chooser: string
  drawers: string[]
  fact: { drawer: string; text: string; gaps: number; pair: boolean; truth: string | null } | null
  worth: number
  bluff: PublicBluff | null
  gained: Record<string, number>
  /** Who used the X-ray on this question. */
  xray: string[]
}
export interface Private { half: string | null; help: string[] | null; own: number; pick: number | null; likes: number[]; canZap: boolean; left: number[] | null }

/** Numbers past the end of the ordinary facts are those for a special last question. */
const ALL = [...FACTS, ...DOUBLES, ...PAIRS]
const fact = (s: State) => ALL[s.fact]!
/** How many parts an answer has. */
const gaps = (s: State) => fact(s).truth.split(' / ').length
/** The whole lie, once its last part is in. */
const whole = (s: State, id: string, text: string) => (s.half[id] ? \`\${s.half[id]} / \${text}\` : text)
export const isTruth = (n: { truth: string; also?: string[] }, text: string) => [n.truth, ...(n.also ?? [])].some((t) => same(t, text))

function nextQuestion(s: State, say: (kind: string, text: string) => void) {
  s.question++
  if (s.question > s.config.questions) {
    if (s.round === 3) return finish(s, 'The cabinet is closed for the night')
    s.round++
    s.question = 1
    say('start', s.round === 3 ? 'The last exhibit: triple points' : 'Round 2: double points')
    return goto(s, 'break')
  }
  open(s)
}
function open(s: State) {
  Object.assign(s, { bluff: newBluff(), help: {}, half: {}, narrowed: {}, gained: {} })
  if (s.round === 3) { s.question = s.config.questions; s.fact = s.config.last === 'one' ? s.pile.pop()! : ALL.indexOf(shuffle(dice(s), s.config.last === 'gaps' ? DOUBLES : PAIRS)[0]!); return goto(s, 'lie') }
  s.chooser = s.order[s.turn++ % s.order.length]!
  s.drawers = s.pile.splice(-DRAWERS)
  goto(s, 'drawer')
}
function score(s: State) {
  s.gained = {}
  const give = (id: string, n: number) => { if (id in s.scores) { award(s, id, n * s.round); s.gained[id] = (s.gained[id] ?? 0) + n * s.round } }
  for (const [id, i] of Object.entries(s.bluff.picks)) {
    const o = s.bluff.options[i]!
    if (o.truth) give(id, 1000)
    else if (!o.by.length) give(id, -500)
    for (const writer of o.by) give(writer, 500)
  }
  countLikes(s.bluff, s.likes)
}
const open4 = (s: State, id: string) => s.narrowed[id] ?? s.bluff.options.map((_, i) => i)

export const engine = partyGame<Config, State, Action>({
  id: 'cabinet-of-fibs',
  version: '1.0.0',
  title: 'Cabinet of Fibs',
  tagline: 'One truth on the shelf. The rest are yours.',
  description: 'A dusty museum of facts too strange to be true, with one word missing from every label. Fill the gap with a convincing lie, then find the real one.',
  solarSystem: 'Bluffing Games',
  minPlayers: 2,
  maxPlayers: 8,
  estimatedDuration: [15, 25],
  difficulty: 'easy',
  ageGuidance: '10+',
  mechanics: ['Bluffing', 'Trivia', 'Voting'],
  tags: ['party', 'trivia', 'bluffing'],
  components: [\`\${FACTS.length} strange but true facts\`, 'One X-ray for each player'],
  objective: 'Find the truth, and make the others believe your lies.',
  credits: 'Plays by the rules of Fibbage 2, with last questions from Fibbage 3 and 4. Unofficial, not connected with its publisher. Questions, lies and artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Score the most points by finding the truth and by fooling the others.' },
    { title: 'The question', body: \`One player opens one of \${DRAWERS} drawers. Inside is a strange but true fact with a gap in it.\` },
    { title: 'The lies', body: 'Everybody fills the gap with a made-up answer. If you type the real one, you are told so and must write a lie instead. Stuck? “Lie for me” offers you two.' },
    { title: 'The truth', body: 'All the answers are shown with the real one among them. Pick the one you believe. Tap a heart to like an answer. If there are few of you, the museum adds lies of its own.' },
    { title: 'The X-ray', body: 'Once in the game you can take away every answer except the truth and one lie.' },
    { title: 'Points', body: 'Finding the truth: 1,000.\\nEach player who picks your lie: 500.\\nPicking a lie written by the museum: you lose 500.\\nRound 2 is worth double and the last question triple.' },
    { title: 'Winning', body: \`Two rounds of \${c.questions} \${c.questions === 1 ? 'question' : 'questions'}, then one last question for everybody\${{ one: '', gaps: ', with two gaps to fill', pair: ', in which one lie has to work for two facts' }[c.last]}. The highest total wins.\` },
  ],
  defaults: { questions: 3, last: 'one', pace: 'normal' },
  config,
  fields: [{ key: 'questions', type: 'integer', label: 'Questions in a round', help: 'There are two rounds, and then one last question.', min: 1, max: 5 }, { key: 'last', type: 'choice', label: 'Last question', options: [{ value: 'one', label: 'Like the others' }, { value: 'gaps', label: 'Two gaps to fill' }, { value: 'pair', label: 'One lie for two facts' }], help: 'What the question for triple points looks like.' }, paceField],
  artwork: { skin: 'cabinet-of-fibs', planet: 'banded', landscape: 'mesas', primary: '#2E6B5A', secondary: '#B4863B', accent: '#E9D8A6', sky: '#14261F', ground: '#3A2416' },
  action,

  begin(base, rng) {
    const s: State = { ...base, phase: 'drawer', round: 1, question: 1, chooser: base.order[0]!, turn: 0, pile: shuffle(rng, FACTS.map((_, i) => i)), drawers: [], fact: -1, bluff: newBluff(), help: {}, half: {}, zapped: [], narrowed: {}, likes: {}, gained: {} }
    open(s)
    s.step = 1
    return s
  },
  phases: {
    drawer: {
      ms: 20_000,
      who: (s) => [s.chooser],
      legal: (s) => s.drawers.map((_, drawer) => ({ type: 'drawer', drawer })),
      check: (s, _id, a) => (a.type === 'drawer' && s.drawers[a.drawer] !== undefined ? null : 'Open one of the drawers.'),
      take(s, id, a, say) { if (a.type === 'drawer') { s.fact = s.drawers[a.drawer]!; say('flip', \`\${s.names[id]} opened “\${fact(s).drawer}”\`, id) } },
      next(s) {
        if (!s.drawers.includes(s.fact)) s.fact = s.drawers[0]!
        s.pile.unshift(...s.drawers.filter((d) => d !== s.fact))
        goto(s, 'lie')
      },
    },
    lie: {
      ms: 60_000,
      who: (s) => s.order,
      legal: (s, id) => [{ type: 'skip' }, ...(s.help[id] ? [] : [{ type: 'help' as const }])],
      check: (s, id, a) => (a.type === 'skip' ? null : a.type === 'help' ? (s.help[id] ? 'You already have two.' : null) : a.type !== 'lie' ? 'Write your lie first.' : (gaps(s) === 1 || s.half[id]) && isTruth(fact(s), whole(s, id, a.text)) ? 'That is the truth! Now write a lie.' : null),
      take(s, id, a, say) {
        if (a.type === 'help') { s.help[id] = shuffle(dice(s), fact(s).lies).slice(0, 2); return true }
        // The phone sends the parts one by one. A ready-made lie comes complete.
        if (a.type === 'lie' && gaps(s) > 1 && !s.half[id] && !s.help[id]?.includes(a.text)) { s.half[id] = a.text; return true }
        if (a.type === 'lie') { s.bluff.written[id] = s.help[id]?.includes(a.text) ? a.text : whole(s, id, a.text); say('place', \`\${s.names[id]} has a story ready\`, id) }
      },
      next(s) { layOut(s.bluff, fact(s).truth, shuffle(dice(s), fact(s).lies), Math.max(5, Math.min(8, s.order.length + 1)), dice(s)); goto(s, 'pick') },
    },
    pick: {
      ms: 40_000,
      who: (s) => s.order,
      free: ['like'],
      legal: (s, id) => [...open4(s, id).filter((i) => !s.bluff.options[i]!.by.includes(id)).map((i): Action => ({ type: 'pick', option: i })), ...(s.zapped.includes(id) ? [] : [{ type: 'x-ray' as const }])],
      check(s, id, a) {
        if (a.type === 'like') return checkLike(s.bluff, id, a.option)
        if (a.type === 'x-ray') return s.zapped.includes(id) ? 'You have used your X-ray.' : null
        if (a.type !== 'pick' || !s.bluff.options[a.option]) return 'Pick one of the answers.'
        return s.bluff.options[a.option]!.by.includes(id) ? 'You wrote that one.' : open4(s, id).includes(a.option) ? null : 'The X-ray ruled that one out.'
      },
      take(s, id, a, say) {
        if (a.type === 'like') return like(s.bluff, id, a.option)
        if (a.type === 'x-ray') {
          s.zapped.push(id)
          const lies = s.bluff.options.flatMap((o, i) => (o.truth || o.by.includes(id) ? [] : [i]))
          s.narrowed[id] = shuffle(dice(s), [s.bluff.options.findIndex((o) => o.truth), ...shuffle(dice(s), lies).slice(0, 1)])
          say('peek', \`\${s.names[id]} used the X-ray\`, id)
          return true
        }
        if (a.type === 'pick') { s.bluff.picks[id] = a.option; say('move', \`\${s.names[id]} has decided\`, id) }
      },
      next(s) { planTurns(s.bluff); goto(s, 'reveal') },
    },
    reveal: {
      ms: (s) => (s.bluff.shown === 0 ? 1500 : s.bluff.shown < s.bluff.turns.length ? 4000 : 8500),
      next(s, say) {
        if (s.bluff.shown === s.bluff.turns.length) return nextQuestion(s, say)
        const o = s.bluff.options[s.bluff.turns[s.bluff.shown++]!]!
        s.step++
        if (o.truth) { score(s); say('match', \`The truth: \${o.text}\`) } else say('miss', o.by.length ? \`“\${o.text}” was a fib by \${o.by.map((id) => s.names[id]).join(' and ')}\` : \`“\${o.text}” was a fib by the museum\`)
      },
    },
    break: { ms: 6000, next: open },
  },
  left(s, id) { if (s.phase === 'drawer' && s.chooser === id) s.chooser = s.order[s.turn % s.order.length]! },
  show: (s): Shown<Public> => {
    const all = s.phase === 'reveal' && s.bluff.shown === s.bluff.turns.length
    const total = s.config.questions * 2 + 1
    const now = s.round === 3 ? total : (s.round - 1) * s.config.questions + s.question
    return {
      config: s.config, round: s.round, question: s.question, chooser: s.chooser, drawers: s.phase === 'drawer' ? s.drawers.map((d) => FACTS[d]!.drawer) : [],
      fact: s.phase === 'drawer' || s.phase === 'break' ? null : { drawer: fact(s).drawer, text: fact(s).text, gaps: gaps(s), pair: PAIRS.includes(fact(s)), truth: all ? fact(s).truth : null },
      worth: 1000 * s.round, bluff: s.phase === 'pick' || s.phase === 'reveal' ? showBluff(s.bluff) : null, gained: all ? s.gained : {}, xray: Object.keys(s.narrowed),
      progress: { label: s.round === 3 ? 'The last exhibit' : \`Round \${s.round}\`, text: \`Question \${now} of \${total}\`, value: (now - (s.phase === 'reveal' ? 0 : 1)) / total },
    }
  },
  mine: (s, id): Private => ({
    half: s.phase === 'lie' ? (s.half[id] ?? null) : null,
    help: s.phase === 'lie' ? (s.help[id] ?? null) : null, own: ownOption(s.bluff, id), pick: s.bluff.picks[id] ?? null, canZap: !s.zapped.includes(id), left: s.narrowed[id] ?? null,
    likes: Object.entries(s.bluff.likes).filter(([, who]) => who.includes(id)).map(([i]) => Number(i)),
  }),
  suggest(s, _id, rng) {
    if (s.phase === 'lie') return { type: 'lie', text: fact(s).lies[Math.floor(rng.next() * fact(s).lies.length)]!.split(' / ').at(s.half[_id] ? -1 : 0)! }
    if (s.phase === 'pick') { const all = open4(s, _id).filter((i) => !s.bluff.options[i]!.by.includes(_id)); return { type: 'pick', option: all[Math.floor(rng.next() * all.length)]! } }
    return null
  },
  result: (s) => ({ ...ranking(s), stats: bestLiked(s, s.likes) }),
})
`;export{e as default};