var e=`import { z } from 'zod'
import { shuffle, type Rng } from '../../../shared/rng'
import { award, dice, finish, goto, partyGame, paceField, paceSchema, type PartyPublic, type PartyState, type Say, type Shown } from '../../party/engine'
import { line, same } from '../../party/text'
import { FIXED, SECRETS, SENTENCES, fill, slotsOf, type Kind, type Slot } from './secrets'

export const MAX_GUESS = 40
/** A call is this many steps of the clock long, and each one makes it cheaper. */
export const STEPS = 30
export const TOP = 1000
export const FALL = 25
export const HINT = 200
/** Guesses one player may make during one call. */
export const TRIES = 40
const CHOICES = 3
const LIST = 12

export const config = z.strictObject({ rounds: z.number().int().min(1).max(3), pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'choose' | 'call' | 'answer' | 'break'
export interface Guess { by: string; text: string }
export interface State extends PartyState<Config, Phase> {
  round: number
  pile: number[]
  offers: Record<string, number[]>
  secret: Record<string, number>
  /** Who calls in this round, in order. */
  callers: string[]
  at: number
  left: number
  /** Word lists for this call. */
  lists: Record<'how' | 'thing' | 'where' | 'to', string[]>
  said: { text: string; hint: string | null }[]
  guesses: Guess[]
  hints: string[]
  winner: string | null
  gained: Record<string, number>
}
export const action = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('choose'), secret: z.number().int() }),
  z.strictObject({ type: z.literal('say'), sentence: z.number().int().min(0).max(5), words: z.array(z.number().int().min(0)).max(3) }),
  z.strictObject({ type: z.literal('guess'), text: line(MAX_GUESS) }),
  z.strictObject({ type: z.literal('hangup') }),
])
export type Action = z.infer<typeof action>
export interface Public extends PartyPublic<Phase> {
  config: Config
  round: number
  double: boolean
  caller: string | null
  kind: Kind | null
  said: State['said']
  guesses: Guess[]
  left: number
  value: number
  number: number
  of: number
  end: { secret: string; winner: string | null; gained: Record<string, number> } | null
}
export interface Private { offers: { id: number; name: string; kind: Kind }[]; call: { secret: string; sentences: string[]; lists: Record<Slot, string[]>; canStop: boolean } | null }

const by = (s: State) => (s.round >= 2 ? 2 : 1)
const caller = (s: State) => s.callers[s.at]!
const secretOf = (s: State) => SECRETS[s.secret[caller(s)]!]!
export const value = (s: State) => (TOP - FALL * (STEPS - s.left)) * by(s)
const lists = (s: State): Record<Slot, string[]> => ({ ...FIXED, ...s.lists, guess: s.guesses.map((g) => g.text) })
export const correct = (secret: { name: string; also: string[] }, text: string) => [secret.name, ...secret.also].some((x) => same(x, text))

const tries = (s: State, id: string) => s.guesses.filter((g) => g.by === id).length
/** Secrets nobody has tried yet. */
const fresh = (s: State) => SECRETS.filter((x) => !s.guesses.some((g) => same(g.text, x.name)))

function deal(s: State, rng: Rng) {
  s.offers = {}; s.secret = {}
  for (const id of s.order) {
    if (s.pile.length < CHOICES) s.pile = shuffle(rng, SECRETS.map((_, i) => i))
    s.offers[id] = s.pile.splice(0, CHOICES)
  }
  s.callers = shuffle(rng, s.order)
  s.at = -1
}
function nextCall(s: State, say: Say) {
  const at = s.callers.findIndex((id, i) => i > s.at && s.order.includes(id))
  if (at < 0) {
    if (s.round >= s.config.rounds) return finish(s, 'All lines are closed')
    s.round++
    say('start', by(s) === 2 ? 'Everything counts double now' : \`Round \${s.round}\`)
    return goto(s, 'break')
  }
  s.at = at
  const rng = dice(s)
  const x = secretOf(s)
  // Some words fit the secret, the rest are borrowed from others.
  const pick = (k: 'how' | 'thing' | 'where' | 'to') => shuffle(rng, [...new Set([...x[k], ...shuffle(rng, SECRETS.filter((o) => k === 'how' || k === 'thing' || o.kind === x.kind).flatMap((o) => o[k]))])].slice(0, LIST))
  Object.assign(s, { left: STEPS, lists: { how: pick('how'), thing: pick('thing'), where: pick('where'), to: pick('to') }, said: [], guesses: [], hints: [], winner: null, gained: {} })
  say('start', \`\${s.names[caller(s)]} is on the line\`, caller(s))
  goto(s, 'call')
}
function hang(s: State, say: Say) {
  if (!s.winner) say('miss', 'Nobody got it. The line went dead', caller(s))
  goto(s, 'answer')
}
/** Everybody stops at once. */
const close = (s: State) => { s.done = [...s.order] }

export const engine = partyGame<Config, State, Action>({
  id: 'crossed-wires',
  version: '1.0.0',
  title: 'Crossed Wires',
  tagline: 'Please hold. I am trying to describe a banana.',
  description: 'You know the secret, but the line is terrible: all you can say are ready-made sentences with words from a short list. The others shout guesses until somebody has it.',
  solarSystem: 'Word Games',
  minPlayers: 2,
  maxPlayers: 6,
  estimatedDuration: [10, 25],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Guessing', 'Communication'],
  tags: ['party', 'words', 'guessing'],
  components: [\`\${SECRETS.length} secrets\`, 'Six sentences for every kind of secret', 'One switchboard'],
  objective: 'Guess fast, and get your own secret guessed.',
  credits: 'Plays by the rules of Blather ’Round. Unofficial, not connected with its publisher. Prompts and artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Score points by guessing the others’ secrets quickly, and by describing yours well.' },
    { title: 'Secrets', body: 'At the start of each round you choose one of three secrets: a person, a place, a thing or a story.' },
    { title: 'Calling', body: 'When it is your call, choose a sentence and fill its gaps with words from short lists. Some of the words fit your secret well, and some do not. Say as many sentences as you like.' },
    { title: 'Guessing', body: 'Everybody else types guesses all the time, as many as they like. Guesses appear on the big screen.' },
    { title: 'Hints', body: \`The caller can use a guess in a sentence, such as “This thing is a bit like…”. If the secret is found, everybody whose guess was used gets \${HINT} points.\` },
    { title: 'Points', body: \`The call ends with the first right guess. The guesser and the caller each get the points on the dial, which starts at \${TOP.toLocaleString('en-US')} and falls all the time. If nobody finds it, nobody scores.\` },
    { title: 'Round by round', body: \`Everybody calls once in each of \${c.rounds} \${c.rounds === 1 ? 'round' : 'rounds'}.\${c.rounds > 1 ? ' From round 2 everything counts double.' : ''} The highest total wins.\` },
  ],
  defaults: { rounds: 2, pace: 'normal' },
  config,
  fields: [{ key: 'rounds', type: 'integer', label: 'Rounds', help: 'Everybody calls once in each round.', min: 1, max: 3 }, paceField],
  artwork: { skin: 'crossed-wires', planet: 'binary', landscape: 'crystals', primary: '#C8963E', secondary: '#1F5B52', accent: '#E94F37', sky: '#2B4C45', ground: '#3B2314' },
  action,

  begin(base, rng) {
    const s: State = { ...base, phase: 'choose', round: 1, pile: shuffle(rng, SECRETS.map((_, i) => i)), offers: {}, secret: {}, callers: [], at: -1, left: 0, lists: { how: [], thing: [], where: [], to: [] }, said: [], guesses: [], hints: [], winner: null, gained: {} }
    deal(s, rng)
    return s
  },
  phases: {
    choose: {
      ms: 25_000,
      who: (s) => s.order,
      legal: (s, id) => s.offers[id]!.map((secret) => ({ type: 'choose', secret })),
      check: (s, id, a) => (a.type === 'choose' && s.offers[id]!.includes(a.secret) ? null : 'Choose one of your three secrets.'),
      take(s, id, a, say) { if (a.type === 'choose') { s.secret[id] = a.secret; say('place', \`\${s.names[id]} has a secret\`, id) } },
      next(s, say) { for (const id of s.order) s.secret[id] ??= s.offers[id]![0]!; nextCall(s, say) },
    },
    call: {
      ms: 4000,
      who: (s) => s.order.filter((id) => id === caller(s) || tries(s, id) < TRIES),
      legal(s, id) {
        if (id !== caller(s)) return [{ type: 'guess', text: fresh(s)[0]?.name ?? \`Number \${s.guesses.length}\` }]
        const all = lists(s)
        const said: Action[] = s.said.length >= 60 ? [] : SENTENCES[secretOf(s).kind].flatMap((t, sentence) => { const slots = slotsOf(t); return slots.every((x) => all[x].length) ? [{ type: 'say' as const, sentence, words: slots.map((x, i) => Math.min(all[x].length - 1, i)) }] : [] })
        return s.said.length >= 3 ? [...said, { type: 'hangup' }] : said
      },
      check(s, id, a) {
        if (id === caller(s)) {
          if (a.type === 'hangup') return s.said.length >= 3 ? null : 'Say at least three sentences first.'
          if (a.type !== 'say') return 'You are the caller. Say something about your secret.'
          const slots = slotsOf(SENTENCES[secretOf(s).kind][a.sentence]!)
          const all = lists(s)
          if (a.words.length !== slots.length || slots.some((x, i) => a.words[i]! >= all[x].length)) return 'Fill every gap.'
          return s.said.length >= 60 ? 'You have said enough. Let them think.' : null
        }
        if (a.type !== 'guess') return 'Type a guess.'
        if (tries(s, id) >= TRIES) return 'You are out of guesses for this call.'
        return s.guesses.some((g) => g.text.toLowerCase() === a.text.toLowerCase()) ? 'That has been tried already.' : null
      },
      take(s, id, a, say) {
        if (a.type === 'hangup') { close(s); return }
        if (a.type === 'say') {
          const t = SENTENCES[secretOf(s).kind][a.sentence]!
          const slots = slotsOf(t)
          const all = lists(s)
          const g = slots.indexOf('guess')
          const from = g < 0 ? null : s.guesses[a.words[g]!]!
          if (from && !s.hints.includes(from.by)) s.hints.push(from.by)
          s.said.push({ text: fill(t, slots.map((x, i) => all[x][a.words[i]!]!)), hint: from?.by ?? null })
          say('flip', \`\${s.names[id]} says something\`, id)
          return true
        }
        if (a.type !== 'guess') return true
        s.guesses.push({ by: id, text: a.text })
        if (!correct(secretOf(s), a.text)) { say('move', \`\${s.names[id]} guesses\`, id); return true }
        s.winner = id
        const n = value(s)
        const give = (who: string, points: number) => { award(s, who, points); if (who in s.scores) s.gained[who] = (s.gained[who] ?? 0) + points }
        give(id, n)
        give(caller(s), n)
        for (const h of s.hints) give(h, HINT * by(s))
        say('crown', \`\${s.names[id]} got it!\`, id)
        close(s)
      },
      next(s, say) {
        if (s.winner || s.done.length) return hang(s, say)
        if (--s.left > 0) s.step++
        else hang(s, say)
      },
    },
    answer: { ms: 7500, next: nextCall },
    break: { ms: 4500, next(s) { deal(s, dice(s)); goto(s, 'choose') } },
  },
  left(s, id) { if (s.phase === 'call' && caller(s) === id) close(s) },
  show(s): Shown<Public> {
    const live = s.phase === 'call' || s.phase === 'answer'
    return {
      config: s.config, round: s.round, double: by(s) === 2, caller: live ? caller(s) : null, kind: live ? secretOf(s).kind : null, said: live ? s.said : [], guesses: live ? s.guesses : [], left: live ? s.left : STEPS, value: live ? value(s) : TOP * by(s), number: s.at + 1, of: s.callers.length,
      end: s.phase === 'answer' ? { secret: secretOf(s).name, winner: s.winner, gained: s.gained } : null,
      progress: { label: \`Round \${s.round} of \${s.config.rounds}\`, text: live ? \`Call \${s.at + 1} of \${s.callers.length}\` : '', value: (s.round - 1 + (s.at + 1) / (s.callers.length + 1)) / s.config.rounds },
    }
  },
  mine: (s, id): Private => ({
    offers: s.phase === 'choose' ? (s.offers[id] ?? []).map((i) => ({ id: i, name: SECRETS[i]!.name, kind: SECRETS[i]!.kind })) : [],
    call: s.phase === 'call' && caller(s) === id ? { secret: secretOf(s).name, sentences: SENTENCES[secretOf(s).kind], lists: lists(s), canStop: s.said.length >= 3 } : null,
  }),
  suggest(s, id, rng) {
    if (s.phase !== 'call') return null
    if (id !== caller(s)) {
      if (rng.next() < 0.06) return { type: 'guess', text: secretOf(s).name }
      const list = fresh(s)
      return list.length ? { type: 'guess', text: list[Math.floor(rng.next() * list.length)]!.name } : null
    }
    const all = lists(s)
    const kinds = SENTENCES[secretOf(s).kind].map((t, i) => ({ i, slots: slotsOf(t) })).filter((x) => x.slots.every((k) => all[k].length))
    const x = kinds[Math.floor(rng.next() * kinds.length)]!
    return { type: 'say', sentence: x.i, words: x.slots.map((k) => Math.floor(rng.next() * all[k].length)) }
  },
})
`;export{e as default};