var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle, type Rng } from '../../../shared/rng'
import { judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { around, COLOURS, corners, DECKS, describe, DIRS, edge, go, IMPROVEMENT, IMPROVEMENTS, OBJECTIVES, PLOTS, POND, turned, xy, type Colour, type Deck, type Improvement, type Key, type Objective } from './garden'

export const config = z.strictObject({ weather: z.boolean(), fresh: z.boolean(), length: z.enum(['short', 'full']) })
export type Config = z.infer<typeof config>
export const WEATHER = ['sun', 'rain', 'wind', 'storm', 'clouds'] as const
export type Weather = (typeof WEATHER)[number]
export const SKY: Record<Weather, { name: string; does: string }> = {
  sun: { name: 'Sun', does: 'A third action, different from the other two' }, rain: { name: 'Rain', does: 'One bamboo grows on an irrigated plot' }, wind: { name: 'Wind', does: 'Both actions may be the same' },
  storm: { name: 'Storm', does: 'The panda flees to any plot and eats' }, clouds: { name: 'Clouds', does: 'Take an Improvement chip' },
}
export const DO = ['plots', 'irrigation', 'gardener', 'panda', 'objective'] as const
export type Do = (typeof DO)[number]
export const TALL = 4
export const HAND = 5
export const CHANNELS = 20
/** With all plots laid, this many rounds without an objective end a game that is stuck. */
export const STUCK = 10
export interface Plot { colour: Colour; built: Improvement | null; chip: boolean; height: number; /** Has been irrigated before. */ wet: boolean }
export interface State extends Seats {
  config: Config
  garden: Record<Key, Plot>
  channels: string[]
  gardener: Key
  panda: Key
  /** Plots face down, top first. */
  pile: number[]
  decks: Record<Deck, number[]>
  chips: Record<Improvement, number>
  /** Irrigation channels in the common reserve. */
  water: number
  hands: Record<string, number[]>
  done: Record<string, number[]>
  stock: Record<string, { water: number; chips: Improvement[]; eaten: Record<Colour, number> }>
  turn: string
  round: number
  starter: string
  phase: 'weather' | 'choose' | 'rain' | 'storm' | 'chip' | 'act' | 'pick' | 'top' | 'done'
  sky: Weather | null
  left: number
  used: Do[]
  drawn: number[]
  emperor: string | null
  last: { playerId: string; type: string; at?: Key; from?: Key; grew: Key[]; card?: number; n: number } | null
  turns: number
  /** Turns in a row in which nobody completed an objective. */
  quiet: number
}
export type Action =
  | { type: 'roll' } | { type: 'weather'; sky: Weather } | { type: 'rain'; at: Key } | { type: 'storm'; at: Key } | { type: 'chip'; kind: Improvement } | { type: 'skip' }
  | { type: 'plots' } | { type: 'lay'; plot: number; at: Key } | { type: 'top'; plot: number } | { type: 'irrigation' } | { type: 'gardener'; to: Key } | { type: 'panda'; to: Key } | { type: 'objective'; deck: Deck }
  | { type: 'channel'; edge: string } | { type: 'improve'; kind: Improvement; at: Key } | { type: 'claim'; card: number } | { type: 'end' }
export interface Public extends PanelInfo { config: Config; garden: State['garden']; dry: Key[]; channels: string[]; gardener: Key; panda: Key; pile: number; decks: Record<Deck, number>; chips: State['chips']; water: number; hands: Record<string, Record<Deck, number>>; done: State['done']; stock: State['stock']; points: Record<string, number>; goal: number; turn: string; round: number; phase: State['phase']; sky: Weather | null; left: number; used: Do[]; emperor: string | null; last: State['last']; turns: number }
export interface Private { hand: number[]; ready: number[]; drawn: number[] }

type Land = Pick<State, 'garden' | 'channels'>
export const irrigated = (s: Land, k: Key) => { const p = s.garden[k]; return !!p && (p.built === 'watershed' || around(k).some((n) => n === POND || s.channels.includes(edge(k, n)))) }
/** Free places for a new plot: beside the pond, or beside two plots. */
export const room = (s: Land): Key[] => [...new Set([POND, ...Object.keys(s.garden)].flatMap(around))].filter((k) => k !== POND && !s.garden[k] && (around(k).includes(POND) || around(k).filter((n) => s.garden[n]).length >= 2))
/** Edges where a channel may go: between two plots, joined to a corner of the pond or to another channel. */
export function ditches(s: Land): string[] {
  const reached = new Set(s.channels.flatMap(corners))
  const all = new Set(Object.keys(s.garden).flatMap((k) => around(k).filter((n) => s.garden[n]).map((n) => edge(k, n))))
  return [...all].filter((e) => !s.channels.includes(e) && corners(e).some((c) => reached.has(c) || c.split(' ').includes(POND)))
}
/** Straight lines over plots without gaps. */
export const walks = (s: Land, from: Key): Key[] => DIRS.flatMap((_, d) => { const out: Key[] = []; for (let k = go(from, d); k === POND || s.garden[k]; k = go(k, d)) out.push(k); return out })
/** Bamboo grows by one section, or two with a Fertilizer, up to four. */
function grow(s: State, k: Key): boolean { const p = s.garden[k]; if (!p || p.height >= TALL || !irrigated(s, k)) return false; p.height = Math.min(TALL, p.height + (p.built === 'fertilizer' ? 2 : 1)); return true }
/** The first shoot comes when a plot gets water for the first time. */
const sprout = (s: State): Key[] => Object.keys(s.garden).filter((k) => { const p = s.garden[k]!; if (p.wet || !irrigated(s, k)) return false; p.wet = true; return grow(s, k) })
const improvable = (s: State) => Object.keys(s.garden).filter((k) => !s.garden[k]!.built && !s.garden[k]!.height)
export function met(s: Land, o: Objective, eaten: Record<Colour, number>): boolean {
  if (o.kind === 'panda') return COLOURS.every((c) => eaten[c] >= o.eat[c])
  if (o.kind === 'gardener') { const own = Object.values(s.garden).filter((p) => p.colour === o.colour); return 'group' in o ? own.filter((p) => p.height === 3).length >= o.group : own.some((p) => p.height === TALL && (p.built ?? 'none') === o.on) }
  return Object.keys(s.garden).some((k) => { const [q, r] = xy(k); return [0, 1, 2, 3, 4, 5].some((n) => { const cells = turned(o.shape, n); return cells.every(([a, b], i) => { const at = \`\${q + a},\${r + b}\`; return s.garden[at]?.colour === o.colours[i < cells.length / 2 ? 0 : o.colours.length - 1] && irrigated(s, at) }) }) })
}
const claims = (s: State, id: string) => s.hands[id]!.filter((c) => met(s, OBJECTIVES[c]!, s.stock[id]!.eaten))
export const goalOf = (c: Config, n: number) => (n === 2 ? 9 : n === 3 ? 8 : 7) - (c.length === 'short' ? 4 : 0)
const points = (s: State, id: string) => s.done[id]!.reduce((n, c) => n + OBJECTIVES[c]!.points, 0) + (s.emperor === id ? 2 : 0)
const pandaPoints = (s: State, id: string) => s.done[id]!.reduce((n, c) => n + (OBJECTIVES[c]!.kind === 'panda' ? OBJECTIVES[c]!.points : 0), 0)
/** The five actions, as far as they are open now. */
function actions(s: State, id: string): Action[] {
  const open = (d: Do) => s.left > 0 && (s.sky === 'wind' || !s.used.includes(d))
  return [
    ...(open('plots') && s.pile.length ? [{ type: 'plots' } as const] : []), ...(open('irrigation') && s.water ? [{ type: 'irrigation' } as const] : []),
    ...(open('gardener') ? walks(s, s.gardener).map((to): Action => ({ type: 'gardener', to })) : []), ...(open('panda') ? walks(s, s.panda).map((to): Action => ({ type: 'panda', to })) : []),
    ...(open('objective') && s.hands[id]!.length < HAND ? DECKS.filter((d) => s.decks[d.kind].length).map((d): Action => ({ type: 'objective', deck: d.kind })) : []),
  ]
}
/** Things that do not count as an action. */
function extras(s: State, id: string): Action[] {
  const mine = s.stock[id]!
  return [
    ...claims(s, id).map((card): Action => ({ type: 'claim', card })), ...(mine.water ? ditches(s).map((e): Action => ({ type: 'channel', edge: e })) : []),
    ...(mine.chips.length ? improvable(s).flatMap((at) => [...new Set(mine.chips)].map((kind): Action => ({ type: 'improve', kind, at }))) : []),
  ]
}
const rainy = (s: State) => Object.keys(s.garden).filter((k) => irrigated(s, k) && s.garden[k]!.height < TALL)
type Say = (kind: string, text: string, id?: string) => void
function begin(s: State) { s.sky = null; s.left = 2; s.used = []; s.drawn = []; s.phase = s.config.weather && s.round > 1 ? 'weather' : 'act' }
function blow(s: State, sky: Weather) {
  s.sky = sky
  s.phase = 'act'
  if (sky === 'sun') s.left = 3
  if (sky === 'rain' && rainy(s).length) s.phase = 'rain'
  if (sky === 'storm' && Object.keys(s.garden).some((k) => k !== s.panda)) s.phase = 'storm'
  if (sky === 'clouds') s.phase = 'chip'
}
function nibble(s: State, id: string, say: Say) {
  const p = s.garden[s.panda]
  if (!p?.height || p.built === 'enclosure') return
  p.height--
  s.stock[id]!.eaten[p.colour]++
  say('take', \`The panda eats \${p.colour} bamboo\`, id)
}

export const engine: GameDefinition<State, Action, Config> = {
  id: 'bamboo-for-breakfast',
  version: '1.0.0',
  title: 'Bamboo for Breakfast',
  tagline: 'You plant it, the panda eats it. Plays by the rules of Takenoko.',
  description: 'Lay out a garden for the Emperor, bring water to it and let the gardener do his work. Then the panda comes by. Your secret objectives say whether that is good news.',
  galaxy: 'The Classics',
  solarSystem: 'Tile Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [35, 50],
  difficulty: 'medium',
  ageGuidance: '8+',
  mechanics: ['Tile laying', 'Secret objectives', 'Strategy'],
  tags: ['family', 'beautiful', 'gentle'],
  components: ['Pond and 27 plots', 'Bamboo in three colors', '20 irrigation channels', '9 Improvement chips', '46 cards', 'Weather die', 'A panda and a gardener'],
  objective: 'Score the most points with your completed objectives.',
  credits: 'Original edition with its own art and wording. Plays by the rules of Takenoko. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'Complete objectives for points. Everybody starts with one of each kind: Plots, Gardener and Panda. Yours are secret until you complete them.' },
    { title: 'Your turn', body: \`\${c.weather ? 'From the second round on, roll the Weather die first. ' : ''}Then take two different actions of the five.\` },
    { title: 'Plots', body: 'Draw three plots, lay one and put the others back on top. A plot has to touch the pond or two other plots.' },
    { title: 'Irrigation channel', body: 'Take one. Lay it now or later on the edge between two plots, starting at a corner of the pond and going on from there. A plot is irrigated beside the pond, beside a channel or with a Watershed. The first time, one bamboo section grows on it.' },
    { title: 'Gardener', body: 'Move him in a straight line. Bamboo grows where he stops and on adjacent plots of the same color, if they are irrigated. Four sections is the maximum.' },
    { title: 'Panda', body: 'Move it in a straight line. It eats one section where it stops, and you keep that.' },
    { title: 'Objective', body: 'Draw a card of the kind you like. You may hold five.' },
    { title: 'Improvements', body: \`\${IMPROVEMENTS.map((i) => \`\${IMPROVEMENT[i].name}: \${IMPROVEMENT[i].does}\`).join(' ')} One for each plot, and only while no bamboo stands on it.\` },
    ...(c.weather ? [{ title: 'Weather', body: \`\${WEATHER.map((w) => \`\${SKY[w].name}: \${SKY[w].does}.\`).join(' ')} With the question mark you choose.\` }] : []),
    { title: 'At any time in your turn', body: 'Lay channels, use Improvement chips and complete objectives. None of these is an action.' },
    { title: 'The end', body: \`The first to complete \${[2, 3, 4].map((n) => goalOf(c, n)).join(', ')} objectives with 2, 3 or 4 players gets the Emperor card, worth 2 points. All others take one more turn. If you are tied, the points on Panda cards decide. If all plots are laid and nobody completes anything for \${STUCK} rounds, the game ends as well.\` },
  ],
  defaultConfiguration: { weather: true, fresh: false, length: 'full' },
  configurationSchema: config,
  configurationFields: [
    { key: 'weather', type: 'boolean', label: 'Weather die', help: 'You may leave it out in your first game.' },
    { key: 'fresh', type: 'boolean', label: 'Advanced rule', help: 'An objective that is already complete when you draw it is discarded, and you draw another.' },
    { key: 'length', type: 'choice', label: 'Length', help: 'The original needs 9, 8 or 7 objectives with 2, 3 or 4 players.', options: [{ value: 'full', label: 'Full game' }, { value: 'short', label: 'Short: four objectives fewer' }] },
  ],
  artwork: { skin: 'bamboo-for-breakfast', planet: 'forest', landscape: 'peaks', primary: '#C8452F', secondary: '#16283F', accent: '#F3E7CC', sky: '#7FA8A3', ground: '#0F1B2B' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const each = <T>(f: () => T) => Object.fromEntries(seats.order.map((id) => [id, f()]))
    const deck = (kind: Deck) => shuffle(rng, OBJECTIVES.flatMap((o, i) => (o.kind === kind ? [i] : [])))
    const decks = { plot: deck('plot'), gardener: deck('gardener'), panda: deck('panda') }
    const starter = seats.order[randomInt(rng, 0, seats.order.length - 1)]!
    const s: State = {
      ...seats, config, garden: {}, channels: [], gardener: POND, panda: POND, pile: shuffle(rng, PLOTS.map((_, i) => i)), decks, chips: { enclosure: 3, fertilizer: 3, watershed: 3 }, water: CHANNELS, hands: each(() => DECKS.map((d) => decks[d.kind].shift()!)), done: each(() => []),
      stock: each(() => ({ water: 0, chips: [], eaten: { green: 0, yellow: 0, pink: 0 } })), turn: starter, starter, round: 1, phase: 'act', sky: null, left: 2, used: [], drawn: [], emperor: null, last: null, turns: 0, quiet: 0,
    }
    begin(s)
    return s
  },
  getActivePlayers: (s) => (s.phase === 'done' ? [] : [s.turn]),
  getLegalActions(s, id) {
    if (s.phase === 'done' || s.turn !== id) return []
    switch (s.phase) {
      case 'weather': return [{ type: 'roll' }]
      case 'choose': return WEATHER.filter((w) => w !== 'clouds' || IMPROVEMENTS.some((i) => s.chips[i])).map((sky) => ({ type: 'weather', sky }))
      case 'rain': return [...rainy(s).map((at): Action => ({ type: 'rain', at })), { type: 'skip' }]
      case 'storm': return Object.keys(s.garden).filter((k) => k !== s.panda).map((at) => ({ type: 'storm', at }))
      case 'chip': return IMPROVEMENTS.filter((i) => s.chips[i]).map((kind) => ({ type: 'chip', kind }))
      case 'pick': return s.drawn.flatMap((plot) => room(s).map((at): Action => ({ type: 'lay', plot, at })))
      case 'top': return s.drawn.map((plot) => ({ type: 'top', plot }))
      default: { const main = actions(s, id); return [...main, ...extras(s, id), ...(main.length ? [] : [{ type: 'end' } as const])] }
    }
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => {
      if (s.phase !== 'act') return s.phase === 'pick' ? 'A plot has to touch the pond or two other plots.' : 'Finish this step first.'
      if (a.type === 'end') return 'You still have an action to take.'
      if (a.type === 'channel') return 'A channel runs between two plots, from a corner of the pond or from another channel.'
      if (a.type === 'improve') return 'Improvements only go on plots without bamboo and without another one.'
      if (a.type === 'claim') return 'That objective is not complete yet.'
      if (a.type === 'objective' && s.hands[id]!.length >= HAND) return 'You already hold five objectives.'
      if (typeof a.type === 'string' && !s.left) return 'You have used your actions.'
      if (DO.includes(a.type as Do) && s.used.includes(a.type as Do)) return 'Your two actions have to be different.'
      return a.type === 'gardener' || a.type === 'panda' ? 'Only in a straight line, without gaps.' : 'That is not possible now.'
    })
  },
  applyAction(prev, id, a, rng: Rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const say: Say = (kind, text, who) => events.push({ kind, text, ...(who ? { playerId: who } : {}) })
    const name = s.names[id]!, mine = s.stock[id]!
    const mark = (more: Partial<NonNullable<State['last']>> = {}) => { s.last = { playerId: id, type: a.type, grew: [], ...more, n: (s.last?.n ?? 0) + 1 } }
    const spend = (d: Do) => { s.used.push(d); s.left-- }
    switch (a.type) {
      case 'roll': {
        const face = randomInt(rng, 0, 5)
        mark()
        if (face === 5) { s.phase = 'choose'; say('roll', \`\${name} may choose the weather\`, id); break }
        const sky = WEATHER[face]!
        say('roll', \`\${name} rolls \${SKY[sky].name}\`, id)
        if (sky === 'clouds' && !IMPROVEMENTS.some((i) => s.chips[i])) { s.phase = 'choose'; break }
        blow(s, sky)
        break
      }
      case 'weather': mark(); say('claim', \`\${name} chooses \${SKY[a.sky].name}\`, id); blow(s, a.sky); break
      case 'rain': grow(s, a.at); mark({ at: a.at, grew: [a.at] }); s.phase = 'act'; say('place', 'Rain makes bamboo grow', id); break
      case 'skip': s.phase = 'act'; break
      case 'storm': mark({ from: s.panda, at: a.at }); s.panda = a.at; s.phase = 'act'; say('move', 'The storm scares the panda away', id); nibble(s, id, say); break
      case 'chip': s.chips[a.kind]--; mine.chips.push(a.kind); mark(); s.phase = 'act'; say('draw', \`\${name} takes \${a.kind === 'enclosure' ? 'an' : 'a'} \${IMPROVEMENT[a.kind].name}\`, id); break
      case 'plots': s.drawn = s.pile.splice(0, 3); spend('plots'); s.phase = 'pick'; mark(); say('draw', \`\${name} draws plots\`, id); break
      case 'lay': {
        const k = PLOTS[a.plot]!
        s.garden[a.at] = { colour: k.colour, built: k.built, chip: false, height: 0, wet: false }
        s.drawn = s.drawn.filter((x) => x !== a.plot)
        mark({ at: a.at, grew: sprout(s) })
        s.phase = s.drawn.length > 1 ? 'top' : 'act'
        if (s.drawn.length === 1) s.pile.unshift(s.drawn.pop()!)
        say('place', \`\${name} lays a \${k.colour} plot\`, id)
        break
      }
      case 'top': s.pile.unshift(a.plot, ...s.drawn.filter((x) => x !== a.plot)); s.drawn = []; s.phase = 'act'; break
      case 'irrigation': s.water--; mine.water++; spend('irrigation'); mark(); say('draw', \`\${name} takes an irrigation channel\`, id); break
      case 'gardener': {
        const from = s.gardener
        s.gardener = a.to
        const c = s.garden[a.to]?.colour
        const grew = c ? [a.to, ...around(a.to).filter((k) => s.garden[k]?.colour === c)].filter((k) => grow(s, k)) : []
        spend('gardener')
        mark({ from, at: a.to, grew })
        say('move', grew.length ? \`The gardener makes bamboo grow on \${plural(grew.length, 'plot')}\` : 'The gardener takes a walk', id)
        break
      }
      case 'panda': mark({ from: s.panda, at: a.to }); s.panda = a.to; spend('panda'); say('move', \`\${name} moves the panda\`, id); nibble(s, id, say); break
      case 'objective': {
        const card = s.decks[a.deck].shift()!
        mark()
        if (s.config.fresh && a.deck !== 'panda' && met(s, OBJECTIVES[card]!, mine.eaten)) { say('discard', \`\${name} discards “\${describe(OBJECTIVES[card]!)}” and draws again\`, id); break }
        s.hands[id]!.push(card)
        spend('objective')
        say('draw', \`\${name} draws an objective\`, id)
        break
      }
      case 'channel': s.channels.push(a.edge); mine.water--; mark({ grew: sprout(s) }); say('place', \`\${name} lays a channel\`, id); break
      case 'improve': { const p = s.garden[a.at]!; p.built = a.kind; p.chip = true; mine.chips.splice(mine.chips.indexOf(a.kind), 1); mark({ at: a.at, grew: sprout(s) }); say('place', \`\${name} adds \${a.kind === 'enclosure' ? 'an' : 'a'} \${IMPROVEMENT[a.kind].name}\`, id); break }
      case 'claim': {
        const o = OBJECTIVES[a.card]!
        s.hands[id] = s.hands[id]!.filter((c) => c !== a.card)
        s.done[id]!.push(a.card)
        s.quiet = -1
        if (o.kind === 'panda') for (const c of COLOURS) mine.eaten[c] -= o.eat[c]
        mark({ card: a.card })
        say('score', \`\${name} completes an objective for \${o.points} points\`, id)
        if (!s.emperor && s.done[id]!.length >= goalOf(s.config, s.order.length)) { s.emperor = id; say('round', \`\${name} gets the Emperor card. Everybody else has one more turn\`, id) }
        break
      }
      case 'end': s.left = 0; break
    }
    if (a.type === 'end' || (s.phase === 'act' && !actions(s, id).length && !extras(s, id).length)) {
      const next = nextAfter(s.order, id)
      s.turns++
      s.quiet++
      if (!s.emperor && !s.pile.length && s.quiet >= STUCK * s.order.length) { s.phase = 'done'; say('win', 'Nobody gets any further, so the Emperor comes now') }
      else if (s.emperor === next) { s.phase = 'done'; say('win', 'The Emperor inspects the garden') }
      else { if (next === s.starter) s.round++; s.turn = next; begin(s) }
    }
    return { state: s, events }
  },
  getPublicState: (s): Public => {
    const goal = goalOf(s.config, s.order.length), most = Math.max(...s.order.map((id) => s.done[id]!.length))
    return {
      config: s.config, order: s.order, garden: s.garden, dry: Object.keys(s.garden).filter((k) => !irrigated(s, k)), channels: s.channels, gardener: s.gardener, panda: s.panda, pile: s.pile.length, decks: { plot: s.decks.plot.length, gardener: s.decks.gardener.length, panda: s.decks.panda.length }, chips: s.chips, water: s.water,
      hands: Object.fromEntries(s.order.map((id) => [id, Object.fromEntries(DECKS.map((d) => [d.kind, s.hands[id]!.filter((c) => OBJECTIVES[c]!.kind === d.kind).length])) as Record<Deck, number>])), done: s.done, stock: s.stock, points: Object.fromEntries(s.order.map((id) => [id, points(s, id)])), goal, turn: s.turn, round: s.round, phase: s.phase, sky: s.sky, left: s.left, used: s.used, emperor: s.emperor, last: s.last, turns: s.turns,
      tally: Object.fromEntries(s.order.map((id) => [id, plural(points(s, id), 'point')])), progress: { label: 'Objectives', text: \`\${most} of \${goal}\`, value: Math.min(1, most / goal) },
    }
  },
  getPlayerState: (s, id): Private => ({ hand: s.hands[id] ?? [], ready: s.hands[id] ? claims(s, id) : [], drawn: s.turn === id ? s.drawn : [] }),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const key = (id: string) => points(s, id) + pandaPoints(s, id) / 1000
    const best = Math.max(...s.order.map(key))
    const winners = s.order.filter((id) => key(id) === best)
    const tie = s.order.filter((id) => points(s, id) === points(s, winners[0]!)).length > winners.length
    return {
      outcome: 'win', winnerIds: winners, reason: s.order.length < 2 ? 'The others left' : tie ? 'Tied on points, but ahead on Panda cards' : 'The Emperor is pleased',
      ranking: rankBy(s.order, key, (id) => \`\${plural(points(s, id), 'point')}, \${plural(s.done[id]!.length, 'objective')}\${s.emperor === id ? ' and the Emperor' : ''}\`).map((r) => ({ ...r, score: points(s, r.playerId) })),
      stats: [{ label: 'Rounds', value: String(s.round) }, { label: 'Plots', value: String(Object.keys(s.garden).length) }, { label: 'Bamboo standing', value: plural(Object.values(s.garden).reduce((n, p) => n + p.height, 0), 'section') }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (s.phase === 'done' || !s.order.includes(id)) return { state: s, events: [] }
    const next = nextAfter(s.order, id)
    for (const c of s.hands[id]!) s.decks[OBJECTIVES[c]!.kind].push(c)
    for (const c of s.stock[id]!.chips) s.chips[c]++
    s.water += s.stock[id]!.water
    s.pile.unshift(...(s.turn === id ? s.drawn : []))
    s.order = s.order.filter((x) => x !== id)
    if (s.last?.playerId === id) s.last = null
    if (s.starter === id) s.starter = next
    if (s.order.length < 2 || (s.emperor === id && s.turn === id) || (s.turn === id && s.emperor === next)) s.phase = 'done'
    else if (s.turn === id) { if (next === s.starter) s.round++; s.turn = next; begin(s) }
    // Without its owner, the Emperor card goes to whoever has the most objectives, and the last turns run on.
    if (s.emperor === id && s.phase !== 'done') s.emperor = s.order.reduce((x, y) => (s.done[y]!.length > s.done[x]!.length ? y : x))
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};