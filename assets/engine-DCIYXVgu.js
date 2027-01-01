var e=`import { z } from 'zod'
import { shuffle } from '../../../shared/rng'
import { award, dice, finish, goto, partyGame, paceField, paceSchema, type PartyPublic, type PartyState, type Shown } from '../../party/engine'
import { line, take } from '../../party/text'
import { COMMENTS, PHOTOS, QUESTIONS, TWISTS } from './copy'

export const MAX_WORDS = 60
export const MAX_TWIST = 70
export const PAGES = ['headline', 'advert', 'problem', 'photo'] as const
export type Page = (typeof PAGES)[number]
export const PER_VOTE = 400
export const QUOTED = 100
export const SCOOP = 500

export const config = z.strictObject({ pages: z.number().int().min(1).max(4), pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'words' | 'twist' | 'story' | 'vote' | 'result'
/** One piece on the page: somebody's words, or their picture, in a setting that somebody else made up. */
export interface Story { of: string; words: string; photo: number | null; by: string; twist: string }
export interface State extends PartyState<Config, Phase> {
  round: number
  /** Secret: questions still to come, by page. */
  pile: Record<string, string[]>
  questions: Record<string, string>
  /** Secret: the pictures each player may choose from. */
  hands: Record<string, number[]>
  words: Record<string, { words: string; photo: number | null }>
  /** Writer to the player whose words they got. */
  desk: Record<string, string>
  stories: Story[]
  at: number
  votes: Record<string, number>
  gained: Record<string, number>
}
const index = z.number().int().min(0).max(40)
export const action = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('words'), text: line(MAX_WORDS) }),
  z.strictObject({ type: z.literal('photo'), photo: index }),
  z.strictObject({ type: z.literal('twist'), text: line(MAX_TWIST) }),
  z.strictObject({ type: z.literal('skip') }),
  z.strictObject({ type: z.literal('vote'), story: index }),
])
export type Action = z.infer<typeof action>
export interface Public extends PartyPublic<Phase> {
  config: Config
  round: number
  page: Page
  /** The writer is known only when the votes are in. */
  stories: { of: string; words: string; photo: number | null; twist: string; by: string | null; votes: string[]; best: boolean }[]
  at: number
  gained: Record<string, number>
}
export interface Private { question: string | null; photos: number[]; words: string | null; photo: number | null; own: number }

const page = (s: State): Page => PAGES[s.round - 1]!
const first = (s: State): Page => PAGES[4 - s.config.pages]!
function open(s: State) {
  Object.assign(s, { words: {}, desk: {}, stories: [], at: -1, votes: {}, gained: {}, questions: {}, hands: {} })
  if (page(s) === 'photo') {
    const all = shuffle(dice(s), PHOTOS.map((_, i) => i))
    // No picture is offered to two players.
    const each = Math.min(3, Math.floor(PHOTOS.length / s.order.length))
    s.order.forEach((id, i) => { s.hands[id] = take(all, i * each, each) })
  } else for (const id of s.order) s.questions[id] = s.pile[page(s)]!.pop()!
  goto(s, 'words')
}
const canVote = (s: State) => s.order.filter((id) => s.stories.some((t) => t.by !== id))

export const engine = partyGame<Config, State, Action>({
  id: 'stop-press',
  version: '1.0.0',
  title: 'Stop Press!',
  tagline: 'You did say it. You just did not say it there.',
  description: 'Answer a harmless question, and see your words turn up in tomorrow’s paper under a headline that somebody else made up. The Daily Twist regrets nothing.',
  solarSystem: 'Funny Answers',
  minPlayers: 3,
  maxPlayers: 8,
  estimatedDuration: [15, 25],
  difficulty: 'easy',
  ageGuidance: '10+',
  mechanics: ['Writing', 'Voting'],
  tags: ['party', 'funny', 'writing'],
  components: [\`\${Object.values(QUESTIONS).flat().length} harmless questions\`, \`\${PHOTOS.length} press photos\`, 'One newspaper without principles'],
  objective: 'Twist the words of the others into the most ridiculous stories.',
  credits: 'Plays by the rules of Survive the Internet. Unofficial, not connected with its publisher. Questions, pictures and artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Score the most points by making the others look ridiculous.' },
    { title: 'Your words', body: 'Everybody secretly answers a different question. Any honest answer will do.' },
    { title: 'The twist', body: 'Your answer goes to another player, who does not see the question. They make up what you were talking about. Then the two are printed together, with your name on it.' },
    { title: 'The pages', body: \`\${['', 'The game is one page: press photos.', 'Page 1 is the problem page and page 2 has press photos.', 'The pages are small ads, the problem page and press photos.', 'The pages are headlines, small ads, the problem page and press photos.'][c.pages]} For photos you choose a picture of yourself, and another player writes the caption.\` },
    { title: 'Points', body: \`Everybody votes for the most ridiculous story, but not for their own work.\\nThe writer gets \${PER_VOTE} for every vote.\\nThe person who was quoted gets \${QUOTED} for every vote, for their trouble.\\nThe story with the most votes earns its writer another \${SCOOP}.\` },
    { title: 'Winning', body: 'The highest total after the last page wins.' },
  ],
  defaults: { pages: 4, pace: 'normal' },
  config,
  fields: [{ key: 'pages', type: 'integer', label: 'Pages', help: 'One round for each page. The last is always press photos.', min: 1, max: 4 }, paceField],
  artwork: { skin: 'stop-press', planet: 'banded', landscape: 'mesas', primary: '#D8232A', secondary: '#1D1D1B', accent: '#FFE14A', sky: '#5B6770', ground: '#2A2D30' },
  action,

  begin(base, rng) {
    const s: State = { ...base, phase: 'words', round: 0, pile: Object.fromEntries(Object.entries(QUESTIONS).map(([k, q]) => [k, shuffle(rng, q)])), questions: {}, hands: {}, words: {}, desk: {}, stories: [], at: -1, votes: {}, gained: {} }
    s.round = PAGES.indexOf(first(s)) + 1
    open(s)
    s.step = 1
    return s
  },
  phases: {
    words: {
      ms: 60_000,
      who: (s) => s.order,
      legal: (s, id) => (page(s) === 'photo' ? s.hands[id]!.map((photo) => ({ type: 'photo', photo })) : [{ type: 'skip' }]),
      check: (s, id, a) => (page(s) === 'photo' ? (a.type === 'photo' && s.hands[id]!.includes(a.photo) ? null : 'Choose one of your pictures.') : a.type === 'words' || a.type === 'skip' ? null : 'Answer the question first.'),
      take(s, id, a, say) {
        if (a.type === 'words') s.words[id] = { words: a.text, photo: null }
        if (a.type === 'photo') s.words[id] = { words: '', photo: a.photo }
        say('place', \`\${s.names[id]} has made a statement\`, id)
      },
      next(s) {
        // Nobody escapes the press.
        const spare = shuffle(dice(s), COMMENTS)
        for (const id of s.order) s.words[id] ??= page(s) === 'photo' ? { words: '', photo: s.hands[id]![0]! } : { words: spare.pop()!, photo: null }
        const ring = shuffle(dice(s), s.order)
        s.desk = Object.fromEntries(ring.map((id, i) => [id, ring[(i + 1) % ring.length]!]))
        goto(s, 'twist')
      },
    },
    twist: {
      ms: 75_000,
      who: (s) => s.order.filter((id) => s.desk[id]),
      legal: () => [{ type: 'skip' }],
      check: (_s, _id, a) => (a.type === 'twist' || a.type === 'skip' ? null : 'Write your part first.'),
      take(s, id, a, say) {
        if (a.type !== 'twist') return
        const of = s.desk[id]!
        s.stories.push({ of, ...s.words[of]!, by: id, twist: a.text })
        say('place', \`\${s.names[id]} has filed a story\`, id)
      },
      next(s, say) {
        if (!s.stories.length) { say('miss', 'A quiet day: no stories at all'); return turnPage(s, say) }
        s.stories = shuffle(dice(s), s.stories)
        s.at = 0
        goto(s, 'story')
      },
    },
    story: { ms: 6500, next(s) { if (++s.at < s.stories.length) s.step++; else goto(s, 'vote') } },
    vote: {
      ms: 35_000,
      who: canVote,
      legal: (s, id) => s.stories.flatMap((t, story) => (t.by === id ? [] : [{ type: 'vote' as const, story }])),
      check: (s, id, a) => (a.type !== 'vote' || !s.stories[a.story] ? 'Vote for one of the stories.' : s.stories[a.story]!.by === id ? 'You wrote that one.' : null),
      take(s, id, a, say) { if (a.type === 'vote') { s.votes[id] = a.story; say('move', \`\${s.names[id]} has voted\`, id) } },
      next(s, say) {
        const count = s.stories.map((_, i) => Object.values(s.votes).filter((v) => v === i).length)
        const top = Math.max(...count)
        const give = (id: string, n: number) => { if (n && id in s.scores) { award(s, id, n); s.gained[id] = (s.gained[id] ?? 0) + n } }
        s.stories.forEach((t, i) => { give(t.by, count[i]! * PER_VOTE + (top && count[i] === top ? SCOOP : 0)); give(t.of, count[i]! * QUOTED) })
        const best = s.stories[count.indexOf(top)]!
        if (top) say('crown', \`“\${best.twist}” makes the front page\`, best.by)
        goto(s, 'result')
      },
    },
    result: { ms: 10_000, next: (s, say) => turnPage(s, say) },
  },
  left(s, id) { delete s.desk[id] },
  show: (s): Shown<Public> => {
    const end = s.phase === 'result'
    const voted = s.stories.map((_, i) => Object.keys(s.votes).filter((v) => s.votes[v] === i))
    const top = Math.max(0, ...voted.map((v) => v.length))
    const on = s.phase === 'story' || s.phase === 'vote' || end
    return {
      config: s.config, round: s.round, page: page(s), at: s.at, gained: end ? s.gained : {},
      stories: on ? s.stories.slice(0, s.phase === 'story' ? s.at + 1 : undefined).map((t, i) => ({ of: t.of, words: t.words, photo: t.photo, twist: t.twist, by: end ? t.by : null, votes: end ? voted[i]! : [], best: end && top > 0 && voted[i]!.length === top })) : [],
      progress: { label: \`Page \${s.round - 4 + s.config.pages} of \${s.config.pages}\`, text: { headline: 'Headlines', advert: 'Small ads', problem: 'Problem page', photo: 'Press photos' }[page(s)], value: (s.round - 5 + s.config.pages + { words: 0, twist: 0.3, story: 0.6, vote: 0.8, result: 1 }[s.phase]) / s.config.pages },
    }
  },
  mine: (s, id): Private => {
    const got = s.phase === 'twist' && s.desk[id] ? s.words[s.desk[id]!]! : null
    return { question: s.phase === 'words' ? (s.questions[id] ?? null) : null, photos: s.phase === 'words' ? (s.hands[id] ?? []) : [], words: got ? got.words : null, photo: got ? got.photo : null, own: s.stories.findIndex((t) => t.by === id) }
  },
  suggest: (s, _id, rng) => (s.phase === 'words' && page(s) !== 'photo' ? { type: 'words', text: COMMENTS[Math.floor(rng.next() * COMMENTS.length)]! } : s.phase === 'twist' ? { type: 'twist', text: TWISTS[Math.floor(rng.next() * TWISTS.length)]! } : null),
})
function turnPage(s: State, say: (kind: string, text: string) => void) {
  if (s.round === PAGES.length) return finish(s, 'The paper has gone to print')
  s.round++
  say('start', { headline: '', advert: 'Next page: small ads', problem: 'Next page: your problems', photo: 'Last page: press photos' }[page(s)])
  open(s)
}
`;export{e as default};