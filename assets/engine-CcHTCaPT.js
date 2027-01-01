var e=`import { z } from 'zod'
import { shuffle, type Rng } from '../../../shared/rng'
import { award, dice, finish, goto, partyGame, paceField, paceSchema, type PartyPublic, type PartyState, type Shown } from '../../party/engine'
import { line, plain } from '../../party/text'
import { FINALS, LETTERS, PROMPTS, STOCK, STRIPS, TRIPLES, WORDS } from './prompts'

export const MAX_ANSWER = 45
export const LAST_VOTES = 3
const VALUE = [1000, 2000]
export const LAST_VALUE = 3000

/** What the first, second and third choice are worth where medals decide. */
export const MEDALS = [3, 2, 1]
/** Stands in for a partner in the tag team round. */
export const HOUSE = 'house'
/** Answers of one player in the tag team round. */
const PARTS = 3

const KINDS = ['event', 'comic', 'acronym', 'word', 'tag'] as const
export type Kind = (typeof KINDS)[number]
export const config = z.strictObject({ finale: z.enum([...KINDS, 'surprise']), quips: z.boolean(), pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'write' | 'vote' | 'result' | 'break' | 'last-write' | 'last-vote' | 'last-result'
export interface Bout { prompt: string; writers: [string, string]; answers: [string | null, string | null]; votes: Record<string, number>; /** Written by the house on request: worth half. */ quips: [boolean, boolean] }
export type Verdict = 'votes' | 'knockout' | 'jinx' | 'walkover' | 'nothing'
export interface State extends PartyState<Config, Phase> {
  round: number
  /** Secret: the rest of the shuffled prompts. */
  pile: string[]
  bouts: Bout[]
  at: number
  /** Points earned by each writer of the bout on show. */
  points: [number, number]
  finale: Kind
  final: string
  /** The two finished panels of the comic strip. */
  strip: [string, string] | null
  /** The tag team round: parts written so far. */
  parts: Record<string, string[]>
  finals: { by: string; text: string }[]
  /** Voter to the answers they chose. The same answer may be there more than once. */
  finalVotes: Record<string, number[]>
  finalPoints: number[]
}
const text = line(MAX_ANSWER)
export const action = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('answer'), text }),
  z.strictObject({ type: z.literal('skip') }),
  z.strictObject({ type: z.literal('quip') }),
  z.strictObject({ type: z.literal('vote'), side: z.number().int().min(0).max(1) }),
  z.strictObject({ type: z.literal('last-vote'), answer: z.number().int().min(0).max(7) }),
])
export type Action = z.infer<typeof action>
export interface Public extends PartyPublic<Phase> {
  round: number
  finale: Kind
  bout: {
    prompt: string
    number: number
    of: number
    answers: [string | null, string | null]
    voted: string[]
    /** Only once the votes are in. */
    end: { writers: [string, string]; votes: [string[], string[]]; share: [number, number]; points: [number, number]; quips: [boolean, boolean]; verdict: Verdict } | null
  } | null
  final: { prompt: string; strip: [string, string] | null; answers: { text: string; by: string | null; votes: number; points: number }[] } | null
}
export interface Private { prompt: string | null; left: number; own: number[]; writer: boolean; votesLeft: number; quip: boolean; /** Parts already sent in the tag team round. */ parts: string[]; given: number[] }

const bout = (s: State) => s.bouts[s.at]!
const value = (s: State) => VALUE[s.round - 1] ?? LAST_VALUE
const medals = (s: State) => s.finale !== 'event'
/** How many votes this player has in the last round. Medals go to different answers. */
const ballots = (s: State, id: string) => (medals(s) ? Math.min(MEDALS.length, s.finals.filter((f) => f.by !== id).length) : LAST_VOTES)
/** Why an answer does not follow the rule of the last round. */
export function misfit(kind: Kind, prompt: string, text: string): string | null {
  const words = plain(text).split(' ')
  if (kind === 'word' && !plain(text).includes(prompt.toLowerCase())) return \`Your answer needs the word “\${prompt}”.\`
  if (kind !== 'acronym') return null
  const letters = prompt.toLowerCase().split('.').filter(Boolean)
  // Little words may stand in between, but every letter needs its word in the right order.
  let at = 0
  for (const w of text.normalize('NFKD').toLowerCase().replace(/[^\\p{L}\\p{N}\\s]+/gu, '').split(/\\s+/)) if (w[0] === letters[at]) at++
  return at < letters.length || words.length > letters.length + 3 ? \`One word for each letter: \${prompt}\` : null
}
/** The prompts this player has not answered yet, as bout and side. */
const homework = (s: State, id: string) => s.bouts.flatMap((b, i) => b.writers.flatMap((w, side) => (w === id && b.answers[side] === null ? [{ bout: i, side: side as 0 | 1 }] : [])))
const voters = (s: State) => (sides(bout(s)) === 2 ? s.order.filter((id) => !bout(s).writers.includes(id)) : [])
/** How many of the two answers are real. A skipped one is an empty string. */
const sides = (b: Bout) => b.answers.filter(Boolean).length
export const voteShare = (b: Bout): [number, number] => {
  const all = Object.values(b.votes)
  const one = all.filter((v) => v === 1).length
  return all.length ? [Math.round((100 * (all.length - one)) / all.length), 100 - Math.round((100 * (all.length - one)) / all.length)] : [0, 0]
}
export function verdict(b: Bout): Verdict {
  if (!sides(b)) return 'nothing'
  if (sides(b) === 1) return 'walkover'
  if (plain(b.answers[0]!) === plain(b.answers[1]!)) return 'jinx'
  return voteShare(b).includes(100) ? 'knockout' : 'votes'
}

/** Everybody gets two prompts, and every prompt goes to two different people. */
function deal(s: State, rng: Rng) {
  const ring = shuffle(rng, s.order)
  s.bouts = shuffle(rng, ring.map((id, i): Bout => ({ prompt: s.pile.pop()!, writers: [id, ring[(i + 1) % ring.length]!], answers: [null, null], votes: {}, quips: [false, false] })))
}
/** Pairs write three answers each to one prompt. Without a partner, the player in last place meets the house. */
function dealTags(s: State, rng: Rng) {
  const all = shuffle(rng, s.order)
  const last = all.length % 2 ? [...all].sort((a, b) => s.scores[a]! - s.scores[b]!)[0]! : null
  const rest = all.filter((id) => id !== last)
  const pile = shuffle(rng, TRIPLES)
  const pairs = rest.flatMap((id, i): [string, string][] => (i % 2 ? [] : [[id, rest[i + 1]!]]))
  if (last) pairs.unshift([last, HOUSE])
  s.parts = {}
  s.bouts = pairs.map((writers): Bout => ({ prompt: pile.pop()!, writers, answers: [null, writers[1] === HOUSE ? shuffle(rng, STOCK).slice(0, PARTS).join('\\n') : null], votes: {}, quips: [false, false] }))
}
function nextBout(s: State, say: (kind: string, text: string) => void) {
  s.at++
  if (s.at >= s.bouts.length) return s.round > 2 ? finish(s, 'After three rounds in the ring') : goto(s, 'break')
  // Two empty corners are not worth looking at.
  if (!sides(bout(s))) return nextBout(s, say)
  if (verdict(bout(s)) === 'jinx' || sides(bout(s)) === 1) { settle(s); say(verdict(bout(s)) === 'jinx' ? 'miss' : 'match', verdict(bout(s)) === 'jinx' ? 'Jinx! The same answer twice' : 'Only one answer: a walkover'); return goto(s, 'result') }
  goto(s, 'vote')
}
function settle(s: State) {
  const b = bout(s)
  const v = verdict(b)
  const share = voteShare(b)
  s.points = [0, 0]
  if (v === 'walkover') s.points[b.answers[0] ? 0 : 1] = value(s)
  else if (v !== 'jinx') s.points = share.map((p) => Math.round((value(s) * p) / 100) + (v === 'knockout' && p === 100 ? value(s) / 4 : 0)) as [number, number]
  s.points = s.points.map((p, i) => (b.quips[i] ? Math.round(p / 2) : p)) as [number, number]
  b.writers.forEach((w, i) => award(s, w, s.points[i]!))
}

const MEDAL_RULE = \`Then you give a gold, a silver and a bronze medal to three different answers. The round is worth \${LAST_VALUE.toLocaleString('en-US')} points, shared by medals: gold counts \${MEDALS[0]}, silver \${MEDALS[1]} and bronze \${MEDALS[2]}.\`

export const engine = partyGame<Config, State, Action>({
  id: 'wisecrack-ring',
  version: '1.0.0',
  title: 'Wisecrack Ring',
  tagline: 'Two jokes enter. One gets the belt.',
  description: 'Masked jokers go head to head with the funniest answers they can think of, and everybody else is the referee. Win every vote for a knockout.',
  solarSystem: 'Funny Answers',
  minPlayers: 3,
  maxPlayers: 8,
  estimatedDuration: [12, 20],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Writing', 'Voting'],
  tags: ['party', 'funny', 'writing'],
  components: [\`\${PROMPTS.length} setups\`, \`\${FINALS.length} main events\`],
  objective: 'Write the answers that get the most votes.',
  credits: 'Plays by the rules of Quiplash XL, with last rounds from Quiplash 2 and 3. Unofficial, not connected with its publisher. Prompts and artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Win the most points by writing answers that the others vote for.' },
    { title: 'Rounds 1 and 2', body: 'Everybody secretly answers two prompts. Each prompt goes to exactly two players.' },
    { title: 'Bouts', body: 'The two answers to a prompt are shown without names. Everybody else votes for the better one.' },
    { title: 'Points', body: 'A bout is worth 1,000 points in round 1 and 2,000 in round 2, shared by votes.\\nTake every vote for a knockout and a quarter extra.\\nThe same answer twice is a jinx: nobody scores.\\nIf only one player answered, they get the full value.' },
    ...(c.quips ? [{ title: 'House answers', body: 'Out of ideas? Let the house answer for you. That answer earns half its points.' }] : []),
    { title: 'The main event', body: {
      event: \`In round 3 everybody answers the same prompt. Then you have \${LAST_VOTES} votes for the best answers, and may give more than one to the same answer. The round is worth \${LAST_VALUE.toLocaleString('en-US')} points, shared by votes.\`,
      comic: \`In round 3 everybody writes the last panel of the same comic strip. \${MEDAL_RULE}\`,
      acronym: \`In round 3 everybody decides what the same few letters stand for. \${MEDAL_RULE}\`,
      word: \`In round 3 everybody writes something funny with the same word in it. \${MEDAL_RULE}\`,
      tag: \`In round 3 everybody is paired up. Each pair gets one prompt, and each of the two writes \${PARTS} answers to it. A bout is worth \${LAST_VALUE.toLocaleString('en-US')} points. With an odd number of players, the one in last place meets the house.\`,
      surprise: \`Round 3 is a surprise: a prompt for all, a comic strip, letters to explain, a word to use, or pairs with \${PARTS} answers each.\`,
    }[c.finale] },
    { title: 'Winning', body: 'The highest total after the main event wins.' },
  ],
  defaults: { finale: 'event', quips: false, pace: 'normal' },
  config,
  fields: [
    { key: 'finale', type: 'choice', label: 'Main event', options: [{ value: 'event', label: 'One prompt, three votes' }, { value: 'comic', label: 'Comic strip' }, { value: 'acronym', label: 'What the letters mean' }, { value: 'word', label: 'Use this word' }, { value: 'tag', label: 'Pairs, three answers each' }, { value: 'surprise', label: 'Surprise' }], help: 'How round 3 is played.' },
    { key: 'quips', type: 'boolean', label: 'House answers', help: 'Let the house write an answer for you, for half the points.' }, paceField,
  ],
  artwork: { skin: 'wisecrack-ring', planet: 'banded', landscape: 'mesas', primary: '#E0322D', secondary: '#1F7A74', accent: '#FFD23F', sky: '#3B1030', ground: '#7A1F2B' },
  action,

  begin(base, rng) {
    const s: State = { ...base, phase: 'write', round: 1, pile: shuffle(rng, PROMPTS), bouts: [], at: -1, points: [0, 0], finale: 'event', final: '', strip: null, parts: {}, finals: [], finalVotes: {}, finalPoints: [] }
    deal(s, rng)
    s.finale = s.config.finale === 'surprise' ? KINDS[Math.floor(rng.next() * KINDS.length)]! : s.config.finale
    if (s.finale === 'comic') s.strip = shuffle(rng, STRIPS)[0]!
    s.final = s.finale === 'event' ? shuffle(rng, FINALS)[0]! : s.finale === 'word' ? shuffle(rng, WORDS)[0]! : s.finale === 'acronym' ? shuffle(rng, [...LETTERS]).slice(0, 3).map((l) => \`\${l}.\`).join('') : s.finale === 'comic' ? 'How does it end?' : ''
    return s
  },
  phases: {
    write: {
      ms: 90_000,
      who: (s) => s.order.filter((id) => homework(s, id).length),
      legal: () => [{ type: 'skip' }],
      check: (s, _id, a) => (a.type === 'answer' || a.type === 'skip' || (a.type === 'quip' && s.config.quips && s.round < 3) ? null : 'Answer your prompt first.'),
      take(s, id, a, say) {
        const [now] = homework(s, id)
        if (!now) return
        if (s.round > 2) {
          const mine = (s.parts[id] ??= [])
          mine.push(a.type === 'answer' ? a.text : '')
          if (mine.length < PARTS) return true
          s.bouts[now.bout]!.answers[now.side] = mine.filter(Boolean).join('\\n')
          return say('place', \`\${s.names[id]} is ready to rumble\`, id)
        }
        if (a.type === 'quip') {
          const used = s.bouts.flatMap((b) => b.answers)
          s.bouts[now.bout]!.quips[now.side] = true
          s.bouts[now.bout]!.answers[now.side] = shuffle(dice(s), STOCK).find((t) => !used.includes(t))!
        } else
        s.bouts[now.bout]!.answers[now.side] = a.type === 'answer' ? a.text : ''
        if (homework(s, id).length) return true
        say('place', \`\${s.names[id]} is ready to rumble\`, id)
      },
      next(s, say) {
        // Time is up: what is there of a set of three still counts.
        if (s.round > 2) for (const b of s.bouts) b.writers.forEach((w, i) => { b.answers[i] ??= (s.parts[w] ?? []).filter(Boolean).join('\\n') })
        s.at = -1
        nextBout(s, say)
      },
    },
    vote: {
      ms: 25_000,
      who: voters,
      legal: () => [{ type: 'vote', side: 0 }, { type: 'vote', side: 1 }],
      check: (_s, _id, a) => (a.type === 'vote' ? null : 'Vote for one of the two answers.'),
      take(s, id, a, say) { if (a.type === 'vote') { bout(s).votes[id] = a.side; say('move', \`\${s.names[id]} has voted\`, id) } },
      next(s, say) {
        settle(s)
        const v = verdict(bout(s))
        const share = voteShare(bout(s))
        const best = share[0] >= share[1] ? 0 : 1
        const who = s.names[bout(s).writers[best]!] ?? 'the house'
        say(v === 'knockout' ? 'crown' : 'match', v === 'knockout' ? \`Knockout by \${who}!\` : share[0] === share[1] ? 'A split decision' : \`The bout goes to \${who}\`)
        goto(s, 'result')
      },
    },
    result: { ms: 7500, next: nextBout },
    break: {
      ms: 6000,
      next(s, say) {
        s.round++
        if (s.round > 2) { say('start', 'The main event'); if (s.finale !== 'tag') return goto(s, 'last-write'); dealTags(s, dice(s)); return goto(s, 'write') }
        deal(s, dice(s))
        say('start', \`Round \${s.round}: double points\`)
        goto(s, 'write')
      },
    },
    'last-write': {
      ms: 75_000,
      who: (s) => s.order,
      legal: () => [{ type: 'skip' }],
      check: (s, _id, a) => (a.type === 'answer' ? misfit(s.finale, s.final, a.text) : a.type === 'skip' ? null : 'Answer the prompt first.'),
      take(s, id, a, say) { if (a.type === 'answer') { s.finals.push({ by: id, text: a.text }); say('place', \`\${s.names[id]} has answered\`, id) } },
      next(s) {
        s.finals = shuffle(dice(s), s.finals)
        if (!s.finals.length) return finish(s, 'The main event was cancelled')
        goto(s, 'last-vote')
      },
    },
    'last-vote': {
      ms: 45_000,
      who: (s) => s.order.filter((id) => s.finals.some((f) => f.by !== id)),
      legal: (s, id) => s.finals.flatMap((f, answer) => (f.by === id || (medals(s) && s.finalVotes[id]?.includes(answer)) ? [] : [{ type: 'last-vote' as const, answer }])),
      check: (s, id, a) => (a.type !== 'last-vote' || !s.finals[a.answer] ? 'Vote for one of the answers.' : s.finals[a.answer]!.by === id ? 'You cannot vote for yourself.' : medals(s) && s.finalVotes[id]?.includes(a.answer) ? 'That one has a medal from you already.' : null),
      take(s, id, a, say) {
        if (a.type !== 'last-vote') return
        const mine = (s.finalVotes[id] ??= [])
        mine.push(a.answer)
        if (mine.length < ballots(s, id)) return true
        say('move', \`\${s.names[id]} has voted\`, id)
      },
      next(s, say) {
        const all = Object.values(s.finalVotes).flatMap((l) => l.map((to, i) => ({ to, worth: medals(s) ? MEDALS[i]! : 1 })))
        const sum = all.reduce((n, v) => n + v.worth, 0)
        s.finalPoints = s.finals.map((_, i) => (sum ? Math.round((LAST_VALUE * all.reduce((n, v) => n + (v.to === i ? v.worth : 0), 0)) / sum) : 0))
        s.finals.forEach((f, i) => award(s, f.by, s.finalPoints[i]!))
        const top = s.finals[s.finalPoints.indexOf(Math.max(...s.finalPoints))]!
        if (all.length) say('crown', \`\${s.names[top.by]} takes the main event\`, top.by)
        goto(s, 'last-result')
      },
    },
    'last-result': { ms: 12_000, next: (s) => finish(s, 'After three rounds in the ring') },
  },
  left(s, id) {
    // Bouts still to be written without this player go ahead as walkovers.
    if (s.phase === 'write') for (const b of s.bouts) b.writers.forEach((w, i) => { if (w === id) b.answers[i] ??= '' })
  },
  show: (s): Shown<Public> => {
    const on = s.phase === 'vote' || s.phase === 'result'
    const b = on ? bout(s) : null
    const over = s.phase === 'last-result'
    const votes = Object.values(s.finalVotes).flat()
    return {
      round: s.round, finale: s.round > 2 ? s.finale : 'event',
      bout: b && {
        prompt: b.prompt, number: s.at + 1, of: s.bouts.length, answers: b.answers, voted: s.phase === 'vote' ? Object.keys(b.votes) : [],
        end: s.phase === 'result' ? { writers: b.writers, votes: [0, 1].map((side) => Object.keys(b.votes).filter((v) => b.votes[v] === side)) as [string[], string[]], share: voteShare(b), points: s.points, quips: b.quips, verdict: verdict(b) } : null,
      },
      final: s.phase.startsWith('last') ? { prompt: s.final, strip: s.strip, answers: s.phase === 'last-write' ? [] : s.finals.map((f, i) => ({ text: f.text, by: over ? f.by : null, votes: over ? votes.filter((v) => v === i).length : 0, points: over ? s.finalPoints[i]! : 0 })) } : null,
      progress: { label: s.round > 2 ? 'The main event' : \`Round \${s.round} of 3\`, text: on ? \`Bout \${s.at + 1} of \${s.bouts.length}\` : '', value: (Math.min(s.round, 3) - 1 + (on ? (s.at + 1) / (s.bouts.length + 1) : over ? 1 : 0)) / 3 },
    }
  },
  mine(s, id): Private {
    const todo = s.phase === 'write' ? homework(s, id) : []
    return {
      prompt: todo[0] ? s.bouts[todo[0].bout]!.prompt : null, left: todo.length, own: s.finals.flatMap((f, i) => (f.by === id ? [i] : [])),
      writer: s.phase === 'vote' && bout(s).writers.includes(id), votesLeft: ballots(s, id) - (s.finalVotes[id]?.length ?? 0),
      quip: s.config.quips && s.round < 3, parts: s.phase === 'write' && s.round > 2 ? (s.parts[id] ?? []) : [], given: s.finalVotes[id] ?? [],
    }
  },
  suggest(s, _id, rng) {
    if (s.phase !== 'write' && s.phase !== 'last-write') return null
    const stock = STOCK[Math.floor(rng.next() * STOCK.length)]!
    if (s.phase === 'write') return { type: 'answer', text: stock }
    if (s.finale === 'word') return { type: 'answer', text: \`Never trust a \${s.final}\` }
    if (s.finale !== 'acronym') return { type: 'answer', text: stock }
    const words = [...STOCK, ...PROMPTS, 'Uncle Oliver ordered every umbrella', 'Kevin kisses kangaroos', 'Nice noodles need nets'].join(' ').split(/\\s+/).filter((w) => /^[a-z]{3,9}$/i.test(w))
    return { type: 'answer', text: s.final.toLowerCase().split('.').filter(Boolean).map((l) => { const fit = words.filter((w) => w.toLowerCase().startsWith(l)); return fit[Math.floor(rng.next() * fit.length)] ?? l }).join(' ') }
  },
})
`;export{e as default};