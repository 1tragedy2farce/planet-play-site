var e=`import { z } from 'zod'
import { shuffle } from '../../../shared/rng'
import { drawingSchema, DOODLES, type Drawing } from '../../party/drawing'
import { dice, finish, goto, partyGame, paceField, paceSchema, type PartyPublic, type PartyState, type Say, type Shown } from '../../party/engine'
import { line } from '../../party/text'
import { AGREE, CHOOSE, DRAW, KINDS, LEVELS, REPLIES, WRITE, type Kind } from './tests'

export const MAX_ANSWER = 60
/** The day, in steps of five seconds. */
export const DAYS = { short: 96, normal: 132, long: 180 } as const
/** Without timers, each test costs this much of the day. */
export const TEST_COST = 14
export const HACKS = 2
export const WOLVES: Record<number, number> = { 4: 1, 5: 2, 6: 2, 7: 3, 8: 3 }
/** How many take each test, if there are enough players besides the shepherd. */
export const CREW: Record<Kind, number> = { write: 3, draw: 2, choose: 3, agree: 4 }
/** Steps of five seconds that each part may take. */
const LIMIT = { plan: 9, work: 12, draw: 16, talk: 16, accuse: 8, judge: 9 }

export const config = z.strictObject({ day: z.enum(['short', 'normal', 'long']), pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'roles' | 'plan' | 'call' | 'work' | 'talk' | 'accuse' | 'judge' | 'stay' | 'dusk'
export interface Answer { text?: string; drawing?: Drawing; n?: number }
export interface State extends PartyState<Config, Phase> {
  /** Secret. */
  wolves: string[]
  /** Everybody who began, wolves and flock. */
  cast: string[]
  hacks: Record<string, number>
  light: number
  limit: number
  shepherd: string
  offer: Kind[]
  piles: Record<Kind, number[]>
  test: { kind: Kind; at: number; crew: string[]; /** Secret: who saw the wolves’ version. */ wrong: string[] } | null
  tests: number
  answers: Record<string, Answer>
  tested: Record<string, number>
  /** Players who have rung the bell. */
  rung: string[]
  ringer: string | null
  accused: string[]
  yes: string[]
  no: string[]
  back: 'plan' | 'talk'
  winner: 'flock' | 'wolves' | null
  why: string
}
export const action = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('ready') }),
  z.strictObject({ type: z.literal('plan'), kind: z.enum(['write', 'draw', 'choose', 'agree']), crew: z.array(z.string()).min(1).max(4) }),
  z.strictObject({ type: z.literal('disguise') }),
  z.strictObject({ type: z.literal('trick'), player: z.string() }),
  z.strictObject({ type: z.literal('write'), text: line(MAX_ANSWER) }),
  z.strictObject({ type: z.literal('draw'), drawing: drawingSchema }),
  z.strictObject({ type: z.literal('pick'), n: z.number().int().min(0).max(4) }),
  z.strictObject({ type: z.literal('bell') }),
  z.strictObject({ type: z.literal('accuse'), players: z.array(z.string()).min(1).max(3) }),
  z.strictObject({ type: z.literal('judge'), yes: z.boolean() }),
])
export type Action = z.infer<typeof action>
export interface Public extends PartyPublic<Phase> {
  config: Config
  wolves: number
  /** From 1 at sunrise to 0 when it is dark. */
  day: number
  /** True on the last step of a part, so phones can send what is there. */
  hurry: boolean
  shepherd: string
  offer: Kind[]
  crewSize: Record<Kind, number>
  test: { kind: Kind; crew: string[]; prompt: string | null; options: string[]; number: number } | null
  answers: Record<string, Answer> | null
  tested: Record<string, number>
  rung: string[]
  ringer: string | null
  accused: string[]
  verdict: { yes: string[]; no: string[] } | null
  end: { winner: 'flock' | 'wolves'; why: string; wolves: string[] } | null
}
export interface Private { wolf: boolean; pack: string[]; prompt: string | null; options: string[]; real: boolean; hacks: number; canBell: boolean; tricked: string[] }

const count = (s: State) => WOLVES[s.cast.length]!
const crewSize = (s: State, k: Kind) => Math.min(CREW[k], s.order.length - 1)
const isWolf = (s: State, id: string) => s.wolves.includes(id)
const mayBell = (s: State, id: string) => (s.phase === 'plan' || s.phase === 'talk') && s.order.includes(id) && !s.rung.includes(id)
const jury = (s: State) => s.order.filter((id) => id !== s.ringer && !s.accused.includes(id))
/** Goes to a part that the sun shines on. */
function begin(s: State, phase: 'plan' | 'work' | 'talk' | 'accuse' | 'judge') { s.limit = phase === 'work' && s.test!.kind === 'draw' ? LIMIT.draw : LIMIT[phase]; goto(s, phase) }

function win(s: State, winner: 'flock' | 'wolves', why: string, say: Say) {
  Object.assign(s, { winner, why })
  for (const id of s.order) s.scores[id] = isWolf(s, id) === (winner === 'wolves') ? 1 : 0
  say(winner === 'flock' ? 'crown' : 'hazard', winner === 'flock' ? 'The flock is safe!' : 'The wolves win!')
  goto(s, 'dusk')
}
/** One step of the clock went by before everybody was ready. True while this part goes on. */
function wait(s: State, say: Say, sun: boolean, who: string[]): boolean | null {
  if (!who.some((id) => !s.done.includes(id))) return false
  if (sun && --s.light <= 0) { win(s, 'wolves', 'Night fell, and the wolves were still in the field.', say); return null }
  if (--s.limit <= 0) return false
  s.step++
  return true
}
function plan(s: State) {
  s.test = null
  s.answers = {}
  s.offer = shuffle(dice(s), Object.keys(KINDS) as Kind[]).slice(0, 3)
  begin(s, 'plan')
}
function nextShepherd(s: State) {
  const i = s.order.indexOf(s.shepherd)
  s.shepherd = s.order[(i + 1) % s.order.length]!
  plan(s)
}
function startTest(s: State, kind: Kind, crew: string[], say: Say) {
  s.tests++
  s.test = { kind, at: s.piles[kind][s.tests % s.piles[kind].length]!, crew, wrong: crew.filter((id) => isWolf(s, id)) }
  for (const id of crew) s.tested[id] = (s.tested[id] ?? 0) + 1
  s.answers = {}
  say('flip', \`\${s.names[s.shepherd]} calls \${crew.map((id) => s.names[id]).join(', ')}\`)
  goto(s, 'call')
}
function promptOf(kind: Kind, at: number, wolf: boolean) {
  const i = wolf ? 1 : 0
  return kind === 'write' ? WRITE[at]![i] : kind === 'draw' ? \`Draw \${DRAW[at]![i]}.\` : kind === 'agree' ? AGREE[at]![i] : wolf ? CHOOSE[at]!.wolf : CHOOSE[at]!.flock
}
const optionsOf = (t: { kind: Kind; at: number }): string[] => (t.kind === 'choose' ? CHOOSE[t.at]!.options : t.kind === 'agree' ? LEVELS : [])
/** Picks a test and a crew for a shepherd who did not. Those tested least go first. */
function chooseFor(s: State): { kind: Kind; crew: string[] } {
  const rng = dice(s)
  const kind = s.offer[0]!
  return { kind, crew: shuffle(rng, s.order.filter((id) => id !== s.shepherd)).sort((a, b) => (s.tested[a] ?? 0) - (s.tested[b] ?? 0)).slice(0, crewSize(s, kind)) }
}
function verdict(s: State, say: Say) {
  const all = jury(s)
  s.no = all.filter((id) => !s.yes.includes(id))
  if (!s.no.length) return s.accused.every((id) => isWolf(s, id)) ? win(s, 'flock', 'They sent away exactly the right animals.', say) : win(s, 'wolves', 'An innocent sheep was sent away.', say)
  if (s.order.every((id) => isWolf(s, id) || s.rung.includes(id))) return win(s, 'wolves', 'No sheep has a pull at the bell left.', say)
  say('miss', 'They could not agree')
  goto(s, 'stay')
}
const bell = (s: State, id: string, say: Say) => { s.back = s.phase as 'plan' | 'talk'; s.rung.push(id); s.ringer = id; s.accused = []; s.yes = []; s.no = []; say('hazard', \`\${s.names[id]} rings the bell!\`, id); begin(s, 'accuse') }
function judge(s: State, players: string[], say: Say) { s.accused = players; say('start', \`\${s.names[s.ringer!]} points at \${players.map((id) => s.names[id]).join(' and ')}\`); begin(s, 'judge') }

export const engine = partyGame<Config, State, Action>({
  id: 'sheeps-clothing',
  version: '1.0.0',
  title: 'Sheep’s Clothing',
  tagline: 'Baa. Totally normal baa.',
  description: 'There are wolves in the flock, and they knit well. Test each other with odd little tasks, notice who answers a slightly different question, and ring the bell before the sun goes down.',
  solarSystem: 'Secret Identities',
  minPlayers: 4,
  maxPlayers: 8,
  estimatedDuration: [12, 22],
  difficulty: 'medium',
  ageGuidance: '10+',
  mechanics: ['Hidden role', 'Bluffing', 'Drawing', 'Voting'],
  tags: ['party', 'bluffing', 'teams'],
  components: [\`\${WRITE.length + DRAW.length + CHOOSE.length + AGREE.length} tests\`, 'One bell', 'One sun, going down'],
  objective: 'The flock must send away every wolf before dark. The wolves must not let that happen.',
  credits: 'Plays by the rules of Push the Button. Unofficial, not connected with its publisher. Tests and artwork made for Planet Play.',
  rules: () => [
    { title: 'Goal', body: 'Your phone tells you if you are a sheep or a wolf. The wolves know each other. The flock wins by sending away all the wolves, and nobody else, before the sun goes down. Otherwise the wolves win.' },
    { title: 'How many?', body: 'One wolf with 4 players, two with 5 or 6, three with 7 or 8.' },
    { title: 'The shepherd', body: 'You take turns as shepherd. The shepherd chooses a test and who takes it: write, draw, choose, or say how much you agree.' },
    { title: 'The trick', body: 'A wolf in the test gets a slightly different task. When all answers are in, everybody sees the answers and the task that the sheep had. Now explain yours.' },
    { title: 'Wolf tricks', body: \`Just before a test, a wolf can use a trick, \${HACKS} times in the game. Put on a disguise: see the same task as the sheep. Or swap a letter: one sheep in the test gets the wolves’ task.\` },
    { title: 'The bell', body: 'Everybody can ring the bell once, while the shepherd chooses or while you talk. Then you name as many suspects as there are wolves. Everybody who is not accused votes, and only if all of them say yes are the suspects sent away. Name wisely: one innocent sheep, and the wolves win. They also win if every sheep has used the bell.' },
    { title: 'The sun', body: 'One clock runs through the whole game. It stops only while the bell is being answered. Without timers, each test costs a piece of the day instead.' },
  ],
  defaults: { day: 'normal', pace: 'normal' },
  config,
  fields: [{ key: 'day', type: 'choice', label: 'Length of the day', help: 'How long the flock has to find the wolves.', options: [{ value: 'short', label: '8 minutes' }, { value: 'normal', label: '11 minutes' }, { value: 'long', label: '15 minutes' }] }, paceField],
  artwork: { skin: 'sheeps-clothing', planet: 'forest', landscape: 'dunes', primary: '#7FB069', secondary: '#5B4E77', accent: '#F25F5C', sky: '#FFC48C', ground: '#4C7A4A' },
  action,

  begin(base, rng) {
    const pile = (n: number) => shuffle(rng, Array.from({ length: n }, (_, i) => i))
    const wolves = shuffle(rng, base.order).slice(0, WOLVES[base.order.length]!)
    return {
      ...base, phase: 'roles', cast: [...base.order], wolves, hacks: Object.fromEntries(wolves.map((id) => [id, HACKS])), light: DAYS[base.config.day], limit: 0, shepherd: shuffle(rng, base.order)[0]!, offer: [], piles: { write: pile(WRITE.length), draw: pile(DRAW.length), choose: pile(CHOOSE.length), agree: pile(AGREE.length) },
      test: null, tests: 0, answers: {}, tested: {}, rung: [], ringer: null, accused: [], yes: [], no: [], back: 'plan', winner: null, why: '',
    } satisfies State
  },
  phases: {
    roles: { ms: 40_000, who: (s) => s.order, legal: () => [{ type: 'ready' }], check: (_s, _id, a) => (a.type === 'ready' ? null : 'The day has not begun.'), next: plan },
    plan: {
      ms: 5000,
      who: (s) => [s.shepherd],
      free: ['bell'],
      legal(s, id) { const others = s.order.filter((p) => p !== id); return s.offer.flatMap((kind) => { const n = crewSize(s, kind); return others.map((_, i) => ({ type: 'plan' as const, kind, crew: Array.from({ length: n }, (_, j) => others[(i + j) % others.length]!) })) }) },
      check(s, id, a) {
        if (a.type === 'bell') return mayBell(s, id) ? null : 'You have rung the bell already.'
        if (a.type !== 'plan') return 'The shepherd is choosing.'
        if (!s.offer.includes(a.kind)) return 'That test is not on offer now.'
        return a.crew.length === crewSize(s, a.kind) && new Set(a.crew).size === a.crew.length && a.crew.every((p) => p !== id && s.order.includes(p)) ? null : \`Choose \${crewSize(s, a.kind)} other players.\`
      },
      take(s, id, a, say) { if (a.type === 'bell') bell(s, id, say); else if (a.type === 'plan') startTest(s, a.kind, a.crew, say); return true },
      next(s, say) { if (wait(s, say, true, [s.shepherd]) !== false) return; const c = chooseFor(s); startTest(s, c.kind, c.crew, say) },
    },
    // Lasts equally long whether a wolf does something or not, and nobody is named as busy.
    call: {
      ms: 10_000,
      free: ['disguise', 'trick'],
      check(s, id, a) {
        if (!isWolf(s, id)) return 'Only a wolf can do that.'
        if (!s.hacks[id]) return 'You have no tricks left.'
        const t = s.test!
        if (a.type === 'disguise') return t.crew.includes(id) && t.wrong.includes(id) ? null : 'You need no disguise in this test.'
        return a.type === 'trick' && t.crew.includes(a.player) && !isWolf(s, a.player) && !t.wrong.includes(a.player) ? null : 'Choose a sheep in this test.'
      },
      take(s, id, a) {
        s.hacks[id]!--
        if (a.type === 'disguise') s.test!.wrong = s.test!.wrong.filter((x) => x !== id)
        if (a.type === 'trick') s.test!.wrong.push(a.player)
      },
      next(s, say) { s.light -= s.config.pace === 'off' ? TEST_COST : 2; if (s.light <= 0) return win(s, 'wolves', 'Night fell, and the wolves were still in the field.', say); begin(s, 'work') },
    },
    work: {
      ms: 5000,
      who: (s) => s.test!.crew,
      legal: (s) => (s.test!.kind === 'write' ? REPLIES.slice(0, 4).map((text) => ({ type: 'write', text })) : s.test!.kind === 'draw' ? DOODLES.slice(0, 2).map((drawing) => ({ type: 'draw', drawing })) : optionsOf(s.test!).map((_, n) => ({ type: 'pick', n }))),
      check(s, _id, a) {
        const k = s.test!.kind
        if (k === 'write' || k === 'draw') return a.type === k ? null : 'Do the test first.'
        return a.type === 'pick' && a.n < optionsOf(s.test!).length ? null : 'Choose an answer.'
      },
      take(s, id, a, say) { s.answers[id] = a.type === 'write' ? { text: a.text } : a.type === 'draw' ? { drawing: a.drawing } : a.type === 'pick' ? { n: a.n } : {}; say('place', \`\${s.names[id]} is done\`, id) },
      next(s, say) { if (wait(s, say, true, s.test!.crew) !== false) return; say('start', 'Look at the answers'); begin(s, 'talk') },
    },
    talk: {
      ms: 5000,
      who: (s) => s.order,
      free: ['bell'],
      legal: () => [{ type: 'ready' }],
      check: (s, id, a) => (a.type === 'ready' ? null : a.type === 'bell' ? (mayBell(s, id) ? null : 'You have rung the bell already.') : 'Talk it over first.'),
      take(s, id, a, say) { if (a.type === 'bell') bell(s, id, say) },
      next(s, say) { if (wait(s, say, true, s.order) === false) nextShepherd(s) },
    },
    accuse: {
      ms: 5000,
      who: (s) => [s.ringer!],
      legal(s, id) { const o = s.order.filter((p) => p !== id); const n = Math.min(count(s), o.length); return o.map((_, i) => ({ type: 'accuse', players: Array.from({ length: n }, (_, j) => o[(i + j) % o.length]!) })) },
      check: (s, id, a) => (a.type === 'accuse' && a.players.length === count(s) && new Set(a.players).size === a.players.length && a.players.every((p) => p !== id && s.order.includes(p)) ? null : \`Name \${count(s)} \${count(s) === 1 ? 'player' : 'players'}, not yourself.\`),
      take(s, _id, a, say) { if (a.type === 'accuse') judge(s, a.players, say); return true },
      next(s, say) { if (wait(s, say, false, [s.ringer!]) !== false) return; say('miss', 'Nobody was named'); s.no = []; goto(s, 'stay') },
    },
    judge: {
      ms: 5000,
      who: jury,
      legal: () => [{ type: 'judge', yes: true }, { type: 'judge', yes: false }],
      check: (_s, _id, a) => (a.type === 'judge' ? null : 'Yes or no?'),
      take(s, id, a, say) { if (a.type === 'judge') { if (a.yes) s.yes.push(id); say('move', \`\${s.names[id]} has voted\`, id) } },
      next(s, say) { if (wait(s, say, false, jury(s)) === false) verdict(s, say) },
    },
    stay: { ms: 6000, next(s) { s.ringer = null; s.accused = []; if (s.back === 'talk') begin(s, 'talk'); else plan(s) } },
    dusk: { ms: 9000, next: (s) => finish(s, s.why) },
  },
  left(s, id) {
    const none = () => {}
    if (s.winner) return
    if (isWolf(s, id)) return win(s, 'flock', 'A wolf ran off, and the field is quiet again.', none)
    s.rung = s.rung.filter((x) => x !== id)
    s.yes = s.yes.filter((x) => x !== id)
    // Whoever was needed right now has gone: take the nearest sensible step.
    if (s.phase === 'accuse' || s.phase === 'judge') { if (s.ringer === id || s.accused.includes(id)) { s.no = []; goto(s, 'stay') } }
    if (s.shepherd === id) { s.shepherd = s.order[0]!; if (s.phase === 'plan') plan(s) }
    if (s.test) { s.test.crew = s.test.crew.filter((x) => x !== id); if (!s.test.crew.length && (s.phase === 'call' || s.phase === 'work')) plan(s) }
  },
  unit: (n) => (n ? 'Won' : ''),
  show(s): Shown<Public> {
    const t = s.test
    const known = s.phase === 'talk' || (s.back === 'talk' && !!t && (s.phase === 'accuse' || s.phase === 'judge' || s.phase === 'stay'))
    return {
      config: s.config, wolves: count(s), day: Math.max(0, s.light / DAYS[s.config.day]), hurry: s.limit <= 1, shepherd: s.shepherd, offer: s.phase === 'plan' ? s.offer : [], crewSize: Object.fromEntries((Object.keys(KINDS) as Kind[]).map((k) => [k, crewSize(s, k)])) as Record<Kind, number>,
      test: t && { kind: t.kind, crew: t.crew, prompt: known ? promptOf(t.kind, t.at, false) : null, options: known ? optionsOf(t) : [], number: s.tests },
      answers: known ? s.answers : null, tested: s.tested, rung: s.rung, ringer: s.ringer, accused: s.accused, verdict: s.phase === 'stay' && s.accused.length && s.no.length ? { yes: s.yes, no: s.no } : null,
      end: s.winner && { winner: s.winner, why: s.why, wolves: s.wolves },
      progress: { label: s.phase === 'roles' ? 'Morning' : \`Test \${Math.max(1, s.tests)}\`, text: '', value: 1 - Math.max(0, s.light / DAYS[s.config.day]) },
    }
  },
  mine(s, id): Private {
    const wolf = isWolf(s, id)
    const t = s.test
    const inTest = !!t && t.crew.includes(id) && s.phase === 'work'
    const wrong = !!t && t.wrong.includes(id)
    return {
      wolf, pack: wolf ? s.wolves.filter((x) => x !== id).map((x) => s.names[x]!) : [], prompt: inTest ? promptOf(t.kind, t.at, wrong) : null, options: inTest ? optionsOf(t) : [],
      // Only a wolf learns which version this is. A tricked sheep must not notice.
      real: wolf ? !wrong : true, hacks: wolf ? (s.hacks[id] ?? 0) : 0, canBell: mayBell(s, id), tricked: wolf && t && s.phase === 'call' ? t.wrong.filter((x) => !isWolf(s, x)) : [],
    }
  },
  suggest(s, _id, rng) {
    if (s.phase !== 'work') return null
    const k = s.test!.kind
    if (k === 'write') return { type: 'write', text: REPLIES[Math.floor(rng.next() * REPLIES.length)]! }
    return k === 'draw' ? { type: 'draw', drawing: DOODLES[Math.floor(rng.next() * DOODLES.length)]! } : null
  },
  result(s) {
    const ids = s.order.filter((id) => s.scores[id])
    const all = [...s.order].sort((a, b) => s.scores[b]! - s.scores[a]!)
    return {
      outcome: s.winner ? 'win' : 'draw', winnerIds: ids, reason: s.over ?? '', ...(s.winner ? { headline: s.winner === 'flock' ? 'The flock wins!' : 'The wolves win!' } : {}),
      ranking: all.map((playerId) => ({ playerId, score: s.scores[playerId]!, detail: isWolf(s, playerId) ? 'Wolf' : 'Sheep', rank: s.scores[playerId] || !s.winner ? 1 : ids.length + 1 })), stats: [{ label: 'Tests', value: String(s.tests) }],
    }
  },
})
`;export{e as default};