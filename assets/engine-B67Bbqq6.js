var e=`import { z } from 'zod'
import { shuffle } from '../../../shared/rng'
import { bestLiked, checkLike, countLikes, layOut, like, newBluff, ownOption, planTurns, showBluff, type Bluff, type PublicBluff } from '../../party/bluff'
import { award, dice, finish, goto, partyGame, paceField, paceSchema, ranking, type PartyPublic, type PartyState, type Say, type Shown } from '../../party/engine'
import { line, same } from '../../party/text'
import { PROMPTS, TALES, fill } from './prompts'

export const MAX_TEXT = 40
export const MAX_TALE = 60
export const TRUTH = 1000
export const FOOLED = 500
/** In the last round: for everybody who believes your lie, and for everybody who believes your truth. */
export const BIG_LIE = 1000
export const REPUTATION = 300
const OFFER = 3
const LEAST = 4

export const config = z.strictObject({ each: z.enum(['auto', '1', '2']), tales: z.boolean(), pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'about' | 'lie' | 'pick' | 'reveal' | 'break' | 'tales' | 'judge' | 'bones'
export interface Item { about: string; prompt: number; truth: string }
export interface State extends PartyState<Config, Phase> {
  /** Questions each player answers about themselves. */
  each: number
  offers: Record<string, number[]>
  /** Secret. One list for each round. */
  items: Item[][]
  answered: Record<string, number>
  round: number
  at: number
  bluff: Bluff
  help: Record<string, string[]>
  likes: Record<string, number>
  gained: Record<string, number>
  /** Secret. A truth and a lie by everybody, for the last round. */
  tales: { by: string; truth: string | null; lie: string | null; /** Place of the truth. */ at: 0 | 1 }[]
  picks: Record<string, number>
}
const option = z.number().int().min(0).max(20)
export const action = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('about'), prompt: option, text: line(MAX_TEXT) }),
  z.strictObject({ type: z.literal('lie'), text: line(MAX_TEXT) }),
  z.strictObject({ type: z.literal('help') }),
  z.strictObject({ type: z.literal('skip') }),
  z.strictObject({ type: z.literal('pick'), option }),
  z.strictObject({ type: z.literal('like'), option }),
  z.strictObject({ type: z.literal('tale'), text: line(MAX_TALE) }),
])
export type Action = z.infer<typeof action>
export interface Public extends PartyPublic<Phase> {
  config: Config
  round: number
  double: boolean
  /** How many questions about themselves everybody has answered. */
  answered: Record<string, number>
  each: number
  about: string | null
  text: string | null
  truth: string | null
  bluff: PublicBluff | null
  tale: { options: [string, string]; truth: number | null; pickers: [string[], string[]] | null; number: number; of: number } | null
  gained: Record<string, number>
}
export interface Private {
  about: { prompts: string[]; number: number; of: number } | null
  subject: boolean
  truth: string | null
  help: string[] | null
  own: number
  likes: number[]
  tale: 'truth' | 'lie' | null
}

const now = (s: State) => s.items[s.round - 1]![s.at]!
const tale = (s: State) => s.tales[s.at]!
const others = (s: State, id: string) => s.order.filter((x) => x !== id)
const give = (s: State, id: string, n: number) => { if (n && id in s.scores) { award(s, id, n); s.gained[id] = (s.gained[id] ?? 0) + n } }

function nextItem(s: State, say: Say) {
  s.gained = {}
  while (++s.at < (s.items[s.round - 1]?.length ?? 0)) {
    // Nobody is left to stand beside this skeleton.
    if (!s.order.includes(now(s).about)) continue
    Object.assign(s, { bluff: newBluff(), help: {} })
    return goto(s, 'lie')
  }
  if (s.round < s.each) { s.round++; s.at = -1; say('start', 'The next shelf, for double points'); return goto(s, 'break') }
  if (!s.config.tales) return finish(s, 'The wardrobe is empty')
  s.round = s.each + 1
  s.at = -1
  say('start', 'One truth, one lie')
  s.tales = shuffle(dice(s), s.order).map((by) => ({ by, truth: null, lie: null, at: dice(s).next() < 0.5 ? 0 : 1 }))
  goto(s, 'tales')
}
function nextTale(s: State) {
  s.gained = {}; s.picks = {}
  const at = s.tales.findIndex((t, i) => i > s.at && t.truth && t.lie && s.order.includes(t.by))
  if (at < 0) return finish(s, 'Every skeleton is out')
  s.at = at
  goto(s, 'judge')
}

export const engine = partyGame<Config, State, Action>({
  id: 'closet-skeletons',
  version: '1.0.0',
  title: 'Skeletons in the Closet',
  tagline: 'You think you know people.',
  description: 'Everybody answers odd questions about themselves. Then the others invent answers in your name, and nobody knows which story is really yours.',
  solarSystem: 'Bluffing Games',
  minPlayers: 3,
  maxPlayers: 8,
  estimatedDuration: [12, 25],
  difficulty: 'easy',
  ageGuidance: '10+',
  mechanics: ['Bluffing', 'Writing', 'Voting'],
  tags: ['party', 'bluffing', 'friends'],
  components: [\`\${PROMPTS.length} questions about yourself\`, 'One creaking wardrobe'],
  objective: 'Find the truth about your friends, and make up better stories than life does.',
  credits: 'Plays by the rules of Enough About You, a mode of Fibbage 3. Unofficial, not connected with its publisher. Questions and artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Score the most points by finding true facts about the others and by inventing false ones.' },
    { title: 'About you', body: \`First everybody chooses one of \${OFFER} unfinished sentences about themselves and finishes it truthfully.\${c.each === '1' ? '' : c.each === '2' ? ' You do this twice.' : ' With 3 or 4 players you do this twice.'}\` },
    { title: 'The lies', body: 'One fact at a time comes out of the wardrobe, with its most important words missing. Everybody except the person it is about fills the gap with a lie. Stuck? “Lie for me” offers you two.' },
    { title: 'The truth', body: 'All the answers appear with the real one among them. Pick the one you believe. The person it is about keeps quiet.' },
    { title: 'Points', body: \`Finding the truth: \${TRUTH.toLocaleString('en-US')}.\\nEach player who picks your lie: \${FOOLED}.\\nThe second time round everything counts double.\` },
    ...(c.tales ? [{ title: 'Last round', body: \`Everybody writes one truth and one lie about themselves. The others guess which is true, for \${TRUTH.toLocaleString('en-US')}. You get \${BIG_LIE.toLocaleString('en-US')} for each player who believes your lie, and \${REPUTATION} for each who believes your truth.\` }] : []),
    { title: 'Winning', body: 'The highest total wins.' },
  ],
  defaults: { each: 'auto', tales: true, pace: 'normal' },
  config,
  fields: [
    { key: 'each', type: 'choice', label: 'Facts about each player', options: [{ value: 'auto', label: 'By group size' }, { value: '1', label: 'One' }, { value: '2', label: 'Two' }], help: 'By group size: two each with 3 or 4 players, otherwise one.' },
    { key: 'tales', type: 'boolean', label: 'Last round', help: 'Everybody writes one truth and one lie.' }, paceField,
  ],
  artwork: { skin: 'closet-skeletons', planet: 'cratered', landscape: 'peaks', primary: '#8D6BB8', secondary: '#D9A05B', accent: '#9BE0C1', sky: '#2B1F45', ground: '#46302A' },
  action,

  begin(base, rng) {
    const each = base.config.each === 'auto' ? (base.order.length < 5 ? 2 : 1) : Number(base.config.each)
    const pile = shuffle(rng, PROMPTS.map((_, i) => i))
    // With many players the pile starts over, but nobody gets the same question twice.
    const offers = Object.fromEntries(base.order.map((id, p) => [id, Array.from({ length: OFFER * each }, (_, i) => pile[(p * OFFER * each + i) % pile.length]!)]))
    return { ...base, phase: 'about', each, offers, items: Array.from({ length: each }, () => []), answered: Object.fromEntries(base.order.map((id) => [id, 0])), round: 1, at: -1, bluff: newBluff(), help: {}, likes: {}, gained: {}, tales: [], picks: {} } satisfies State
  },
  phases: {
    about: {
      ms: (s) => 90_000 * s.each,
      who: (s) => s.order,
      legal: () => [{ type: 'skip' }],
      check: (_s, _id, a) => (a.type === 'skip' || (a.type === 'about' && a.prompt < OFFER) ? null : 'Finish a sentence about yourself first.'),
      take(s, id, a, say) {
        const n = s.answered[id]!++
        if (a.type === 'about') s.items[n]!.push({ about: id, prompt: s.offers[id]![n * OFFER + a.prompt]!, truth: a.text })
        if (s.answered[id]! < s.each) return true
        say('place', \`\${s.names[id]} has hidden something\`, id)
      },
      next(s, say) { s.items = s.items.map((l) => shuffle(dice(s), l)); s.at = -1; nextItem(s, say) },
    },
    lie: {
      ms: 60_000,
      who: (s) => others(s, now(s).about),
      legal: (s, id) => [{ type: 'skip' }, ...(s.help[id] ? [] : [{ type: 'help' as const }])],
      check: (s, id, a) => (a.type === 'skip' ? null : a.type === 'help' ? (s.help[id] ? 'You already have two.' : null) : a.type !== 'lie' ? 'Write your lie first.' : same(a.text, now(s).truth) ? 'That is too close to the truth! Write something else.' : null),
      take(s, id, a, say) {
        if (a.type === 'help') { s.help[id] = shuffle(dice(s), PROMPTS[now(s).prompt]!.lies.filter((l) => !same(l, now(s).truth))).slice(0, 2); return true }
        if (a.type === 'lie') { s.bluff.written[id] = a.text; say('place', \`\${s.names[id]} knows a story\`, id) }
      },
      next(s) { layOut(s.bluff, now(s).truth, shuffle(dice(s), PROMPTS[now(s).prompt]!.lies), LEAST, dice(s)); goto(s, 'pick') },
    },
    pick: {
      ms: 35_000,
      who: (s) => others(s, now(s).about),
      free: ['like'],
      legal: (s, id) => s.bluff.options.flatMap((o, i) => (o.by.includes(id) ? [] : [{ type: 'pick' as const, option: i }])),
      check(s, id, a) {
        if (a.type === 'like') return id === now(s).about ? 'You know too much to vote on this one.' : checkLike(s.bluff, id, a.option)
        if (a.type !== 'pick' || !s.bluff.options[a.option]) return 'Pick one of the answers.'
        return s.bluff.options[a.option]!.by.includes(id) ? 'You wrote that one.' : null
      },
      take(s, id, a, say) { if (a.type === 'like') return like(s.bluff, id, a.option); if (a.type === 'pick') { s.bluff.picks[id] = a.option; say('move', \`\${s.names[id]} has decided\`, id) } },
      next(s) { planTurns(s.bluff); goto(s, 'reveal') },
    },
    reveal: {
      ms: (s) => (s.bluff.shown === 0 ? 1500 : s.bluff.shown < s.bluff.turns.length ? 4000 : 8000),
      next(s, say) {
        if (s.bluff.shown === s.bluff.turns.length) return nextItem(s, say)
        const o = s.bluff.options[s.bluff.turns[s.bluff.shown++]!]!
        s.step++
        if (!o.truth) return say('miss', o.by.length ? \`\${o.by.map((id) => s.names[id]).join(' and ')} made that up\` : 'The moths made that up')
        for (const [id, i] of Object.entries(s.bluff.picks)) { const x = s.bluff.options[i]!; if (x.truth) give(s, id, TRUTH * s.round); for (const w of x.by) give(s, w, FOOLED * s.round) }
        countLikes(s.bluff, s.likes)
        say('match', \`The truth: \${o.text}\`)
      },
    },
    break: { ms: 4500, next: nextItem },
    tales: {
      ms: 110_000,
      who: (s) => s.order,
      legal: () => [{ type: 'skip' }],
      check(s, id, a) {
        const t = s.tales.find((x) => x.by === id)!
        return a.type === 'skip' ? null : a.type !== 'tale' ? 'Write about yourself first.' : t.truth && same(t.truth, a.text) ? 'That is what you wrote as the truth. Now lie.' : null
      },
      take(s, id, a, say) {
        const t = s.tales.find((x) => x.by === id)!
        if (a.type === 'skip') return
        if (a.type !== 'tale') return true
        if (!t.truth) { t.truth = a.text; return true }
        t.lie = a.text
        say('place', \`\${s.names[id]} is ready\`, id)
      },
      next(s) { s.at = -1; nextTale(s) },
    },
    judge: {
      ms: 25_000,
      who: (s) => others(s, tale(s).by),
      legal: () => [{ type: 'pick', option: 0 }, { type: 'pick', option: 1 }],
      check: (_s, _id, a) => (a.type === 'pick' && a.option < 2 ? null : 'Which one is true?'),
      take(s, id, a, say) { if (a.type === 'pick') { s.picks[id] = a.option; say('move', \`\${s.names[id]} has decided\`, id) } },
      next(s, say) {
        const t = tale(s)
        for (const [id, p] of Object.entries(s.picks)) { if (p === t.at) { give(s, id, TRUTH); give(s, t.by, REPUTATION) } else give(s, t.by, BIG_LIE) }
        say('match', \`The truth: \${t.truth}\`)
        goto(s, 'bones')
      },
    },
    bones: { ms: 7000, next: nextTale },
  },
  show(s): Shown<Public> {
    const item = s.phase === 'lie' || s.phase === 'pick' || s.phase === 'reveal' ? now(s) : null
    const all = s.phase === 'reveal' && s.bluff.shown === s.bluff.turns.length
    const t = s.phase === 'judge' || s.phase === 'bones' ? tale(s) : null
    const end = s.phase === 'bones'
    const total = s.each + (s.config.tales ? 1 : 0)
    const list = t ? s.tales : (s.items[s.round - 1] ?? [])
    return {
      config: s.config, round: s.round, double: s.round === 2 && s.each === 2, answered: s.phase === 'about' ? s.answered : {}, each: s.each, about: item?.about ?? t?.by ?? null,
      text: item ? fill(PROMPTS[item.prompt]!.them, s.names[item.about]!) : null, truth: all ? item!.truth : null, bluff: s.phase === 'pick' || s.phase === 'reveal' ? showBluff(s.bluff) : null,
      tale: t && { options: t.at === 0 ? [t.truth!, t.lie!] : [t.lie!, t.truth!], truth: end ? t.at : null, pickers: end ? ([0, 1].map((x) => Object.keys(s.picks).filter((id) => s.picks[id] === x)) as [string[], string[]]) : null, number: s.at + 1, of: s.tales.length },
      gained: all || end ? s.gained : {},
      progress: { label: s.phase === 'about' ? 'About you' : s.round > s.each ? 'Last round' : \`Round \${s.round}\`, text: item || t ? \`\${s.at + 1} of \${list.length}\` : '', value: s.phase === 'about' ? 0 : (s.round - 1 + Math.max(0, s.at) / Math.max(1, list.length)) / total },
    }
  },
  mine(s, id): Private {
    const n = s.answered[id] ?? 0
    const item = s.phase === 'lie' || s.phase === 'pick' || s.phase === 'reveal' ? now(s) : null
    const subject = item?.about === id || ((s.phase === 'judge' || s.phase === 'bones') && tale(s).by === id)
    const t = s.phase === 'tales' ? s.tales.find((x) => x.by === id) : null
    return {
      about: s.phase === 'about' && n < s.each ? { prompts: s.offers[id]!.slice(n * OFFER, (n + 1) * OFFER).map((i) => PROMPTS[i]!.me), number: n + 1, of: s.each } : null,
      subject, truth: subject && item ? item.truth : null, help: s.phase === 'lie' ? (s.help[id] ?? null) : null, own: ownOption(s.bluff, id),
      likes: Object.entries(s.bluff.likes).filter(([, who]) => who.includes(id)).map(([i]) => Number(i)), tale: t ? (t.truth ? 'lie' : 'truth') : null,
    }
  },
  suggest(s, id, rng) {
    const any = <T>(l: readonly T[]) => l[Math.floor(rng.next() * l.length)]!
    if (s.phase === 'about') { const prompt = Math.floor(rng.next() * OFFER); return { type: 'about', prompt, text: any(PROMPTS[s.offers[id]![s.answered[id]! * OFFER + prompt]!]!.lies) } }
    if (s.phase === 'lie') return { type: 'lie', text: any(PROMPTS[now(s).prompt]!.lies) }
    if (s.phase === 'tales') { const t = s.tales.find((x) => x.by === id)!; return { type: 'tale', text: any(TALES)[t.truth ? 1 : 0] } }
    return null
  },
  result: (s) => ({ ...ranking(s), stats: bestLiked(s, s.likes) }),
})
`;export{e as default};