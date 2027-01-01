var e=`import { z } from 'zod'
import { randomInt, shuffle } from '../../../shared/rng'
import { bestLiked, checkLike, countLikes, layOut, like, newBluff, ownOption, planTurns, showBluff, type Bluff, type PublicBluff } from '../../party/bluff'
import { DOODLES, drawingSchema, type Drawing } from '../../party/drawing'
import { award, dice, finish, goto, partyGame, paceField, paceSchema, ranking, type PartyPublic, type PartyState, type Shown } from '../../party/engine'
import { line, same } from '../../party/text'
import { ABOUT, PHRASES } from './phrases'

export const MAX_TITLE = 45
/** How long each frame of a moving picture stays up, in milliseconds. */
export const SPEEDS = [900, 450, 180]
/** The second pen each artist gets, and the third for moving pictures. The first is always charcoal. */
export const TINTS = ['#d0402b', '#1f6fb2', '#2f8f4e', '#b5379a', '#d9801f', '#6a4bc4', '#0f8f94', '#a8751a']
export const CHARCOAL = '#2b2622'

export const config = z.strictObject({ rounds: z.number().int().min(0).max(3), portraits: z.boolean(), moving: z.boolean(), friends: z.boolean(), double: z.boolean(), pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'portrait' | 'draw' | 'title' | 'pick' | 'reveal' | 'scores'
interface Piece { artist: string; phrase: string; drawing: Drawing; /** The second frame, when pictures move. */ second: Drawing | null; speed: number }
export interface State extends PartyState<Config, Phase> {
  round: number
  rounds: number
  tints: Record<string, string>
  /** A third pen for each player, when pictures move. */
  thirds: Record<string, string>
  portraits: Record<string, Drawing>
  /** Secret: the shuffled phrases still to come. */
  pile: string[]
  phrases: Record<string, string>
  /** The round in which somebody last doubled down. */
  doubled: Record<string, number>
  /** Who doubled down on the picture that is up. */
  bold: string[]
  pieces: Piece[]
  at: number
  bluff: Bluff
  streak: Record<string, number>
  likes: Record<string, number>
  gained: Record<string, number>
}
export const action = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('draw'), drawing: drawingSchema, speed: z.number().int().min(0).max(SPEEDS.length - 1).optional() }),
  z.strictObject({ type: z.literal('title'), text: line(MAX_TITLE) }),
  z.strictObject({ type: z.literal('pick'), option: z.number().int().min(0).max(20), double: z.boolean().optional() }),
  z.strictObject({ type: z.literal('like'), option: z.number().int().min(0).max(20) }),
  z.strictObject({ type: z.literal('skip') }),
])
export type Action = z.infer<typeof action>
export interface Public extends PartyPublic<Phase> {
  round: number
  rounds: number
  moving: boolean
  /** Every title names one of the players. */
  friends: boolean
  double: boolean
  tints: Record<string, string>
  thirds: Record<string, string>
  portraits: Record<string, Drawing>
  piece: { artist: string; drawing: Drawing; second: Drawing | null; speed: number; number: number; of: number } | null
  /** Who doubled down, once the title is out. */
  bold: string[]
  bluff: PublicBluff | null
  gained: Record<string, number>
}
export interface Private { phrase: string | null; /** The first frame, while the second is being drawn. */ first: Drawing | null; /** May still double down in this round. */ canDouble: boolean; own: number; pick: number | null; likes: number[] }

const piece = (s: State) => s.pieces[s.at]!
const notArtist = (s: State) => s.order.filter((id) => id !== piece(s).artist)

function deal(s: State) {
  s.phrases = {}
  for (const id of s.order) s.phrases[id] = fill(s, s.pile.pop()!, id)
  s.pieces = []
  s.at = -1
}
/** Phrases about friends have a gap for somebody's name. */
const fill = (s: State, phrase: string, not?: string) => { const ids = s.order.filter((id) => id !== not); return phrase.replace('{}', () => s.names[ids[randomInt(dice(s), 0, ids.length - 1)]!]!) }
function nextPiece(s: State) {
  if (s.at + 1 >= s.pieces.length && s.round >= s.rounds) return finish(s, 'Every picture has been hung')
  s.at++
  s.bluff = newBluff()
  s.bold = []
  if (s.at < s.pieces.length) return goto(s, 'title')
  goto(s, 'scores')
}
function score(s: State) {
  const { artist } = piece(s)
  s.gained = {}
  const give = (id: string, n: number) => { if (id in s.scores) { award(s, id, n); s.gained[id] = (s.gained[id] ?? 0) + n } }
  for (const id of notArtist(s)) {
    const option = s.bluff.options[s.bluff.picks[id] ?? -1]
    const times = s.bold.includes(id) ? 2 : 1
    if (option?.truth) {
      const run = (s.streak[id] = (s.streak[id] ?? 0) + 1)
      give(id, (500 + (run - 1) * 100) * times)
      give(artist, 1000)
    } else {
      s.streak[id] = 0
      for (const writer of option?.by ?? []) give(writer, 500 * times)
    }
  }
  countLikes(s.bluff, s.likes)
}

export const engine = partyGame<Config, State, Action>({
  id: 'scribble-salon',
  version: '1.1.0',
  title: 'Scribble Salon',
  tagline: 'Terrible art. Worse titles.',
  description: 'Draw something ridiculous on your phone. Everybody else hangs a made-up title beside it, and then you all try to spot the real one.',
  solarSystem: 'Drawing Games',
  minPlayers: 3,
  maxPlayers: 8,
  estimatedDuration: [15, 30],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Drawing', 'Bluffing', 'Voting'],
  tags: ['party', 'drawing', 'funny'],
  components: [\`\${PHRASES.length + ABOUT.length} odd things to draw\`, 'A two-colour sketch pad on every phone'],
  objective: 'Spot the real titles, and invent fake ones that fool the others.',
  credits: 'Plays by the rules of Drawful 2, with the moving pictures, friends and doubling of Drawful: Animate as settings. Unofficial, not connected with its publisher. Phrases, wording and artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Score the most points by drawing things people recognise, spotting real titles and inventing fake ones.' },
    { title: 'Drawing', body: \`\${c.portraits ? 'Everybody first draws a quick portrait of themselves. Then each' : 'Each'} player gets a different odd phrase\${c.friends ? ' with the name of another player in it' : ''} and draws it with \${c.moving ? 'three pens, twice. The two pictures take turns on the big screen, so the drawing moves. The artist chooses how fast' : 'two pens'}. There is no eraser and no undo.\` },
    { title: 'Titles', body: 'The pictures are shown one at a time. Everybody except the artist writes a title that could be the real one.' },
    { title: 'Picking', body: 'The real title is mixed in with the made-up ones. Everybody except the artist picks the one they believe. You cannot pick your own. Tap a heart to like a title.' },
    { title: 'Points', body: 'Picking the real title: 500 for you and 1,000 for the artist.\\nSomebody picks your made-up title: 500 for you.\\nFinding the real title several pictures in a row: 100 more for the second, 200 more for the third, and so on.\\nTitles added by the game score for nobody.' + (c.double ? '\\nOnce in each round you can double down on your pick. If you are right, your points are doubled. If you are wrong, whoever wrote that title gets double.' : '') },
    { title: 'Winning', body: \`\${c.rounds ? \`There \${c.rounds === 1 ? 'is 1 round' : \`are \${c.rounds} rounds\`}.\` : 'There are three rounds with up to four players and two with more.'} The highest total wins.\` },
  ],
  defaults: { rounds: 0, portraits: true, moving: false, friends: false, double: false, pace: 'normal' },
  config,
  fields: [
    { key: 'rounds', type: 'choice', label: 'Rounds', help: 'Everybody draws once in each round.', options: [{ value: 0, label: 'By group size' }, { value: 1, label: '1' }, { value: 2, label: '2' }, { value: 3, label: '3' }] },
    { key: 'portraits', type: 'boolean', label: 'Portraits first', help: 'Start by drawing yourself.' },
    { key: 'moving', type: 'boolean', label: 'Moving pictures', help: 'Everybody draws two frames with three pens, and the big screen plays them.' },
    { key: 'friends', type: 'boolean', label: 'Phrases about you', help: 'Every phrase has the name of another player in it.' },
    { key: 'double', type: 'boolean', label: 'Double down', help: 'Once in each round you can double the points on your pick.' },
    paceField,
  ],
  artwork: { skin: 'scribble-salon', planet: 'banded', landscape: 'mesas', primary: '#8E2F3C', secondary: '#C79A3E', accent: '#F0D9A0', sky: '#3A1620', ground: '#5B3A22' },
  action,

  begin(base, rng) {
    const tints = shuffle(rng, TINTS)
    const s: State = {
      ...base, phase: 'portrait', round: 1, rounds: base.config.rounds || (base.order.length <= 4 ? 3 : 2), tints: Object.fromEntries(base.order.map((id, i) => [id, tints[i % tints.length]!])),
      thirds: Object.fromEntries(base.order.map((id, i) => [id, tints[(i + 3) % tints.length]!])), doubled: {}, bold: [],
      portraits: {}, pile: shuffle(rng, base.config.friends ? ABOUT : PHRASES), phrases: {}, pieces: [], at: 0, bluff: newBluff(), streak: {}, likes: {}, gained: {},
    }
    if (!s.config.portraits) { deal(s); s.phase = 'draw' }
    return s
  },
  phases: {
    portrait: {
      ms: 60_000,
      who: (s) => s.order,
      legal: () => [{ type: 'skip' }],
      check: (_s, _id, a) => (a.type === 'draw' || a.type === 'skip' ? null : 'Draw yourself first.'),
      take(s, id, a, say) { if (a.type === 'draw') { s.portraits[id] = a.drawing; say('place', \`\${s.names[id]} finished a self-portrait\`, id) } },
      next(s) { deal(s); goto(s, 'draw') },
    },
    draw: {
      ms: (s) => (s.config.moving ? 150_000 : 90_000),
      who: (s) => s.order,
      legal: () => [{ type: 'skip' }],
      check: (_s, _id, a) => (a.type === 'draw' || a.type === 'skip' ? null : 'Draw your phrase first.'),
      take(s, id, a, say) {
        if (a.type !== 'draw') return
        const started = s.pieces.find((p) => p.artist === id)
        if (started) { started.second = a.drawing; started.speed = a.speed ?? 1 }
        else s.pieces.push({ artist: id, phrase: s.phrases[id]!, drawing: a.drawing, second: null, speed: 1 })
        if (s.config.moving && !started) return true
        say('place', \`\${s.names[id]} finished a masterpiece\`, id)
      },
      next(s) { s.pieces = shuffle(dice(s), s.pieces); s.at = -1; nextPiece(s) },
    },
    title: {
      ms: 60_000,
      who: notArtist,
      legal: () => [{ type: 'skip' }],
      check: (s, _id, a) => (a.type === 'skip' ? null : a.type !== 'title' ? 'Write a title first.' : same(a.text, piece(s).phrase) ? 'That is the real title! Invent a different one.' : null),
      take(s, id, a, say) { if (a.type === 'title') { s.bluff.written[id] = a.text; say('flip', \`\${s.names[id]} has a title\`, id) } },
      next(s) { layOut(s.bluff, piece(s).phrase, extras(s), 4, dice(s)); goto(s, 'pick') },
    },
    pick: {
      ms: 40_000,
      who: notArtist,
      free: ['like'],
      legal: (s, id) => s.bluff.options.flatMap((o, i) => (o.by.includes(id) ? [] : [{ type: 'pick' as const, option: i }])),
      check: (s, id, a) => (a.type === 'like' ? checkLike(s.bluff, id, a.option) : a.type !== 'pick' ? 'Pick the real title.' : !s.bluff.options[a.option] ? 'That title is not there.' : s.bluff.options[a.option]!.by.includes(id) ? 'You wrote that one.' : null),
      take(s, id, a, say) {
        if (a.type === 'like') like(s.bluff, id, a.option)
        else if (a.type === 'pick') {
          s.bluff.picks[id] = a.option
          if (a.double && canDouble(s, id)) { s.bold.push(id); s.doubled[id] = s.round }
          say('move', \`\${s.names[id]} has decided\`, id) }
      },
      next(s) { planTurns(s.bluff); goto(s, 'reveal') },
    },
    reveal: {
      ms: (s) => (s.bluff.shown === 0 ? 1500 : s.bluff.shown < s.bluff.turns.length ? 4000 : 8000),
      next(s, say) {
        if (s.bluff.shown === s.bluff.turns.length) return nextPiece(s)
        const o = s.bluff.options[s.bluff.turns[s.bluff.shown++]!]!
        s.step++
        if (o.truth) { score(s); say('match', \`It was “\${o.text}”\`) } else say('miss', o.by.length ? \`“\${o.text}” was made up by \${o.by.map((id) => s.names[id]).join(' and ')}\` : \`“\${o.text}” was made up by the gallery\`)
      },
    },
    scores: { ms: 7000, next(s, say) { s.round++; deal(s); goto(s, 'draw'); say('start', \`Round \${s.round}\`) } },
  },
  left(s, id) {
    // Pictures already shown stay. The ones still to come leave with their artist.
    s.pieces = s.pieces.filter((p, i) => p.artist !== id || i <= s.at)
  },
  show: (s): Shown<Public> => {
    const open = s.phase === 'title' || s.phase === 'pick' || s.phase === 'reveal'
    return {
      round: s.round, rounds: s.rounds, moving: s.config.moving, friends: s.config.friends, double: s.config.double, tints: s.tints, thirds: s.thirds, bold: s.phase === 'reveal' && s.bluff.shown === s.bluff.turns.length ? s.bold : [], portraits: s.portraits, gained: s.phase === 'reveal' && s.bluff.shown === s.bluff.turns.length ? s.gained : {},
      piece: open ? { artist: piece(s).artist, drawing: piece(s).drawing, second: piece(s).second, speed: piece(s).speed, number: s.at + 1, of: s.pieces.length } : null,
      bluff: s.phase === 'pick' || s.phase === 'reveal' ? showBluff(s.bluff) : null,
      progress: { label: \`Round \${s.round} of \${s.rounds}\`, text: open ? \`Picture \${s.at + 1} of \${s.pieces.length}\` : 'Drawing', value: (s.round - 1 + (open ? (s.at + 1) / (s.pieces.length + 1) : 0)) / s.rounds },
    }
  },
  mine: (s, id): Private => ({
    phrase: s.phase === 'draw' ? (s.phrases[id] ?? null) : null, first: s.phase === 'draw' && s.config.moving ? (s.pieces.find((p) => p.artist === id)?.drawing ?? null) : null, canDouble: canDouble(s, id), own: ownOption(s.bluff, id), pick: s.bluff.picks[id] ?? null,
    likes: Object.entries(s.bluff.likes).filter(([, who]) => who.includes(id)).map(([i]) => Number(i)),
  }),
  suggest(s, _id, rng) {
    if (s.phase === 'portrait') return { type: 'draw', drawing: DOODLES[0]! }
    if (s.phase === 'draw') return { type: 'draw', drawing: DOODLES[randomInt(rng, 0, DOODLES.length - 1)]! }
    if (s.phase === 'title') return { type: 'title', text: s.pile[randomInt(rng, 0, s.pile.length - 1)]!.replace('{}', s.names[s.order[0]!]!) }
    return null
  },
  result: (s) => ({ ...ranking(s), stats: bestLiked(s, s.likes) }),
})
/** Unused phrases make believable extra titles when few people are playing. Each is used once, or it would give itself away. */
const extras = (s: State) => (Object.keys(s.bluff.written).length < 3 ? s.pile.splice(0, 3).map((p) => fill(s, p)) : [])
const canDouble = (s: State, id: string) => s.config.double && s.doubled[id] !== s.round
`;export{e as default};