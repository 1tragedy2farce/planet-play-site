var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle } from '../../../shared/rng'
import { judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { havenAt, ISLAND, LAIRS, NEAR, SPACES } from './sea'

export const config = z.strictObject({ people: z.union([z.literal(10), z.literal(6)]) })
export type Config = z.infer<typeof config>
export type Terrain = 'beach' | 'forest' | 'mountain'
export type Beast = 'serpent' | 'shark' | 'whale'
export type Message = 'swim' | 'wind' | 'serpent-dive' | 'shark-dive' | 'whale-dive' | 'kill-shark' | 'harpoon'
export type Under = 'shark' | 'whale' | 'boat' | 'whirlpool' | 'volcano' | Message
export const ORDER: Terrain[] = ['beach', 'forest', 'mountain']
const many = <T,>(o: [T, number][]) => o.flatMap(([v, n]) => Array<T>(n).fill(v))
/** What is under the land pieces. The rule sheet names the kinds but not the numbers. */
export const UNDER: Record<Terrain, Under[]> = {
  beach: many<Under>([['shark', 3], ['whale', 3], ['boat', 1], ['swim', 3], ['wind', 2], ['serpent-dive', 1], ['shark-dive', 1], ['kill-shark', 1], ['harpoon', 1]]),
  forest: many<Under>([['shark', 3], ['whale', 2], ['boat', 3], ['whirlpool', 2], ['swim', 1], ['serpent-dive', 1], ['shark-dive', 1], ['whale-dive', 2], ['kill-shark', 1]]),
  mountain: many<Under>([['shark', 1], ['whirlpool', 4], ['volcano', 1], ['kill-shark', 1], ['harpoon', 1]]),
}
export const VALUES: Record<10 | 6, number[]> = { 10: [1, 1, 1, 2, 2, 3, 3, 4, 5, 6], 6: [1, 2, 3, 4, 5, 6] }
export const SUPPLY = { shark: 6, whale: 5, boat: 12 }
export const SEATS = 3
export const POINTS = 3
export const REACH: Record<Beast, number> = { serpent: 1, shark: 2, whale: 3 }
export const DIE: Beast[] = ['serpent', 'serpent', 'shark', 'shark', 'whale', 'whale']
export const MESSAGES: Record<Message, { title: string; text: string }> = {
  swim: { title: 'Dolphin', text: 'Move one of your swimmers up to 3 spaces' },
  wind: { title: 'Good wind', text: 'Move a boat you control up to 3 spaces' },
  'serpent-dive': { title: 'Sea serpent dives', text: 'Move a sea serpent to any vacant space' },
  'shark-dive': { title: 'Shark dives', text: 'Move a shark to any vacant space' },
  'whale-dive': { title: 'Whale dives', text: 'Move a whale to any vacant space' },
  'kill-shark': { title: 'Kill a shark', text: 'Use it when somebody moves a shark onto your swimmer' },
  harpoon: { title: 'Harpoon a whale', text: 'Use it when somebody moves a whale onto a boat you control' },
}
const DIVES: Partial<Record<Message, Beast>> = { 'serpent-dive': 'serpent', 'shark-dive': 'shark', 'whale-dive': 'whale' }
/** \`land\` and \`sea\` name a space, \`boat\` a boat, \`safe\` a safe island. */
export interface Place { on: 'land' | 'sea' | 'boat' | 'safe' | 'gone'; n: number }
export interface Person { owner: string; value: number; place: Place }
export interface Boat { at: number }
export interface Creature { kind: Beast; at: number }
export interface State extends Seats {
  config: Config
  land: Record<number, { terrain: Terrain; under: Under }>
  people: Person[]
  /** Numbers still to be placed on the island. */
  ready: Record<string, number[]>
  boats: Record<number, Boat>
  boatsPut: Record<string, number>
  creatures: Record<number, Creature>
  supply: { shark: number; whale: number; boat: number }
  ids: number
  messages: Record<string, Message[]>
  turn: string
  phase: 'people' | 'boats' | 'move' | 'sink' | 'roll' | 'beast' | 'defend' | 'done'
  points: number
  /** Swimmers that have used their one space in this turn. */
  swum: number[]
  played: boolean
  die: Beast | null
  /** A creature about to attack, and who may still stop it. */
  attack: { creature: number; to: number; asked: string[] } | null
  last: { playerId: string | null; text: string; at: number | null; under?: Under | 'message'; from?: number; n: number }
  turns: number
  ending: string | null
}
export type To = { on: 'land' | 'sea' | 'boat' | 'safe'; n: number }
export type Action =
  | { type: 'place'; value: number; at: number } | { type: 'boat'; at: number }
  | { type: 'go'; who: number; to: To } | { type: 'row'; boat: number; to: number } | { type: 'done' }
  | { type: 'play'; message: Message; piece: number; to: number }
  | { type: 'sink'; at: number } | { type: 'roll' } | { type: 'beast'; creature: number; to: number } | { type: 'stay' }
  | { type: 'defend'; use: boolean }
export interface Public extends PanelInfo {
  config: Config; land: Record<number, Terrain>; people: { owner: string; place: Place; value: number | null }[]; ready: Record<string, number>; boatsPut: State['boatsPut']; boats: State['boats']; creatures: State['creatures']; messages: Record<string, number>
  turn: string; phase: State['phase']; points: number; swum: number[]; played: boolean; die: Beast | null; attack: { creature: number; to: number; asked: string[] } | null; last: State['last']; ending: string | null; saved: Record<string, number>; next: Terrain | null
}
export interface Private { ready: number[]; messages: Message[] }
type Scene = Pick<State, 'boats' | 'creatures'> & { people: { owner: string; place: Place }[]; land: Record<number, unknown> }

export const isSea = (s: { land: Record<number, unknown> }, space: number) => !(space in s.land)
export const boatAt = (s: Pick<State, 'boats'>, space: number) => { const e = Object.entries(s.boats).find(([, b]) => b.at === space); return e ? Number(e[0]) : null }
export const crew = (s: Pick<Scene, 'people'>, boat: number) => s.people.flatMap((p, i) => (p.place.on === 'boat' && p.place.n === boat ? [i] : []))
export const swimmers = (s: Pick<Scene, 'people'>, space: number) => s.people.flatMap((p, i) => (p.place.on === 'sea' && p.place.n === space ? [i] : []))
const beasts = (s: Pick<State, 'creatures'>, space: number, kinds: Beast[]) => Object.values(s.creatures).some((c) => c.at === space && kinds.includes(c.kind))
/** Most people on board, or as many as anybody else. An empty boat is everybody's. */
export function controls(s: Pick<Scene, 'people'>, boat: number, id: string): boolean {
  const count = new Map<string, number>()
  for (const i of crew(s, boat)) count.set(s.people[i]!.owner, (count.get(s.people[i]!.owner) ?? 0) + 1)
  return !count.size || (count.get(id) ?? 0) === Math.max(...count.values())
}
/** Spaces within reach over water. \`stop\` ends a way on that space, \`shut\` keeps it out. */
function reach(s: Scene, from: number, steps: number, shut: (n: number) => boolean, stop: (n: number) => boolean = () => false): number[] {
  const seen = new Set([from])
  let edge = [from]
  for (let i = 0; i < steps; i++) edge = edge.flatMap((c) => NEAR[c]!.filter((n) => isSea(s, n) && !seen.has(n) && !shut(n) && (seen.add(n), true))).filter((n) => !stop(n) || (seen.add(n), false))
  seen.delete(from)
  return [...seen]
}
/** Where one person can go for one movement point. */
export function steps(s: Scene & Pick<State, 'swum'>, who: number): To[] {
  const { on, n } = s.people[who]!.place
  if (on === 'safe' || on === 'gone') return []
  const space = on === 'boat' ? s.boats[n]!.at : n
  const out: To[] = []
  const full = (b: number) => crew(s, b).length >= SEATS
  if (on === 'land') for (const t of NEAR[space]!) { if (!isSea(s, t)) out.push({ on: 'land', n: t }); else { out.push({ on: 'sea', n: t }); const b = boatAt(s, t); if (b !== null && !full(b)) out.push({ on: 'boat', n: b }) } }
  if (on === 'boat') { out.push({ on: 'sea', n: space }); for (const t of NEAR[space]!) { const b = boatAt(s, t); if (b !== null && !full(b)) out.push({ on: 'boat', n: b }) } }
  if (on === 'sea') { if (!s.swum.includes(who)) for (const t of NEAR[space]!) if (isSea(s, t)) out.push({ on: 'sea', n: t }); const b = boatAt(s, space); if (b !== null && !full(b)) out.push({ on: 'boat', n: b }) }
  const haven = havenAt(space)
  if (haven !== null && on !== 'land') out.push({ on: 'safe', n: haven })
  return out
}
export const rows = (s: Scene, boat: number) => NEAR[s.boats[boat]!.at]!.filter((t) => isSea(s, t) && boatAt(s, t) === null)
/** The kind of land that sinks now. */
export const sinking = (land: Record<number, Terrain | { terrain: Terrain }>): Terrain | null => { const have = new Set(Object.values(land).map((l) => (typeof l === 'string' ? l : l.terrain))); return ORDER.find((t) => have.has(t)) ?? null }
export function sinkable(land: Record<number, Terrain | { terrain: Terrain }>): number[] {
  const now = sinking(land)
  const all = Object.entries(land).flatMap(([k, l]) => ((typeof l === 'string' ? l : l.terrain) === now ? [Number(k)] : []))
  const wet = all.filter((c) => NEAR[c]!.some((n) => !(n in land)))
  return wet.length ? wet : all
}
/** What a creature would hit on a space. */
export const prey = (s: Scene, kind: Beast, space: number) => { const b = boatAt(s, space); const manned = b !== null && crew(s, b).length > 0; return (kind !== 'whale' && swimmers(s, space).length > 0) || (kind !== 'shark' && manned) }
/** Where a creature can go for the die. It has to stop where it attacks. */
export const hunts = (s: Scene, creature: number) => { const c = s.creatures[creature]!; return reach(s, c.at, REACH[c.kind], () => false, (n) => prey(s, c.kind, n)) }
/** Where a message can take a piece. */
export function plays(s: Scene, id: string, message: Message, piece: number): number[] {
  if (message === 'swim') { const p = s.people[piece]; return p?.owner === id && p.place.on === 'sea' ? reach(s, p.place.n, 3, (n) => beasts(s, n, ['shark', 'serpent'])) : [] }
  if (message === 'wind') { const b = s.boats[piece]; return b && controls(s, piece, id) ? reach(s, b.at, 3, (n) => boatAt(s, n) !== null || (crew(s, piece).length > 0 && beasts(s, n, ['whale', 'serpent']))) : [] }
  const c = s.creatures[piece]
  return c && DIVES[message] === c.kind ? SPACES.flatMap((_, n) => (isSea(s, n) && boatAt(s, n) === null && !swimmers(s, n).length && !beasts(s, n, ['serpent', 'shark', 'whale']) ? [n] : [])) : []
}
export const pieces = (s: Scene, message: Message): number[] => (message === 'swim' ? s.people.flatMap((p, i) => (p.place.on === 'sea' ? [i] : [])) : message === 'wind' ? Object.keys(s.boats).map(Number) : Object.entries(s.creatures).flatMap(([i, c]) => (c.kind === DIVES[message] ? [Number(i)] : [])))
const inPlay = (p: { place: Place }) => ['land', 'sea', 'boat'].includes(p.place.on)
export const has = (s: Pick<Scene, 'people'>, id: string) => s.people.some((p) => p.owner === id && inPlay(p))

type Say = (kind: string, text: string, id?: string | null) => void
const lose = (s: State, who: number[]) => { for (const i of who) s.people[i]!.place = { on: 'gone', n: 0 } }
const dropBoat = (s: State, b: number) => { delete s.boats[b] }
/** What waits on a space for people or a boat that has just come there. */
function danger(s: State, space: number, say: Say) {
  const b = boatAt(s, space)
  if (b !== null && crew(s, b).length && beasts(s, space, ['serpent', 'whale'])) {
    for (const i of crew(s, b)) s.people[i]!.place = { on: 'sea', n: space }
    dropBoat(s, b)
    say('miss', 'The boat goes down', null)
  }
  const wet = swimmers(s, space)
  if (wet.length && beasts(s, space, ['shark', 'serpent'])) { lose(s, wet); say('miss', \`\${plural(wet.length, 'swimmer')} lost\`, null) }
}
function strike(s: State, creature: number, to: number, say: Say) {
  const c = s.creatures[creature]!
  c.at = to
  const wet = swimmers(s, to), b = boatAt(s, to), on = b === null ? [] : crew(s, b)
  if (c.kind === 'serpent' && (wet.length || on.length)) { lose(s, [...wet, ...on]); if (on.length) dropBoat(s, b!); say('hit', \`The sea serpent takes \${on.length ? 'a boat and ' : ''}\${plural(wet.length + on.length, 'person', 'people')}\`, null) }
  if (c.kind === 'shark' && wet.length) { lose(s, wet); say('hit', \`The shark takes \${plural(wet.length, 'swimmer')}\`, null) }
  if (c.kind === 'whale' && on.length) { for (const i of on) s.people[i]!.place = { on: 'sea', n: to }; dropBoat(s, b!); say('hit', \`The whale sinks a boat with \${plural(on.length, 'person', 'people')}\`, null); danger(s, to, say) }
}
function end(s: State, why: string, say: Say) { s.phase = 'done'; s.ending = why; s.attack = null; for (const p of s.people) if (p.place.on !== 'safe') p.place = { on: 'gone', n: 0 }; say('win', why, null) }
const startTurn = (s: State) => { s.phase = has(s, s.turn) ? 'move' : 'sink'; s.points = POINTS; s.swum = []; s.played = false; s.die = null; s.attack = null }
function endTurn(s: State, say: Say) {
  if (!s.people.some(inPlay)) return end(s, 'Nobody is left to save', say)
  s.turn = nextAfter(s.order, s.turn)
  s.turns++
  startTurn(s)
}
/** Whose secret message could stop this attack. */
function defenders(s: State, creature: number, to: number): string[] {
  const { kind } = s.creatures[creature]!
  const b = boatAt(s, to)
  return s.order.filter((id) => id !== s.turn && (kind === 'shark' ? s.messages[id]!.includes('kill-shark') && swimmers(s, to).some((i) => s.people[i]!.owner === id) : kind === 'whale' && s.messages[id]!.includes('harpoon') && b !== null && crew(s, b).length > 0 && controls(s, b, id)))
}

export const engine: GameDefinition<State, Action, Config> = {
  id: 'last-boat-off',
  version: '1.0.0',
  title: 'Last Boat Off',
  tagline: 'The island is sinking. Not everybody will make it. Plays by the rules of Survive!',
  description: 'A volcano is about to blow and the beach goes first. Get your people into boats and across to the safe islands, while the others send sharks, whales and sea serpents your way.',
  galaxy: 'The Classics',
  solarSystem: 'Family Favorites',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [45, 60],
  difficulty: 'medium',
  ageGuidance: '8+',
  mechanics: ['Grid movement', 'Take that', 'Memory'],
  tags: ['family', 'nasty fun'],
  components: ['Island of 40 land pieces', '40 people', '12 boats', '5 sea serpents, 6 sharks and 5 whales', 'Creature die'],
  objective: 'Bring the people with the most points to the safe islands.',
  credits: 'Original edition with its own art and wording. Plays by the rules of Survive! Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'Bring your people to the four safe islands. Each one is worth 1 to 6 points, and only the points count, not the number of people.' },
    { title: 'Setup', body: \`In turn, everybody puts \${c.people} people on empty land pieces, and then two boats next to the island. You see the points of your people only until then. After that you have to remember who is who.\` },
    { title: '1. Move', body: 'You have 3 moves for your people and boats, in any mix. A person goes one land piece, steps into a boat beside it, or jumps into the sea. A boat goes one space. Before you move you may play one message.' },
    { title: 'Boats', body: 'A boat holds three people. Whoever has the most people on board moves it, and so may anybody who has as many as they do. Anybody may move an empty boat. There is never more than one boat on a space.' },
    { title: 'Swimmers', body: 'A swimmer goes only one space in a turn, and jumping in counts as that one. Swimmers can climb into a boat on their own space. Nobody can go back on the island.' },
    { title: 'Safe islands', body: 'From the two spaces beside a safe island, each person steps ashore for one move.' },
    { title: '2. Sink a land piece', body: 'Sink one that touches water: first all the beaches, then the forests, then the mountains. People on it fall in. Under it is a shark, a whale, a boat, a whirlpool or a message. A whirlpool swallows everything on its space and on the sea spaces around it. Messages are secret and you keep them.' },
    { title: '3. Roll the die', body: 'You may move one creature of the kind you roll. A sea serpent goes 1 space, and takes swimmers and boats with everybody on board. A shark goes up to 2, and takes swimmers. A whale goes up to 3, and sinks boats with people in them, who then have to swim. Empty boats are left alone.' },
    { title: 'Into the arms of danger', body: 'Swimmers who go where a shark or sea serpent is are lost, and a boat with people sinks where a whale or sea serpent is.' },
    { title: 'The end', body: 'One mountain hides the volcano. When it is found the game is over, and everybody who is not on a safe island is lost.' },
  ],
  defaultConfiguration: { people: 10 },
  configurationSchema: config,
  configurationFields: [{ key: 'people', type: 'choice', label: 'People each', help: 'Six make a quicker game.', options: [{ value: 10, label: 'Ten' }, { value: 6, label: 'Six' }] }],
  artwork: { skin: 'last-boat-off', planet: 'molten', landscape: 'islands', primary: '#E4572E', secondary: '#17617A', accent: '#FBE9C0', sky: '#F2A65A', ground: '#0F3B4C' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const pieces = shuffle(rng, ORDER.flatMap((terrain) => shuffle(rng, UNDER[terrain]).map((under) => ({ terrain, under }))))
    const each = <T,>(f: () => T) => Object.fromEntries(seats.order.map((id) => [id, f()]))
    return {
      ...seats, config, land: Object.fromEntries(ISLAND.map((c, i) => [c, pieces[i]!])), people: [], ready: each(() => [...VALUES[config.people]]), boats: {}, boatsPut: each(() => 0), creatures: Object.fromEntries(LAIRS.map((at, i) => [i, { kind: 'serpent', at }])), supply: { ...SUPPLY }, ids: LAIRS.length,
      messages: each(() => []), turn: seats.order[randomInt(rng, 0, seats.order.length - 1)]!, phase: 'people', points: POINTS, swum: [], played: false, die: null, attack: null, last: { playerId: null, text: 'Everybody puts people on the island', at: null, n: 0 }, turns: 1, ending: null,
    }
  },
  getActivePlayers: (s) => (s.phase === 'done' ? [] : s.phase === 'defend' ? [s.attack!.asked[0]!] : [s.turn]),
  getLegalActions(s, id) {
    if (!this.getActivePlayers(s).includes(id)) return []
    switch (s.phase) {
      case 'people': { const free = Object.keys(s.land).map(Number).filter((c) => !s.people.some((p) => p.place.n === c)); return [...new Set(s.ready[id]!)].flatMap((value) => free.map((at) => ({ type: 'place', value, at }) as const)) }
      case 'boats': return SPACES.flatMap((_, at) => (isSea(s, at) && boatAt(s, at) === null && NEAR[at]!.some((n) => !isSea(s, n)) ? [{ type: 'boat', at } as const] : []))
      case 'move': return [
        { type: 'done' },
        ...(s.points === POINTS && !s.played ? [...new Set(s.messages[id]!)].flatMap((message) => pieces(s, message).flatMap((piece) => plays(s, id, message, piece).map((to) => ({ type: 'play', message, piece, to }) as const))) : []),
        ...s.people.flatMap((p, who) => (p.owner === id ? steps(s, who).map((to) => ({ type: 'go', who, to }) as const) : [])),
        ...Object.keys(s.boats).map(Number).flatMap((boat) => (controls(s, boat, id) ? rows(s, boat).map((to) => ({ type: 'row', boat, to }) as const) : [])),
      ]
      case 'sink': return sinkable(s.land).map((at) => ({ type: 'sink', at }))
      case 'roll': return [{ type: 'roll' }]
      case 'beast': return [{ type: 'stay' }, ...Object.entries(s.creatures).flatMap(([i, c]) => (c.kind === s.die ? hunts(s, Number(i)).map((to) => ({ type: 'beast', creature: Number(i), to }) as const) : []))]
      case 'defend': return [{ type: 'defend', use: true }, { type: 'defend', use: false }]
      default: return []
    }
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => ({
      people: 'Choose an empty land piece.', boats: 'Boats start on a free sea space next to the island.', move: a.type === 'row' ? 'You cannot move that boat there.' : a.type === 'play' ? 'That message cannot do that now.' : 'They cannot go there.', sink: \`Only \${sinking(s.land)} pieces that touch water can sink now.\`, roll: 'Roll the die first.', beast: 'That creature cannot go there.', defend: 'Use your message, or let it happen.', done: '',
    })[s.phase])
  },
  applyAction(prev, id, a, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const say: Say = (kind, text, who = id) => events.push({ kind, text, ...(who ? { playerId: who } : {}) })
    const name = s.names[id]!
    const note = (text: string, at: number | null = null, more: Partial<State['last']> = {}) => { s.last = { playerId: id, text, at, ...more, n: s.last.n + 1 } }
    if (a.type === 'place') {
      s.ready[id]!.splice(s.ready[id]!.indexOf(a.value), 1)
      s.people.push({ owner: id, value: a.value, place: { on: 'land', n: a.at } })
      note(\`\${name} puts somebody on the island\`, a.at)
      say('place', \`\${name} puts somebody on the \${s.land[a.at]!.terrain}\`)
      s.turn = nextAfter(s.order, id)
      if (s.order.every((o) => !s.ready[o]!.length)) s.phase = 'boats'
    } else if (a.type === 'boat') {
      s.boats[s.ids++] = { at: a.at }
      s.supply.boat--
      s.boatsPut[id]!++
      note(\`\${name} puts out a boat\`, a.at)
      say('place', \`\${name} puts out a boat\`)
      s.turn = nextAfter(s.order, id)
      if (s.order.every((o) => s.boatsPut[o]! >= 2)) startTurn(s)
    } else if (a.type === 'go') {
      const p = s.people[a.who]!
      const was = p.place.on
      p.place = { ...a.to }
      s.points--
      if (a.to.on === 'sea') s.swum.push(a.who)
      const what = a.to.on === 'safe' ? 'is safe' : a.to.on === 'boat' ? 'gets into a boat' : a.to.on === 'sea' ? (was === 'sea' ? 'swims' : 'jumps into the sea') : 'moves on land'
      note(\`One of \${name}’s people \${what}\`, a.to.on === 'boat' ? s.boats[a.to.n]!.at : a.to.on === 'safe' ? null : a.to.n)
      say(a.to.on === 'safe' ? 'match' : 'move', \`One of \${name}’s people \${what}\`)
      if (a.to.on === 'sea') danger(s, a.to.n, say)
    } else if (a.type === 'row') {
      s.boats[a.boat]!.at = a.to
      s.points--
      note(\`\${name} moves a boat\`, a.to)
      say('move', \`\${name} moves a boat\`)
      danger(s, a.to, say)
    } else if (a.type === 'play') {
      s.messages[id]!.splice(s.messages[id]!.indexOf(a.message), 1)
      s.played = true
      if (a.message === 'swim') s.people[a.piece]!.place = { on: 'sea', n: a.to }
      else if (a.message === 'wind') s.boats[a.piece]!.at = a.to
      else s.creatures[a.piece]!.at = a.to
      note(\`\${name} plays a message: \${MESSAGES[a.message].title}\`, a.to)
      say('flip', \`\${name} plays a message: \${MESSAGES[a.message].title}\`)
    } else if (a.type === 'done') s.phase = 'sink'
    else if (a.type === 'sink') {
      const { terrain, under } = s.land[a.at]!
      delete s.land[a.at]
      for (const p of s.people) if (p.place.on === 'land' && p.place.n === a.at) p.place = { on: 'sea', n: a.at }
      say('flip', \`A \${terrain} piece sinks\`)
      const wet = swimmers(s, a.at)
      s.phase = 'roll'
      if (under === 'shark' || under === 'whale') {
        if (s.supply[under]) { s.supply[under]--; s.creatures[s.ids++] = { kind: under, at: a.at }; say('peek', \`Under it was a \${under}\`); danger(s, a.at, say) } else say('peek', \`Under it was a \${under}, but there are none left\`)
        note(\`Under it was a \${under}\`, a.at, { under })
      } else if (under === 'boat') {
        if (s.supply.boat) {
          s.supply.boat--
          s.boats[s.ids] = { at: a.at }
          // If there are more than three, the one who sank the piece saves their own first, then on round the table.
          const seat = (i: number) => (s.order.indexOf(s.people[i]!.owner) - s.order.indexOf(id) + s.order.length) % s.order.length
          for (const i of wet.sort((x, y) => seat(x) - seat(y)).slice(0, SEATS)) s.people[i]!.place = { on: 'boat', n: s.ids }
          s.ids++
        }
        say('match', 'Under it was a boat')
        note('Under it was a boat', a.at, { under })
      } else if (under === 'whirlpool') {
        const area = [a.at, ...NEAR[a.at]!.filter((n) => isSea(s, n))]
        const lost = area.flatMap((n) => { const b = boatAt(s, n); return [...swimmers(s, n), ...(b === null ? [] : crew(s, b))] })
        lose(s, lost)
        for (const [i, b] of Object.entries(s.boats)) if (area.includes(b.at)) dropBoat(s, Number(i))
        for (const [i, c] of Object.entries(s.creatures)) if (area.includes(c.at)) delete s.creatures[Number(i)]
        say('hit', \`A whirlpool! \${lost.length ? \`It takes \${plural(lost.length, 'person', 'people')}\` : 'Nobody was near'}\`)
        note(\`A whirlpool! \${lost.length ? \`It takes \${plural(lost.length, 'person', 'people')}\` : 'Nobody was near'}\`, a.at, { under })
      } else if (under === 'volcano') { note('The volcano erupts!', a.at, { under }); end(s, 'The volcano erupted', say) } else {
        s.messages[id]!.push(under)
        say('peek', \`\${name} finds a message and keeps it\`)
        note(\`\${name} finds a message\`, a.at, { under: 'message' })
      }
    } else if (a.type === 'roll') {
      s.die = DIE[randomInt(rng, 0, 5)]!
      say('roll', \`\${name} rolls a \${s.die === 'serpent' ? 'sea serpent' : s.die}\`)
      if (Object.values(s.creatures).some((c) => c.kind === s.die)) { s.phase = 'beast'; note(\`\${name} rolls a \${s.die === 'serpent' ? 'sea serpent' : s.die}\`) } else { note(\`\${name} rolls a \${s.die === 'serpent' ? 'sea serpent' : s.die}, but there is none\`); say('miss', 'There is none on the board'); endTurn(s, say) }
    } else if (a.type === 'stay') { say('pass', \`\${name} leaves the creatures alone\`); endTurn(s, say) } else if (a.type === 'beast') {
      const c = s.creatures[a.creature]!
      const what = c.kind === 'serpent' ? 'sea serpent' : c.kind
      note(\`\${name} moves a \${what}\`, a.to, { from: c.at })
      say('move', \`\${name} moves a \${what}\`)
      const asked = defenders(s, a.creature, a.to)
      if (asked.length) { s.attack = { creature: a.creature, to: a.to, asked }; s.phase = 'defend' } else { strike(s, a.creature, a.to, say); endTurn(s, say) }
    } else {
      const { creature, to } = s.attack!
      if (a.use) {
        const kind = s.creatures[creature]!.kind
        const card: Message = kind === 'shark' ? 'kill-shark' : 'harpoon'
        s.messages[id]!.splice(s.messages[id]!.indexOf(card), 1)
        delete s.creatures[creature]
        note(\`\${name} stops the \${kind}!\`, to)
        say('match', \`\${name} plays “\${MESSAGES[card].title}”. The \${kind} is gone\`)
        endTurn(s, say)
      } else { s.attack!.asked.shift(); if (!s.attack!.asked.length) { strike(s, creature, to, say); endTurn(s, say) } }
    }
    if (s.phase === 'move' && (a.type === 'go' || a.type === 'row') && (!s.points || !has(s, id))) s.phase = 'sink'
    if (s.phase !== 'done' && !['people', 'boats'].includes(s.phase) && !s.people.some(inPlay)) end(s, 'Nobody is left to save', say)
    return { state: s, events }
  },
  getPublicState: (s): Public => {
    const over = s.phase === 'done'
    const sunk = ISLAND.length - Object.keys(s.land).length
    const saved = Object.fromEntries(s.order.map((id) => [id, s.people.filter((p) => p.owner === id && p.place.on === 'safe').length]))
    return {
      config: s.config, order: s.order, land: Object.fromEntries(Object.entries(s.land).map(([k, l]) => [k, l.terrain])), people: s.people.map((p) => ({ owner: p.owner, place: p.place, value: over ? p.value : null })), ready: Object.fromEntries(s.order.map((id) => [id, s.ready[id]!.length])), boatsPut: s.boatsPut, boats: s.boats, creatures: s.creatures, messages: Object.fromEntries(s.order.map((id) => [id, s.messages[id]!.length])),
      turn: s.turn, phase: s.phase, points: s.points, swum: s.swum, played: s.played, die: s.die, attack: s.attack, last: s.last, ending: s.ending, saved, next: sinking(s.land),
      tally: Object.fromEntries(s.order.map((id) => [id, \`\${saved[id]} safe\`])), progress: { label: 'The island', text: over ? 'Gone' : \`\${sunk} of \${ISLAND.length} pieces sunk\`, value: sunk / ISLAND.length },
    }
  },
  getPlayerState: (s, id): Private => ({ ready: s.ready[id] ?? [], messages: s.messages[id] ?? [] }),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const safe = (id: string) => s.people.filter((p) => p.owner === id && p.place.on === 'safe')
    const score = (id: string) => safe(id).reduce((n, p) => n + p.value, 0)
    const top = Math.max(...s.order.map(score))
    const all = s.order.reduce((n, id) => n + safe(id).length, 0)
    return {
      outcome: 'win', winnerIds: s.order.filter((id) => score(id) === top), reason: s.ending!,
      ranking: rankBy(s.order, score, (id) => \`\${plural(score(id), 'point')} from \${plural(safe(id).length, 'person', 'people')}\`),
      stats: [{ label: 'Saved', value: \`\${all} of \${s.people.length}\` }, { label: 'Turns', value: String(s.turns) }, { label: 'Land left', value: plural(Object.keys(s.land).length, 'piece') }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (s.phase === 'done' || !s.order.includes(id)) return { state: s, events: [] }
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    const say: Say = (kind, text, who) => events.push({ kind, text, ...(who ? { playerId: who } : {}) })
    const next = nextAfter(s.order, id)
    s.order = s.order.filter((x) => x !== id)
    // Their people leave the board. The numbers of the others stay the same, so nobody loses track.
    for (const p of s.people) if (p.owner === id) p.place = { on: 'gone', n: 0 }
    for (const o of [s.ready, s.messages, s.boatsPut]) delete o[id]
    if (s.last.playerId === id) s.last = { ...s.last, playerId: null }
    if (s.order.length === 1) { end(s, 'Everyone else left the island', say); return { state: s, events } }
    if (s.phase === 'people') { if (s.turn === id) s.turn = next; if (s.order.every((o) => !s.ready[o]!.length)) s.phase = 'boats'; else if (!s.ready[s.turn]!.length) s.turn = nextAfter(s.order, s.turn, (x) => s.ready[x]!.length > 0) }
    if (s.phase === 'boats') { if (s.turn === id) s.turn = next; if (s.order.every((o) => s.boatsPut[o]! >= 2)) startTurn(s); else if (s.boatsPut[s.turn]! >= 2) s.turn = nextAfter(s.order, s.turn, (x) => s.boatsPut[x]! < 2) }
    if (s.phase === 'people' || s.phase === 'boats') return { state: s, events }
    if (!s.people.some(inPlay)) { end(s, 'Nobody is left to save', say); return { state: s, events } }
    if (s.turn === id) { s.turn = next; startTurn(s) } else if (s.phase === 'defend') { const at = s.attack!; at.asked = at.asked.filter((x) => x !== id); if (!at.asked.length) { strike(s, at.creature, at.to, say); endTurn(s, say) } }
    return { state: s, events }
  },
}
`;export{e as default};