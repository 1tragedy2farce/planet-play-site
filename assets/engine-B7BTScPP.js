var e=`import { z } from 'zod'
import { shuffle } from '../../../shared/rng'
import { award, dice, finish, goto, partyGame, paceField, paceSchema, ranking, type PartyPublic, type PartyState, type Say, type Shown } from '../../party/engine'
import { line, same } from '../../party/text'
import { BLIND, OPEN, TRIPLE, type Card } from './prompts'

export const MAX_ANSWER = 32
const FIELD = 8
/** Heats: 0 to 3 are the first races, 4 and 5 the semi-finals, 6 the final. */
const HEATS = 7
const DECKS = [OPEN, BLIND, TRIPLE]
/** For a right bet the winner's share of the votes is multiplied by this, and by the number of the round. */
export const POT = 1000
export const PRIZE = 1500
export const money = (n: number) => \`$\${n.toLocaleString('en-US')}\`

export const config = z.strictObject({ rounds: z.number().int().min(1).max(3), pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'write' | 'title' | 'bet' | 'vote' | 'result' | 'champion'
interface Runner { text: string; by: string[] }
export interface State extends PartyState<Config, Phase> {
  round: number
  /** Secret: numbers of prompt cards for the three rounds. */
  cards: number[]
  /** What everybody wrote, before the start. */
  written: { by: string; text: string }[]
  runners: Runner[]
  heat: number
  /** Winner of each heat that has been run, as numbers in \`runners\`. */
  winners: number[]
  bets: Record<string, 0 | 1>
  votes: Record<string, 0 | 1>
  photo: boolean
  gained: Record<string, number>
}
const side = z.union([z.literal(0), z.literal(1)])
export const action = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('write'), text: line(MAX_ANSWER) }),
  z.strictObject({ type: z.literal('skip') }),
  z.strictObject({ type: z.literal('bet'), side }),
  z.strictObject({ type: z.literal('vote'), side }),
])
export type Action = z.infer<typeof action>
export type Kind = 'open' | 'blind' | 'triple'
export interface Public extends PartyPublic<Phase> {
  config: Config
  round: number
  kind: Kind
  /** What the current race is about, or the question while people write. */
  title: string
  asked: string
  each: number
  runners: { text: string; by: string[] | null }[]
  heat: number
  pair: [number, number] | null
  winners: number[]
  end: { votes: [string[], string[]]; bets: [string[], string[]]; winner: 0 | 1; photo: boolean; gained: Record<string, number> } | null
}
export interface Private { written: string[]; left: number; bet: 0 | 1 | null }

const card = (s: State): Card => DECKS[s.round - 1]![s.cards[s.round - 1]!]!
/** Two answers each in a small group, one in a larger one. */
const each = (s: State) => (s.order.length <= 4 ? 2 : 1)
const pairOf = (s: State): [number, number] => (s.heat < 4 ? [s.heat * 2, s.heat * 2 + 1] : s.heat < 6 ? [s.winners[(s.heat - 4) * 2]!, s.winners[(s.heat - 4) * 2 + 1]!] : [s.winners[4]!, s.winners[5]!])
const stage = (s: State) => (s.heat < 4 ? 0 : s.heat < 6 ? 1 : 2)
const titleOf = (s: State) => { const { ask, real } = card(s); return real.length > 1 ? real[stage(s)]! : (real[0] ?? ask) }
const sides = (m: Record<string, 0 | 1>): [string[], string[]] => [0, 1].map((x) => Object.keys(m).filter((id) => m[id] === x)) as [string[], string[]]
const count = (s: State, id: string) => s.written.filter((w) => w.by === id).length

function startHeat(s: State) {
  Object.assign(s, { bets: {}, votes: {}, photo: false, gained: {} })
  // In a triple blind race the question changes with every stage, so show the new one first.
  goto(s, s.heat === 0 || (card(s).real.length > 1 && (s.heat === 4 || s.heat === 6)) ? 'title' : 'bet')
}

export const engine = partyGame<Config, State, Action>({
  id: 'answer-derby',
  version: '1.0.0',
  title: 'The Answer Derby',
  tagline: 'Back the right nonsense.',
  description: 'Your answers line up at the gate, two by two. Bet on which one the crowd will love, then join the crowd and decide. In later rounds nobody knows what the race is about.',
  solarSystem: 'Funny Answers',
  minPlayers: 3,
  maxPlayers: 8,
  estimatedDuration: [15, 25],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Writing', 'Betting', 'Voting', 'Tournament'],
  tags: ['party', 'funny', 'betting'],
  components: [\`\${OPEN.length + BLIND.length + TRIPLE.length} race cards\`, 'A track for eight answers'],
  objective: 'Finish with the most money by betting on the winning answers.',
  credits: 'Plays by the rules of Bracketeering. Unofficial, not connected with its publisher. Prompts and artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Finish with the most money.' },
    { title: 'The runners', body: 'Everybody answers the same prompt: two answers each with three or four players, one each with more. Eight answers line up in a knockout. The stable adds runners to fill empty places.' },
    { title: 'Every race', body: 'Two answers race at a time. First everybody secretly bets on which one will win. Then everybody votes for the better answer. More votes wins, and the winner runs again until one is left. A dead heat is settled by a photo finish, which is pure luck.' },
    { title: 'Money', body: \`If you bet on the winner you earn up to \${money(POT)}: the larger its share of the votes, the more you get. Whoever wrote the champion earns \${money(PRIZE)}. All the money is doubled in round 2 and tripled in round 3.\` },
    ...(c.rounds > 1 ? [{ title: 'Round 2: blind', body: 'You answer a harmless prompt. Only at the gate do you find out what the race is really about.' }] : []),
    ...(c.rounds > 2 ? [{ title: 'Round 3: triple blind', body: 'The same again, but the question changes for the semi-finals and once more for the final.' }] : []),
    { title: 'Winning', body: \`After \${c.rounds} \${c.rounds === 1 ? 'round' : 'rounds'}, the richest player wins.\` },
  ],
  defaults: { rounds: 3, pace: 'normal' },
  config,
  fields: [{ key: 'rounds', type: 'integer', label: 'Rounds', help: 'Open, then blind, then triple blind.', min: 1, max: 3 }, paceField],
  artwork: { skin: 'answer-derby', planet: 'banded', landscape: 'mesas', primary: '#1F6B45', secondary: '#D8A62B', accent: '#FBF1D6', sky: '#7FB7D6', ground: '#9A6A3C' },
  action,

  begin: (base, rng) => ({ ...base, phase: 'write', round: 1, cards: DECKS.map((d) => Math.floor(rng.next() * d.length)), written: [], runners: [], heat: 0, winners: [], bets: {}, votes: {}, photo: false, gained: {} }),
  phases: {
    write: {
      ms: (s) => (each(s) === 2 ? 75_000 : 50_000),
      who: (s) => s.order,
      legal: () => [{ type: 'skip' }],
      check: (s, id, a) => (a.type === 'skip' ? null : a.type !== 'write' ? 'Write your answer first.' : s.written.some((w) => w.by === id && same(w.text, a.text)) ? 'You already sent that one.' : null),
      take(s, id, a, say) {
        if (a.type === 'write') s.written.push({ by: id, text: a.text })
        if (a.type === 'write' && count(s, id) < each(s)) return true
        say('place', \`\${s.names[id]} is at the gate\`, id)
      },
      next(s) {
        const runners: Runner[] = []
        for (const w of s.written) {
          const twin = runners.find((r) => same(r.text, w.text))
          if (!twin) runners.push({ text: w.text, by: [w.by] })
          else if (!twin.by.includes(w.by)) twin.by.push(w.by)
        }
        for (const text of shuffle(dice(s), card(s).fill)) if (runners.length < FIELD && !runners.some((r) => same(r.text, text))) runners.push({ text, by: [] })
        // Every filler was already taken: number the last ones so that the field is always full.
        for (let i = 1; runners.length < FIELD; i++) runners.push({ text: \`Mystery runner \${i}\`, by: [] })
        s.runners = shuffle(dice(s), runners.slice(0, FIELD))
        s.heat = 0
        s.winners = []
        startHeat(s)
      },
    },
    title: { ms: 5000, next: (s) => goto(s, 'bet') },
    bet: {
      ms: 20_000,
      who: (s) => s.order,
      legal: () => [{ type: 'bet', side: 0 }, { type: 'bet', side: 1 }],
      check: (_s, _id, a) => (a.type === 'bet' ? null : 'Place your bet first.'),
      take(s, id, a, say) { if (a.type === 'bet') { s.bets[id] = a.side; say('move', \`\${s.names[id]} has placed a bet\`, id) } },
      next: (s) => goto(s, 'vote'),
    },
    vote: {
      ms: 20_000,
      who: (s) => s.order,
      legal: () => [{ type: 'vote', side: 0 }, { type: 'vote', side: 1 }],
      check: (_s, _id, a) => (a.type === 'vote' ? null : 'Vote for the better answer.'),
      take(s, id, a, say) { if (a.type === 'vote') { s.votes[id] = a.side; say('move', \`\${s.names[id]} has voted\`, id) } },
      next(s, say) {
        const [a, b] = sides(s.votes).map((x) => x.length) as [number, number]
        s.photo = a === b
        const win: 0 | 1 = s.photo ? (dice(s).next() < 0.5 ? 0 : 1) : a > b ? 0 : 1
        const part = a + b ? Math.max(a, b) / (a + b) : 0.5
        s.winners.push(pairOf(s)[win])
        for (const id of sides(s.bets)[win]) { s.gained[id] = Math.round((POT * part * s.round) / 10) * 10; award(s, id, s.gained[id]!) }
        say(s.photo ? 'peek' : 'match', \`\${s.photo ? 'Photo finish! ' : ''}“\${s.runners[pairOf(s)[win]]!.text}” wins\`)
        goto(s, 'result')
      },
    },
    result: {
      ms: 6500,
      next(s, say) {
        s.heat++
        if (s.heat < HEATS) return startHeat(s)
        const best = s.runners[s.winners[6]!]!
        for (const id of best.by) award(s, id, PRIZE * s.round)
        say('crown', best.by.length ? \`\${best.by.map((id) => s.names[id]).join(' and ')} wrote the champion\` : 'The champion came from the stable', best.by[0])
        goto(s, 'champion')
      },
    },
    champion: { ms: 8000, next: nextRound },
  },
  show(s): Shown<Public> {
    const racing = s.phase !== 'write'
    const end = s.phase === 'result'
    const pair = racing && s.phase !== 'champion' ? pairOf(s) : null
    return {
      config: s.config, round: s.round, kind: (['open', 'blind', 'triple'] as const)[s.round - 1]!, title: racing ? (s.phase === 'champion' ? titleOf({ ...s, heat: 6 }) : titleOf(s)) : card(s).ask, asked: card(s).ask, each: each(s),
      runners: s.runners.map((r) => ({ text: r.text, by: s.phase === 'champion' ? r.by : null })), heat: s.heat, pair, winners: s.winners,
      end: end ? { votes: sides(s.votes), bets: sides(s.bets), winner: s.winners.at(-1) === pair![0] ? 0 : 1, photo: s.photo, gained: s.gained } : null,
      progress: { label: \`Round \${s.round} of \${s.config.rounds}\`, text: racing && s.heat < HEATS ? (s.heat < 4 ? \`Race \${s.heat + 1} of 7\` : s.heat < 6 ? 'Semi-final' : 'Final') : '', value: (s.round - 1 + (racing ? s.heat : 0) / HEATS) / s.config.rounds },
    }
  },
  mine: (s, id): Private => ({ written: s.written.filter((w) => w.by === id).map((w) => w.text), left: Math.max(0, each(s) - count(s, id)), bet: s.bets[id] ?? null }),
  unit: money,
  suggest(s, _id, rng) { return s.phase === 'write' ? { type: 'write', text: card(s).fill[Math.floor(rng.next() * card(s).fill.length)]! } : null },
  result: (s) => ranking(s, money),
})
function nextRound(s: State, say: Say) {
  if (s.round >= s.config.rounds) return finish(s, 'The last race has been run')
  Object.assign(s, { round: s.round + 1, written: [], runners: [], winners: [], heat: 0 })
  say('start', s.round === 2 ? 'Round 2: a blind race' : 'Round 3: triple blind')
  goto(s, 'write')
}
`;export{e as default};