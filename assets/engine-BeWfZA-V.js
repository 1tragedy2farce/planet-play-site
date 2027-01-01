var e=`import { z } from 'zod'
import { shuffle } from '../../../shared/rng'
import { award, dice, finish, goto, partyGame, paceField, paceSchema, type PartyPublic, type PartyState, type Shown } from '../../party/engine'
import { line } from '../../party/text'
import { CASES, CHOICES, RIVALS, STOCK } from './cases'

export const MAX_GAP = 50
/** What a perfect split is worth in each round. The last is the edge. */
export const VALUE = [1000, 1500, 2000]
export const WAVER = 100
export const HUNCH = 500

export const config = z.strictObject({ rounds: z.number().int().min(1).max(3), pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'write' | 'vote' | 'waver' | 'result' | 'break'
export type Side = 0 | 1
export interface Case { by: string; text: string; gap: string | null }
export interface State extends PartyState<Config, Phase> {
  /** \`rounds + 1\` is the last round, at the edge. */
  round: number
  /** Secret: what is still to come. */
  pile: string[]
  edges: string[]
  cases: Case[]
  at: number
  /** Voter to side. 0 is yes, or the first of two choices. */
  votes: Record<string, Side>
  wavered: string[]
  /** At the edge the writer says what this player will choose. */
  target: string | null
  hunch: Side | null
  gained: Record<string, number>
}
const side = z.union([z.literal(0), z.literal(1)])
export const action = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('write'), text: line(MAX_GAP) }),
  z.strictObject({ type: z.literal('skip') }),
  z.strictObject({ type: z.literal('vote'), side }),
  z.strictObject({ type: z.literal('hunch'), side }),
])
export type Action = z.infer<typeof action>
export interface Public extends PartyPublic<Phase> {
  config: Config
  round: number
  edge: boolean
  worth: number
  /** The writer and the votes are known only at the end. */
  now: { text: string; gap: string; by: string | null; number: number; of: number; sides: [string[], string[]]; wavered: string[]; target: string | null; hunch: Side | null; points: number } | null
  gained: Record<string, number>
}
export interface Private { text: string | null; writer: boolean; target: string | null }

const edge = (s: State) => s.round > s.config.rounds
const worth = (s: State) => (edge(s) ? VALUE[2]! : VALUE[Math.min(s.round, 2) - 1]!)
const now = (s: State) => s.cases[s.at]!
const voters = (s: State) => s.order.filter((id) => id !== now(s).by)
/** 1 for a split that could not be more even, 0 when everybody agrees. */
export const evenness = (yes: number, no: number) => (yes + no < 2 ? 0 : Math.min(yes, no) / Math.floor((yes + no) / 2))

function open(s: State) {
  s.cases = s.order.map((by) => ({ by, text: (edge(s) ? s.edges : s.pile).pop()!, gap: null }))
  s.at = -1
  goto(s, 'write')
}
function nextCase(s: State, say: (kind: string, text: string) => void) {
  if (edge(s) && s.at + 1 >= s.cases.length) return finish(s, 'Nobody fell in')
  Object.assign(s, { votes: {}, wavered: [], target: null, hunch: null, gained: {} })
  if (++s.at < s.cases.length) {
    if (edge(s) && now(s).by in s.scores) s.target = shuffle(dice(s), voters(s))[0]!
    return goto(s, 'vote')
  }
  s.round++
  say('start', edge(s) ? 'Now to the edge' : \`Round \${s.round}\`)
  goto(s, 'break')
}
function settle(s: State, say: (kind: string, text: string, id?: string) => void) {
  const c = now(s)
  const [yes, no] = [0, 1].map((x) => Object.values(s.votes).filter((v) => v === x).length) as [number, number]
  const give = (id: string, n: number) => { if (n && id in s.scores) { award(s, id, n); s.gained[id] = (s.gained[id] ?? 0) + n } }
  give(c.by, Math.round((worth(s) * evenness(yes, no)) / 10) * 10 + WAVER * s.wavered.length)
  if (s.target && s.hunch !== null && s.votes[s.target] === s.hunch) give(c.by, HUNCH)
  const e = evenness(yes, no)
  say(e === 1 ? 'crown' : e ? 'match' : 'miss', e === 1 ? \`Split down the middle by \${s.names[c.by]}!\` : e ? \`\${s.names[c.by]} divided the group\` : 'Everybody agrees, how dull', c.by)
  goto(s, 'result')
}
const vote = {
  legal: (s: State, id: string): Action[] => [0, 1].map((x) => ({ type: id === now(s).by ? 'hunch' : 'vote', side: x as Side })),
  check: (s: State, id: string, a: Action) => (a.type === (id === now(s).by ? 'hunch' : 'vote') ? null : id === now(s).by ? 'You wrote this one.' : 'Pick a side.'),
  take(s: State, id: string, a: Action, say: (kind: string, text: string, id?: string) => void) {
    if (a.type === 'hunch') s.hunch = a.side
    if (a.type !== 'vote') return
    s.votes[id] = a.side
    if (s.phase === 'waver') s.wavered.push(id)
    say('move', \`\${s.names[id]} has picked a side\`, id)
  },
}
const undecided = (s: State) => [...voters(s).filter((id) => !(id in s.votes)), ...(s.target && s.hunch === null ? [now(s).by] : [])]

export const engine = partyGame<Config, State, Action>({
  id: 'great-divide',
  version: '1.0.0',
  title: 'The Great Divide',
  tagline: 'If everybody agrees, you did it wrong.',
  description: 'Finish a tricky offer so that half the group says yes and the other half says no. The more evenly the friendship splits, the more you score.',
  solarSystem: 'Funny Answers',
  minPlayers: 3,
  maxPlayers: 8,
  estimatedDuration: [12, 22],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Writing', 'Voting'],
  tags: ['party', 'funny', 'writing'],
  components: [\`\${CASES.length} tricky offers\`, \`\${CHOICES.length} impossible choices\`, 'One canyon'],
  objective: 'Write things that the group cannot agree on.',
  credits: 'Plays by the rules of Split the Room. Unofficial, not connected with its publisher. Prompts and artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Score the most points by writing things that split the group in two.' },
    { title: 'Fill the gap', body: 'Everybody gets a different “would you?” offer with one detail missing, and secretly fills it in.' },
    { title: 'Pick a side', body: 'One offer is read out at a time. Everybody except the writer says yes or no. After the vote you see who wrote it.' },
    { title: 'Points', body: \`An even split is worth \${VALUE[0]} points in round 1\${c.rounds > 1 ? \` and \${VALUE[1]} after that\` : ''}. The further from even, the less you get, and nothing if everybody agrees.\\nTake your time and you waver: each player who picks a side in the second half of the time gives the writer another \${WAVER}.\` },
    { title: 'The edge', body: \`In the last round you see one of two choices and write the other, so that both are just as tempting. An even split is worth \${VALUE[2]}. While the others choose, say which one a certain player will take: \${HUNCH} more if you are right.\` },
    { title: 'Winning', body: \`After \${c.rounds} \${c.rounds === 1 ? 'round' : 'rounds'} and the edge, the highest total wins.\` },
  ],
  defaults: { rounds: 2, pace: 'normal' },
  config,
  fields: [{ key: 'rounds', type: 'integer', label: 'Rounds before the edge', help: 'Everybody writes once in each round.', min: 1, max: 3 }, paceField],
  artwork: { skin: 'great-divide', planet: 'banded', landscape: 'mesas', primary: '#D9592B', secondary: '#2C6E73', accent: '#FFD98A', sky: '#F2A65A', ground: '#7C2D1E' },
  action,

  begin(base, rng) {
    const s: State = { ...base, phase: 'write', round: 1, pile: shuffle(rng, CASES), edges: shuffle(rng, CHOICES), cases: [], at: -1, votes: {}, wavered: [], target: null, hunch: null, gained: {} }
    open(s)
    s.step = 1
    return s
  },
  phases: {
    write: {
      ms: 75_000,
      who: (s) => s.order,
      legal: () => [{ type: 'skip' }],
      check: (_s, _id, a) => (a.type === 'write' || a.type === 'skip' ? null : 'Fill the gap first.'),
      take(s, id, a, say) { if (a.type === 'write') { s.cases.find((c) => c.by === id)!.gap = a.text; say('place', \`\${s.names[id]} has made an offer\`, id) } },
      next(s, say) {
        s.cases = shuffle(dice(s), s.cases.filter((c) => c.gap !== null))
        nextCase(s, say)
      },
    },
    vote: { ms: 14_000, who: undecided, ...vote, next(s, say) { if (undecided(s).some((id) => id !== now(s).by)) { say('peek', 'Some of you are wavering'); goto(s, 'waver') } else settle(s, say) } },
    waver: { ms: 14_000, who: undecided, ...vote, next: settle },
    result: { ms: 8000, next: nextCase },
    break: { ms: 5000, next: open },
  },
  left(s, id) {
    if (s.phase === 'write') s.cases = s.cases.filter((c) => c.by !== id)
    if (s.target === id) s.target = null
  },
  show: (s): Shown<Public> => {
    const end = s.phase === 'result'
    const c = s.phase === 'vote' || s.phase === 'waver' || end ? (s.cases[s.at] ?? null) : null
    const all = s.config.rounds + 1
    return {
      config: s.config, round: s.round, edge: edge(s), worth: worth(s), gained: end ? s.gained : {},
      now: c && {
        text: c.text, gap: c.gap!, by: end ? c.by : null, number: s.at + 1, of: s.cases.length, wavered: s.wavered, target: end ? s.target : null, hunch: end ? s.hunch : null, points: end ? (s.gained[c.by] ?? 0) : 0,
        sides: end ? ([0, 1].map((x) => Object.keys(s.votes).filter((v) => s.votes[v] === x)) as [string[], string[]]) : [[], []],
      },
      progress: { label: edge(s) ? 'The edge' : \`Round \${s.round} of \${s.config.rounds}\`, text: c ? \`\${s.at + 1} of \${s.cases.length}\` : '', value: (s.round - 1 + (c ? (s.at + 1) / (s.cases.length + 1) : 0)) / all },
    }
  },
  mine: (s, id): Private => ({ text: s.phase === 'write' ? (s.cases.find((c) => c.by === id)?.text ?? null) : null, writer: s.at >= 0 && s.cases[s.at]?.by === id, target: s.target && s.cases[s.at]?.by === id ? s.names[s.target]! : null }),
  suggest(s, _id, rng) { const list = edge(s) ? RIVALS : STOCK; return s.phase === 'write' ? { type: 'write', text: list[Math.floor(rng.next() * list.length)]! } : null },
})
`;export{e as default};