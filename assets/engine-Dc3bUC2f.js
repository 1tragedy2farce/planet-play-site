var e=`import { z } from 'zod'
import { shuffle } from '../../../shared/rng'
import { award, dice, finish, goto, partyGame, paceField, paceSchema, type PartyPublic, type PartyState, type Say, type Shown } from '../../party/engine'
import { line } from '../../party/text'
import { NAMES, QUESTIONS, REPLIES, TASKS, lead, type Kind } from './tasks'

export const MAX_ANSWER = 40
/** Tasks the same odd duck has to survive. */
export const TASKS_EACH = 3
/** For each vote you gave to the odd duck. */
export const RIGHT = 150
/** For everybody in the flock when it is caught, by task. */
export const CAUGHT = [600, 450, 300]
/** For the odd duck, for each task survived, and for all of them. */
export const HIDDEN = 250
export const ESCAPE = 750

export const config = z.strictObject({ rounds: z.number().int().min(1).max(4), tales: z.boolean(), pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'brief' | 'read' | 'count' | 'act' | 'type' | 'vote' | 'verdict' | 'reveal'
type Game = Kind | 'type'
export interface State extends PartyState<Config, Phase> {
  round: number
  games: Game[]
  piles: Record<Game, number[]>
  /** Secret: the odd duck of this round. */
  odd: string
  /** How often each player has been it. */
  turns: Record<string, number>
  task: number
  now: number
  count: number
  answers: Record<string, string>
  votes: Record<string, string>
  /** Votes for the odd duck so far this round, paid when it is known. */
  right: Record<string, number>
  how: 'caught' | 'escaped' | 'flown' | null
  gained: Record<string, number>
}
export const action = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('ready') }),
  z.strictObject({ type: z.literal('answer'), text: line(MAX_ANSWER) }),
  z.strictObject({ type: z.literal('vote'), player: z.string() }),
])
export type Action = z.infer<typeof action>
export interface Public extends PartyPublic<Phase> {
  config: Config
  round: number
  of: number
  game: Game
  task: number
  count: number
  /** The instruction, once everybody has acted on it. */
  text: string | null
  answers: Record<string, string>
  /** Voter to suspect, after a vote. */
  votes: Record<string, string> | null
  reveal: { odd: string; how: 'caught' | 'escaped' | 'flown'; gained: Record<string, number>; other: string | null } | null
}
export interface Private { odd: boolean; text: string | null; vote: string | null }

const gameOf = (s: State) => s.games[s.round - 1]!
const taskText = (s: State) => { const g = gameOf(s); return g === 'type' ? QUESTIONS[s.now]![0] : lead(g, TASKS[g][s.now]!) }
const flock = (s: State) => s.order.filter((id) => id !== s.odd)

function openRound(s: State) {
  const few = Math.min(...s.order.map((id) => s.turns[id] ?? 0))
  // Anybody may be next, but nobody is it twice before everybody has been it once.
  s.odd = shuffle(dice(s), s.order.filter((id) => (s.turns[id] ?? 0) === few))[0]!
  s.turns[s.odd] = few + 1
  Object.assign(s, { task: 0, right: {}, how: null, gained: {} })
  goto(s, 'brief')
}
function nextTask(s: State) {
  s.task++
  s.now = s.piles[gameOf(s)].pop()!
  s.answers = {}; s.votes = {}
  goto(s, gameOf(s) === 'type' ? 'type' : 'read')
}
function reveal(s: State, how: NonNullable<State['how']>, say: Say) {
  s.how = how
  const give = (id: string, n: number) => { if (n && id in s.scores) { award(s, id, n); s.gained[id] = (s.gained[id] ?? 0) + n } }
  for (const id of flock(s)) give(id, RIGHT * (s.right[id] ?? 0) + (how === 'caught' ? CAUGHT[s.task - 1]! : 0))
  if (how === 'caught') give(s.odd, HIDDEN * (s.task - 1))
  if (how === 'escaped') give(s.odd, HIDDEN * TASKS_EACH + ESCAPE)
  say(how === 'caught' ? 'crown' : 'hazard', how === 'caught' ? \`\${s.names[s.odd]} was the odd duck!\` : how === 'escaped' ? \`\${s.names[s.odd]} got away with it!\` : 'The odd duck has flown', s.odd)
  goto(s, 'reveal')
}
const everyone = (s: State) => s.order

export const engine = partyGame<Config, State, Action>({
  id: 'odd-duck',
  version: '1.0.0',
  title: 'Odd Duck',
  tagline: 'Act natural. Quack.',
  description: 'Everybody gets the same silly instruction on their phone, except one. On the count of three you all do it, and the odd duck has to copy fast and look innocent. For players in the same room.',
  solarSystem: 'Secret Identities',
  minPlayers: 3,
  maxPlayers: 6,
  estimatedDuration: [12, 22],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Hidden role', 'Bluffing', 'Voting'],
  tags: ['party', 'bluffing', 'same room'],
  components: [\`\${Object.values(TASKS).flat().length} instructions\`, \`\${QUESTIONS.length} pairs of questions\`, 'One odd duck'],
  objective: 'Find the one who does not know what is going on, or be that one and get away with it.',
  credits: 'Plays by the rules of Fakin’ It. Unofficial, not connected with its publisher. Tasks and artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'The flock wants to find the odd duck. The odd duck wants to be taken for one of the flock.' },
    { title: 'Same room', body: 'You all have to see each other. This game does not work over the internet.' },
    { title: 'Tasks', body: 'Everybody reads the same instruction on their own phone, but one of you only reads “You are the odd duck”. On the count of three everybody does it at once: hands up, fingers, a face, or pointing. The odd duck has to improvise.' },
    { title: 'Vote', body: 'Now the instruction appears on the big screen. Explain yourselves, argue, and vote for the odd duck.' },
    { title: 'Caught?', body: \`If everybody else votes for the odd duck, it is caught. If not, there is another task with the same odd duck, up to \${TASKS_EACH}.\` },
    { title: 'Points', body: \`Every vote you gave to the odd duck: \${RIGHT}. Catching it: \${CAUGHT.join(', ')} for each of you after the first, second or third task.\\nThe odd duck gets \${HIDDEN} for every task it survives, and \${ESCAPE} more for surviving all \${TASKS_EACH}.\` },
    ...(c.tales ? [{ title: 'Last round', body: 'Everybody types an answer to a question. The odd duck gets a different question and does not know what the others were asked.' }] : []),
    { title: 'Winning', body: 'The highest total wins.' },
  ],
  defaults: { rounds: 3, tales: true, pace: 'normal' },
  config,
  fields: [{ key: 'rounds', type: 'integer', label: 'Rounds with tasks', help: 'Each round has a new odd duck.', min: 1, max: 4 }, { key: 'tales', type: 'boolean', label: 'Last round with questions', help: 'Typed answers, and a different question for the odd duck.' }, paceField],
  artwork: { skin: 'odd-duck', planet: 'forest', landscape: 'islands', primary: '#E9A23B', secondary: '#2F6F5E', accent: '#D8492F', sky: '#BFE0D2', ground: '#2B5A6B' },
  action,

  begin(base, rng) {
    const pile = (n: number) => shuffle(rng, Array.from({ length: n }, (_, i) => i))
    const kinds = shuffle(rng, Object.keys(TASKS) as Kind[])
    const s: State = {
      ...base, phase: 'brief', round: 1, games: [...kinds.slice(0, base.config.rounds), ...(base.config.tales ? ['type' as const] : [])], piles: { hand: pile(TASKS.hand.length), fingers: pile(TASKS.fingers.length), face: pile(TASKS.face.length), point: pile(TASKS.point.length), type: pile(QUESTIONS.length) },
      odd: base.order[0]!, turns: {}, task: 0, now: 0, count: 0, answers: {}, votes: {}, right: {}, how: null, gained: {},
    }
    openRound(s)
    s.step = 1
    return s
  },
  phases: {
    brief: { ms: 30_000, who: everyone, legal: () => [{ type: 'ready' }], check: (_s, _id, a) => (a.type === 'ready' ? null : 'Wait for the round to begin.'), next: nextTask },
    read: { ms: 20_000, who: everyone, legal: () => [{ type: 'ready' }], check: (_s, _id, a) => (a.type === 'ready' ? null : 'Read your phone first.'), next(s) { s.count = 3; goto(s, 'count') } },
    count: { ms: 1100, next(s, say) { say('flip', \`\${s.count}\`); if (--s.count > 0) goto(s, 'count'); else { say('start', 'Now!'); goto(s, 'act') } } },
    act: { ms: 6000, next: (s) => goto(s, 'vote') },
    type: {
      ms: 50_000,
      who: everyone,
      legal: () => REPLIES.slice(0, 4).map((text) => ({ type: 'answer', text })),
      check: (_s, _id, a) => (a.type === 'answer' ? null : 'Type an answer.'),
      take(s, id, a, say) { if (a.type === 'answer') { s.answers[id] = a.text; say('place', \`\${s.names[id]} has answered\`, id) } },
      next: (s) => goto(s, 'vote'),
    },
    vote: {
      ms: 75_000,
      who: everyone,
      legal: (s, id) => s.order.filter((p) => p !== id).map((player) => ({ type: 'vote', player })),
      check: (s, id, a) => (a.type === 'vote' && a.player !== id && s.order.includes(a.player) ? null : 'Vote for somebody else.'),
      take(s, id, a, say) { if (a.type === 'vote') { s.votes[id] = a.player; say('move', \`\${s.names[id]} has voted\`, id) } },
      next(s, say) {
        const all = flock(s)
        for (const id of all) if (s.votes[id] === s.odd) s.right[id] = (s.right[id] ?? 0) + 1
        if (all.every((id) => s.votes[id] === s.odd)) return reveal(s, 'caught', say)
        if (s.task >= TASKS_EACH) return reveal(s, 'escaped', say)
        say('miss', 'The odd duck is still among you')
        goto(s, 'verdict')
      },
    },
    verdict: { ms: 7000, next: nextTask },
    reveal: {
      ms: 9000,
      next(s) {
        if (s.round >= s.games.length) return finish(s, 'All ducks are accounted for')
        s.round++
        openRound(s)
      },
    },
  },
  left(s, id) {
    delete s.votes[id]
    for (const v of Object.keys(s.votes)) if (s.votes[v] === id) { delete s.votes[v]; s.done = s.done.filter((x) => x !== v) }
    if (id === s.odd && s.phase !== 'reveal') reveal(s, 'flown', () => {})
  },
  show(s): Shown<Public> {
    const known = s.phase === 'vote' || s.phase === 'verdict' || (s.phase === 'reveal' && s.task > 0)
    return {
      config: s.config, round: s.round, of: s.games.length, game: gameOf(s), task: s.task, count: s.count, text: known ? taskText(s) : null, answers: known ? s.answers : {},
      votes: s.phase === 'verdict' || s.phase === 'reveal' ? s.votes : null,
      reveal: s.phase === 'reveal' ? { odd: s.odd, how: s.how!, gained: s.gained, other: gameOf(s) === 'type' && s.task ? QUESTIONS[s.now]![1] : null } : null,
      progress: { label: \`Round \${s.round} of \${s.games.length}\`, text: s.task ? \`Task \${s.task} of \${TASKS_EACH}\` : NAMES[gameOf(s)].title, value: (s.round - 1 + s.task / (TASKS_EACH + 1)) / s.games.length },
    }
  },
  mine(s, id): Private {
    const odd = id === s.odd
    const live = s.phase === 'read' || s.phase === 'count' || s.phase === 'act'
    // In a typing round nobody is told that their question is the wrong one.
    if (s.phase === 'type') return { odd: false, text: QUESTIONS[s.now]![odd ? 1 : 0], vote: null }
    return { odd: odd && live, text: live && !odd ? taskText(s) : null, vote: s.votes[id] ?? null }
  },
  suggest: (s, _id, rng) => (s.phase === 'type' ? { type: 'answer', text: REPLIES[Math.floor(rng.next() * REPLIES.length)]! } : null),
})
`;export{e as default};