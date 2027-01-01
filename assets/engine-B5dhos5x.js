var e=`import { z } from 'zod'
import { randomInt, shuffle } from '../../../shared/rng'
import { award, dice, finish, goto, partyGame, paceField, paceSchema, ranking, type PartyPublic, type PartyState, type Say, type Shown } from '../../party/engine'
import { line, same } from '../../party/text'
import { CHESTNUTS, KINDS, SETUPS, WORDS, tell, type Kind } from './jokes'

export const MAX_WORD = 24
export const MAX_PUNCH = 90
/** Words everybody supplies at the door. */
export const ENTRY = 3
/** Points for two jokes to share, by round. */
export const PURSE = [1000, 2000, 3000]
/** Laughs one player can send during one joke. */
export const LAUGHS = 8
const KEYS = Object.keys(KINDS) as Kind[]

export const config = z.strictObject({ rounds: z.number().int().min(1).max(2), pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'words' | 'write' | 'live' | 'auto' | 'vote' | 'result' | 'break'
interface Word { text: string; kind: Kind; by: string | null }
export interface Joke {
  by: string
  /** Number in SETUPS. */
  setup: number
  /** The joke start with its subject, or null until one is picked. */
  start: string | null
  punch: string | null
  /** The player tells it, instead of the game. Null until decided. */
  live: boolean | null
  /** Written by the hens, so it earns half. */
  house: boolean
  /** In the last round: whose punchline this one has to beat, and what it was. */
  old: { by: string; punch: string } | null
  round: number
}
export interface State extends PartyState<Config, Phase> {
  /** One more than \`rounds\` for the last round. */
  round: number
  words: Word[]
  /** What each player has to choose between: words, or jokes in the last round. */
  offers: Record<string, string[]>
  /** For the last round: the jokes behind those offers, as numbers in \`jokes\`. */
  olds: Record<string, number[]>
  setups: number[]
  drawn: number
  jokes: Joke[]
  /** First joke of this round in \`jokes\`. */
  from: number
  /** Jokes that meet, as numbers in \`jokes\`. */
  bouts: number[][]
  at: number
  /** Which joke of the bout is on stage. */
  turn: number
  /** The punchline is out. */
  said: boolean
  laughs: number[]
  made: Record<string, number>
  votes: Record<string, number>
  gained: Record<string, number>
}
export const action = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('word'), text: line(MAX_WORD) }),
  z.strictObject({ type: z.literal('pass') }),
  z.strictObject({ type: z.literal('subject'), option: z.number().int().min(0).max(9) }),
  z.strictObject({ type: z.literal('punch'), text: line(MAX_PUNCH) }),
  z.strictObject({ type: z.literal('chestnut') }),
  z.strictObject({ type: z.literal('tell'), live: z.boolean() }),
  z.strictObject({ type: z.literal('go') }),
  z.strictObject({ type: z.literal('laugh') }),
  z.strictObject({ type: z.literal('vote'), joke: z.number().int().min(0).max(2) }),
])
export type Action = z.infer<typeof action>
export interface ShownJoke { by: string; start: string; punch: string | null; old: { by: string; punch: string } | null; live: boolean; laughs: number; votes: string[] | null; gained: number; house: boolean }
export interface Public extends PartyPublic<Phase> {
  config: Config
  round: number
  last: boolean
  purse: number
  /** How far everybody is: words supplied, or steps of the joke. */
  steps: Record<string, number>
  jokes: ShownJoke[]
  turn: number
  bout: number
  bouts: number
}
export interface Private {
  /** What kind of word to supply, and how many are still to come. */
  word: { kind: string; number: number } | null
  setup: string | null
  offers: string[]
  start: string | null
  punch: string | null
  old: string | null
  /** The joke to perform. */
  script: { start: string; punch: string; said: boolean } | null
  /** Your own joke in this bout, or -1. */
  own: number
}

const last = (s: State) => s.round > s.config.rounds
const purse = (s: State) => (last(s) ? PURSE[2]! : PURSE[s.round - 1]!)
const jokeOf = (s: State, id: string) => s.jokes.find((j, i) => i >= s.from && j.by === id)
const bout = (s: State) => (s.bouts[s.at] ?? []).map((i) => s.jokes[i]!)
const now = (s: State) => bout(s)[s.turn]!
/** Two rivals leave the vote to the rest. When three meet, everybody votes, but not for themselves. */
const voters = (s: State) => (bout(s).length > 2 ? s.order : s.order.filter((id) => !bout(s).some((j) => j.by === id)))
const kindFor = (s: State, id: string, n: number): Kind => KEYS[(Math.max(0, s.order.indexOf(id)) + n * 2) % KEYS.length]!
const given = (s: State, id: string) => s.words.filter((w) => w.by === id).length

function deal(s: State) {
  s.offers = {}
  s.olds = {}
  s.from = s.jokes.length
  const rng = dice(s)
  if (last(s)) {
    const pool = shuffle(rng, s.jokes.map((_, i) => i))
    for (const id of s.order) {
      const mine = pool.filter((i) => s.jokes[i]!.by !== id).slice(0, 3)
      s.olds[id] = mine
      s.offers[id] = mine.map((i) => s.jokes[i]!.start!)
      for (const i of mine) pool.push(...pool.splice(pool.indexOf(i), 1))
      s.jokes.push({ by: id, setup: 0, start: null, punch: null, live: null, house: false, old: null, round: s.round })
    }
    return goto(s, 'write')
  }
  for (const id of s.order) {
    const setup = s.setups[s.drawn++ % s.setups.length]!
    const { kind } = SETUPS[setup]!
    // Words from other people first, then from the hens. Nobody is offered their own.
    const mine: string[] = []
    for (const t of [...shuffle(rng, s.words.filter((w) => w.kind === kind && w.by !== id)).map((w) => w.text), ...shuffle(rng, WORDS[kind])]) if (mine.length < 4 && !mine.some((m) => same(m, t))) mine.push(t)
    s.offers[id] = shuffle(rng, mine)
    s.jokes.push({ by: id, setup, start: null, punch: null, live: null, house: false, old: null, round: s.round })
  }
  goto(s, 'write')
}
const chestnut = (s: State, j: Joke) => { j.punch = CHESTNUTS[randomInt(dice(s), 0, CHESTNUTS.length - 1)]!; j.house = true }
function choose(s: State, j: Joke, option: number) {
  if (last(s)) { const o = s.jokes[s.olds[j.by]![option]!]!; j.start = o.start; j.setup = o.setup; j.old = { by: o.by, punch: o.punch! } }
  else j.start = tell(SETUPS[j.setup]!, s.offers[j.by]![option]!)
}
/** Gets everybody's joke ready for the stage, whatever is still missing. */
function patch(s: State, j: Joke) {
  if (!j.start) choose(s, j, 0)
  if (!j.punch) chestnut(s, j)
  j.live ??= false
}
function onStage(s: State, turn: number) { s.turn = turn; s.said = false; s.made = {}; goto(s, now(s).live && s.order.includes(now(s).by) ? 'live' : 'auto') }
function nextBout(s: State, say: Say) {
  if (s.at + 1 < s.bouts.length) {
    s.at++
    Object.assign(s, { laughs: bout(s).map(() => 0), votes: {}, gained: {} })
    say('start', bout(s).map((j) => s.names[j.by]).join(' against '))
    return onStage(s, 0)
  }
  if (last(s)) return finish(s, 'The hens have gone to roost')
  s.round++
  goto(s, 'break')
}
function afterJoke(s: State) { if (s.turn + 1 < bout(s).length) onStage(s, s.turn + 1); else goto(s, 'vote') }
const checkLaugh = (s: State, id: string) => (now(s).by === id ? 'Nobody laughs at their own jokes here.' : (s.made[id] ?? 0) >= LAUGHS ? 'Catch your breath first.' : null)
const laugh = (s: State, id: string) => { s.laughs[s.turn]!++; s.made[id] = (s.made[id] ?? 0) + 1 }

export const engine = partyGame<Config, State, Action>({
  id: 'crack-up',
  version: '1.0.0',
  title: 'Crack Up',
  tagline: 'Comedy night at the henhouse.',
  description: 'You get the start of a joke, the crowd’s own words to put in it, and a minute to find a punchline. Then you stand in front of forty hens and tell it.',
  solarSystem: 'Funny Answers',
  minPlayers: 3,
  maxPlayers: 8,
  estimatedDuration: [15, 30],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Writing', 'Performing', 'Voting'],
  tags: ['party', 'funny', 'writing', 'performing'],
  components: [\`\${SETUPS.length} joke starts\`, 'One microphone', 'A house full of hens'],
  objective: 'Win the most votes with your jokes.',
  credits: 'Plays by the rules of Joke Boat. Unofficial, not connected with its publisher. Jokes, wording and artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Be the best comedian in the henhouse: the highest total wins.' },
    { title: 'At the door', body: \`Everybody supplies \${ENTRY} words, such as an animal or a job. The jokes will be about them.\` },
    { title: 'Write', body: 'You get the start of a joke with a gap in it. Pick one of four subjects for the gap, supplied by the others, and write the punchline.' },
    { title: 'Tell it', body: 'Choose how it will be performed. Tell it yourself, and your phone is your script and brings the punchline to the big screen when you say so. Or let the game tell it, out loud if that device has a voice.' },
    { title: 'Votes', body: \`Jokes meet two at a time, and everybody else votes for the funnier one. With an odd number of players three jokes meet once, and then everybody votes, but not for themselves.\\nThe votes share out the points: \${PURSE.slice(0, c.rounds).map((n, i) => \`\${n.toLocaleString('en-US')} for two jokes in round \${i + 1}\`).join(', ')}, and half as much again for three.\\nA punchline taken from the hens earns half.\` },
    { title: 'Last round', body: \`Take somebody else’s joke from earlier in the evening and write a better punchline for it. \${PURSE[2]!.toLocaleString('en-US')} points for two jokes.\` },
  ],
  defaults: { rounds: 2, pace: 'normal' },
  config,
  fields: [{ key: 'rounds', type: 'integer', label: 'Rounds before the last', help: 'Everybody tells one joke in each round.', min: 1, max: 2 }, paceField],
  artwork: { skin: 'crack-up', planet: 'forest', landscape: 'dunes', primary: '#C8452C', secondary: '#E9B44C', accent: '#FFF1CF', sky: '#3B2417', ground: '#7A4E2B' },
  action,

  begin: (base, rng) => ({ ...base, phase: 'words', round: 1, words: [], offers: {}, olds: {}, setups: shuffle(rng, SETUPS.map((_, i) => i)), drawn: 0, jokes: [], from: 0, bouts: [], at: -1, turn: 0, said: false, laughs: [], made: {}, votes: {}, gained: {} }),
  phases: {
    words: {
      ms: 75_000,
      who: (s) => s.order,
      legal: () => [{ type: 'pass' }],
      check: (_s, _id, a) => (a.type === 'word' || a.type === 'pass' ? null : 'Supply a word first.'),
      take(s, id, a, say) {
        if (a.type === 'word') { s.words.push({ text: a.text, kind: kindFor(s, id, given(s, id)), by: id }); if (given(s, id) < ENTRY) return true }
        say('place', \`\${s.names[id]} is inside\`, id)
      },
      next: deal,
    },
    write: {
      ms: 110_000,
      who: (s) => s.order,
      legal(s, id) { const j = jokeOf(s, id)!; return !j.start ? s.offers[id]!.map((_, option): Action => ({ type: 'subject', option })) : !j.punch ? [{ type: 'chestnut' }] : [{ type: 'tell', live: true }, { type: 'tell', live: false }] },
      check(s, id, a) {
        const j = jokeOf(s, id)!
        if (!j.start) return a.type !== 'subject' ? 'Pick one first.' : s.offers[id]![a.option] === undefined ? 'That one is not there.' : null
        if (!j.punch) return a.type === 'chestnut' ? null : a.type !== 'punch' ? 'Write the punchline.' : j.old && same(a.text, j.old.punch) ? 'That is the old punchline. Find a better one.' : null
        return a.type === 'tell' ? null : 'Who will tell it?'
      },
      take(s, id, a, say) {
        const j = jokeOf(s, id)!
        if (a.type === 'subject') choose(s, j, a.option)
        else if (a.type === 'punch') j.punch = a.text
        else if (a.type === 'chestnut') chestnut(s, j)
        else if (a.type === 'tell') { j.live = a.live; say('place', \`\${s.names[id]} is ready to go on\`, id); return }
        return true
      },
      next(s, say) {
        for (const j of s.jokes.slice(s.from)) patch(s, j)
        const all = shuffle(dice(s), s.jokes.flatMap((_, i) => (i >= s.from ? [i] : [])))
        s.bouts = []
        while (all.length) s.bouts.push(all.splice(0, all.length === 3 ? 3 : 2))
        s.at = -1
        nextBout(s, say)
      },
    },
    /** The comedian decides when the punchline comes. */
    live: {
      ms: 45_000,
      who: (s) => [now(s).by],
      free: ['laugh'],
      legal: () => [{ type: 'go' }],
      check: (s, id, a) => (a.type === 'laugh' ? checkLaugh(s, id) : a.type === 'go' ? null : 'You are on stage!'),
      take(s, id, a, say) {
        if (a.type === 'laugh') return laugh(s, id)
        if (!s.said) { s.said = true; say('flip', now(s).punch!, id); return true }
      },
      next(s) { if (s.said) afterJoke(s); else { s.said = true; goto(s, 'auto') } },
    },
    auto: {
      ms: (s) => (s.said ? 5500 : 3000 + now(s).start!.length * 45),
      free: ['laugh'],
      check: (s, id, a) => (a.type === 'laugh' ? checkLaugh(s, id) : 'Listen first.'),
      take: (s, id) => laugh(s, id),
      next(s, say) { if (s.said) return afterJoke(s); s.said = true; s.step++; say('flip', now(s).punch!) },
    },
    vote: {
      ms: 20_000,
      who: voters,
      legal: (s, id) => bout(s).flatMap((j, joke): Action[] => (j.by === id ? [] : [{ type: 'vote', joke }])),
      check: (s, id, a) => (a.type !== 'vote' ? 'Vote for a joke.' : !bout(s)[a.joke] ? 'That joke is not up.' : bout(s)[a.joke]!.by === id ? 'You cannot vote for yourself.' : null),
      take(s, id, a) { if (a.type === 'vote') s.votes[id] = a.joke },
      next(s, say) {
        const all = Object.values(s.votes)
        const jokes = bout(s)
        const share = jokes.map((_, i) => (all.length ? all.filter((v) => v === i).length / all.length : 1 / jokes.length))
        jokes.forEach((j, i) => { const n = Math.round((purse(s) * (jokes.length / 2) * share[i]! * (j.house ? 0.5 : 1)) / 10) * 10; s.gained[j.by] = n; award(s, j.by, n) })
        const top = Math.max(...share)
        const best = share.filter((x) => x === top).length === 1 ? jokes[share.indexOf(top)]! : null
        say(best ? 'round-win' : 'match', best ? \`\${s.names[best.by]} brings the house down\` : 'The hens cannot decide', best?.by)
        goto(s, 'result')
      },
    },
    result: { ms: 7500, next: nextBout },
    break: { ms: 5500, next: deal },
  },
  left(s, id) {
    // A joke nobody has heard yet leaves with its writer, unless it is already on the bill.
    if (s.phase === 'write') s.jokes = s.jokes.filter((j, i) => i < s.from || j.by !== id)
    delete s.votes[id]
  },
  show(s): Shown<Public> {
    const on = s.phase === 'live' || s.phase === 'auto'
    const after = s.phase === 'vote' || s.phase === 'result'
    return {
      config: s.config, round: s.round, last: last(s), purse: purse(s), turn: on ? s.turn : -1, bout: s.at + 1, bouts: s.bouts.length,
      steps: s.phase === 'words' ? Object.fromEntries(s.order.map((id) => [id, given(s, id)])) : s.phase === 'write' ? Object.fromEntries(s.order.map((id) => { const j = jokeOf(s, id); return [id, !j?.start ? 0 : !j.punch ? 1 : j.live === null ? 2 : 3] })) : {},
      jokes: on || after ? bout(s).flatMap((j, i) => (after || i <= s.turn ? [{ by: j.by, start: j.start!, punch: after || i < s.turn || s.said ? j.punch : null, old: j.old, live: !!j.live, laughs: s.laughs[i]!, house: j.house, votes: s.phase === 'result' ? Object.keys(s.votes).filter((v) => s.votes[v] === i) : null, gained: s.gained[j.by] ?? 0 }] : [])) : [],
      progress: { label: last(s) ? 'Last round' : \`Round \${s.round} of \${s.config.rounds + 1}\`, text: on || after ? \`Act \${s.at + 1} of \${s.bouts.length}\` : s.phase === 'words' ? 'At the door' : 'Writing', value: (s.round - 1 + (on || after ? (s.at + 1) / (s.bouts.length + 1) : 0)) / (s.config.rounds + 1) },
    }
  },
  mine(s, id): Private {
    const j = s.phase === 'write' ? jokeOf(s, id) : undefined
    const on = s.phase === 'live' && now(s).by === id
    return {
      word: s.phase === 'words' && given(s, id) < ENTRY ? { kind: KINDS[kindFor(s, id, given(s, id))], number: given(s, id) + 1 } : null,
      setup: j && !last(s) ? SETUPS[j.setup]!.text.replace('{}', '_____') : null, offers: j && !j.start ? (s.offers[id] ?? []) : [], start: j?.start ?? null, punch: j?.punch ?? null,
      old: j?.old ? j.old.punch : null,
      script: on ? { start: now(s).start!, punch: now(s).punch!, said: s.said } : null,
      own: s.at >= 0 ? bout(s).findIndex((x) => x.by === id) : -1,
    }
  },
  suggest(s, id, rng) {
    if (s.phase === 'words') { const list = WORDS[kindFor(s, id, given(s, id))]; return { type: 'word', text: list[randomInt(rng, 0, list.length - 1)]! } }
    const j = s.phase === 'write' ? jokeOf(s, id) : undefined
    return j?.start && !j.punch ? { type: 'punch', text: CHESTNUTS[randomInt(rng, 0, CHESTNUTS.length - 1)]! } : null
  },
  result: (s) => ranking(s),
})
`;export{e as default};