var e=`import { z } from 'zod'
import { shuffle } from '../../../shared/rng'
import { award, dice, finish, goto, partyGame, paceField, paceSchema, ranking, type PartyPublic, type PartyState, type Say, type Shown } from '../../party/engine'
import { line, take as deal } from '../../party/text'
import { DESPERATE, KINDS, OPENERS, READY, opening, readyLine, rhymes, type Kind } from './verses'

export const MAX_WORD = 18
export const MAX_LINE = 80
/** Gold for a duel, by round. */
export const PURSE = [1000, 2000, 3000]
/** Cheers and boos one player can send during one line. */
export const NOISE = 6
/** The house bard, who fights when the number of players is odd. */
export const HOUSE = 'house'

export const config = z.strictObject({ rounds: z.number().int().min(1).max(3), pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'write' | 'stand' | 'recite' | 'vote' | 'result' | 'break'
export interface Verse {
  by: string
  foe: string
  /** The two opening lines, with their gaps. */
  openers: [number, number]
  /** Up to four finished lines. */
  lines: string[]
  /** The word that closes the last opening line. */
  word: string
}
export interface State extends PartyState<Config, Phase> {
  round: number
  openers: number[]
  drawn: number
  /** Two verses for each duel. */
  duels: [Verse, Verse][]
  at: number
  bard: 0 | 1
  spoken: number
  /** Noise during this duel, for each bard. */
  noise: { huzzah: number; fie: number }[]
  made: Record<string, number>
  votes: Record<string, 0 | 1>
  gold: [number, number]
}
export const action = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('word'), text: line(MAX_WORD) }),
  z.strictObject({ type: z.literal('line'), text: line(MAX_LINE) }),
  z.strictObject({ type: z.literal('help') }),
  z.strictObject({ type: z.literal('vote'), bard: z.union([z.literal(0), z.literal(1)]) }),
  z.strictObject({ type: z.literal('noise'), kind: z.enum(['huzzah', 'fie']) }),
])
export type Action = z.infer<typeof action>
export interface Public extends PartyPublic<Phase> {
  config: Config
  round: number
  purse: number
  /** How many lines of the four each writer has finished. */
  finished: Record<string, number>
  duel: { bards: [string, string]; names: [string, string]; bard: 0 | 1; lines: string[][]; noise: { huzzah: number; fie: number }[]; number: number; of: number; votes: [string[], string[]] | null; gold: [number, number] | null } | null
  pairs: [string, string][]
}
export interface Private { ask: { step: 'word' | 'line'; kind: string; text: string; number: number; tips: string[] } | null; fights: boolean }

const purse = (s: State) => PURSE[Math.min(s.round, 3) - 1]!
const duel = (s: State) => s.duels[s.at]!
const nameOf = (s: State, id: string) => (id === HOUSE ? 'Old Gregory' : s.names[id]!)
const mineOf = (s: State, id: string) => s.duels.flat().find((v) => v.by === id)
const opener = (v: Verse) => OPENERS[v.openers[v.lines.length < 2 ? 0 : 1]]!
/** A finished four-line verse needs nothing more. Lines come in twos: a word closes the first, the second rhymes. */
export const missing = (v: Verse) => 4 - v.lines.length
const voters = (s: State) => s.order.filter((id) => !duel(s).some((v) => v.by === id))

function addWord(s: State, v: Verse, text: string) { v.word = text; v.lines.push(opening(opener(v).text, nameOf(s, v.foe), text)) }
/** Writes the next line for somebody. */
function help(s: State, v: Verse) {
  if (v.lines.length % 2 === 0) { const list = READY[opener(v).kind]; addWord(s, v, list[Math.floor(dice(s).next() * list.length)]![0]) }
  else v.lines.push(readyLine(v.word) ?? DESPERATE[Math.floor(dice(s).next() * DESPERATE.length)]!)
}
/** Everybody meets somebody else each round, as far as the numbers allow. */
export function pairUp(ids: string[], round: number): [string, string][] {
  const all = ids.length % 2 ? [...ids, HOUSE] : [...ids]
  const [first, ...rest] = all
  const turn = (round - 1) % rest.length
  const ring = [first!, ...rest.slice(turn), ...rest.slice(0, turn)]
  return Array.from({ length: ring.length / 2 }, (_, i) => [ring[i]!, ring[ring.length - 1 - i]!])
}
function open(s: State) {
  const pick = () => { const o = deal(s.openers, s.drawn, 2) as [number, number]; s.drawn += 2; return o }
  s.duels = shuffle(dice(s), pairUp(s.order, s.round)).map((pair) => {
    const [a, b] = shuffle(dice(s), pair) as [string, string]
    return [{ by: a, foe: b, openers: pick(), lines: [], word: '' }, { by: b, foe: a, openers: pick(), lines: [], word: '' }]
  })
  // The last duel on the bill never has the house in it, if that can be helped.
  s.duels.sort((x, y) => Number(y.some((v) => v.by === HOUSE)) - Number(x.some((v) => v.by === HOUSE)))
  s.at = -1
  goto(s, 'write')
}
function nextDuel(s: State, say: Say) {
  if (s.at + 1 < s.duels.length) {
    Object.assign(s, { at: s.at + 1, bard: 0, spoken: 0, noise: [{ huzzah: 0, fie: 0 }, { huzzah: 0, fie: 0 }], made: {}, votes: {}, gold: [0, 0] })
    say('start', \`\${nameOf(s, duel(s)[0].by)} meets \${nameOf(s, duel(s)[1].by)}\`)
    return goto(s, 'stand')
  }
  if (s.round >= s.config.rounds) return finish(s, 'The sun is up')
  s.round++
  goto(s, 'break')
}

export const engine = partyGame<Config, State, Action>({
  id: 'bards-at-dawn',
  version: '1.0.0',
  title: 'Bards at Dawn',
  tagline: 'Sharpen your quill.',
  description: 'Two bards meet in the morning mist and insult each other in rhyme. Finish your verse, hear it read aloud, and let the crowd decide who takes the purse.',
  solarSystem: 'Funny Answers',
  minPlayers: 3,
  maxPlayers: 8,
  estimatedDuration: [14, 24],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Writing', 'Voting'],
  tags: ['party', 'funny', 'writing', 'words'],
  components: [\`\${OPENERS.length} opening lines\`, 'Two quills', 'A purse of gold'],
  objective: 'Win the most gold in duels of rhyme.',
  credits: 'Plays by the rules of Mad Verse City. Unofficial, not connected with its publisher. Verses and artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Earn the most gold by insulting other bards in verse.' },
    { title: 'Write', body: 'You are matched with another bard. Type a word of the kind you are asked for: it ends the first line of your verse. Then write a second line that rhymes with it. Do that twice, and you have four lines.' },
    { title: 'Stuck?', body: 'Your phone suggests rhymes. “Write it for me” writes the next line for you.' },
    { title: 'Duel', body: 'Both verses are recited on the big screen, read aloud if that device has a voice of its own. Shout Huzzah! or Fie! on your phone while you listen.' },
    { title: 'Gold', body: \`Everybody who is not fighting votes for the better verse. The purse is shared by the votes: \${PURSE.slice(0, c.rounds).map((n, i) => \`\${n.toLocaleString('en-US')} in round \${i + 1}\`).join(', ')}.\` },
    { title: 'Odd numbers', body: 'If somebody has no opponent, Old Gregory, the house bard, steps in. He plays for nothing but honour.' },
    { title: 'Winning', body: \`After \${c.rounds} \${c.rounds === 1 ? 'round' : 'rounds'} the richest bard wins.\` },
  ],
  defaults: { rounds: 3, pace: 'normal' },
  config,
  fields: [{ key: 'rounds', type: 'integer', label: 'Rounds', help: 'Everybody fights once in each round.', min: 1, max: 3 }, paceField],
  artwork: { skin: 'bards-at-dawn', planet: 'ringed', landscape: 'dunes', primary: '#A8476B', secondary: '#3F6B63', accent: '#F6C56F', sky: '#C98BA6', ground: '#2E3F45' },
  action,

  begin(base, rng) {
    const s: State = { ...base, phase: 'write', order: base.order, round: 1, openers: shuffle(rng, OPENERS.map((_, i) => i)), drawn: 0, duels: [], at: -1, bard: 0, spoken: 0, noise: [], made: {}, votes: {}, gold: [0, 0] }
    open(s)
    s.step = 1
    return s
  },
  phases: {
    write: {
      ms: 150_000,
      who: (s) => s.order,
      legal: () => [{ type: 'help' }],
      check(s, id, a) {
        if (a.type === 'help') return null
        const wants = mineOf(s, id)!.lines.length % 2 ? 'line' : 'word'
        return a.type === wants ? null : wants === 'word' ? 'Choose a word first.' : 'Now write the line that rhymes.'
      },
      take(s, id, a, say) {
        const v = mineOf(s, id)!
        if (a.type === 'help') help(s, v)
        else if (a.type === 'word') addWord(s, v, a.text)
        else if (a.type === 'line') v.lines.push(a.text)
        if (missing(v)) return true
        say('place', \`\${s.names[id]} has put down the quill\`, id)
      },
      next(s, say) {
        for (const v of s.duels.flat()) while (missing(v)) help(s, v)
        nextDuel(s, say)
      },
    },
    stand: { ms: 4500, next(s) { s.spoken = 1; goto(s, 'recite') } },
    recite: {
      ms: 4800,
      free: ['noise'],
      check: (s, id, a) => (a.type !== 'noise' ? 'Listen first.' : duel(s)[s.bard].by === id ? 'You cannot cheer for yourself.' : (s.made[id] ?? 0) >= NOISE ? 'Save your voice for the next line.' : null),
      take(s, id, a) { if (a.type === 'noise') { s.noise[s.bard]![a.kind]++; s.made[id] = (s.made[id] ?? 0) + 1 } },
      next(s) {
        s.made = {}
        if (s.spoken < 4) { s.spoken++; return goto(s, 'recite') }
        if (s.bard === 0) { s.bard = 1; s.spoken = 1; return goto(s, 'recite') }
        goto(s, 'vote')
      },
    },
    vote: {
      ms: 20_000,
      who: voters,
      legal: () => [{ type: 'vote', bard: 0 }, { type: 'vote', bard: 1 }],
      check: (_s, _id, a) => (a.type === 'vote' ? null : 'Vote for a bard.'),
      take(s, id, a) { if (a.type === 'vote') s.votes[id] = a.bard },
      next(s, say) {
        const all = Object.values(s.votes)
        const first = all.length ? all.filter((v) => v === 0).length / all.length : 0.5
        s.gold = [Math.round(purse(s) * first), Math.round(purse(s) * (1 - first))]
        duel(s).forEach((v, i) => award(s, v.by, s.gold[i as 0 | 1]))
        const best = first === 0.5 ? null : duel(s)[first > 0.5 ? 0 : 1].by
        say(best ? 'round-win' : 'match', best ? \`\${nameOf(s, best)} wins the duel\` : 'The bards share the purse', best && best !== HOUSE ? best : undefined)
        goto(s, 'result')
      },
    },
    result: { ms: 7000, next: nextDuel },
    break: { ms: 5000, next: open },
  },
  left(s, id) {
    // Nobody waits for a verse that will never come: the house finishes it.
    const v = mineOf(s, id)
    if (s.phase === 'write' && v) while (missing(v)) help(s, v)
    delete s.votes[id]
  },
  unit: (n) => \`\${n.toLocaleString('en-US')} gold\`,
  show(s): Shown<Public> {
    const shown = s.phase !== 'write' && s.phase !== 'break' && s.at >= 0
    const d = shown ? duel(s) : null
    const heard = (i: number) => (s.phase === 'stand' ? 0 : s.phase !== 'recite' ? 4 : i < s.bard ? 4 : i > s.bard ? 0 : s.spoken)
    const end = s.phase === 'result'
    return {
      config: s.config, round: s.round, purse: purse(s),
      finished: s.phase === 'write' ? Object.fromEntries(s.duels.flat().map((v) => [v.by, v.lines.length])) : {},
      pairs: s.duels.map(([a, b]) => [nameOf(s, a.by), nameOf(s, b.by)]),
      duel: d && {
        bards: [d[0].by, d[1].by], names: [nameOf(s, d[0].by), nameOf(s, d[1].by)], bard: s.bard, lines: d.map((v, i) => v.lines.slice(0, heard(i))), noise: s.noise, number: s.at + 1, of: s.duels.length,
        votes: end ? ([0, 1].map((x) => Object.keys(s.votes).filter((v) => s.votes[v] === x)) as [string[], string[]]) : null, gold: end ? s.gold : null,
      },
      progress: { label: \`Round \${s.round} of \${s.config.rounds}\`, text: d ? \`Duel \${s.at + 1} of \${s.duels.length}\` : '', value: (s.round - 1 + (s.at + 1) / (s.duels.length + 1)) / s.config.rounds },
    }
  },
  mine(s, id): Private {
    const v = mineOf(s, id)
    const fights = s.at >= 0 && !!s.duels[s.at]?.some((x) => x.by === id)
    if (s.phase !== 'write' || !v || !missing(v)) return { ask: null, fights }
    const o = opener(v)
    const word = v.lines.length % 2 === 0
    return { ask: { step: word ? 'word' : 'line', kind: KINDS[o.kind as Kind], text: word ? o.text.replace('{foe}', nameOf(s, v.foe)) : v.lines.at(-1)!, number: v.lines.length + 1, tips: word ? READY[o.kind].slice(0, 8).filter((_, i) => i % 2 === (v.openers[0] % 2)).map(([w]) => w) : rhymes(v.word) }, fights }
  },
  suggest: (s) => (s.phase === 'write' ? { type: 'help' } : null),
  result: (s) => ranking(s, (n) => \`\${n.toLocaleString('en-US')} gold\`),
})
`;export{e as default};