var e=`import { z } from 'zod'
import { randomInt, shuffle } from '../../../shared/rng'
import { award, dice, finish, goto, partyGame, paceField, paceSchema, ranking, type PartyPublic, type PartyState, type Say, type Shown } from '../../party/engine'
import { EXTRAS, PICTURES } from './roles'

export const AGREE = 100
export const SURE = 300
export const TEST_WON = 200
/** What the screen test called \`stop\` aims for, in milliseconds. */
export const HOLD = 7000
/** How long the tapping test lasts, in milliseconds. */
export const TAP_TIME = 6000
export const CHOICES = 5
export const TESTS = ['taps', 'stop', 'count', 'sum'] as const
export type TestKind = (typeof TESTS)[number]

export const config = z.strictObject({ rounds: z.number().int().min(1).max(5), pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'choose' | 'cast' | 'role' | 'test' | 'given' | 'credits'
interface Test { kind: TestKind; ids: string[]; /** The number to match, for \`count\` and \`sum\`. */ n: number; terms: number[]; options: number[]; tries: { id: string; value: number }[] }
export interface State extends PartyState<Config, Phase> {
  round: number
  /** Numbers in PICTURES, shuffled. */
  reel: number[]
  drawn: number
  choices: number[]
  votes: Record<string, number>
  picture: number
  /** The parts in play, one for each player. */
  parts: string[]
  /** For each voter: who gets each part. */
  cast: Record<string, string[]>
  sure: Record<string, number>
  at: number
  /** Who got each part so far, or null when nobody did. */
  given: (string | null)[]
  test: Test | null
  tests: number
  /** Every part won in the whole game. */
  won: Record<string, string[]>
  gained: Record<string, number>
  credits: Record<string, string>
}
export const action = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('choose'), choice: z.number().int().min(0).max(CHOICES - 1) }),
  z.strictObject({ type: z.literal('cast'), who: z.array(z.string().max(60)).min(1).max(8), sure: z.number().int().min(0).max(7).nullable() }),
  z.strictObject({ type: z.literal('test'), value: z.number().int().min(0).max(100_000) }),
])
export type Action = z.infer<typeof action>
export interface Public extends PartyPublic<Phase> {
  config: Config
  round: number
  choices: { title: string; votes: number | null }[]
  picture: string | null
  parts: string[]
  given: (string | null)[]
  /** The part being handed out: how many votes each player got, and from whom. */
  at: number
  tally: Record<string, string[]>
  test: { kind: TestKind; ids: string[]; n: number | null; terms: number[]; options: number[]; tries: { id: string; value: number }[] | null } | null
  winner: string | null
  gained: Record<string, number>
  sure: string[]
  credits: Record<string, string>
}
export interface Private { cast: string[] | null; sure: number | null; tried: number | null }

const tally = (s: State, part: number): Record<string, string[]> => {
  const out: Record<string, string[]> = {}
  for (const [voter, who] of Object.entries(s.cast)) if (s.order.includes(who[part]!)) (out[who[part]!] ??= []).push(voter)
  return out
}
function open(s: State) { s.choices = Array.from({ length: CHOICES }, () => s.reel[s.drawn++ % s.reel.length]!); s.votes = {}; goto(s, 'choose') }
function leaders(s: State): string[] {
  const t = tally(s, s.at)
  const top = Math.max(0, ...Object.values(t).map((v) => v.length))
  return s.order.filter((id) => top && t[id]?.length === top)
}
function give(s: State, id: string | null, say: Say) {
  const part = s.parts[s.at]!
  s.given.push(id)
  s.gained = {}
  if (id) {
    const add = (who: string, n: number) => { s.gained[who] = (s.gained[who] ?? 0) + n; award(s, who, n) }
    ;(s.won[id] ??= []).push(part)
    for (const voter of tally(s, s.at)[id] ?? []) add(voter, s.sure[voter] === s.at ? SURE : AGREE)
    if (s.test) add(id, TEST_WON)
    say('match', \`\${s.names[id]} plays the \${part}\`, id)
  }
  goto(s, 'given')
}
function newTest(s: State, ids: string[]) {
  const rng = dice(s)
  const kind = TESTS[s.tests++ % TESTS.length]!
  const terms = kind === 'sum' ? [randomInt(rng, 6, 29), randomInt(rng, 6, 29), randomInt(rng, 3, 19)] : []
  const n = kind === 'count' ? randomInt(rng, 11, 27) : terms.reduce((a, b) => a + b, 0)
  s.test = { kind, ids, n, terms, options: kind === 'sum' ? shuffle(rng, [n, n + randomInt(rng, 1, 4), n - randomInt(rng, 1, 4), n + 10]) : [], tries: [] }
  goto(s, 'test')
}
/** The smaller, the better. */
const miss = (t: Test, value: number, place: number) => (t.kind === 'taps' ? -value : t.kind === 'stop' ? Math.abs(value - HOLD) : t.kind === 'count' ? Math.abs(value - t.n) : value === t.n ? place : 99)
function bestTry(s: State): string {
  const t = s.test!
  const tries = t.tries.filter((x) => s.order.includes(x.id))
  const ids = t.ids.filter((id) => s.order.includes(id))
  const scores = tries.map((x, i) => miss(t, x.value, i))
  const best = Math.min(...scores)
  if (!tries.length || (t.kind === 'sum' && best === 99)) return ids[randomInt(dice(s), 0, ids.length - 1)] ?? s.order[0]!
  return tries[scores.indexOf(best)]!.id
}
function bill(s: State): Record<string, string> {
  const spare = shuffle(dice(s), EXTRAS)
  return Object.fromEntries(s.order.map((id) => {
    const won = (s.won[id] ?? []).slice(-3)
    return [id, won.length > 2 ? \`\${won[0]} and \${won[1]}, with a touch of \${won[2]}\` : won.length ? won.join(' and ') : spare.pop() ?? EXTRAS[0]!]
  }))
}

export const engine = partyGame<Config, State, Action>({
  id: 'typecast',
  version: '1.0.0',
  title: 'Typecast',
  tagline: 'You were born to play the burnt toast.',
  description: 'The studio is casting, and all your friends are up for the parts. Decide who should play what, see what everybody else thought, and settle disputes with a screen test.',
  solarSystem: 'Party Games',
  minPlayers: 3,
  maxPlayers: 6,
  estimatedDuration: [10, 18],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Voting', 'Reading people', 'Quick challenges'],
  tags: ['party', 'funny', 'friends'],
  components: [\`\${PICTURES.length} pictures with six parts each\`, 'Four screen tests', 'A casting couch'],
  objective: 'See your friends the way the group sees them.',
  credits: 'Plays by the rules of Role Models. Unofficial, not connected with its publisher. Parts, wording and artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Score the most by casting people the way the whole group would.' },
    { title: 'The picture', body: \`Everybody votes for one of \${CHOICES} pictures. It has as many parts as there are players.\` },
    { title: 'Casting', body: 'Give every part to somebody, yourself included. Nobody can play two parts on your list. If you like, mark one part as “99% sure”.' },
    { title: 'The call', body: 'The parts are handed out one by one. Whoever the most people chose gets the part, so one person may end up with several.' },
    { title: 'Screen test', body: \`If the group is split, the tied players do a short test on their phones: tap the fastest, hold a pose for exactly \${HOLD / 1000} seconds, count the flashbulbs or add up the bill.\` },
    { title: 'Points', body: \`You gave the part to the person who got it: \${AGREE}.\\nYou were 99% sure of it and right: \${SURE} instead.\\nYou win a screen test: \${TEST_WON}.\` },
    { title: 'Winning', body: \`After \${c.rounds} \${c.rounds === 1 ? 'picture' : 'pictures'} the highest total wins, and everybody sees what they have become.\` },
  ],
  defaults: { rounds: 3, pace: 'normal' },
  config,
  fields: [{ key: 'rounds', type: 'integer', label: 'Pictures', help: 'Everybody is cast once in each.', min: 1, max: 5 }, paceField],
  artwork: { skin: 'typecast', planet: 'cratered', landscape: 'mesas', primary: '#B8862F', secondary: '#2E5E73', accent: '#F6E7C1', sky: '#1F2D3A', ground: '#4A3A2A' },
  action,

  begin(base, rng) {
    const s: State = { ...base, phase: 'choose', round: 1, reel: shuffle(rng, PICTURES.map((_, i) => i)), drawn: 0, choices: [], votes: {}, picture: -1, parts: [], cast: {}, sure: {}, at: 0, given: [], test: null, tests: randomInt(rng, 0, 3), won: {}, gained: {}, credits: {} }
    open(s)
    s.step = 1
    return s
  },
  phases: {
    choose: {
      ms: 20_000,
      who: (s) => s.order,
      legal: (s) => s.choices.map((_, choice) => ({ type: 'choose', choice })),
      check: (s, _id, a) => (a.type !== 'choose' ? 'Pick a picture first.' : s.choices[a.choice] === undefined ? 'That one is not there.' : null),
      take(s, id, a) { if (a.type === 'choose') s.votes[id] = a.choice },
      next(s, say) {
        const count = s.choices.map((_, i) => Object.values(s.votes).filter((v) => v === i).length)
        const top = count.flatMap((n, i) => (n === Math.max(...count) ? [i] : []))
        s.picture = s.choices[top[randomInt(dice(s), 0, top.length - 1)]!]!
        const p = PICTURES[s.picture]!
        Object.assign(s, { parts: shuffle(dice(s), p.parts).slice(0, s.order.length), cast: {}, sure: {}, given: [], at: 0, test: null })
        say('start', \`Now casting: \${p.title}\`)
        goto(s, 'cast')
      },
    },
    cast: {
      ms: 75_000,
      who: (s) => s.order,
      legal: (s) => s.order.map((_, turn) => ({ type: 'cast', who: s.parts.map((_p, i) => s.order[(i + turn) % s.order.length]!), sure: turn % 2 ? 0 : null })),
      check(s, _id, a) {
        if (a.type !== 'cast') return 'Hand out the parts first.'
        if (a.who.length !== s.parts.length) return 'Every part needs somebody.'
        if (a.who.some((id) => !s.order.includes(id))) return 'That person is not playing.'
        if (new Set(a.who).size !== a.who.length && s.parts.length <= s.order.length) return 'Nobody can play two parts on your list.'
        return a.sure !== null && a.sure >= s.parts.length ? 'That part is not there.' : null
      },
      take(s, id, a, say) { if (a.type === 'cast') { s.cast[id] = a.who; if (a.sure !== null) s.sure[id] = a.sure; say('place', \`\${s.names[id]} has a cast list\`, id) } },
      next(s) { s.at = 0; goto(s, 'role') },
    },
    role: {
      ms: 5500,
      next(s, say) { const top = leaders(s); s.test = null; if (top.length > 1) newTest(s, top); else give(s, top[0] ?? null, say) },
    },
    test: {
      ms: 25_000,
      who: (s) => s.test!.ids,
      legal: (s) => (s.test!.options.length ? s.test!.options : [20, 7100]).map((value) => ({ type: 'test', value })),
      check: (s, _id, a) => (a.type !== 'test' ? 'Do the screen test first.' : s.test!.options.length && !s.test!.options.includes(a.value) ? 'Pick one of the answers.' : null),
      take(s, id, a) { if (a.type === 'test') s.test!.tries.push({ id, value: s.test!.kind === 'taps' ? Math.min(a.value, 120) : a.value }) },
      next(s, say) { give(s, bestTry(s), say) },
    },
    given: {
      ms: (s) => (s.test ? 6000 : 3800),
      next(s) {
        s.test = null
        if (++s.at < s.parts.length) return goto(s, 'role')
        if (s.round < s.config.rounds) { s.round++; return open(s) }
        s.credits = bill(s)
        goto(s, 'credits')
      },
    },
    credits: { ms: 14_000, next: (s) => finish(s, 'That is a wrap') },
  },
  left(s, id) { delete s.cast[id]; delete s.votes[id] },
  show(s): Shown<Public> {
    const calling = s.phase === 'role' || s.phase === 'test' || s.phase === 'given'
    const t = s.test
    const done = s.phase === 'given'
    return {
      config: s.config, round: s.round, picture: s.phase === 'choose' || s.picture < 0 ? null : PICTURES[s.picture]!.title, parts: s.phase === 'choose' ? [] : s.parts, given: s.given, at: calling ? s.at : -1,
      choices: s.phase === 'choose' ? s.choices.map((c) => ({ title: PICTURES[c]!.title, votes: null })) : [],
      tally: calling ? tally(s, s.at) : {}, sure: calling ? s.order.filter((id) => s.sure[id] === s.at) : [],
      test: t && { kind: t.kind, ids: t.ids, n: t.kind === 'count' || done ? t.n : null, terms: t.terms, options: t.options, tries: done ? t.tries : null },
      winner: done ? (s.given.at(-1) ?? null) : null, gained: done ? s.gained : {}, credits: s.credits,
      progress: { label: \`Picture \${s.round} of \${s.config.rounds}\`, text: calling ? \`Part \${s.at + 1} of \${s.parts.length}\` : '', value: (s.round - 1 + (calling ? 0.2 + (0.8 * s.at) / s.parts.length : s.phase === 'credits' ? 1 : 0)) / s.config.rounds },
    }
  },
  mine: (s, id): Private => ({ cast: s.cast[id] ?? null, sure: s.sure[id] ?? null, tried: s.test?.tries.find((t) => t.id === id)?.value ?? null }),
  suggest(s, _id, rng) {
    if (s.phase === 'cast') return { type: 'cast', who: shuffle(rng, s.order).slice(0, s.parts.length), sure: randomInt(rng, 0, 1) ? randomInt(rng, 0, s.parts.length - 1) : null }
    if (s.phase === 'test' && !s.test!.options.length) return { type: 'test', value: s.test!.kind === 'stop' ? randomInt(rng, 5000, 9000) : randomInt(rng, 10, 40) }
    return null
  },
  result: (s) => ranking(s),
})
`;export{e as default};