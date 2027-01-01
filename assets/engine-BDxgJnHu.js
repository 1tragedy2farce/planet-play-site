var e=`import { z } from 'zod'
import { shuffle } from '../../../shared/rng'
import { award, dice, finish, goto, partyGame, paceField, paceSchema, type PartyPublic, type PartyState, type Say, type Shown } from '../../party/engine'
import { line, take as deal } from '../../party/text'
import { ICE, INTERVIEW, LAST, MARKS, OFFICE, STOCK } from './prompts'

export const MAX_SENTENCE = 100
export const MIN_WORDS = 5
/** Questions each player answers before every round. */
export const ICE_EACH = 2
/** Sentences on each player's fridge door. */
export const DEALT = 4
export const MAX_TILES = 24
/** What all the votes for one question are worth together. */
export const POT = [1000, 2000]
export const LAST_VOTE = 400
export const VOTES = 3
/** For the owner of each word used, times the round. */
export const OWNER = 20
export const MIX = 150
/** Words from this many people make a mix. */
export const MIXED = 3

export const config = z.strictObject({ last: z.boolean(), pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'ice' | 'build' | 'show' | 'vote' | 'result' | 'parade' | 'ballot' | 'final' | 'break'
export interface Tile { text: string; by: string | null; mark?: boolean }
export interface Entry { by: string; tiles: Tile[] | null }
export interface Match { question: string; entries: [Entry, Entry] }
export interface State extends PartyState<Config, Phase> {
  round: 1 | 2 | 3
  piles: { ice: number[]; stock: number[]; one: string[]; two: string[]; last: string }
  asked: Record<string, number[]>
  /** Sentences written before this round. */
  sentences: { by: string; text: string }[]
  /** Which sentences each player has. */
  dealt: Record<string, number[]>
  matches: Match[]
  finals: Entry[]
  at: number
  votes: Record<string, number[]>
  gained: Record<string, number>
}
const index = z.number().int().min(0)
export const action = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('answer'), text: line(MAX_SENTENCE) }),
  z.strictObject({ type: z.literal('skip') }),
  z.strictObject({ type: z.literal('build'), tiles: z.array(index).min(1).max(MAX_TILES) }),
  z.strictObject({ type: z.literal('vote'), entry: index }),
])
export type Action = z.infer<typeof action>
type Shape = { text: string; mark: boolean; by: string | null }
export interface Public extends PartyPublic<Phase> {
  config: Config
  round: number
  number: number
  of: number
  question: string | null
  /** Who wrote it, and whose words they are, is known only at the end. */
  entries: { tiles: Shape[] | null; by: string | null; votes: string[] | null; points: number; mixed: boolean }[]
  gained: Record<string, number>
}
export interface Private { ask: string | null; number: number; of: number; tiles: Tile[]; own: number | null; left: number; used: number[] }

const need = (s: State) => (s.round === 3 ? 1 : 2)
const jobsOf = (s: State, id: string): { question: string; entry: Entry }[] => (s.round === 3 ? s.finals.filter((e) => e.by === id).map((entry) => ({ question: s.piles.last, entry })) : s.matches.flatMap((m) => m.entries.filter((e) => e.by === id).map((entry) => ({ question: m.question, entry }))))
const todo = (s: State, id: string) => jobsOf(s, id).find((j) => !j.entry.tiles)
export const words = (text: string) => text.split(/\\s+/).filter((w) => /[\\p{L}\\p{N}]/u.test(w))
/** A sentence cut into magnets. */
export function cut(text: string, by: string | null): Tile[] {
  return words(text).map((w, i) => {
    const bare = w.replace(/^[^\\p{L}\\p{N}]+|[^\\p{L}\\p{N}]+$/gu, '')
    return { text: i === 0 && !/^I\\b/.test(bare) && !/\\p{Lu}.*\\p{Lu}/u.test(bare) ? bare.charAt(0).toLowerCase() + bare.slice(1) : bare, by }
  })
}
/** All magnets a player may use for this question: borrowed words, the words of the question, and marks. */
export function tilesFor(s: State, id: string, question: string): Tile[] {
  return [...s.dealt[id]!.flatMap((i) => cut(s.sentences[i]!.text, s.sentences[i]!.by)), ...cut(question, null), ...MARKS.map((text) => ({ text, by: null, mark: true }))]
}
const isMark = (t: Tile | undefined) => !!t?.mark
/** Owners whose words are in the answer, not counting the builder. */
export const owners = (e: Entry) => (e.tiles ?? []).filter((t) => t.by && t.by !== e.by).map((t) => t.by!)
const mixed = (e: Entry) => new Set(owners(e)).size >= MIXED

function askIce(s: State) {
  s.asked = {}
  s.sentences = []
  for (const id of s.order) { s.asked[id] = deal(s.piles.ice, 0, ICE_EACH); s.piles.ice = [...s.piles.ice.slice(ICE_EACH), ...s.asked[id]!] }
  goto(s, 'ice')
}
function stock(s: State, id: string) { const i = s.piles.stock.shift()!; s.piles.stock.push(i); s.sentences.push({ by: id, text: STOCK[i]! }) }
const answered = (s: State, id: string) => s.sentences.filter((x) => x.by === id).length

function startBuild(s: State) {
  const rng = dice(s)
  // Sentences go to people who did not write them, and each to as few people as possible.
  const uses = s.sentences.map(() => 0)
  s.dealt = {}
  for (const id of shuffle(rng, s.order)) {
    const mine: number[] = []
    const from = new Map<string, number>()
    while (mine.length < DEALT) {
      const best = shuffle(rng, s.sentences.map((_, i) => i).filter((i) => s.sentences[i]!.by !== id && !mine.includes(i))).sort((a, b) => (from.get(s.sentences[a]!.by) ?? 0) - (from.get(s.sentences[b]!.by) ?? 0) || uses[a]! - uses[b]!)[0]
      if (best === undefined) break
      mine.push(best); uses[best]!++
      from.set(s.sentences[best]!.by, (from.get(s.sentences[best]!.by) ?? 0) + 1)
    }
    s.dealt[id] = mine
  }
  const ring = shuffle(rng, s.order)
  const entry = (by: string): Entry => ({ by, tiles: null })
  if (s.round === 3) s.finals = shuffle(rng, s.order).map(entry)
  else s.matches = ring.map((id, i) => ({ question: (s.round === 1 ? s.piles.one : s.piles.two)[i]!, entries: [entry(id), entry(ring[(i + 1) % ring.length]!)] }))
  s.at = -1
  goto(s, 'build')
}
const give = (s: State, id: string, n: number) => { if (n && id in s.scores) { award(s, id, n); s.gained[id] = (s.gained[id] ?? 0) + n } }
/** Points for borrowed words, and for mixing them. */
function wordPoints(s: State, e: Entry) {
  for (const o of owners(e)) give(s, o, OWNER * s.round)
  if (mixed(e)) give(s, e.by, MIX * s.round)
}
function nextMatch(s: State, say: Say) {
  s.votes = {}; s.gained = {}
  while (++s.at < s.matches.length) {
    const made = s.matches[s.at]!.entries.filter((e) => e.tiles)
    if (made.length) return goto(s, 'show')
  }
  s.at = s.matches.length - 1
  if (s.round === 2 && !s.config.last) return finish(s, 'The fridge is full')
  s.round++
  say('start', s.round === 3 ? 'One last question' : 'Round 2, for double')
  goto(s, 'break')
}
const pair = (s: State) => s.matches[s.at]!.entries
const voters = (s: State) => { const e = pair(s); return e.every((x) => x.tiles) ? s.order.filter((id) => !e.some((x) => x.by === id)) : [] }
const ballotsOf = (s: State, id: string) => s.finals.map((e, i) => ({ e, i })).filter((x) => x.e.tiles && x.e.by !== id).map((x) => x.i)
const mayCast = (s: State, id: string) => Math.min(VOTES, ballotsOf(s, id).length)

export const engine = partyGame<Config, State, Action>({
  id: 'fridge-material',
  version: '1.0.0',
  title: 'Fridge Material',
  tagline: 'You are hired. Those were not your words.',
  description: 'Everybody writes a few innocent sentences. They are cut into word magnets, shuffled and shared out, and now you have to answer job interview questions with other people’s words.',
  solarSystem: 'Funny Answers',
  minPlayers: 3,
  maxPlayers: 8,
  estimatedDuration: [18, 30],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Writing', 'Voting', 'Word building'],
  tags: ['party', 'funny', 'words'],
  components: [\`\${ICE.length} icebreakers\`, \`\${INTERVIEW.length + OFFICE.length} interview and office questions\`, 'A fridge full of word magnets'],
  objective: 'Build the answers that people vote for, out of borrowed words.',
  credits: 'Plays by the rules of Job Job. Unofficial, not connected with its publisher. Questions and artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Win votes with answers built from other people’s words.' },
    { title: 'Icebreakers', body: \`Before each round you answer \${ICE_EACH} easy questions in whole sentences, at least \${MIN_WORDS} words each. They are cut into word magnets and stuck on other people’s fridges.\` },
    { title: 'Build', body: 'You get two questions. Answer them with the magnets on your fridge: words from the others’ sentences, words from the question itself, and punctuation. Each magnet can be used once in an answer.' },
    { title: 'Vote', body: \`Each question has two answers. Everybody else votes for the better one. The votes share \${POT[0]!.toLocaleString('en-US')} points in round 1 and \${POT[1]!.toLocaleString('en-US')} in round 2, where the questions are about life at the office.\` },
    { title: 'Whose words?', body: \`Each time a word of yours is used you get \${OWNER} points, times the round. An answer with the words of \${MIXED} or more people earns its builder \${MIX}, times the round.\` },
    ...(c.last ? [{ title: 'Last question', body: \`Everybody finishes the same statement about themselves. You have up to \${VOTES} votes for different answers, and each is worth \${LAST_VOTE}.\` }] : []),
    { title: 'Winning', body: 'The highest total gets the job.' },
  ],
  defaults: { last: true, pace: 'normal' },
  config,
  fields: [{ key: 'last', type: 'boolean', label: 'Last question', help: 'A third round in which everybody finishes the same statement.' }, paceField],
  artwork: { skin: 'fridge-material', planet: 'ice', landscape: 'islands', primary: '#8FD0C0', secondary: '#F2F0E6', accent: '#F2604C', sky: '#F7C948', ground: '#3E5F68' },
  action,

  begin(base, rng) {
    const s: State = {
      ...base, phase: 'ice', round: 1, asked: {}, sentences: [], dealt: {}, matches: [], finals: [], at: -1, votes: {}, gained: {},
      piles: { ice: shuffle(rng, ICE.map((_, i) => i)), stock: shuffle(rng, STOCK.map((_, i) => i)), one: shuffle(rng, INTERVIEW), two: shuffle(rng, OFFICE), last: shuffle(rng, LAST)[0]! },
    }
    askIce(s)
    s.step = 1
    return s
  },
  phases: {
    ice: {
      ms: 100_000,
      who: (s) => s.order,
      legal: () => [{ type: 'skip' }],
      check: (_s, _id, a) => (a.type === 'skip' ? null : a.type !== 'answer' ? 'Answer the question first.' : words(a.text).length < MIN_WORDS ? \`Write a whole sentence, at least \${MIN_WORDS} words.\` : null),
      take(s, id, a, say) {
        if (a.type === 'answer') s.sentences.push({ by: id, text: a.text })
        else stock(s, id)
        if (answered(s, id) < ICE_EACH) return true
        say('place', \`\${s.names[id]} has given plenty of words\`, id)
      },
      next(s) { for (const id of s.order) while (answered(s, id) < ICE_EACH) stock(s, id); startBuild(s) },
    },
    build: {
      ms: (s) => (s.round === 3 ? 90_000 : 150_000),
      who: (s) => s.order,
      legal: () => [{ type: 'skip' }],
      check(s, id, a) {
        if (a.type === 'skip') return null
        if (a.type !== 'build') return 'Build an answer from the magnets.'
        const all = tilesFor(s, id, todo(s, id)!.question)
        if (a.tiles.some((i) => i >= all.length)) return 'That magnet is not on your fridge.'
        const once = a.tiles.filter((i) => !isMark(all[i]))
        if (new Set(once).size !== once.length) return 'Each magnet can be used only once.'
        return once.length ? null : 'Use at least one word.'
      },
      take(s, id, a, say) {
        const job = todo(s, id)!
        if (a.type === 'build') { const all = tilesFor(s, id, job.question); job.entry.tiles = a.tiles.map((i) => all[i]!) }
        else job.entry.tiles = []
        if (todo(s, id)) return true
        say('place', \`\${s.names[id]} steps back from the fridge\`, id)
      },
      next(s, say) {
        for (const e of [...s.matches.flatMap((m) => m.entries), ...s.finals]) if (!e.tiles?.length) e.tiles = null
        if (s.round < 3) return nextMatch(s, say)
        s.finals = s.finals.filter((e) => e.tiles)
        s.votes = {}; s.gained = {}; s.at = 0
        if (s.finals.length) goto(s, 'parade')
        else finish(s, 'Nobody wanted the job')
      },
    },
    show: { ms: 9000, next: (s) => goto(s, 'vote') },
    vote: {
      ms: 25_000,
      who: voters,
      legal: () => [{ type: 'vote', entry: 0 }, { type: 'vote', entry: 1 }],
      check: (_s, _id, a) => (a.type === 'vote' && a.entry < 2 ? null : 'Vote for one of the two.'),
      take(s, id, a) { if (a.type === 'vote') s.votes[id] = [a.entry] },
      next(s, say) {
        const e = pair(s)
        const cast = Object.values(s.votes).flat()
        const pot = POT[Math.min(s.round, 2) - 1]!
        const share = (i: number) => (!e[i]!.tiles ? 0 : !e[1 - i]!.tiles ? 1 : cast.length ? cast.filter((v) => v === i).length / cast.length : 0.5)
        e.forEach((x, i) => { give(s, x.by, Math.round(pot * share(i))); wordPoints(s, x) })
        const best = share(0) === share(1) ? null : e[share(0) > share(1) ? 0 : 1]!.by
        say(best ? 'round-win' : 'match', best ? \`\${s.names[best]} gave the better answer\` : 'A draw', best ?? undefined)
        goto(s, 'result')
      },
    },
    result: { ms: 8000, next: nextMatch },
    parade: { ms: 7000, next(s) { if (s.at + 1 < s.finals.length) { s.at++; goto(s, 'parade') } else goto(s, 'ballot') } },
    ballot: {
      ms: 40_000,
      who: (s) => s.order.filter((id) => mayCast(s, id) > 0),
      legal: (s, id) => ballotsOf(s, id).filter((i) => !s.votes[id]?.includes(i)).map((entry) => ({ type: 'vote', entry })),
      check: (s, id, a) => (a.type !== 'vote' || !ballotsOf(s, id).includes(a.entry) ? 'You cannot vote for that one.' : s.votes[id]?.includes(a.entry) ? 'You already gave that one a vote.' : null),
      take(s, id, a) { if (a.type !== 'vote') return; (s.votes[id] ??= []).push(a.entry); return s.votes[id]!.length < mayCast(s, id) },
      next(s, say) {
        s.finals.forEach((e, i) => { give(s, e.by, LAST_VOTE * Object.values(s.votes).flat().filter((v) => v === i).length); wordPoints(s, e) })
        say('crown', 'The votes are in')
        goto(s, 'final')
      },
    },
    final: { ms: 11_000, next: (s) => finish(s, 'The job is taken') },
    break: { ms: 5000, next: askIce },
  },
  left(s, id) { if (s.phase === 'build') for (const j of jobsOf(s, id)) j.entry.tiles ??= [] },
  show(s): Shown<Public> {
    const match = s.phase === 'show' || s.phase === 'vote' || s.phase === 'result'
    const last = s.phase === 'parade' || s.phase === 'ballot' || s.phase === 'final'
    const end = s.phase === 'result' || s.phase === 'final'
    const list = match ? pair(s) : s.phase === 'parade' ? [s.finals[s.at]!] : last ? s.finals : []
    return {
      config: s.config, round: s.round, number: s.at + 1, of: last ? s.finals.length : s.matches.length, question: match ? s.matches[s.at]!.question : last || (s.phase === 'build' && s.round === 3) ? s.piles.last : null,
      entries: list.map((e, i) => ({
        tiles: e.tiles?.map((t) => ({ text: t.text, mark: isMark(t), by: end ? t.by : null })) ?? null, by: end ? e.by : null, points: end ? (s.gained[e.by] ?? 0) : 0, mixed: end && mixed(e),
        votes: end ? Object.keys(s.votes).filter((v) => s.votes[v]!.includes(i)) : null,
      })),
      gained: end ? s.gained : {},
      progress: { label: s.round === 3 ? 'Last question' : \`Round \${s.round}\`, text: match ? \`\${s.at + 1} of \${s.matches.length}\` : '', value: (s.round - 1 + (match || last ? (s.at + 1) / (list === s.finals ? list.length : s.matches.length + 1) : 0)) / (s.config.last ? 3 : 2) },
    }
  },
  mine(s, id): Private {
    const none: Private = { ask: null, number: 0, of: 0, tiles: [], own: null, left: 0, used: [] }
    if (s.phase === 'ice' && s.asked[id]) { const n = answered(s, id); return n < ICE_EACH ? { ...none, ask: ICE[s.asked[id]![n]!]!, number: n + 1, of: ICE_EACH } : none }
    if (s.phase === 'build') { const j = todo(s, id); return j ? { ...none, ask: j.question, number: need(s) - jobsOf(s, id).filter((x) => !x.entry.tiles).length + 1, of: need(s), tiles: tilesFor(s, id, j.question) } : none }
    if (s.phase === 'ballot') { const own = s.finals.findIndex((e) => e.by === id); return { ...none, own: own < 0 ? null : own, left: mayCast(s, id) - (s.votes[id]?.length ?? 0), used: s.votes[id] ?? [] } }
    return none
  },
  suggest(s, id, rng) {
    if (s.phase === 'ice') return { type: 'answer', text: STOCK[Math.floor(rng.next() * STOCK.length)]! }
    if (s.phase !== 'build') return null
    const all = tilesFor(s, id, todo(s, id)!.question)
    const pool = shuffle(rng, all.map((_, i) => i).filter((i) => !isMark(all[i])))
    return { type: 'build', tiles: [...pool.slice(0, 3 + Math.floor(rng.next() * 9)), all.length - MARKS.length] }
  },
})
`;export{e as default};