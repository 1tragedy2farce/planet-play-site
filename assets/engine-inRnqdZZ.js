var e=`import { z } from 'zod'
import { shuffle, type Rng } from '../../../shared/rng'
import { award, dice, finish, goto, partyGame, paceField, paceSchema, ranking, type PartyPublic, type PartyState, type Shown } from '../../party/engine'
import { SCENES } from './scenes'
import { NOISES, noiseEvent } from './sounds'

export const HAND = 6
const CHOICES = 5
const MOST_TURNS = 60
export const noiseName = (n: number) => NOISES[n]![1]

export const config = z.strictObject({ target: z.number().int().min(1).max(5), pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'scene' | 'mix' | 'play' | 'judge' | 'winner'
/** Two noises, as numbers in the library. */
export interface Take { by: string; noises: [number, number] }
export interface State extends PartyState<Config, Phase> {
  turn: number
  producer: string
  scenes: string[]
  /** Secret: the rest of the shuffled scenes. */
  pile: string[]
  scene: string | null
  hands: Record<string, number[]>
  takes: Take[]
  /** Counts noises: take 0 noise 0, take 0 noise 1, a short rest, then take 1. */
  beat: number
  winner: number | null
}
const index = z.number().int().min(0).max(200)
export const action = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('scene'), scene: index }),
  z.strictObject({ type: z.literal('mix'), noises: z.tuple([index, index]) }),
  z.strictObject({ type: z.literal('best'), take: index }),
  z.strictObject({ type: z.literal('again'), take: index }),
])
export type Action = z.infer<typeof action>
export interface Public extends PartyPublic<Phase> {
  config: Config
  turn: number
  producer: string
  scene: string | null
  /** Without names until the producer has chosen. */
  takes: { by: string | null; noises: [string, string] }[]
  /** The take on air, and which of its two noises (0, 1 or 2 for the rest after it). */
  onAir: { take: number; noise: number } | null
  winner: number | null
}
export interface Private { scenes: string[] | null; hand: { noise: number; name: string }[]; own: number }

const cast = (s: State) => s.order.filter((id) => id !== s.producer)
const BEATS = 3

function newTurn(s: State, rng: Rng) {
  s.turn++
  s.takes = []
  s.scene = null
  s.beat = -1
  s.winner = null
  if (s.pile.length < CHOICES) s.pile = shuffle(rng, SCENES)
  s.scenes = s.pile.splice(0, CHOICES)
  const noises = shuffle(rng, NOISES.map((_, i) => i))
  s.hands = {}
  for (const id of cast(s)) s.hands[id] = noises.splice(0, HAND)
}
const after = (s: State, id: string) => s.order[(s.order.indexOf(id) + 1) % s.order.length]!

export const engine = partyGame<Config, State, Action>({
  id: 'foley-room',
  version: '1.0.0',
  title: 'Foley Room',
  tagline: 'Two noises. One unforgettable scene.',
  description: 'It is live radio, and the sound department is you. Answer each scene with two noises, hear them on air, and hope that the producer has your sense of humour.',
  solarSystem: 'Funny Answers',
  minPlayers: 3,
  maxPlayers: 8,
  estimatedDuration: [15, 25],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Sound', 'Judging'],
  tags: ['party', 'sound', 'funny'],
  components: [\`\${NOISES.length} noises\`, \`\${SCENES.length} scenes\`, 'Turn the sound on for the big screen'],
  objective: 'Be the first to have three pairs of noises picked.',
  credits: 'Plays by the rules of Earwax. Unofficial, not connected with its publisher. Noises, scenes and artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: \`Be the first to have \${c.target === 1 ? 'a pair of noises' : \`\${c.target} pairs of noises\`} picked by a producer.\` },
    { title: 'The producer', body: \`One player is the producer and picks one of \${CHOICES} scenes. The job passes to the next player every turn.\` },
    { title: 'Two noises', body: \`Everybody else gets \${HAND} noises, by name only. Nobody can listen first. Choose two of them, in order, to fit the scene.\` },
    { title: 'On air', body: 'The big screen plays every pair, without names. The producer can hear any of them again, and then picks the best.' },
    { title: 'Winning', body: \`The pair that is picked earns its maker a point. \${c.target} \${c.target === 1 ? 'point wins' : 'points win'}.\` },
  ],
  defaults: { target: 3, pace: 'normal' },
  config,
  fields: [{ key: 'target', type: 'integer', label: 'Points to win', help: 'How many times your noises must be picked.', min: 1, max: 5 }, paceField],
  artwork: { skin: 'foley-room', planet: 'banded', landscape: 'mesas', primary: '#D9572B', secondary: '#2C6E63', accent: '#F4C567', sky: '#20302F', ground: '#4A2C1A' },
  action,

  begin(base, rng) {
    const s: State = { ...base, phase: 'scene', turn: 0, producer: base.order[0]!, scenes: [], pile: shuffle(rng, SCENES), scene: null, hands: {}, takes: [], beat: -1, winner: null }
    newTurn(s, rng)
    return s
  },
  phases: {
    scene: {
      ms: 30_000,
      who: (s) => [s.producer],
      legal: (s) => s.scenes.map((_, scene) => ({ type: 'scene', scene })),
      check: (s, _id, a) => (a.type === 'scene' && s.scenes[a.scene] ? null : 'Pick one of the scenes.'),
      take(s, _id, a) { if (a.type === 'scene') s.scene = s.scenes[a.scene]! },
      next(s, say) { s.scene ??= s.scenes[0]!; say('start', \`Scene: \${s.scene}\`); goto(s, 'mix') },
    },
    mix: {
      ms: 60_000,
      who: cast,
      legal: (s, id) => s.hands[id]!.flatMap((a) => s.hands[id]!.filter((b) => b !== a).map((b): Action => ({ type: 'mix', noises: [a, b] }))),
      check: (s, id, a) => (a.type !== 'mix' ? 'Choose two noises.' : a.noises[0] === a.noises[1] ? 'Choose two different noises.' : a.noises.every((n) => s.hands[id]?.includes(n)) ? null : 'You do not have that noise.'),
      take(s, id, a, say) { if (a.type === 'mix') { s.takes.push({ by: id, noises: a.noises }); say('place', \`\${s.names[id]} is ready\`, id) } },
      next(s) {
        s.takes = shuffle(dice(s), s.takes)
        if (!s.takes.length) return pass(s)
        s.beat = -1
        goto(s, 'play')
      },
    },
    play: {
      ms: (s) => (s.beat < 0 ? 1800 : s.beat % BEATS === 2 ? 900 : 2500),
      next(s, say) {
        s.beat++
        const [take, noise] = [Math.floor(s.beat / BEATS), s.beat % BEATS]
        if (take >= s.takes.length) return goto(s, 'judge')
        s.step++
        if (noise < 2) { const n = s.takes[take]!.noises[noise]!; say(noiseEvent(NOISES[n]![0]), \`Pair \${take + 1}: \${noiseName(n)}\`) }
      },
    },
    judge: {
      ms: 60_000,
      who: (s) => [s.producer],
      free: ['again'],
      legal: (s) => s.takes.map((_, take) => ({ type: 'best', take })),
      check: (s, id, a) => (id !== s.producer ? 'Only the producer can do that.' : (a.type === 'best' || a.type === 'again') && s.takes[a.take] ? null : 'Pick one of the pairs.'),
      take(s, _id, a, say) {
        if (a.type === 'best') s.winner = a.take
        // The second noise starts a moment later on the big screen, so the two are heard in turn.
        else if (a.type === 'again') s.takes[a.take]!.noises.forEach((n, i) => say(i ? \`later-\${noiseEvent(NOISES[n]![0])}\` : noiseEvent(NOISES[n]![0]), \`Again: \${noiseName(n)}\`))
      },
      next(s, say) {
        if (s.winner === null) { say('miss', 'The producer could not decide'); return pass(s) }
        const { by } = s.takes[s.winner]!
        award(s, by, 1)
        say('match', \`\${s.names[by]} wins the scene\`, by)
        goto(s, 'winner')
      },
    },
    winner: { ms: 7000, next: pass },
  },
  left(s, id) {
    if (s.phase === 'mix') s.takes = s.takes.filter((t) => t.by !== id)
    if (id !== s.producer || s.phase === 'winner') return
    // The scene cannot be judged any more, so the next player starts a new one.
    s.producer = s.order[s.turn % s.order.length]!
    newTurn(s, dice(s))
    goto(s, 'scene')
  },
  show: (s): Shown<Public> => {
    const heard = s.phase === 'play' ? Math.floor(s.beat / BEATS) : s.phase === 'judge' || s.phase === 'winner' ? s.takes.length : -1
    return {
      config: s.config, turn: s.turn, producer: s.producer, scene: s.scene, winner: s.winner,
      takes: s.phase === 'mix' || s.phase === 'scene' ? [] : s.takes.map((t, i) => ({ by: s.phase === 'winner' ? t.by : null, noises: t.noises.map((n, j) => (i < heard || (i === heard && s.beat % BEATS >= j) ? noiseName(n) : '')) as [string, string] })),
      onAir: s.phase === 'play' && s.beat >= 0 ? { take: heard, noise: s.beat % BEATS } : null,
    }
  },
  mine: (s, id): Private => ({ scenes: s.phase === 'scene' && id === s.producer ? s.scenes : null, hand: s.phase === 'mix' ? (s.hands[id] ?? []).map((noise) => ({ noise, name: noiseName(noise) })) : [], own: s.takes.findIndex((t) => t.by === id) }),
  unit: (n) => \`\${n}\`,
  result: (s) => ranking(s, (n) => \`\${n} picked\`),
})

function pass(s: State) {
  const best = s.order.filter((id) => s.scores[id]! >= s.config.target)
  if (best.length) return finish(s, \`\${s.names[best[0]!]} had \${s.config.target} \${s.config.target === 1 ? 'pair' : 'pairs'} picked first\`)
  if (s.turn >= MOST_TURNS) return finish(s, 'The station has gone off the air')
  s.producer = after(s, s.producer)
  newTurn(s, dice(s))
  goto(s, 'scene')
}
`;export{e as default};