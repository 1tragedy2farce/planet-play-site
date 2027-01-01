var e=`import { z } from 'zod'
import { randomInt, shuffle } from '../../../shared/rng'
import { award, finish, goto, partyGame, paceField, paceSchema, type PartyPublic, type PartyState, type Shown } from '../../party/engine'
import { CHARTS, FIGURES } from './figures'

export const FAR = 15
const OUT = 30
export const PICKS = 3
/** Points for a pick in the last question, by how high it ranks. */
const RANKED = [1000, 900, 800, 500, 400, 300, 200, 100, 0]

export const config = z.strictObject({ turns: z.number().int().min(0).max(3), pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'guess' | 'call' | 'reveal' | 'final' | 'final-reveal'
export type Call = 'much-lower' | 'lower' | 'higher' | 'much-higher'
export const CALLS: Call[] = ['much-lower', 'lower', 'higher', 'much-higher']
export interface State extends PartyState<Config, Phase> {
  turn: number
  turns: number
  batter: string
  /** Secret: numbers of figures still to come. */
  pile: number[]
  figure: number
  guess: number | null
  calls: Record<string, Call>
  shown: boolean
  gained: Record<string, number>
  chart: number
  /** The order in which the nine answers are listed. */
  listing: number[]
  picks: Record<string, number[]>
  /** How many rows of the final chart are uncovered, from the bottom up. */
  open: number
}
export const action = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('guess'), value: z.number().int().min(0).max(100) }),
  z.strictObject({ type: z.literal('call'), call: z.enum(['much-lower', 'lower', 'higher', 'much-higher']) }),
  z.strictObject({ type: z.literal('final'), picks: z.array(z.number().int().min(0).max(8)).length(PICKS) }),
])
export type Action = z.infer<typeof action>
export interface Public extends PartyPublic<Phase> {
  turn: number
  turns: number
  batter: string
  ask: string
  guess: number | null
  answer: number | null
  why: string | null
  /** Shown once everybody has called. */
  calls: Record<string, Call>
  gained: Record<string, number>
  final: { ask: string; unit: string; names: string[]; rows: { rank: number; name: string; value: number; pickers: string[]; points: number }[] } | null
}
export interface Private { call: Call | null; picks: number[] | null }

const others = (s: State) => s.order.filter((id) => id !== s.batter)
const figure = (s: State) => FIGURES[s.figure]!
const chart = (s: State) => CHARTS[s.chart]!
export const guessPoints = (guess: number, answer: number) => { const d = Math.abs(guess - answer); return d > OUT ? 0 : 1000 - 30 * d }
export function callPoints(call: Call, guess: number, answer: number) {
  const d = answer - guess
  if (call === 'higher') return d > 0 ? 500 : 0
  if (call === 'lower') return d < 0 ? 500 : 0
  return (call === 'much-higher' ? d > FAR : d < -FAR) ? 1000 : 0
}
const RIGHT_NOW = 'It is not your turn for that.'

function nextTurn(s: State) {
  s.turn++
  Object.assign(s, { guess: null, calls: {}, shown: false, gained: {} })
  if (s.turn > s.turns) return goto(s, 'final')
  s.batter = s.order[(s.turn - 1) % s.order.length]!
  s.figure = s.pile.pop()!
  goto(s, 'guess')
}

export const engine = partyGame<Config, State, Action>({
  id: 'ballpark-figures',
  version: '1.0.0',
  title: 'Ballpark Figures',
  tagline: 'Step up to the plate and take a wild guess.',
  description: 'One player swings at a percentage. Everybody else calls it high or low, or way off. The scoreboard has the true number, and it is rarely the one you expect.',
  solarSystem: 'Quick Thinking',
  minPlayers: 2,
  maxPlayers: 8,
  estimatedDuration: [10, 20],
  difficulty: 'easy',
  ageGuidance: '10+',
  mechanics: ['Estimating', 'Betting', 'Trivia'],
  tags: ['party', 'trivia', 'numbers'],
  components: [\`\${FIGURES.length} true percentages\`, \`\${CHARTS.length} last questions\`],
  objective: 'Guess close, and call the others’ guesses right.',
  credits: 'Plays by the rules of Guesspionage. Unofficial, not connected with its publisher. Questions and artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Score the most points by judging percentages.' },
    { title: 'At bat', body: 'Players take turns at the plate. On your turn you get a question with a percentage for an answer, and set the dial anywhere from 0 to 100.' },
    { title: 'Calling it', body: \`Everybody else says whether the true number is higher or lower. You can also call “much higher” or “much lower”, which is right only if the truth is more than \${FAR} away.\` },
    { title: 'Points', body: \`The batter gets 1,000 for an exact guess, 30 less for every point away, and nothing if it is more than \${OUT} away.\\nA right “higher” or “lower” is worth 500. A right “much higher” or “much lower” is worth 1,000.\` },
    { title: 'The last question', body: \`One question, nine possible answers. Everybody picks the \${PICKS} they think rank highest. Each pick scores by how high it really ranks, up to 1,000.\` },
    { title: 'Winning', body: \`\${c.turns ? \`Everybody bats \${c.turns === 1 ? 'once' : \`\${c.turns} times\`}.\` : 'Everybody bats twice with up to four players, and once with more.'} The highest total after the last question wins.\` },
  ],
  defaults: { turns: 0, pace: 'normal' },
  config,
  fields: [{ key: 'turns', type: 'choice', label: 'Turns at bat', help: 'How many questions each player gets.', options: [{ value: 0, label: 'By group size' }, { value: 1, label: '1' }, { value: 2, label: '2' }, { value: 3, label: '3' }] }, paceField],
  artwork: { skin: 'ballpark-figures', planet: 'banded', landscape: 'mesas', primary: '#2C7A46', secondary: '#C23B32', accent: '#FFE08A', sky: '#12304A', ground: '#8A5A34' },
  action,

  begin(base, rng) {
    const each = base.config.turns || (base.order.length <= 4 ? 2 : 1)
    const pile = shuffle(rng, FIGURES.map((_, i) => i))
    return {
      ...base, phase: 'guess', turn: 1, turns: each * base.order.length, batter: base.order[0]!, figure: pile.pop()!, pile, guess: null, calls: {}, shown: false, gained: {},
      chart: randomInt(rng, 0, CHARTS.length - 1), listing: shuffle(rng, [0, 1, 2, 3, 4, 5, 6, 7, 8]), picks: {}, open: 0,
    }
  },
  phases: {
    guess: {
      ms: 45_000,
      who: (s) => [s.batter],
      legal: () => Array.from({ length: 101 }, (_, value) => ({ type: 'guess', value })),
      check: (_s, _id, a) => (a.type === 'guess' ? null : RIGHT_NOW),
      take(s, id, a, say) { if (a.type === 'guess') { s.guess = a.value; say('place', \`\${s.names[id]} says \${a.value}%\`, id) } },
      next(s, say) { if (s.guess === null) { say('miss', \`\${s.names[s.batter]} struck out\`); return nextTurn(s) } goto(s, 'call') },
    },
    call: {
      ms: 25_000,
      who: others,
      legal: () => CALLS.map((call) => ({ type: 'call', call })),
      check: (_s, _id, a) => (a.type === 'call' ? null : RIGHT_NOW),
      take(s, id, a, say) { if (a.type === 'call') { s.calls[id] = a.call; say('move', \`\${s.names[id]} has made a call\`, id) } },
      next: (s) => goto(s, 'reveal'),
    },
    reveal: {
      ms: (s) => (s.shown ? 9000 : 3500),
      next(s, say) {
        if (s.shown) return nextTurn(s)
        s.shown = true
        s.step++
        const { answer } = figure(s)
        const points = guessPoints(s.guess!, answer)
        s.gained = { [s.batter]: points, ...Object.fromEntries(Object.entries(s.calls).map(([id, c]) => [id, callPoints(c, s.guess!, answer)])) }
        for (const [id, n] of Object.entries(s.gained)) award(s, id, n)
        say(points === 1000 ? 'crown' : points ? 'match' : 'miss', points === 1000 ? \`Home run! It is exactly \${answer}%\` : \`The real figure is \${answer}%\`)
      },
    },
    final: {
      ms: 45_000,
      who: (s) => s.order,
      legal: () => [0, 1, 2, 3, 4, 5, 6, 7, 8].flatMap((a) => [a + 1, a + 2, a + 3].filter((b) => b < 9).flatMap((b) => (b < 8 ? [{ type: 'final' as const, picks: [a, b, 8] }] : []))),
      check: (_s, _id, a) => (a.type !== 'final' ? RIGHT_NOW : new Set(a.picks).size === PICKS ? null : \`Pick \${PICKS} different answers.\`),
      take(s, id, a, say) { if (a.type === 'final') { s.picks[id] = a.picks; say('place', \`\${s.names[id]} has picked\`, id) } },
      next: (s) => goto(s, 'final-reveal'),
    },
    'final-reveal': {
      ms: (s) => (s.open >= 9 ? 9000 : s.open < 6 ? 1500 : 2600),
      next(s, say) {
        if (s.open >= 9) return finish(s, 'After the last question')
        s.open++
        s.step++
        const rank = 9 - s.open
        const [name] = chart(s).rows[rank]!
        for (const [id, picks] of Object.entries(s.picks)) if (picks.some((p) => s.listing[p] === rank)) award(s, id, RANKED[rank]!)
        say(rank < PICKS ? 'match' : 'flip', \`Number \${rank + 1}: \${name}\`)
      },
    },
  },
  left(s, id) {
    // Turns are counted in seats, so take the missing player's remaining ones off the end.
    s.turns = Math.max(s.turn, s.turn + Math.ceil(((s.turns - s.turn) * s.order.length) / (s.order.length + 1)))
    if (id === s.batter && s.phase === 'guess') { s.batter = s.order[(s.turn - 1) % s.order.length]!; goto(s, 'guess') }
  },
  show: (s): Shown<Public> => {
    const last = s.phase === 'final' || s.phase === 'final-reveal'
    return {
      turn: Math.min(s.turn, s.turns), turns: s.turns, batter: s.batter, ask: last ? chart(s).ask : figure(s).ask, guess: s.guess, answer: s.shown ? figure(s).answer : null, why: s.shown ? figure(s).why : null,
      calls: s.phase === 'reveal' ? s.calls : {}, gained: s.gained,
      final: last ? {
        ask: chart(s).ask, unit: chart(s).unit, names: s.listing.map((i) => chart(s).rows[i]![0]),
        rows: chart(s).rows.map(([name, value], rank) => ({ rank, name, value, pickers: Object.keys(s.picks).filter((id) => s.picks[id]!.some((p) => s.listing[p] === rank)), points: RANKED[rank]! })).filter((r) => r.rank >= 9 - s.open),
      } : null,
      progress: { label: last ? 'Last question' : 'At bat', text: last ? '' : \`\${Math.min(s.turn, s.turns)} of \${s.turns}\`, value: last ? 0.95 : (s.turn - 1) / (s.turns + 1) },
    }
  },
  mine: (s, id): Private => ({ call: s.calls[id] ?? null, picks: s.picks[id] ?? null }),
  suggest(s, _id, rng) {
    if (s.phase === 'guess') return { type: 'guess', value: Math.max(0, Math.min(100, figure(s).answer + randomInt(rng, -28, 28))) }
    if (s.phase === 'final') return { type: 'final', picks: shuffle(rng, [0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 3) }
    return null
  },
})
`;export{e as default};