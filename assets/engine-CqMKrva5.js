var e=`import { z } from 'zod'
import { randomInt, shuffle } from '../../../shared/rng'
import { DOODLES, drawingSchema, inkLeft, strokeSchema, type Drawing } from '../../party/drawing'
import { award, dice, finish, goto, partyGame, paceField, paceSchema, ranking, type PartyPublic, type PartyState, type Say, type Shown } from '../../party/engine'
import { line } from '../../party/text'
import { STARTS, TITLES, WISHES } from './town'

export const PENS = ['#f7f4ea', '#ffd84d', '#ff8fb0', '#7fd0ff', '#9be27d'] as const
/** Points of chalk for one turn. */
export const INK = 1000
const LINES = 200
export const MAX_TITLE = 40
export const MOODS = ['love', 'laugh', 'wow', 'star', 'fire', 'puzzled'] as const
export const MATCH = 1000
export const FINAL = 3000
export const CHEER = 50
export const MURALS = 2

export const config = z.strictObject({ pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'draw' | 'vote' | 'tap' | 'result' | 'title' | 'pick' | 'unveil' | 'wishes' | 'judge' | 'reveal'
export interface State extends PartyState<Config, Phase> {
  mural: number
  /** Matches left for this mural, the one being played included. */
  left: number
  plan: number[]
  starts: number[]
  base: Drawing
  pair: [string, string]
  adds: [Drawing, Drawing]
  turns: Record<string, number>
  /** Reactions: side, mood, and who sent them. */
  cheers: [Record<string, number>[], Record<string, number>[]]
  mayor: number
  votes: Record<string, number>
  taps: [number, number]
  winner: 0 | 1
  gained: [number, number]
  bonus: [number, number]
  titles: { by: string; text: string }[]
  /** Points for the titles or the final pictures, in order. */
  paid: number[]
  /** Titles of the finished murals. */
  gallery: string[]
  wishes: string[]
  finals: { by: string; add: Drawing }[]
}
export const action = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('add'), strokes: z.array(strokeSchema).min(1).max(40) }),
  z.strictObject({ type: z.literal('draw'), drawing: drawingSchema }),
  z.strictObject({ type: z.literal('pass') }),
  z.strictObject({ type: z.literal('cheer'), side: z.number().int().min(0).max(1), mood: z.number().int().min(0).max(MOODS.length - 1) }),
  z.strictObject({ type: z.literal('tap'), times: z.number().int().min(1).max(12) }),
  z.strictObject({ type: z.literal('title'), text: line(MAX_TITLE) }),
  z.strictObject({ type: z.literal('vote'), for: z.number().int().min(0).max(7) }),
])
export type Action = z.infer<typeof action>
export interface Public extends PartyPublic<Phase> {
  config: Config
  mural: number
  base: Drawing
  sides: { by: string; add: Drawing; moods: number[]; votes: number | null; gained: number; bonus: number; taps: number }[]
  winner: number | null
  mayor: number | null
  next: [string, string] | null
  titles: { text: string; by: string | null; votes: number; paid: number }[]
  wishes: string[]
  finals: { add: Drawing; by: string | null; votes: number; paid: number }[]
  title: string | null
}
export interface Private { /** Your own title or final picture, which you cannot vote for. */ own: number | null; vote: number | null }

/** Matches for both murals together, so that everybody draws equally often. */
export const matches = (n: number) => (n < 5 ? 6 : n)
const voters = (s: State) => s.order.filter((id) => !s.pair.includes(id))
const side = (s: State, id: string) => s.pair.indexOf(id) as 0 | 1 | -1

/** The two who have drawn least, and if possible not the same two again. */
function pickPair(s: State): [string, string] {
  const all = shuffle(dice(s), s.order).sort((a, b) => (s.turns[a] ?? 0) - (s.turns[b] ?? 0))
  const [a, b, c] = all as [string, string, string | undefined]
  const again = s.pair.includes(a) && s.pair.includes(b)
  return again && c && (s.turns[c] ?? 0) <= (s.turns[b] ?? 0) + 1 ? [a, c] : [a, b]
}
function begin(s: State) {
  for (const id of s.pair) s.turns[id] = (s.turns[id] ?? 0) + 1
  Object.assign(s, { adds: [[], []], cheers: [0, 1].map(() => MOODS.map(() => ({}))), votes: {}, taps: [0, 0], gained: [0, 0], bonus: [0, 0], mayor: randomInt(dice(s), 0, MOODS.length - 1) })
}
function newMural(s: State) {
  s.mural++
  s.left = s.plan[s.mural - 1]!
  s.base = STARTS[s.starts.pop()!]!
  s.titles = []
  s.paid = []
}
function decide(s: State, winner: 0 | 1, say: Say) {
  s.winner = winner
  for (const i of [0, 1] as const) {
    s.bonus[i] = Object.keys(s.cheers[i][s.mayor]!).length * CHEER
    award(s, s.pair[i], s.gained[i] + s.bonus[i])
  }
  say('match', \`The town keeps \${s.names[s.pair[winner]]}’s version\`, s.pair[winner])
  s.base = [...s.base, ...s.adds[winner]]
  s.left--
  goto(s, 'result')
  if (s.left) s.pair = pickPair(s)
}
/** Shares out points by votes, and lists what everything got. */
function share(s: State, total: number, owners: string[]) {
  const votes = Object.values(s.votes)
  s.paid = owners.map((by, i) => { const n = votes.length ? Math.round((total * votes.filter((v) => v === i).length) / votes.length / 10) * 10 : 0; award(s, by, n); return n })
}
const count = (s: State, i: number) => Object.values(s.votes).filter((v) => v === i).length
const best = (s: State, n: number) => Array.from({ length: n }, (_, i) => i).sort((a, b) => count(s, b) - count(s, a))[0] ?? 0
function afterTitles(s: State) { s.gallery.push(s.titles[best(s, s.titles.length)]?.text ?? 'Untitled'); goto(s, 'unveil') }
const ballot = (owners: (s: State) => string[]) => ({
  who: (s: State) => s.order.filter((id) => owners(s).some((by) => by !== id)),
  legal: (s: State, id: string): Action[] => owners(s).flatMap((by, i) => (by === id ? [] : [{ type: 'vote' as const, for: i }])),
  check: (s: State, id: string, a: Action) => (a.type !== 'vote' || !(a.for in owners(s)) ? 'Vote for one of them.' : owners(s)[a.for] === id ? 'That one is yours.' : null),
  take(s: State, id: string, a: Action) { if (a.type === 'vote') s.votes[id] = a.for },
})
/** Result and everything after keep the old pair on show while the next one is already known. */
interface Extra { shown: [string, string] }

export const engine = partyGame<Config, State & Extra, Action>({
  id: 'chalk-walk',
  version: '1.0.0',
  title: 'Chalk Walk',
  tagline: 'One pavement, many artists.',
  description: 'Two artists chalk on the same picture at the same time, while the crowd cheers them on. The better version stays, and the next two carry on from there.',
  solarSystem: 'Drawing Games',
  minPlayers: 3,
  maxPlayers: 8,
  estimatedDuration: [15, 25],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Drawing', 'Voting', 'Live reactions'],
  tags: ['party', 'drawing', 'funny', 'creative'],
  components: ['Five sticks of chalk', \`\${STARTS.length} beginnings of a picture\`, \`\${WISHES.length} wishes of the mayor\`],
  objective: 'Improve the pictures on the town square and win the most votes.',
  credits: 'Plays by the rules of Civic Doodle. Unofficial, not connected with its publisher. Prompts, wording and artwork made for Planet Play.',
  rules: () => [
    { title: 'Goal', body: 'Score the most points by making the pictures on the square better.' },
    { title: 'Two at a time', body: 'Two artists start from the same picture. Each adds to their own copy, and everybody can watch it grow. Chalk cannot be rubbed out.' },
    { title: 'Cheer', body: \`The others send reactions while the artists work. The mayor has a secret favourite among the six, and tells it afterwards: every person who sent it to an artist is worth \${CHEER} points to them.\` },
    { title: 'Vote', body: \`Everybody but the two artists picks the better version. \${MATCH.toLocaleString('en-US')} points are shared out by votes. The winning version stays, and the next two carry on with it.\` },
    { title: 'A tie', body: 'When the votes are level, the two artists tap as fast as they can. The faster one stays.' },
    { title: 'A title', body: \`When a picture is finished, everybody writes a title for it and votes for one. That is worth \${MATCH.toLocaleString('en-US')} points, shared in the same way.\` },
    { title: 'The mayor’s wishes', body: \`After \${MURALS} pictures the mayor has three last wishes. Everybody adds them to the last picture at the same time, on their own copy. One more vote shares out \${FINAL.toLocaleString('en-US')} points.\` },
    { title: 'Winning', body: 'The highest total wins.' },
  ],
  defaults: { pace: 'normal' },
  config,
  fields: [paceField],
  artwork: { skin: 'chalk-walk', planet: 'cratered', landscape: 'mesas', primary: '#4A515C', secondary: '#FF8FB0', accent: '#FFD84D', sky: '#8FC9E8', ground: '#5D6470' },
  action,

  begin(base, rng) {
    const total = matches(base.order.length)
    const s: State & Extra = {
      ...base, phase: 'draw', mural: 0, left: 0, plan: [Math.ceil(total / 2), Math.floor(total / 2)], starts: shuffle(rng, STARTS.map((_, i) => i)), base: [], pair: ['', ''], shown: ['', ''], adds: [[], []], turns: {},
      cheers: [[], []], mayor: 0, votes: {}, taps: [0, 0], winner: 0, gained: [0, 0], bonus: [0, 0], titles: [], paid: [], gallery: [], wishes: shuffle(rng, WISHES).slice(0, 3), finals: [],
    }
    newMural(s)
    s.pair = pickPair(s)
    s.shown = s.pair
    begin(s)
    return s
  },
  phases: {
    draw: {
      ms: 60_000,
      who: (s) => s.pair,
      free: ['cheer'],
      legal: () => [{ type: 'pass' }],
      check(s, id, a) {
        const i = side(s, id)
        if (a.type === 'cheer') return i >= 0 ? 'Draw first, cheer later.' : null
        if (a.type === 'pass') return null
        if (a.type !== 'add' && a.type !== 'draw') return 'Draw something first.'
        return inkLeft(a.type === 'add' ? [...s.adds[i as 0 | 1], ...a.strokes] : a.drawing, INK) < 0 ? 'You are out of chalk.' : null
      },
      take(s, id, a) {
        if (a.type === 'cheer') { const m = s.cheers[a.side as 0 | 1][a.mood]!; m[id] = Math.min(99, (m[id] ?? 0) + 1); return }
        const i = side(s, id) as 0 | 1
        if (a.type === 'add') { s.adds[i] = [...s.adds[i], ...a.strokes].slice(0, LINES); return true }
        // The whole drawing comes once more at the end, in case a line got lost on the way.
        if (a.type === 'draw') s.adds[i] = a.drawing.slice(0, LINES)
        return
      },
      next(s, say) { say('start', 'Chalk down! Which one stays?'); goto(s, 'vote') },
    },
    vote: {
      ms: 25_000,
      who: voters,
      legal: () => [{ type: 'vote', for: 0 }, { type: 'vote', for: 1 }],
      check: (_s, _id, a) => (a.type !== 'vote' || a.for > 1 ? 'Vote for left or right.' : null),
      take(s, id, a) { if (a.type === 'vote') s.votes[id] = a.for },
      next(s, say) {
        const [a, b] = [count(s, 0), count(s, 1)]
        if (a + b) { s.gained[0] = Math.round((MATCH * a) / (a + b) / 10) * 10; s.gained[1] = MATCH - s.gained[0] }
        if (a !== b) return decide(s, a > b ? 0 : 1, say)
        say('start', 'A tie! Tap, tap, tap!')
        goto(s, 'tap')
      },
    },
    tap: {
      ms: 7000,
      free: ['tap'],
      check: (s, id, a) => (a.type !== 'tap' ? 'Tap!' : side(s, id) < 0 ? 'This is between the two artists.' : null),
      take(s, id, a) { if (a.type === 'tap') s.taps[side(s, id) as 0 | 1] += a.times },
      next(s, say) { decide(s, s.taps[0] === s.taps[1] ? (randomInt(dice(s), 0, 1) as 0 | 1) : s.taps[0] > s.taps[1] ? 0 : 1, say) },
    },
    result: {
      ms: 7500,
      next(s) {
        if (s.left) { s.shown = s.pair; begin(s); return goto(s, 'draw') }
        s.votes = {}
        goto(s, 'title')
      },
    },
    title: {
      ms: 45_000,
      who: (s) => s.order,
      legal: () => [{ type: 'pass' }],
      check: (_s, _id, a) => (a.type === 'title' || a.type === 'pass' ? null : 'Write a title first.'),
      take(s, id, a) { if (a.type === 'title') s.titles.push({ by: id, text: a.text }) },
      next(s) { s.votes = {}; s.titles = shuffle(dice(s), s.titles); if (s.titles.length > 1) goto(s, 'pick'); else afterTitles(s) },
    },
    pick: { ms: 30_000, ...ballot((s) => s.titles.map((t) => t.by)), next(s) { share(s, MATCH, s.titles.map((t) => t.by)); afterTitles(s) } },
    unveil: {
      ms: 10_000,
      next(s) {
        s.votes = {}
        if (s.mural >= MURALS) return goto(s, 'wishes')
        newMural(s)
        s.pair = pickPair(s)
        s.shown = s.pair
        begin(s)
        goto(s, 'draw')
      },
    },
    wishes: {
      ms: 100_000,
      who: (s) => s.order,
      legal: () => [{ type: 'pass' }],
      check: (_s, _id, a) => (a.type === 'pass' ? null : a.type !== 'draw' ? 'Draw something first.' : inkLeft(a.drawing, INK) < 0 ? 'You are out of chalk.' : null),
      take(s, id, a, say) { if (a.type === 'draw') { s.finals.push({ by: id, add: a.drawing.slice(0, LINES) }); say('place', \`\${s.names[id]} is done\`, id) } },
      next(s) { s.votes = {}; s.paid = []; s.finals = shuffle(dice(s), s.finals); goto(s, s.finals.length > 1 ? 'judge' : 'reveal') },
    },
    judge: { ms: 40_000, ...ballot((s) => s.finals.map((f) => f.by)), next(s) { share(s, FINAL, s.finals.map((f) => f.by)); goto(s, 'reveal') } },
    reveal: { ms: 13_000, next: (s) => finish(s, 'The square has never looked like this') },
  },
  left(s, id) {
    delete s.votes[id]
    delete s.turns[id]
    const drop = <T extends { by: string }>(list: T[]) => {
      const at = list.findIndex((x) => x.by === id)
      if (at < 0) return list
      for (const [k, v] of Object.entries(s.votes)) if (v === at) delete s.votes[k]; else if (v > at) s.votes[k] = v - 1
      return list.filter((_, i) => i !== at)
    }
    if (s.phase === 'title' || s.phase === 'pick') s.titles = drop(s.titles)
    if (s.phase === 'wishes' || s.phase === 'judge') s.finals = drop(s.finals)
    const gone = s.pair.indexOf(id)
    if (gone < 0) return
    // Whoever is left standing at the picture wins the match.
    if (['draw', 'vote', 'tap'].includes(s.phase)) decide(s, (1 - gone) as 0 | 1, () => {})
    else if (s.phase === 'result' && s.left) s.pair = pickPair(s)
  },
  show(s): Shown<Public> {
    const match = ['draw', 'vote', 'tap', 'result'].includes(s.phase)
    const end = s.phase === 'result'
    const named = s.phase === 'unveil'
    const over = s.phase === 'reveal'
    const total = s.plan.reduce((a, b) => a + b, 0)
    const played = s.plan.slice(0, s.mural).reduce((a, b) => a + b, 0) - s.left
    return {
      config: s.config, mural: s.mural, winner: end ? s.winner : null, mayor: end ? s.mayor : null, next: end && s.left ? s.pair : null,
      // Once the result is in, the winner's lines are part of the picture already.
      base: end ? s.base.slice(0, s.base.length - s.adds[s.winner].length) : s.base,
      sides: match ? ([0, 1] as const).map((i) => ({ by: s.shown[i], add: s.adds[i], moods: s.cheers[i].map((m) => Object.values(m).reduce((a, b) => a + b, 0)), votes: end || s.phase === 'tap' ? count(s, i) : null, gained: end ? s.gained[i] : 0, bonus: end ? s.bonus[i] : 0, taps: s.taps[i] })) : [],
      titles: s.phase === 'pick' || named ? s.titles.map((t, i) => ({ text: t.text, by: named ? t.by : null, votes: named ? count(s, i) : 0, paid: named ? (s.paid[i] ?? 0) : 0 })) : [],
      wishes: ['wishes', 'judge', 'reveal'].includes(s.phase) ? s.wishes : [],
      finals: s.phase === 'judge' || over ? s.finals.map((f, i) => ({ add: f.add, by: over ? f.by : null, votes: over ? count(s, i) : 0, paid: over ? (s.paid[i] ?? 0) : 0 })) : [],
      title: named || s.phase === 'wishes' ? (s.gallery.at(-1) ?? null) : null,
      progress: { label: ['wishes', 'judge', 'reveal'].includes(s.phase) ? 'The mayor’s wishes' : \`Picture \${s.mural} of \${MURALS}\`, text: match ? \`Match \${end ? played : played + 1} of \${total}\` : 'In the square', value: over ? 1 : (played / (total + 2)) },
    }
  },
  mine(s, id): Private {
    const list = s.phase === 'pick' ? s.titles : s.phase === 'judge' ? s.finals : []
    const own = list.findIndex((x) => x.by === id)
    return { own: own < 0 ? null : own, vote: s.votes[id] ?? null }
  },
  suggest(s, id, rng) {
    if (s.phase === 'draw' || s.phase === 'wishes') return { type: 'draw', drawing: DOODLES[randomInt(rng, 0, DOODLES.length - 1)]!.map((x) => ({ ...x, c: randomInt(rng, 0, PENS.length - 1) })) }
    if (s.phase === 'title') return { type: 'title', text: TITLES[randomInt(rng, 0, TITLES.length - 1)]! }
    if (s.phase === 'vote') return { type: 'vote', for: randomInt(rng, 0, 1) }
    const own = (s.phase === 'pick' ? s.titles : s.finals).map((x, i) => (x.by === id ? -1 : i)).filter((i) => i >= 0)
    return own.length ? { type: 'vote', for: own[randomInt(rng, 0, own.length - 1)]! } : null
  },
  result: (s) => ({ ...ranking(s), stats: s.gallery.map((value, i) => ({ label: \`Picture \${i + 1}\`, value })) }),
})
`;export{e as default};