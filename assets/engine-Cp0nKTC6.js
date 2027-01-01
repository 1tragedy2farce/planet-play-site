var e=`import { z } from 'zod'
import { shuffle } from '../../../shared/rng'
import { award, dice, finish, goto, partyGame, paceField, paceSchema, type PartyPublic, type PartyState, type Shown } from '../../party/engine'
import { line, plain } from '../../party/text'
import { WORDS } from './words'

export const LIMITS = { definition: 90, synonym: 24, sentence: 110 } as const
export const PARTS = ['definition', 'synonym', 'sentence'] as const
export type Part = (typeof PARTS)[number]
/** Points for each vote, and for getting into the dictionary, in each of the three parts. */
export const VOTE = [100, 200, 300]
export const ENTRY = [300, 600, 900]

export const config = z.strictObject({ words: z.number().int().min(1).max(3), pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'write' | 'vote' | 'result' | 'entry'
interface Draft { by: string; text: string }
export interface State extends PartyState<Config, Phase> {
  word: number
  part: number
  /** Secret: numbers of words still to come. */
  pile: number[]
  now: number
  drafts: Draft[]
  votes: Record<string, number>
  winner: number
  gained: number[]
  /** The winning text of each part so far, and who wrote it. Null when the editors did. */
  entry: { text: string; by: string | null }[]
}
export const action = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('write'), text: line(LIMITS.sentence) }),
  z.strictObject({ type: z.literal('skip') }),
  z.strictObject({ type: z.literal('vote'), draft: z.number().int().min(0).max(7) }),
])
export type Action = z.infer<typeof action>
export interface Public extends PartyPublic<Phase> {
  config: Config
  word: string
  kind: string
  number: number
  part: Part
  entry: { text: string; by: string | null }[]
  drafts: { text: string; by: string | null; votes: string[]; points: number }[]
  winner: number | null
}
export interface Private { own: number }
const coin = (s: State) => WORDS[s.now]!
const partOf = (s: State): Part => PARTS[s.part]!

function settle(s: State, say: (kind: string, text: string, id?: string) => void) {
  const count = s.drafts.map((_, i) => Object.values(s.votes).filter((v) => v === i).length)
  const top = Math.max(0, ...count)
  // A tie is settled by the editors, who toss a coin.
  const best = shuffle(dice(s), count.flatMap((n, i) => (n === top ? [i] : [])))
  s.winner = best[0]!
  s.gained = count.map((n, i) => n * VOTE[s.part]! + (i === s.winner ? ENTRY[s.part]! : 0))
  s.drafts.forEach((d, i) => award(s, d.by, s.gained[i]!))
  const d = s.drafts[s.winner]!
  s.entry.push({ text: d.text, by: d.by })
  say('match', \`\${s.names[d.by]} is in the dictionary\`, d.by)
  goto(s, 'result')
}
function nextPart(s: State) {
  s.drafts = []
  s.votes = {}
  s.part++
  goto(s, s.part < PARTS.length ? 'write' : 'entry')
}

export const engine = partyGame<Config, State, Action>({
  id: 'dubious-dictionary',
  version: '1.0.0',
  title: 'Dubious Dictionary',
  tagline: 'It is a real word now. We checked. By voting.',
  description: 'Here is a word that does not exist. Define it, find another word for it, and use it in a sentence. The best of everything goes into the dictionary for good.',
  solarSystem: 'Word Games',
  minPlayers: 3,
  maxPlayers: 8,
  estimatedDuration: [8, 15],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Writing', 'Voting'],
  tags: ['party', 'words', 'writing', 'quick'],
  components: [\`\${WORDS.length} words that do not exist\`],
  objective: 'Write the entries that the others vote into the dictionary.',
  credits: 'Plays by the rules of Dictionarium. Unofficial, not connected with its publisher. Words and artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Score the most points by writing the entries others like best.' },
    { title: '1. The definition', body: 'Everybody sees the same word, which does not exist. Write what it means. Then vote for your favourite. You cannot vote for your own.' },
    { title: '2. The synonym', body: 'Make up another new word with the same meaning as the winning definition, and vote.' },
    { title: '3. The sentence', body: 'Use the winning synonym in a sentence, and vote.' },
    { title: 'Points', body: \`Each vote is worth \${VOTE.join(', ')} points in the three parts. The entry with the most votes goes into the dictionary for another \${ENTRY.join(', ')}. The editors toss a coin if there is a tie.\` },
    { title: 'Winning', body: \`The game is \${c.words === 1 ? 'one word' : \`\${c.words} words\`} long. The highest total wins.\` },
  ],
  defaults: { words: 1, pace: 'normal' },
  config,
  fields: [{ key: 'words', type: 'integer', label: 'Words', help: 'Each word takes about eight minutes.', min: 1, max: 3 }, paceField],
  artwork: { skin: 'dubious-dictionary', planet: 'banded', landscape: 'mesas', primary: '#27406B', secondary: '#A9362F', accent: '#F1E7CF', sky: '#171D2C', ground: '#4C3626' },
  action,

  begin(base, rng) {
    const pile = shuffle(rng, WORDS.map((_, i) => i))
    return { ...base, phase: 'write', word: 1, part: 0, now: pile.pop()!, pile, drafts: [], votes: {}, winner: -1, gained: [], entry: [] }
  },
  phases: {
    write: {
      ms: (s) => [80_000, 50_000, 75_000][s.part]!,
      who: (s) => s.order,
      legal: () => [{ type: 'skip' }],
      check: (s, _id, a) => (a.type === 'skip' ? null : a.type !== 'write' ? 'Write your entry first.' : a.text.length > LIMITS[partOf(s)] ? \`Keep it under \${LIMITS[partOf(s)]} letters.\` : s.part === 1 && plain(a.text) === plain(coin(s).word) ? 'That is the word itself. Invent a new one.' : null),
      take(s, id, a, say) { if (a.type === 'write') { s.drafts.push({ by: id, text: a.text }); say('place', \`\${s.names[id]} has sent an entry\`, id) } },
      next(s, say) {
        s.drafts = shuffle(dice(s), s.drafts)
        if (!s.drafts.length) {
          s.entry.push({ text: coin(s)[partOf(s)], by: null })
          say('miss', 'Nobody wrote anything, so the editors did')
          return nextPart(s)
        }
        goto(s, 'vote')
      },
    },
    vote: {
      ms: 40_000,
      who: (s) => s.order.filter((id) => s.drafts.some((d) => d.by !== id)),
      legal: (s, id) => s.drafts.flatMap((d, draft) => (d.by === id ? [] : [{ type: 'vote' as const, draft }])),
      check: (s, id, a) => (a.type !== 'vote' || !s.drafts[a.draft] ? 'Vote for one of the entries.' : s.drafts[a.draft]!.by === id ? 'You cannot vote for your own.' : null),
      take(s, id, a, say) { if (a.type === 'vote') { s.votes[id] = a.draft; say('move', \`\${s.names[id]} has voted\`, id) } },
      next: settle,
    },
    result: { ms: 9000, next: nextPart },
    entry: {
      ms: 14_000,
      next(s, say) {
        if (s.word >= s.config.words) return finish(s, \`“\${coin(s).word}” is a word now\`)
        Object.assign(s, { word: s.word + 1, now: s.pile.pop()!, part: 0, entry: [] })
        say('start', \`The next word is “\${coin(s).word}”\`)
        goto(s, 'write')
      },
    },
  },
  show: (s): Shown<Public> => {
    const end = s.phase === 'result'
    return {
      config: s.config, word: coin(s).word, kind: coin(s).kind, number: s.word, part: PARTS[Math.min(s.part, 2)]!, entry: s.entry, winner: end ? s.winner : null,
      drafts: s.phase === 'vote' || end ? s.drafts.map((d, i) => ({ text: d.text, by: end ? d.by : null, votes: end ? Object.keys(s.votes).filter((v) => s.votes[v] === i) : [], points: end ? s.gained[i]! : 0 })) : [],
      progress: { label: s.config.words > 1 ? \`Word \${s.word} of \${s.config.words}\` : 'The entry', text: s.part > 2 ? 'Finished' : \`Part \${s.part + 1} of 3\`, value: (s.word - 1 + Math.min(3, s.part + (s.phase === 'write' ? 0 : 0.5)) / 3) / s.config.words },
    }
  },
  mine: (s, id): Private => ({ own: s.phase === 'vote' || s.phase === 'result' ? s.drafts.findIndex((d) => d.by === id) : -1 }),
  suggest: (s, _id, rng) => (s.phase === 'write' ? { type: 'write', text: WORDS[Math.floor(rng.next() * WORDS.length)]![partOf(s)] } : null),
})
`;export{e as default};