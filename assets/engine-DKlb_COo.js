var e=`import { z } from 'zod'
import { shuffle } from '../../../shared/rng'
import { dice, finish, goto, partyGame, paceField, paceSchema, ranking, type PartyPublic, type PartyState, type Shown } from '../../party/engine'
import { SURVEYS } from './surveys'

export const TEAMS = ['Clovers', 'Thistles'] as const
export const START = 3
export const PICKS = 3
/** Cells in the last round. */
export const LAST_CELLS = 6
/** What each round asks for: places in the ranking. */
export const TASKS = [{ want: [1, 2, 3, 4], text: 'Find the top four' }, { want: [1, 2, 3], text: 'Find the top three' }, { want: [2, 3, 4], text: 'Find numbers 2, 3 and 4, but not number 1' }]
export const LAST_TASK = 'Open them from least to most popular'

export const config = z.strictObject({ rounds: z.number().int().min(1).max(3), pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'rank' | 'open' | 'shown' | 'table'
export interface State extends PartyState<Config, Phase> {
  side: Record<string, number>
  pots: [number, number]
  /** One more than \`rounds\` for the last one. */
  round: number
  deck: number[]
  /** Answers on the comb. */
  answers: string[]
  ask: string
  ranks: Record<string, number[]>
  /** Place of each answer, 1 for the most popular. Secret. */
  places: number[]
  weight: number[]
  opened: number[]
  turn: number
  /** Counts turns for each team: the scout decides when the team is split. */
  turns: [number, number]
  votes: Record<string, number>
  /** Last round: cells already tried for the place that is next. */
  tried: number[]
  last: { cell: number; good: boolean; team: number } | null
}
export const action = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('rank'), picks: z.array(z.number().int().min(0).max(7)).length(PICKS) }),
  z.strictObject({ type: z.literal('open'), cell: z.number().int().min(0).max(7) }),
])
export type Action = z.infer<typeof action>
export interface Public extends PartyPublic<Phase> {
  config: Config
  side: Record<string, number>
  pots: [number, number]
  round: number
  final: boolean
  ask: string
  task: string
  cells: { text: string; place: number | null; weight: number | null; good: boolean; tried: boolean }[]
  turn: number
  scout: string | null
  /** Wanted places still to be found. */
  left: number[]
  last: { text: string; place: number | null; good: boolean; team: number } | null
}
export interface Private { picks: number[] | null; /** What your own team is pointing at. */ team: Record<string, number> }

const final = (s: State) => s.round > s.config.rounds
const team = (s: State, t: number) => s.order.filter((id) => s.side[id] === t)
const scout = (s: State): string | undefined => { const t = team(s, s.turn); return t[s.turns[s.turn as 0 | 1] % Math.max(1, t.length)] }
const wanted = (s: State) => (final(s) ? s.answers.map((_, i) => i + 1) : TASKS[s.round - 1]!.want)
const missing = (s: State) => wanted(s).filter((p) => !s.opened.includes(s.places.indexOf(p)))
/** In the last round the next one is always the least popular that is still closed. */
const isGood = (s: State, cell: number) => (final(s) ? s.places[cell] === Math.max(...missing(s)) : wanted(s).includes(s.places[cell]!))
const free = (s: State) => s.answers.map((_, i) => i).filter((i) => !s.opened.includes(i) && !s.tried.includes(i))

function survey(s: State) {
  const q = SURVEYS[s.deck.pop()!]!
  s.ask = q.ask
  s.answers = shuffle(dice(s), q.answers).slice(0, final(s) ? LAST_CELLS : 8)
  Object.assign(s, { ranks: {}, places: [], weight: [], opened: [], votes: {}, tried: [], last: null })
  goto(s, 'rank')
}
/** Three points for a first place, two for a second, one for a third. Level answers are parted by first places, then by lot. */
export function count(answers: number, ranks: number[][], lots: number[]): { weight: number[]; places: number[] } {
  const weight = Array.from({ length: answers }, (_, i) => ranks.reduce((n, r) => n + (r.includes(i) ? PICKS - r.indexOf(i) : 0), 0))
  const firsts = Array.from({ length: answers }, (_, i) => ranks.filter((r) => r[0] === i).length)
  const sorted = weight.map((_, i) => i).sort((a, b) => weight[b]! - weight[a]! || firsts[b]! - firsts[a]! || lots[a]! - lots[b]!)
  return { weight, places: weight.map((_, i) => sorted.indexOf(i) + 1) }
}
function pour(s: State, t: number, n: number) { s.pots[t as 0 | 1] = Math.max(0, s.pots[t as 0 | 1] + n); for (const id of team(s, t)) s.scores[id] = s.pots[t as 0 | 1] }

export const engine = partyGame<Config, State, Action>({
  id: 'whats-the-buzz',
  version: '1.0.0',
  title: 'What’s the Buzz?',
  tagline: 'One hive, many opinions.',
  description: 'Everybody secretly ranks their favourites. Then two swarms open the honeycomb, cell by cell, and try to find out what the whole hive likes best.',
  solarSystem: 'Party Games',
  minPlayers: 2,
  maxPlayers: 8,
  estimatedDuration: [10, 18],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Voting', 'Teams', 'Reading people'],
  tags: ['party', 'teams', 'friends', 'opinions'],
  components: [\`\${SURVEYS.length} questions about taste\`, 'A honeycomb', 'Pots of honey'],
  objective: 'Know what the whole group likes, and end with the most honey.',
  credits: 'Plays by the rules of The Poll Mine. Unofficial, not connected with its publisher. Questions, wording and artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Be the team with the most pots of honey at the end.' },
    { title: 'Rank', body: \`Everybody privately picks their own top \${PICKS} out of eight answers. First place is worth 3 points to an answer, second 2 and third 1. That makes one ranking for the whole group, both teams together.\` },
    { title: 'Open the comb', body: \`Every answer hides in a cell. The teams take turns to open one. Each round asks for certain places in the ranking: \${TASKS.slice(0, c.rounds).map((t) => t.text.toLowerCase()).join(', then ')}.\` },
    { title: 'Honey', body: \`Both teams start with \${START} pots. A cell that was asked for earns a pot. Any other costs one, if you have one. The round ends when everything asked for has been found.\` },
    { title: 'One team, one cell', body: 'Everybody on the team points at a cell. The one with the most fingers is opened. If you are split, the scout decides, and that is somebody else every turn.' },
    { title: 'Last round', body: \`Six answers, to be opened in order from least to most popular. The right one earns a pot and stays open. A wrong one costs a pot and closes again, and it is the other team’s turn.\` },
  ],
  defaults: { rounds: 3, pace: 'normal' },
  config,
  fields: [{ key: 'rounds', type: 'integer', label: 'Rounds before the last', help: 'Each asks for something harder.', min: 1, max: 3 }, paceField],
  artwork: { skin: 'whats-the-buzz', planet: 'banded', landscape: 'dunes', primary: '#E8A013', secondary: '#6C8F3C', accent: '#FFF0BF', sky: '#8CC4D8', ground: '#7BA145' },
  action,

  begin(base, rng) {
    const s: State = { ...base, phase: 'rank', side: Object.fromEntries(shuffle(rng, base.order).map((id, i) => [id, i % 2])), pots: [START, START], round: 1, deck: shuffle(rng, SURVEYS.map((_, i) => i)), answers: [], ask: '', ranks: {}, places: [], weight: [], opened: [], turn: 0, turns: [0, 0], votes: {}, tried: [], last: null }
    for (const id of s.order) s.scores[id] = START
    survey(s)
    s.step = 1
    return s
  },
  phases: {
    rank: {
      ms: 45_000,
      who: (s) => s.order,
      legal: (s) => s.answers.map((_, i) => ({ type: 'rank', picks: [i, (i + 1) % s.answers.length, (i + 3) % s.answers.length] })),
      check: (s, _id, a) => (a.type !== 'rank' ? 'Rank your favourites first.' : new Set(a.picks).size < PICKS ? 'Pick three different ones.' : a.picks.some((i) => i >= s.answers.length) ? 'That answer is not there.' : null),
      take(s, id, a, say) { if (a.type === 'rank') { s.ranks[id] = a.picks; say('place', \`\${s.names[id]} has made up their mind\`, id) } },
      next(s, say) {
        const rng = dice(s)
        Object.assign(s, count(s.answers.length, Object.values(s.ranks), s.answers.map(() => rng.next())))
        // The team with less honey begins. When they are level, they take turns.
        s.turn = s.pots[0] === s.pots[1] ? (s.round + 1) % 2 : s.pots[0] < s.pots[1] ? 0 : 1
        say('start', \`The \${TEAMS[s.turn]} begin\`)
        goto(s, 'open')
      },
    },
    open: {
      ms: 30_000,
      who: (s) => team(s, s.turn),
      legal: (s) => free(s).map((cell) => ({ type: 'open', cell })),
      check: (s, _id, a) => (a.type !== 'open' ? 'Point at a cell.' : !free(s).includes(a.cell) ? 'You cannot open that one.' : null),
      take(s, id, a) { if (a.type === 'open') s.votes[id] = a.cell },
      next(s, say) {
        const votes = Object.entries(s.votes).filter(([id]) => s.side[id] === s.turn)
        const fingers = (cell: number) => votes.filter(([, c]) => c === cell).length
        const most = Math.max(0, ...votes.map(([, c]) => fingers(c)))
        const top = free(s).filter((c) => most && fingers(c) === most)
        const lead = s.votes[scout(s) ?? '']
        const pool = top.length ? top : free(s)
        const cell = lead !== undefined && pool.includes(lead) ? lead : pool[Math.floor(dice(s).next() * pool.length)]!
        const good = isGood(s, cell)
        s.last = { cell, good, team: s.turn }
        if (good || !final(s)) s.opened.push(cell)
        if (final(s)) { if (good) s.tried = []; else s.tried.push(cell) }
        pour(s, s.turn, good ? 1 : -1)
        s.turns[s.turn as 0 | 1]++
        say(good ? 'match' : 'miss', good ? \`“\${s.answers[cell]}” is number \${s.places[cell]}\` : \`“\${s.answers[cell]}” was the wrong cell\`)
        goto(s, 'shown')
      },
    },
    shown: { ms: 3800, next(s) { s.votes = {}; if (!missing(s).length) return goto(s, 'table'); s.turn = 1 - s.turn; goto(s, 'open') } },
    table: {
      ms: 9000,
      next(s) {
        if (final(s)) return finish(s, s.pots[0] === s.pots[1] ? 'Both swarms go home with the same honey' : \`The \${TEAMS[s.pots[0] > s.pots[1] ? 0 : 1]} have the most honey\`)
        s.round++
        survey(s)
      },
    },
  },
  left(s, id) { delete s.ranks[id]; delete s.votes[id]; if (!(team(s, 0).length && team(s, 1).length)) finish(s, 'One of the swarms has flown away') },
  unit: (n) => \`\${n} \${n === 1 ? 'pot' : 'pots'}\`,
  show(s): Shown<Public> {
    const counted = s.phase !== 'rank'
    const all = s.phase === 'table'
    const place = (i: number) => (counted && (all || s.opened.includes(i)) ? s.places[i]! : null)
    return {
      config: s.config, side: s.side, pots: s.pots, round: s.round, final: final(s), ask: s.ask, task: final(s) ? LAST_TASK : TASKS[s.round - 1]!.text, turn: s.turn, scout: s.phase === 'open' ? (scout(s) ?? null) : null,
      cells: s.answers.map((text, i) => ({ text, place: place(i), weight: place(i) === null ? null : s.weight[i]!, good: counted && s.opened.includes(i) && (final(s) || wanted(s).includes(s.places[i]!)), tried: s.tried.includes(i) })),
      left: counted ? missing(s) : [], last: s.phase === 'shown' && s.last ? { text: s.answers[s.last.cell]!, place: place(s.last.cell), good: s.last.good, team: s.last.team } : null,
      progress: { label: final(s) ? 'Last round' : \`Round \${s.round} of \${s.config.rounds + 1}\`, text: counted ? \`\${missing(s).length} to find\` : 'Ranking', value: (s.round - 1 + (counted ? 0.3 + (0.7 * (wanted(s).length - missing(s).length)) / wanted(s).length : 0)) / (s.config.rounds + 1) },
    }
  },
  mine: (s, id): Private => ({ picks: s.ranks[id] ?? null, team: s.phase === 'open' ? Object.fromEntries(Object.entries(s.votes).filter(([v]) => s.side[v] === s.side[id])) : {} }),
  result: (s) => ({ ...ranking(s, (n) => \`\${n} \${n === 1 ? 'pot' : 'pots'} of honey\`), stats: TEAMS.map((label, i) => ({ label, value: \`\${s.pots[i as 0 | 1]}\` })) }),
})
`;export{e as default};