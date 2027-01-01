var e=`import { z } from 'zod'
import type { GameResult } from '../../../shared/game'
import { randomInt, shuffle } from '../../../shared/rng'
import { DOODLES, drawingSchema, type Drawing } from '../../party/drawing'
import { dice, finish, goto, partyGame, paceField, paceSchema, type PartyPublic, type PartyState, type Say, type Shown } from '../../party/engine'
import { line } from '../../party/text'
import { IDEAS, SLOGANS } from './ideas'

export const MAX_SLOGAN = 40
const MAX_SLOGANS = 15
const DEALT_DRAWINGS = 3
const DEALT_SLOGANS = 4
export const CUTS = ['T-shirt', 'Hoodie', 'Tank top'] as const
/** Most taps that count for one player in the tapping final. */
export const MAX_TAPS = 160
export const CLOTHS = ['#f3efe4', '#262b33', '#c8403a', '#2f6fb0', '#f0b429', '#3b8f5a', '#7a4fa3', '#e98fb0'] as const
/** Pens for every cloth, all easy to see on it. The last two come out with the bigger wardrobe. */
export const BASIC_PENS = 4
export const PENS: Record<number, readonly string[]> = {
  0: ['#1f1b16', '#c8403a', '#2f6fb0', '#e0921c', '#3b8f5a', '#a44fc0'], 1: ['#ffffff', '#ffd23f', '#ff7a6b', '#6fd3ff', '#7ce08a', '#ff9be0'], 2: ['#ffffff', '#1f1b16', '#ffd23f', '#ffc7c0', '#8fe3ff', '#5a1410'], 3: ['#ffffff', '#0f1c2c', '#ffd23f', '#a8e6ff', '#ff9a8a', '#b9f27c'],
  4: ['#1f1b16', '#c8322b', '#ffffff', '#245a9c', '#2c7a45', '#8a3fa0'], 5: ['#ffffff', '#12261a', '#ffd23f', '#b6f2c4', '#ff9a8a', '#8fe3ff'], 6: ['#ffffff', '#1d0f2b', '#ffd23f', '#ffb3d9', '#8ff0c0', '#ff9a5a'], 7: ['#2b1420', '#ffffff', '#b01e55', '#28528a', '#1f6b45', '#fff27a'],
}

export const config = z.strictObject({ drawings: z.number().int().min(2).max(3), wardrobe: z.boolean(), rework: z.boolean(), tapping: z.boolean(), pace: paceSchema })
export type Config = z.infer<typeof config>
type Phase = 'draw' | 'slogans' | 'make' | 'duel' | 'tap' | 'result' | 'champion'
interface Art { by: string; cloth: number; drawing: Drawing; used: boolean }
interface Slogan { by: string | null; text: string; used: boolean }
export interface Shirt { by: string; art: number; slogan: number; /** Which of CUTS. */ cut: number; wins: number }
export interface State extends PartyState<Config, Phase> {
  /** 1, 2, and 3 for the final. */
  round: number
  art: Art[]
  slogans: Slogan[]
  /** Secret until the shirts are shown. */
  hands: Record<string, { art: number[]; slogans: number[] }>
  shirts: Shirt[]
  /** The two shirts being compared, as numbers in \`shirts\`. The first is the one that stays on. */
  pair: [number, number]
  next: number
  /** First shirt of the round in \`shirts\`. */
  from: number
  votes: Record<string, number>
  /** Taps in the final: for which of the two, and how many. */
  taps: Record<string, [number, number]>
  champions: number[]
  winners: string[]
}
const n = z.number().int().min(0).max(400)
export const action = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('draw'), cloth: z.number().int().min(0).max(CLOTHS.length - 1), drawing: drawingSchema }),
  z.strictObject({ type: z.literal('slogan'), text: line(MAX_SLOGAN) }),
  z.strictObject({ type: z.literal('enough') }),
  z.strictObject({ type: z.literal('make'), art: n, slogan: n, cut: z.number().int().min(0).max(CUTS.length - 1).optional(), extra: drawingSchema.optional() }),
  z.strictObject({ type: z.literal('vote'), side: z.number().int().min(0).max(1) }),
  z.strictObject({ type: z.literal('tap'), side: z.number().int().min(0).max(1), n: z.number().int().min(1).max(20) }),
])
export type Action = z.infer<typeof action>
export interface ShownShirt { cut: number; cloth: number; drawing: Drawing; text: string; by: string | null; artist: string | null; writer: string | null; wins: number }
export interface Public extends PartyPublic<Phase> {
  config: Config
  round: number
  drawn: Record<string, number>
  pair: [ShownShirt, ShownShirt] | null
  /** Voters for each side, once the votes are in. */
  votes: [string[], string[]] | null
  /** Taps for each side in the tapping final. */
  taps: [number, number] | null
  winner: number | null
  champion: ShownShirt | null
  left: number
}
export interface Private { drawn: number; idea: string; slogans: string[]; art: { n: number; cloth: number; drawing: Drawing }[]; words: { n: number; text: string }[] }

const mineOf = (s: State, id: string) => s.art.filter((a) => a.by === id).length
const show = (s: State, i: number, open: boolean): ShownShirt => {
  const t = s.shirts[i]!
  const [a, w] = [s.art[t.art]!, s.slogans[t.slogan]!]
  return { cut: t.cut, cloth: a.cloth, drawing: a.drawing, text: w.text, by: open ? t.by : null, artist: open ? a.by || null : null, writer: open ? w.by : null, wins: t.wins }
}

/** Gives everybody drawings and slogans, by other people wherever that is possible. */
function deal(s: State) {
  const rng = dice(s)
  const fill = shuffle(rng, SLOGANS).filter((t) => !s.slogans.some((x) => x.text === t))
  while (s.slogans.filter((x) => !x.used).length < s.order.length * DEALT_SLOGANS && fill.length) s.slogans.push({ by: null, text: fill.pop()!, used: false })
  while (s.art.filter((x) => !x.used).length < s.order.length * 2) s.art.push({ by: '', cloth: randomInt(rng, 0, CLOTHS.length - 1), drawing: DOODLES[randomInt(rng, 0, DOODLES.length - 1)]!, used: false })
  const pile = (list: { by: string | null; used: boolean }[], each: number): Record<string, number[]> => {
    const free = shuffle(rng, list.flatMap((x, i) => (x.used ? [] : [i])))
    const out: Record<string, number[]> = Object.fromEntries(s.order.map((id) => [id, []]))
    for (let k = 0; k < each; k++) for (const id of s.order) {
      const at = free.findIndex((i) => list[i]!.by !== id)
      const [card] = free.splice(at < 0 ? 0 : at, 1)
      if (card !== undefined) out[id]!.push(card)
    }
    return out
  }
  const [art, words] = [pile(s.art, DEALT_DRAWINGS), pile(s.slogans, DEALT_SLOGANS)]
  s.hands = Object.fromEntries(s.order.map((id) => [id, { art: art[id]!, slogans: words[id]! }]))
}
function startDuels(s: State) {
  s.pair = [s.from, s.from + 1]
  s.next = s.from + 2
  s.votes = {}
  goto(s, 'duel')
}
function crown(s: State, shirt: number, say: Say) {
  s.champions.push(shirt)
  const by = s.shirts[shirt]!.by
  say('crown', \`\${s.names[by]}’s shirt wins round \${s.round}\`, by)
  goto(s, 'champion')
}
const share = (s: State): [string[], string[]] => [0, 1].map((side) => Object.keys(s.votes).filter((v) => s.votes[v] === side)) as [string[], string[]]
const tapped = (s: State): [number, number] => [0, 1].map((side) => s.order.reduce((sum, id) => sum + (s.taps[id]?.[side] ?? 0), 0)) as [number, number]
/** What decides the pair: votes, or taps in a tapping final. */
const tally = (s: State): [number, number] => (s.round === 3 && s.config.tapping ? tapped(s) : (share(s).map((x) => x.length) as [number, number]))
const ahead = (s: State): 0 | 1 => (tally(s)[1] > tally(s)[0] ? 1 : 0)
function settle(s: State, say: Say) {
  const best = s.pair[ahead(s)]
  const [a, b] = tally(s)
  s.shirts[best]!.wins++
  say(a === b ? 'miss' : 'capture', a === b ? (s.round === 3 && s.config.tapping ? 'The taps are level' : 'The votes are level') : \`“\${s.slogans[s.shirts[best]!.slogan]!.text}” wins \${Math.max(a, b)} to \${Math.min(a, b)}\`)
  goto(s, 'result')
}

export const engine = partyGame<Config, State, Action>({
  id: 'print-shop-brawl',
  version: '1.1.0',
  title: 'Print Shop Brawl',
  tagline: 'Your drawing. Their slogan. One shirt left standing.',
  description: 'Draw pictures, scribble slogans, then make a shirt out of what other people came up with. The shirts fight it out two at a time until one is champion.',
  solarSystem: 'Drawing Games',
  minPlayers: 3,
  maxPlayers: 8,
  estimatedDuration: [20, 35],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Drawing', 'Writing', 'Voting'],
  tags: ['party', 'drawing', 'funny'],
  components: [\`\${CLOTHS.length} colours of shirt\`, \`\${IDEAS.length} drawing ideas\`],
  objective: 'Make the shirt that beats all the others.',
  credits: 'Plays by the rules of Tee K.O., with the garments, reworked drawings and tapping final of Tee K.O. 2 as settings. Unofficial, not connected with its publisher. Ideas, slogans and artwork made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: 'Have your shirt win the final.' },
    { title: 'Drawing', body: \`Everybody makes \${c.drawings} drawings of anything they like. Pick the colour of the shirt first.\` },
    { title: 'Slogans', body: 'Write as many slogans as you can before the time runs out.' },
    { title: 'Making a shirt', body: 'The drawings and slogans are shuffled and dealt to other players. Put one drawing and one slogan together.' + (c.wardrobe ? ' Print it on a T-shirt, a hoodie or a tank top.' : '') + (c.rework ? ' In round 2 you can add to the drawing before you print it.' : '') },
    { title: 'The brawl', body: 'Two shirts meet at a time and everybody votes. The one with more votes stays on to meet the next. If the votes are level, the shirt that was already on stays.' },
    { title: 'Two rounds and a final', body: 'Make a new shirt for round 2 from drawings and slogans that have not been used. Then the two round winners meet in the final.' + (c.tapping ? ' There is no vote in the final: everybody taps as fast as they can for the shirt they want to win.' : '') },
    { title: 'Winning', body: 'There are no points. Whoever made the shirt that wins the final wins the game. If the final is level, both makers win.' },
  ],
  defaults: { drawings: 3, wardrobe: false, rework: false, tapping: false, pace: 'normal' },
  config,
  fields: [{ key: 'drawings', type: 'integer', label: 'Drawings each', help: 'More drawings give everybody more to choose from.', min: 2, max: 3 },
    { key: 'wardrobe', type: 'boolean', label: 'Bigger wardrobe', help: 'Hoodies and tank tops as well as T-shirts, and two more pens.' },
    { key: 'rework', type: 'boolean', label: 'Rework drawings', help: 'In round 2 you can add to the drawing you were dealt.' },
    { key: 'tapping', type: 'boolean', label: 'Tapping final', help: 'The final is won by tapping the fastest, not by votes.' },
    paceField,
  ],
  artwork: { skin: 'print-shop-brawl', planet: 'banded', landscape: 'mesas', primary: '#E4572E', secondary: '#17A398', accent: '#FFC914', sky: '#1F2A36', ground: '#33302B' },
  action,

  begin: (base) => ({ ...base, phase: 'draw', round: 1, art: [], slogans: [], hands: {}, shirts: [], pair: [0, 1], next: 0, from: 0, votes: {}, taps: {}, champions: [], winners: [] }),
  phases: {
    draw: {
      ms: (s) => s.config.drawings * 60_000,
      who: (s) => s.order,
      legal: () => [{ type: 'enough' }],
      check: (_s, _id, a) => (a.type === 'draw' || a.type === 'enough' ? null : 'Draw something first.'),
      take(s, id, a, say) {
        if (a.type === 'draw') s.art.push({ by: id, cloth: a.cloth, drawing: a.drawing, used: false })
        if (a.type === 'draw' && mineOf(s, id) < s.config.drawings) return true
        say('place', \`\${s.names[id]} has put the pens down\`, id)
      },
      next: (s) => goto(s, 'slogans'),
    },
    slogans: {
      ms: 75_000,
      who: (s) => s.order,
      legal: () => [{ type: 'enough' }],
      check: (s, id, a) => (a.type === 'enough' ? null : a.type !== 'slogan' ? 'Write a slogan.' : s.slogans.some((x) => x.by === id && x.text.toLowerCase() === a.text.toLowerCase()) ? 'You already wrote that one.' : null),
      take(s, id, a, say) {
        if (a.type === 'slogan') s.slogans.push({ by: id, text: a.text, used: false })
        if (a.type === 'slogan' && s.slogans.filter((x) => x.by === id).length < MAX_SLOGANS) return true
        say('place', \`\${s.names[id]} is out of slogans\`, id)
      },
      next(s) { deal(s); goto(s, 'make') },
    },
    make: {
      ms: 60_000,
      who: (s) => s.order,
      legal: (s, id) => s.hands[id]!.art.flatMap((art) => s.hands[id]!.slogans.map((slogan): Action => ({ type: 'make', art, slogan }))),
      check: (s, id, a) => (a.type !== 'make' ? 'Put a shirt together first.' : s.hands[id]!.art.includes(a.art) && s.hands[id]!.slogans.includes(a.slogan) ? null : 'You do not have that one.'),
      take(s, id, a, say) { if (a.type === 'make') {
        let art = a.art
        // A reworked drawing is a new one, still credited to the first artist. The dealt one is used up too.
        if (a.extra && s.config.rework && s.round === 2) { const old = s.art[art]!; old.used = true; art = s.art.push({ ...old, drawing: [...old.drawing, ...a.extra], used: true }) - 1 }
        s.shirts.push({ by: id, art, slogan: a.slogan, cut: s.config.wardrobe ? (a.cut ?? 0) : 0, wins: 0 }); say('place', \`\${s.names[id]} has a shirt on the press\`, id) } },
      next(s) {
        // Nobody misses the brawl: the press puts something together for anyone who ran out of time.
        for (const id of s.order) if (!s.shirts.slice(s.from).some((t) => t.by === id)) s.shirts.push({ by: id, art: s.hands[id]!.art[0]!, slogan: s.hands[id]!.slogans[0]!, cut: 0, wins: 0 })
        s.shirts = [...s.shirts.slice(0, s.from), ...shuffle(dice(s), s.shirts.slice(s.from))]
        for (const t of s.shirts.slice(s.from)) { s.art[t.art]!.used = true; s.slogans[t.slogan]!.used = true }
        startDuels(s)
      },
    },
    duel: {
      ms: 20_000,
      who: (s) => s.order,
      legal: () => [{ type: 'vote', side: 0 }, { type: 'vote', side: 1 }],
      check: (_s, _id, a) => (a.type === 'vote' ? null : 'Vote for one of the two shirts.'),
      take(s, id, a, say) { if (a.type === 'vote') { s.votes[id] = a.side; say('move', \`\${s.names[id]} has voted\`, id) } },
      next: settle,
    },
    // Nobody's turn, so the clock always runs, even with timers off.
    tap: { ms: 12_000, free: ['tap'], check: (_s, _id, a) => (a.type === 'tap' ? null : 'Tap for one of the two.'), take(s, id, a) { if (a.type === 'tap') { const t = (s.taps[id] ??= [0, 0]); t[a.side as 0 | 1] += Math.min(a.n, MAX_TAPS - t[0] - t[1]) } }, next: settle },
    result: {
      ms: 6500,
      next(s, say) {
        const best = s.pair[ahead(s)]
        if (s.round === 3) {
          const level = tally(s)[0] === tally(s)[1]
          s.winners = [...new Set(level ? s.pair.map((i) => s.shirts[i]!.by) : [s.shirts[best]!.by])].filter((id) => s.order.includes(id))
          if (!s.winners.length) s.winners = [s.order[0]!]
          return finish(s, level ? 'The final ended level' : \`“\${s.slogans[s.shirts[best]!.slogan]!.text}” is the last shirt standing\`)
        }
        s.votes = {}
        if (s.next >= s.shirts.length) return crown(s, best, say)
        s.pair = [best, s.next++]
        goto(s, 'duel')
      },
    },
    champion: {
      ms: 7000,
      next(s, say) {
        s.round++
        if (s.round === 3) { s.pair = [s.champions[0]!, s.champions[1]!]; s.votes = {}; say('start', 'The final!'); return goto(s, s.config.tapping ? 'tap' : 'duel') }
        s.from = s.shirts.length
        deal(s)
        say('start', 'Round 2: make another shirt')
        goto(s, 'make')
      },
    },
  },
  show: (s): Shown<Public> => {
    const on = s.phase === 'duel' || s.phase === 'tap' || s.phase === 'result'
    const end = s.phase === 'result'
    const [a, b, c] = [s.config.drawings, s.shirts.length - s.from, s.next - s.from]
    return {
      config: s.config, round: s.round, drawn: s.phase === 'draw' ? Object.fromEntries(s.order.map((id) => [id, Math.min(a, mineOf(s, id))])) : s.phase === 'slogans' ? Object.fromEntries(s.order.map((id) => [id, s.slogans.filter((x) => x.by === id).length])) : {},
      pair: on ? [show(s, s.pair[0], end), show(s, s.pair[1], end)] : null, votes: end ? share(s) : null, taps: s.phase === 'tap' || (end && s.round === 3 && s.config.tapping) ? tapped(s) : null, winner: end ? ahead(s) : null,
      champion: s.phase === 'champion' ? show(s, s.champions.at(-1)!, true) : null, left: s.round === 3 ? 0 : s.shirts.length - s.next,
      progress: { label: s.round === 3 ? 'The final' : \`Round \${s.round}\`, text: s.phase === 'draw' ? 'Drawing' : s.phase === 'slogans' ? 'Slogans' : s.phase === 'make' ? 'Printing' : on && s.round < 3 ? \`Fight \${c - 1} of \${b - 1}\` : '', value: s.round === 3 ? 0.95 : (s.round - 1) * 0.55 + (s.phase === 'draw' ? 0.02 : s.phase === 'slogans' ? 0.15 : s.phase === 'make' ? 0.22 : 0.25 + (0.25 * (c - 1)) / b) },
    }
  },
  mine: (s, id): Private => ({
    drawn: mineOf(s, id), idea: IDEAS[(s.order.indexOf(id) * 7 + mineOf(s, id) * 11 + (id.length ? id.charCodeAt(0) : 0)) % IDEAS.length]!,
    slogans: s.phase === 'slogans' ? s.slogans.filter((x) => x.by === id).map((x) => x.text) : [],
    art: s.phase === 'make' ? (s.hands[id]?.art ?? []).map((i) => ({ n: i, cloth: s.art[i]!.cloth, drawing: s.art[i]!.drawing })) : [],
    words: s.phase === 'make' ? (s.hands[id]?.slogans ?? []).map((i) => ({ n: i, text: s.slogans[i]!.text })) : [],
  }),
  unit: () => '',
  suggest(s, id, rng) {
    if (s.phase === 'draw') return { type: 'draw', cloth: randomInt(rng, 0, CLOTHS.length - 1), drawing: DOODLES[randomInt(rng, 0, DOODLES.length - 1)]! }
    if (s.phase === 'slogans') { const text = SLOGANS[randomInt(rng, 0, SLOGANS.length - 1)]!; return s.slogans.filter((x) => x.by === id).length < 3 && !s.slogans.some((x) => x.text === text) ? { type: 'slogan', text } : { type: 'enough' } }
    if (s.phase === 'make' && s.config.wardrobe) { const h = s.hands[id]!; return { type: 'make', art: h.art[0]!, slogan: h.slogans[0]!, cut: randomInt(rng, 0, CUTS.length - 1) } }
    return null
  },
  result(s): GameResult {
    const wins = (id: string) => s.shirts.filter((t) => t.by === id).reduce((sum, t) => sum + t.wins, 0)
    const winners = s.winners.length ? s.winners : s.order.filter((id) => wins(id) === Math.max(...s.order.map(wins)))
    const inFinal = s.champions.map((i) => s.shirts[i]!.by)
    const level = (id: string) => (winners.includes(id) ? 0 : 1000 - wins(id) - (s.winners.length && inFinal.includes(id) ? 500 : 0))
    const best = [...s.shirts].sort((a, b) => b.wins - a.wins)[0]
    return {
      outcome: 'win', winnerIds: winners, reason: s.over!,
      ranking: s.order.map((playerId) => ({ playerId, score: null, detail: \`\${wins(playerId)} \${wins(playerId) === 1 ? 'fight' : 'fights'} won\`, rank: 1 + s.order.filter((o) => level(o) < level(playerId)).length })).sort((a, b) => a.rank - b.rank),
      stats: best && best.wins ? [{ label: 'Most fights won by one shirt', value: \`\${best.wins}\` }] : [],
    }
  },
})
`;export{e as default};