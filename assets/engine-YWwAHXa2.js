var e=`import { z } from 'zod'
import type { GameDefinition, GameEvent, GameResult, PanelInfo } from '../../../shared/game'
import { randomInt } from '../../../shared/rng'
import { highestStarts, judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

export const config = z.strictObject({ finish: z.enum(['exact', 'past']) })
export type Config = z.infer<typeof config>
export const GOAL = 100
export interface Way { to: number; deed: string; then: string }
/** Bottom of every ladder: a good deed, and what comes of it at the top. */
export const LADDERS: Record<number, Way> = {
  1: { to: 38, deed: 'planted an acorn', then: 'a strong oak to sit in' },
  4: { to: 14, deed: 'shared a snack', then: 'a picnic with friends' },
  9: { to: 31, deed: 'raked the leaves', then: 'a jump into the big pile' },
  21: { to: 42, deed: 'bandaged a sore paw', then: 'a friend for life' },
  28: { to: 84, deed: 'untangled a kite', then: 'the first flight of the day' },
  36: { to: 44, deed: 'watered the beans', then: 'a bean as tall as a bear' },
  51: { to: 67, deed: 'read to the little ones', then: 'a story night by lantern' },
  71: { to: 91, deed: 'mended the rope bridge', then: 'the first walk across' },
  80: { to: 100, deed: 'swept the whole treehouse', then: 'the Blue Ribbon' },
}
/** Top of every chute: a naughty deed, and what comes of it at the bottom. */
export const CHUTES: Record<number, Way> = {
  16: { to: 6, deed: 'ran in with muddy boots', then: 'a floor to mop' },
  47: { to: 26, deed: 'rocked the hammock too hard', then: 'a tumble in the grass' },
  49: { to: 11, deed: 'poked the beehive', then: 'a very sore nose' },
  56: { to: 53, deed: 'jumped in the water barrel', then: 'dripping wet fur' },
  62: { to: 19, deed: 'left the gate open', then: 'a goose to chase' },
  64: { to: 60, deed: 'skated along the branch', then: 'a bump on the head' },
  87: { to: 24, deed: 'swung from the lantern', then: 'an evening in the dark' },
  93: { to: 73, deed: 'drew on the wall', then: 'a wall to scrub' },
  95: { to: 75, deed: 'threw acorns at everyone', then: 'acorns to pick up' },
  98: { to: 78, deed: 'pushed in the queue', then: 'the back of the queue' },
}
export interface State extends Seats {
  config: Config
  /** 0 is off the board, next to square 1. */
  at: Record<string, number>
  phase: 'spin' | 'move' | 'done'
  turn: string
  last: { playerId: string; spin: number; from: number; land: number; to: number; way: 'ladder' | 'chute' | null; stuck: boolean } | null
  spins: number
  climbs: number
  slides: number
}
export type Action = { type: 'spin' }
export interface Public extends PanelInfo { config: Config; at: Record<string, number>; phase: State['phase']; turn: string; last: State['last']; spins: number }

export const engine: GameDefinition<State, Action, Config> = {
  id: 'treehouse-tumble',
  version: '1.0.0',
  title: 'Treehouse Tumble',
  tagline: 'Good deeds climb. Naughty deeds slide. Plays by the rules of Chutes and Ladders.',
  description: 'A hundred squares up through the biggest treehouse in the wood. Do something kind and climb a ladder. Do something naughty and whoosh, down the chute you go. No reading needed, so the youngest can play.',
  galaxy: 'Family Games',
  solarSystem: 'First Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [10, 20],
  difficulty: 'easy',
  ageGuidance: '4+',
  mechanics: ['Spin and move', 'Luck', 'Race'],
  tags: ['family', 'children', 'quick'],
  components: ['Board with 100 squares', 'Spinner', '4 pawns'],
  objective: 'Be the first to reach square 100.',
  credits: 'Original edition with its own art and wording. Plays by the rules of Chutes and Ladders. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'Be the first to reach the Blue Ribbon on square 100.' },
    { title: 'On your turn', body: 'Spin the spinner and move that many squares. The squares go back and forth across the board and up, from 1 to 100. Several pawns may share a square.' },
    { title: 'Ladders', body: 'If you stop at the bottom of a ladder, climb to the top. A good deed is always rewarded.' },
    { title: 'Chutes', body: 'If you stop at the top of a chute, slide down to the bottom. If you only pass one, or stop at the other end, nothing happens.' },
    { title: 'Winning', body: \`The first to reach square 100 wins. \${c.finish === 'exact' ? 'You need the exact number. If you spin too many, stay where you are and try again next turn.' : 'If you spin more than you need, that is fine too.'} The ladder on square 80 also takes you there.\` },
  ],
  defaultConfiguration: { finish: 'exact' },
  configurationSchema: config,
  configurationFields: [{ key: 'finish', type: 'choice', label: 'Reaching square 100', help: 'The exact number is the usual rule. Little ones may find the other one kinder.', options: [{ value: 'exact', label: 'By exact count' }, { value: 'past', label: 'Any number that is enough' }] }],
  artwork: { skin: 'treehouse-tumble', planet: 'forest', landscape: 'peaks', primary: '#E8743B', secondary: '#2F6B4F', accent: '#FFE9A8', sky: '#8FD0D8', ground: '#4C8A4A' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    return { ...seats, config, at: Object.fromEntries(seats.order.map((id) => [id, 0])), phase: 'spin', turn: highestStarts(rng, seats.order, 1).starter, last: null, spins: 0, climbs: 0, slides: 0 }
  },
  getActivePlayers: (s) => (s.phase === 'spin' && s.order.length > 1 ? [s.turn] : []),
  getLegalActions: (s, id) => (s.phase === 'spin' && s.order.length > 1 && s.turn === id ? [{ type: 'spin' }] : []),
  validateAction(s, id, action) { return judge(this, s, id, action, 'Spin the spinner.') },
  applyAction(prev, id, _action, rng) {
    const s = structuredClone(prev)
    const spin = randomInt(rng, 1, 6)
    const from = s.at[id]!
    const stuck = from + spin > GOAL && s.config.finish === 'exact'
    const land = stuck ? from : Math.min(GOAL, from + spin)
    const up = stuck ? undefined : LADDERS[land], down = stuck ? undefined : CHUTES[land]
    const to = up?.to ?? down?.to ?? land
    const name = s.names[id]
    const events: GameEvent[] = [{ kind: 'roll', playerId: id, text: stuck ? \`\${name} spun \${spin}, too many for square 100\` : \`\${name} spun \${spin}\` }]
    if (up) { s.climbs++; events.push({ kind: 'match', playerId: id, text: \`\${name} \${up.deed} and climbs to \${to}\` }) }
    if (down) { s.slides++; events.push({ kind: 'miss', playerId: id, text: \`\${name} \${down.deed} and slides to \${to}\` }) }
    s.at[id] = to
    s.last = { playerId: id, spin, from, land, to, way: up ? 'ladder' : down ? 'chute' : null, stuck }
    s.spins++
    s.phase = 'move'
    return { state: s, events }
  },
  /** Leaves time for the pawn to walk and to climb or slide before the next player spins. */
  getTimedStep: (s) => (s.phase === 'move' ? { afterMs: 900 + (s.last!.land - s.last!.from) * 260 + (s.last!.way ? 1700 : 0) + (s.last!.stuck ? 900 : 0), key: \`move-\${s.spins}\` } : null),
  applyTimedStep(prev) {
    const s = structuredClone(prev)
    if (s.at[s.turn] === GOAL) { s.phase = 'done'; return { state: s, events: [{ kind: 'win', playerId: s.turn, text: \`\${s.names[s.turn]} wins the Blue Ribbon\` }] } }
    s.turn = nextAfter(s.order, s.turn)
    s.phase = 'spin'
    return { state: s, events: [] }
  },
  getPublicState: (s): Public => {
    const top = Math.max(...s.order.map((id) => s.at[id]!))
    return { config: s.config, order: s.order, at: s.at, phase: s.phase, turn: s.turn, last: s.last, spins: s.spins, tally: Object.fromEntries(s.order.map((id) => [id, s.at[id] ? \`Square \${s.at[id]}\` : 'Start'])), progress: { label: 'Highest', text: \`\${top} of \${GOAL}\`, value: top / GOAL } }
  },
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done' && s.order.length > 1) return null
    const winners = s.order.length === 1 ? s.order : s.order.filter((id) => s.at[id] === GOAL)
    return {
      outcome: 'win', winnerIds: winners, reason: s.phase === 'done' ? 'First to square 100' : 'The others left',
      ranking: rankBy(s.order, (id) => s.at[id]!, (id) => (s.at[id] ? \`Square \${s.at[id]}\` : 'Start'), winners),
      stats: [{ label: 'Spins', value: String(s.spins) }, { label: 'Ladders climbed', value: String(s.climbs) }, { label: 'Chutes', value: String(s.slides) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    if (s.turn === id) { s.turn = nextAfter(s.order, id); s.phase = 'spin' }
    s.order = s.order.filter((x) => x !== id)
    delete s.at[id]
    if (s.last?.playerId === id) s.last = null
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};