var e=`import { z } from 'zod'
import { shuffle } from '../../../shared/rng'
import { award, dice, finish, goto, partyGame, paceField, paceSchema, ranking, type PartyPublic, type PartyState, type Shown } from '../../party/engine'
import { line, same } from '../../party/text'
import { SEEDS, SPROUTS } from './words'

export const MAX_WORD = 24
export const config = z.strictObject({ rounds: z.number().int().min(1).max(20), pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'grow' | 'vote' | 'result'
export interface Leaf { text: string; by: string | null }
export interface State extends PartyState<Config, Phase> {
  /** Turns taken so far, counting this one. */
  turn: number
  /** Total number of turns. Goes down when somebody leaves. */
  last: number
  grower: string
  vine: Leaf[]
  /** The word being voted on. */
  bud: string | null
  votes: Record<string, boolean>
  kept: boolean
  pruned: number
}
export const action = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('grow'), text: line(MAX_WORD) }),
  z.strictObject({ type: z.literal('skip') }),
  z.strictObject({ type: z.literal('vote'), keep: z.boolean() }),
])
export type Action = z.infer<typeof action>
export interface Public extends PartyPublic<Phase> {
  config: Config
  grower: string
  /** The newest leaves, oldest first. */
  vine: Leaf[]
  length: number
  bud: string | null
  result: { kept: boolean; yes: string[]; no: string[]; points: number } | null
}
export interface Private { turnsAway: number }
const SHOWN = 9
const voters = (s: State) => s.order.filter((id) => id !== s.grower)
const tally = (s: State) => { const all = Object.values(s.votes); const yes = all.filter(Boolean).length; return { yes, no: all.length - yes } }

function nextTurn(s: State) {
  s.bud = null
  s.votes = {}
  if (s.turn >= s.last) return finish(s, \`The vine grew to \${s.vine.length} leaves\`)
  s.turn++
  s.grower = s.order[(s.order.indexOf(s.grower) + 1) % s.order.length]!
  goto(s, 'grow')
}

export const engine = partyGame<Config, State, Action>({
  id: 'runaway-vine',
  version: '1.0.0',
  title: 'Runaway Vine',
  tagline: 'One word leads to another. Unfortunately.',
  description: 'Plant one innocent word and let everybody grow it, leaf by leaf, into something nobody would have planted on purpose. The others decide which leaves stay.',
  solarSystem: 'Word Games',
  minPlayers: 2,
  maxPlayers: 8,
  estimatedDuration: [5, 20],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Word association', 'Voting'],
  tags: ['party', 'words', 'quick'],
  components: [\`\${SEEDS.length} words to start from\`],
  objective: 'Add words that the others vote to keep.',
  credits: 'Plays by the rules of Word Spud. Unofficial, not connected with its publisher. Words and artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Add words the others like, and grow the strangest vine you can.' },
    { title: 'On your turn', body: 'Add a word or a few that go with the newest leaf. After “Apple” you might write “pie”, and the next player might write “eating contest”.' },
    { title: 'Voting', body: 'Everybody else votes to keep it or snip it. You get a point for every vote to keep and lose one for every vote to snip.' },
    { title: 'Keep or snip', body: 'If more people keep it than snip it, it joins the vine and the next player continues from it. Otherwise the old leaf stays the newest. A level vote is a snip.' },
    { title: 'Winning', body: \`The game lasts \${c.rounds} \${c.rounds === 1 ? 'turn' : 'turns'} each. The most points win.\` },
  ],
  defaults: { rounds: 4, pace: 'normal' },
  config,
  fields: [{ key: 'rounds', type: 'integer', label: 'Turns each', help: 'Play as long as you like.', min: 1, max: 20 }, paceField],
  artwork: { skin: 'runaway-vine', planet: 'banded', landscape: 'mesas', primary: '#3E9B4F', secondary: '#C9643C', accent: '#F5E6A8', sky: '#16332B', ground: '#4B3522' },
  action,

  begin(base, rng) {
    return { ...base, phase: 'grow', turn: 1, last: base.order.length * base.config.rounds, grower: base.order[0]!, vine: [{ text: shuffle(rng, SEEDS)[0]!, by: null }], bud: null, votes: {}, kept: false, pruned: 0 }
  },
  phases: {
    grow: {
      ms: 45_000,
      who: (s) => [s.grower],
      legal: () => [{ type: 'skip' }],
      check: (s, _id, a) => (a.type === 'skip' ? null : a.type !== 'grow' ? 'Add a word first.' : same(a.text, s.vine.at(-1)!.text) ? 'That is the same word. Add a new one.' : null),
      take(s, id, a, say) { if (a.type === 'grow') { s.bud = a.text; say('place', \`\${s.names[id]} added “\${a.text}”\`, id) } else say('miss', \`\${s.names[id]} skipped a turn\`, id) },
      next: (s) => (s.bud === null ? nextTurn(s) : goto(s, 'vote')),
    },
    vote: {
      ms: 20_000,
      who: voters,
      legal: () => [{ type: 'vote', keep: true }, { type: 'vote', keep: false }],
      check: (_s, _id, a) => (a.type === 'vote' ? null : 'Vote to keep it or snip it.'),
      take(s, id, a) { if (a.type === 'vote') s.votes[id] = a.keep },
      next(s, say) {
        const { yes, no } = tally(s)
        s.kept = yes > no
        award(s, s.grower, yes - no)
        if (s.kept) s.vine.push({ text: s.bud!, by: s.grower })
        else s.pruned++
        say(s.kept ? 'match' : 'miss', s.kept ? \`“\${s.bud}” stays, \${yes} to \${no}\` : \`“\${s.bud}” was snipped, \${no} to \${yes}\`)
        goto(s, 'result')
      },
    },
    result: { ms: 4500, next: nextTurn },
  },
  left(s, id) {
    s.last = Math.max(s.turn, s.last - Math.floor((s.last - s.turn) / (s.order.length + 1)))
    if (id !== s.grower) return
    // Hand the shears to whoever would have been next.
    s.grower = s.order[(s.turn - 1) % s.order.length]!
    s.bud = null
    s.votes = {}
    goto(s, 'grow')
  },
  show: (s): Shown<Public> => ({
    config: s.config, grower: s.grower, vine: s.vine.slice(-SHOWN), length: s.vine.length, bud: s.bud,
    result: s.phase === 'result' ? { kept: s.kept, yes: Object.keys(s.votes).filter((v) => s.votes[v]), no: Object.keys(s.votes).filter((v) => !s.votes[v]), points: tally(s).yes - tally(s).no } : null,
    progress: { label: 'Vine', text: \`Turn \${s.turn} of \${s.last}\`, value: (s.turn - 1) / s.last },
  }),
  mine: (s, id): Private => ({ turnsAway: (s.order.indexOf(id) - s.order.indexOf(s.grower) + s.order.length) % s.order.length }),
  suggest(s, _id, rng) {
    if (s.phase === 'grow') return { type: 'grow', text: SPROUTS[Math.floor(rng.next() * SPROUTS.length)]! }
    return { type: 'vote', keep: dice({ seed: Math.floor(rng.next() * 1e9) }).next() < 0.75 }
  },
  result: (s) => ({ ...ranking(s), stats: [{ label: 'Leaves on the vine', value: \`\${s.vine.length}\` }, { label: 'Snipped', value: \`\${s.pruned}\` }] }),
})
`;export{e as default};