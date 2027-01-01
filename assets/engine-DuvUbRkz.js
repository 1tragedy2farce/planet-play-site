var e=`import { z } from 'zod'
import { randomInt, shuffle } from '../../../shared/rng'
import { DOODLES, drawingSchema, inkLeft, type Drawing } from '../../party/drawing'
import { award, dice, finish, goto, partyGame, paceField, paceSchema, ranking, type PartyPublic, type PartyState, type Say, type Shown } from '../../party/engine'
import { line, take } from '../../party/text'
import { GUESTS, WEAPONS } from './weapons'

export const PENS = ['#1c1a24', '#b3283a', '#1e7a5a'] as const
export const INK = 1500
export const MAX_NAME = 22
export const SOLVED = 500
export const FREE = 1000
export const HOST = 250
export const COLD = 300

export const config = z.strictObject({ rounds: z.number().int().min(1).max(2), pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'draw' | 'invite' | 'dark' | 'morning' | 'choose' | 'accuse' | 'host' | 'verdict' | 'freeze' | 'cold' | 'archive'
interface Work { weapon: string; letter: string; drawing: Drawing | null }
interface Guest { name: string; host: string; dead: boolean }
export interface Case { id: number; round: number; killer: string; victim: string; host: string; letter: string; drawing: Drawing; state: 'new' | 'caught' | 'cold' }
export interface Verdict { accused: string | null; guilty: boolean; right: string[]; hosts: string[]; host: string; letter: string | null }
export interface State extends PartyState<Config, Phase> {
  round: number
  weapons: string[]
  drawn: number
  /** Which of the two sheets is being drawn. */
  sheet: 0 | 1
  work: Record<string, [Work, Work]>
  /** Which sheet hangs on the wall. The other is found at the scene. */
  wall: Record<string, 0 | 1>
  /** The wall of each round. */
  walls: { by: string; drawing: Drawing }[][]
  guests: Guest[]
  cases: Case[]
  /** Ids of the cases on the table: two to choose from, then one. */
  on: number[]
  votes: Record<string, string>
  /** Who was accused, kept while everybody thinks about the host. */
  accused: Record<string, string>
  verdict: Verdict | null
  /** Points that would give a murderer away, paid out at the very end. */
  owed: Record<string, number>
  found: Record<number, string[]>
}
export const action = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('draw'), drawing: drawingSchema }),
  z.strictObject({ type: z.literal('pass') }),
  z.strictObject({ type: z.literal('invite'), name: line(MAX_NAME) }),
  z.strictObject({ type: z.literal('murder'), guest: z.number().int().min(0).max(7) }),
  z.strictObject({ type: z.literal('choose'), case: z.number().int().min(0).max(99) }),
  z.strictObject({ type: z.literal('accuse'), who: z.string().max(80) }),
])
export type Action = z.infer<typeof action>
export interface Public extends PartyPublic<Phase> {
  config: Config
  round: number
  sheet: number
  wall: { by: string; drawing: Drawing }[]
  guests: { name: string; dead: boolean }[]
  /** Cases on the table. */
  on: { id: number; victim: string; round: number; drawing: Drawing }[]
  verdict: Verdict | null
  /** Votes, once they are counted. */
  votes: Record<string, string>
  cold: { at: number; of: number } | null
  /** Everything comes out. */
  archive: { id: number; victim: string; killer: string; letter: string; found: number; drawing: Drawing | null }[]
}
export interface Private { weapon: string | null; letter: string | null; guest: string | null; /** Cases on the table that are your own doing. */ guilty: number[]; picked: string | null }

/** Two letters of a name, different ones if it has them. */
export function letters(name: string, rng: { next(): number }): [string, string] {
  const all = [...new Set([...name.normalize('NFC').toUpperCase()].filter((c) => /[\\p{L}\\p{N}]/u.test(c)))]
  const [a = 'X', b = a] = shuffle(rng, all)
  return [a, b]
}
const current = (s: State) => s.cases.find((c) => c.id === s.on[0])!
const COMING = ['choose', 'accuse', 'host', 'verdict', 'cold'] as Phase[]

function deal(s: State) {
  const rng = dice(s)
  s.sheet = 0
  s.guests = []
  s.on = []
  s.work = {}
  s.wall = {}
  for (const id of s.order) {
    const [a, b] = letters(s.names[id]!, rng)
    const [x, y] = take(s.weapons, s.drawn, 2) as [string, string]
    s.drawn += 2
    s.work[id] = [{ weapon: x, letter: a, drawing: null }, { weapon: y, letter: b, drawing: null }]
    s.wall[id] = randomInt(rng, 0, 1) as 0 | 1
  }
}
function murder(s: State, id: string, guest: number) {
  const g = s.guests[guest]!
  g.dead = true
  const w = s.work[id]![1 - s.wall[id]!]!
  s.cases.push({ id: s.cases.length, round: s.round, killer: id, victim: g.name, host: g.host, letter: w.letter, drawing: w.drawing!, state: 'new' })
}
function nextCase(s: State) {
  const fresh = s.cases.filter((c) => c.state === 'new')
  s.votes = {}
  s.accused = {}
  s.verdict = null
  s.on = fresh.slice(0, 2).map((c) => c.id)
  if (fresh.length) return goto(s, fresh.length > 1 ? 'choose' : 'accuse')
  if (s.round < s.config.rounds) { s.round++; deal(s); return goto(s, 'draw') }
  s.on = s.cases.filter((c) => c.state === 'cold').map((c) => c.id)
  goto(s, s.on.length ? 'freeze' : 'archive')
}
/** The one with the most votes, or nobody when two are level. */
function most(votes: string[]): string | null {
  const n = new Map<string, number>()
  for (const v of votes) n.set(v, (n.get(v) ?? 0) + 1)
  const top = [...n].sort((a, b) => b[1] - a[1])
  return top.length && top[0]![1] !== top[1]?.[1] ? top[0]![0] : null
}
function judge(s: State, say: Say) {
  const c = current(s)
  const accused = most(Object.values(s.accused))
  const guilty = accused === c.killer
  const right = s.order.filter((id) => s.accused[id] === c.killer)
  const hosts = s.order.filter((id) => s.votes[id] === c.host)
  c.state = guilty ? 'caught' : 'cold'
  if (guilty) for (const id of right) award(s, id, SOLVED)
  else { s.owed[c.killer] = (s.owed[c.killer] ?? 0) + FREE; for (const id of right) s.owed[id] = (s.owed[id] ?? 0) + SOLVED }
  for (const id of hosts) award(s, id, HOST)
  s.verdict = { accused, guilty, right: guilty ? right : [], hosts, host: c.host, letter: guilty ? c.letter : null }
  say(guilty ? 'match' : 'miss', accused ? \`\${s.names[accused]} is \${guilty ? 'guilty' : 'innocent'}\` : 'Nobody was convicted')
  goto(s, 'verdict')
}
function payOut(s: State) {
  for (const c of s.cases.filter((x) => x.state === 'cold')) {
    const found = (s.found[c.id] ?? []).filter((id) => s.order.includes(id))
    for (const id of found) award(s, id, COLD)
    if (found.length * 2 < s.order.length - 1) award(s, c.killer, COLD)
  }
  for (const [id, n] of Object.entries(s.owed)) award(s, id, n)
  s.owed = {}
}

const suspects = (s: State, id: string) => s.order.filter((x) => x !== id)
const accusing = {
  legal: (s: State, id: string): Action[] => suspects(s, id).map((who) => ({ type: 'accuse', who })),
  check: (s: State, id: string, a: Action) => (a.type !== 'accuse' ? 'Point at somebody.' : a.who === id ? 'Not yourself.' : !s.order.includes(a.who) ? 'They are not here.' : null),
}

export const engine = partyGame<Config, State, Action>({
  id: 'poison-pen',
  version: '1.0.0',
  title: 'Poison Pen',
  tagline: 'Everybody did it.',
  description: 'Draw your murder weapon and hide a letter of your name in it. Then the lights go out at the manor. Solve everybody’s murder but your own.',
  solarSystem: 'Drawing Games',
  minPlayers: 4,
  maxPlayers: 8,
  estimatedDuration: [20, 35],
  difficulty: 'medium',
  ageGuidance: '10+',
  mechanics: ['Drawing', 'Deduction', 'Voting', 'Hidden clues'],
  tags: ['party', 'drawing', 'deduction', 'mystery'],
  components: [\`\${WEAPONS.length} unlikely weapons\`, 'A manor with bad wiring', 'A case file for everybody'],
  objective: 'Get away with your own murders and solve those of the others.',
  credits: 'Plays by the rules of Weapons Drawn. Unofficial, not connected with its publisher. Prompts, wording and artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Score the most points by solving murders and by getting away with your own. Everybody is both a murderer and a detective.' },
    { title: 'Draw two weapons', body: 'Your phone asks for two weapons, one after the other. Each must hide a letter of your name somewhere in the lines. One of them, picked by chance, will hang in the gallery with your name under it. The other is left at the scene of your crime.' },
    { title: 'Invite a guest', body: 'Make up a name for a guest at the party. Only you know who invited them.' },
    { title: 'Lights out', body: 'Tap a guest to murder them. Every guest can only be murdered once, so be quick. Your own guest is off limits, unless nobody else is left.' },
    { title: 'Cases', body: 'Two cases at a time are put on the table. Everybody votes which one to solve. The other goes cold.' },
    { title: 'Accuse', body: \`Compare the weapon from the scene with the gallery: the style, and the hidden letter. Everybody points at a suspect, and the one with the most votes is found guilty or innocent. When two are level, nobody is convicted. Then everybody says who invited the victim.\` },
    { title: 'Points', body: \`Pointing at the murderer: \${SOLVED}. Getting away with it: \${FREE}. Knowing the host: \${HOST}.\\nAs long as a case is unsolved, its points stay secret. They are paid at the very end.\` },
    { title: 'Cold cases', body: \`\${c.rounds === 2 ? 'After two rounds' : 'At the end'} all unsolved cases come by once more, fast. Each right answer is worth \${COLD}, and so is every case that fewer than half of the others solve, for its murderer.\` },
  ],
  defaults: { rounds: 2, pace: 'normal' },
  config,
  fields: [{ key: 'rounds', type: 'integer', label: 'Parties', help: 'How many nights at the manor before the cold cases.', min: 1, max: 2 }, paceField],
  artwork: { skin: 'poison-pen', planet: 'ringed', landscape: 'peaks', primary: '#1F6B57', secondary: '#B3283A', accent: '#E3C36A', sky: '#101a2c', ground: '#0c2a26' },
  action,

  begin(base, rng) {
    const s: State = { ...base, phase: 'draw', round: 1, weapons: shuffle(rng, WEAPONS), drawn: 0, sheet: 0, work: {}, wall: {}, walls: [], guests: [], cases: [], on: [], votes: {}, accused: {}, verdict: null, owed: {}, found: {} }
    deal(s)
    return s
  },
  phases: {
    draw: {
      ms: 75_000,
      who: (s) => s.order,
      legal: () => [{ type: 'pass' }],
      check: (_s, _id, a) => (a.type === 'pass' ? null : a.type !== 'draw' ? 'Draw your weapon first.' : inkLeft(a.drawing, INK) < 0 ? 'That is too much ink.' : null),
      take(s, id, a, say) { if (a.type === 'draw') { s.work[id]![s.sheet].drawing = a.drawing; say('place', \`\${s.names[id]} has put down the pen\`, id) } },
      next(s) {
        for (const id of s.order) s.work[id]![s.sheet].drawing ??= DOODLES[randomInt(dice(s), 0, DOODLES.length - 1)]!
        if (s.sheet === 0) { s.sheet = 1; return goto(s, 'draw') }
        s.walls[s.round - 1] = s.order.map((by) => ({ by, drawing: s.work[by]![s.wall[by]!].drawing! }))
        goto(s, 'invite')
      },
    },
    invite: {
      ms: 40_000,
      who: (s) => s.order,
      legal: () => [{ type: 'pass' }],
      check: (_s, _id, a) => (a.type === 'invite' || a.type === 'pass' ? null : 'Invite somebody first.'),
      take(s, id, a) { if (a.type === 'invite') s.guests.push({ name: a.name, host: id, dead: false }) },
      next(s, say) {
        const rng = dice(s)
        const spare = shuffle(rng, GUESTS)
        for (const id of s.order) if (!s.guests.some((g) => g.host === id)) s.guests.push({ name: spare.pop()!, host: id, dead: false })
        s.guests = shuffle(rng, s.guests)
        // Namesakes get a number, so that everybody knows which one is dead.
        s.guests.forEach((g, i) => { const n = s.guests.slice(0, i).filter((x) => x.name === g.name || x.name.startsWith(\`\${g.name} the \`)).length; if (n) g.name = \`\${g.name} the \${['Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth'][n - 1]}\` })
        say('start', 'The lights go out!')
        goto(s, 'dark')
      },
    },
    dark: {
      ms: 20_000,
      who: (s) => s.order,
      legal(s, id) { const live = s.guests.map((g, i) => ({ g, guest: i })).filter((x) => !x.g.dead); const other = live.filter((x) => x.g.host !== id); return (other.length ? other : live).map(({ guest }) => ({ type: 'murder', guest })) },
      check(s, id, a) {
        const g = a.type === 'murder' ? s.guests[a.guest] : undefined
        return !g ? 'Pick a guest.' : g.dead ? 'Too late. Somebody else got there first.' : g.host === id && s.guests.some((x) => !x.dead && x.host !== id) ? 'Not your own guest.' : null
      },
      take(s, id, a, say) { if (a.type === 'murder') { murder(s, id, a.guest); say('capture', \`\${s.guests[a.guest]!.name} screams!\`) } },
      next(s) {
        for (const id of s.order.filter((x) => !s.cases.some((c) => c.round === s.round && c.killer === x))) {
          const live = s.guests.map((_, i) => i).filter((i) => !s.guests[i]!.dead)
          const g = live.find((i) => s.guests[i]!.host !== id) ?? live[0]
          if (g !== undefined) murder(s, id, g)
        }
        // The order in which people struck must not show.
        const rng = dice(s)
        const now = s.cases.filter((c) => c.round === s.round)
        const from = s.cases.length - now.length
        s.cases = [...s.cases.slice(0, from), ...shuffle(rng, now).map((c, i) => ({ ...c, id: from + i }))]
        goto(s, 'morning')
      },
    },
    morning: { ms: 11_000, next: nextCase },
    choose: {
      ms: 30_000,
      who: (s) => s.order,
      legal: (s) => s.on.map((id) => ({ type: 'choose', case: id })),
      check: (s, _id, a) => (a.type !== 'choose' || !s.on.includes(a.case) ? 'Pick one of the two cases.' : null),
      take(s, id, a) { if (a.type === 'choose') s.votes[id] = \`\${a.case}\` },
      next(s, say) {
        const pick = Number(most(Object.values(s.votes)) ?? s.on[randomInt(dice(s), 0, 1)])
        for (const c of s.cases) if (s.on.includes(c.id) && c.id !== pick) c.state = 'cold'
        s.on = [pick]
        s.votes = {}
        say('start', \`Who murdered \${current(s).victim}?\`)
        goto(s, 'accuse')
      },
    },
    accuse: {
      ms: 45_000, who: (s) => s.order, ...accusing,
      take(s, id, a) { if (a.type === 'accuse') s.accused[id] = a.who },
      next(s, say) { if (s.order.includes(current(s).host)) return goto(s, 'host'); judge(s, say) },
    },
    host: {
      ms: 25_000, who: (s) => s.order, ...accusing,
      take(s, id, a) { if (a.type === 'accuse') s.votes[id] = a.who },
      next: judge,
    },
    verdict: { ms: 9000, next: nextCase },
    freeze: { ms: 5000, next: (s) => goto(s, 'cold') },
    cold: {
      ms: 12_000, who: (s) => s.order, ...accusing,
      take(s, id, a) { if (a.type === 'accuse') s.votes[id] = a.who },
      next(s) {
        const c = current(s)
        s.found[c.id] = s.order.filter((id) => s.votes[id] === c.killer)
        s.votes = {}
        s.on.shift()
        if (s.on.length) return goto(s, 'cold')
        payOut(s)
        goto(s, 'archive')
      },
    },
    archive: { ms: 16_000, next: (s) => finish(s, 'Every secret at the manor is out') },
  },
  left(s, id) {
    delete s.work[id]
    delete s.votes[id]
    delete s.accused[id]
    for (const v of [s.votes, s.accused]) for (const [k, x] of Object.entries(v)) if (x === id) delete v[k]
    if (s.phase === 'invite') s.guests = s.guests.filter((g) => g.host !== id)
    const gone = s.cases.filter((c) => c.killer === id && c.state !== 'caught').map((c) => c.id)
    const before = s.on
    s.cases = s.cases.filter((c) => !gone.includes(c.id))
    s.on = s.on.filter((x) => !gone.includes(x))
    // A murderer who leaves takes the case along.
    if (s.phase === 'cold') { if (before[0] !== s.on[0]) { s.votes = {}; if (s.on.length) goto(s, 'cold'); else { payOut(s); goto(s, 'archive') } } }
    else if (['choose', 'accuse', 'host', 'verdict'].includes(s.phase) && before.length !== s.on.length) nextCase(s)
    else if (s.phase === 'freeze' && !s.on.length) { payOut(s); goto(s, 'archive') }
  },
  show(s): Shown<Public> {
    const table = COMING.includes(s.phase)
    const on = table ? (s.phase === 'choose' ? s.on : s.on.slice(0, 1)).map((id) => s.cases.find((c) => c.id === id)!) : []
    const wall = s.phase === 'morning' ? s.walls[s.round - 1]! : on.length ? s.walls[on[0]!.round - 1]! : []
    const cold = s.cases.filter((c) => c.state === 'cold')
    let room = 80_000
    return {
      config: s.config, round: s.round, sheet: s.sheet, wall, guests: ['dark', 'morning'].includes(s.phase) ? s.guests.map(({ name, dead }) => ({ name, dead })) : [],
      on: on.map(({ id, victim, round, drawing }) => ({ id, victim, round, drawing })), verdict: s.phase === 'verdict' ? s.verdict : null, votes: s.phase === 'verdict' ? s.accused : {},
      cold: s.phase === 'cold' ? { at: cold.length - s.on.length + 1, of: cold.length } : null,
      archive: s.phase === 'archive' ? cold.map((c) => { room -= JSON.stringify(c.drawing).length; return { id: c.id, victim: c.victim, killer: c.killer, letter: c.letter, found: (s.found[c.id] ?? []).length, drawing: room > 0 ? c.drawing : null } }) : [],
      progress: { label: ['freeze', 'cold', 'archive'].includes(s.phase) ? 'Cold cases' : s.config.rounds > 1 ? \`Party \${s.round} of \${s.config.rounds}\` : 'The party', text: s.phase === 'cold' ? \`Case \${cold.length - s.on.length + 1} of \${cold.length}\` : table ? \`\${s.cases.filter((c) => c.state === 'new').length} new cases\` : 'At the manor', value: s.phase === 'archive' ? 1 : (s.round - 1 + (table ? 0.5 : 0.1)) / (s.config.rounds + 0.5) },
    }
  },
  mine: (s, id): Private => {
    const w = s.phase === 'draw' ? s.work[id]?.[s.sheet] : undefined
    return { weapon: w?.weapon ?? null, letter: w?.letter ?? null, guest: s.guests.find((g) => g.host === id)?.name ?? null, guilty: COMING.includes(s.phase) ? s.cases.filter((c) => c.killer === id && s.on.includes(c.id)).map((c) => c.id) : [], picked: (s.phase === 'accuse' ? s.accused[id] : s.votes[id]) ?? null }
  },
  suggest(s, id, rng) {
    if (s.phase === 'draw') return { type: 'draw', drawing: DOODLES[randomInt(rng, 0, DOODLES.length - 1)]! }
    if (s.phase === 'invite') return { type: 'invite', name: GUESTS[randomInt(rng, 0, GUESTS.length - 1)]! }
    if (s.phase === 'choose') return { type: 'choose', case: s.on[randomInt(rng, 0, 1)]! }
    if (s.phase === 'dark') return null
    const who = suspects(s, id)
    return { type: 'accuse', who: who[randomInt(rng, 0, who.length - 1)]! }
  },
  result: (s) => ({ ...ranking(s), stats: [{ label: 'Murders', value: \`\${s.cases.length}\` }, { label: 'Caught at the trial', value: \`\${s.cases.filter((c) => c.state === 'caught').length}\` }] }),
})
`;export{e as default};