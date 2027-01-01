var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { shuffle } from '../../../shared/rng'
import { judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

export const config = z.strictObject({ pairs: z.union([z.literal(10), z.literal(18), z.literal(36)]) })
export type Config = z.infer<typeof config>
/** The pictures, two cards of each. Their drawings are in \`pieces.tsx\`, under the same numbers. */
export const CURIOS = ['Ammonite', 'Brass key', 'Blue butterfly', 'Ship in a bottle', 'Pocket watch', 'Red coral', 'Owl', 'Hourglass', 'Magnifying glass', 'Beetle', 'Feather', 'Skull', 'Compass', 'Teapot', 'Mushroom', 'Seahorse', 'Hot-air balloon', 'Chess knight', 'Candlestick', 'Crab', 'Glass eye', 'Violin', 'Cactus', 'Amethyst', 'Mask', 'Fish bones', 'Music box', 'Fox', 'Lantern', 'Snake', 'Thimble', 'Moth', 'Anchor', 'Fan', 'Nautilus lamp', 'Egg'] as const
/** Columns and rows on the table. The two larger ones are in the rulebook. */
export const shape = (pairs: number): [number, number] => (pairs === 36 ? [9, 8] : pairs === 18 ? [6, 6] : [5, 4])
export interface State extends Seats {
  config: Config
  /** The picture on every card. Only cards that are turned up leave this state. */
  cards: number[]
  owner: (string | null)[]
  up: number[]
  phase: 'pick' | 'show' | 'done'
  turn: string
  got: Record<string, number>
  turns: number
  run: number
  best: number
  last: { playerId: string; cards: [number, number]; pic: number; match: boolean } | null
}
export type Action = { type: 'turn'; card: number }
export interface Public extends PanelInfo { config: Config; faces: (number | null)[]; owner: (string | null)[]; up: number[]; phase: State['phase']; turn: string; got: Record<string, number>; turns: number; last: { playerId: string; match: boolean } | null }

const left = (s: State) => s.owner.filter((o) => o === null).length / 2
export const engine: GameDefinition<State, Action, Config> = {
  id: 'curiosity-cabinet',
  version: '1.0.0',
  title: 'Curiosity Cabinet',
  tagline: 'Two of everything, if you can remember where. Plays by the rules of Memory.',
  description: 'Somebody has turned every card in the collector’s cabinet face down. Turn up two at a time and find the pairs: owls, keys, corals and a rather surprised glass eye. Everyone sees the cards, but who will remember them?',
  galaxy: 'Family Games',
  solarSystem: 'Card Games',
  parentGameId: null,
  minPlayers: 1,
  maxPlayers: 6,
  engineLimits: { min: 1, max: 6 },
  estimatedDuration: [10, 25],
  difficulty: 'easy',
  ageGuidance: '4+',
  mechanics: ['Memory', 'Matching'],
  tags: ['family', 'children', 'solo'],
  components: ['72 picture cards, 36 pairs'],
  objective: 'Find the most pairs of matching cards.',
  credits: 'Original edition with its own pictures. Plays by the rules of Memory, also known as Concentration or Pairs. Unofficial. Not connected with the publisher.',
  rules: (c) => { const [w, h] = shape(c.pairs); return [
    { title: 'Goal', body: 'Find the most pairs of matching cards.' },
    { title: 'Setup', body: \`\${c.pairs * 2} cards lie picture side down, in \${h} rows of \${w}. There are two of every picture.\` },
    { title: 'On your turn', body: 'Turn up any two cards, one after the other. Everybody sees them on the TV.' },
    { title: 'A match', body: 'If the two are the same, you keep them and take another turn. You go on until you miss.' },
    { title: 'A miss', body: 'If they are different, both are turned down again in the same place, and the next player goes. Remember them!' },
    { title: 'The end', body: 'The game ends when all cards have been matched. The most pairs wins. If you play alone, count your turns and try to need fewer next time.' },
  ] },
  defaultConfiguration: { pairs: 36 },
  configurationSchema: config,
  configurationFields: [{ key: 'pairs', type: 'choice', label: 'Cards', help: 'The full game has 72 cards. Half of them are easier for beginners.', options: [{ value: 36, label: '72 cards, 36 pairs' }, { value: 18, label: '36 cards, 18 pairs' }, { value: 10, label: '20 cards, 10 pairs' }] }],
  artwork: { skin: 'curiosity-cabinet', planet: 'cratered', landscape: 'mesas', primary: '#C9973F', secondary: '#2B4A3F', accent: '#F4E8CC', sky: '#20352F', ground: '#5A3A22' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const pics = shuffle(rng, CURIOS.map((_, i) => i)).slice(0, config.pairs)
    return { ...seats, config, cards: shuffle(rng, [...pics, ...pics]), owner: Array(config.pairs * 2).fill(null), up: [], phase: 'pick', turn: seats.order[0]!, got: Object.fromEntries(seats.order.map((id) => [id, 0])), turns: 0, run: 0, best: 0, last: null }
  },
  getActivePlayers: (s) => (s.phase === 'pick' ? [s.turn] : []),
  getLegalActions: (s, id) => (s.phase !== 'pick' || s.turn !== id ? [] : s.cards.flatMap((_, card) => (s.owner[card] === null && !s.up.includes(card) ? [{ type: 'turn', card }] : []))),
  validateAction(s, id, action) { return judge(this, s, id, action, (a) => (s.up.includes(a.card as number) ? 'That card is already turned up.' : 'Choose a card that is still on the table.')) },
  applyAction(prev, id, { card }) {
    const s = structuredClone(prev)
    s.up.push(card)
    const events: GameEvent[] = [{ kind: 'flip', playerId: id, text: \`\${s.names[id]} turns up: \${CURIOS[s.cards[card]!]}\` }]
    if (s.up.length === 2) {
      const [a, b] = s.up as [number, number]
      const match = s.cards[a] === s.cards[b]
      s.turns++
      s.phase = 'show'
      s.last = { playerId: id, cards: [a, b], pic: s.cards[b]!, match }
      events.push(match ? { kind: 'match', playerId: id, text: \`A match! \${s.names[id]} takes the pair\` } : { kind: 'miss', playerId: id, text: 'No match' })
    }
    return { state: s, events }
  },
  getTimedStep: (s) => (s.phase === 'show' ? { afterMs: s.last!.match ? 1400 : 2600, key: \`show-\${s.turns}\` } : null),
  applyTimedStep(prev) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    if (s.last?.match) {
      for (const c of s.up) s.owner[c] = s.turn
      s.got[s.turn]!++
      s.run++
      s.best = Math.max(s.best, s.run)
    } else { s.run = 0; s.turn = nextAfter(s.order, s.turn) }
    s.up = []
    s.phase = left(s) ? 'pick' : 'done'
    if (s.phase === 'done') events.push({ kind: 'win', text: 'Every pair has been found' })
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, faces: s.cards.map((pic, i) => (s.up.includes(i) || s.owner[i] !== null ? pic : null)), owner: s.owner, up: s.up, phase: s.phase, turn: s.turn, got: s.got, turns: s.turns,
    last: s.last && { playerId: s.last.playerId, match: s.last.match },
    tally: Object.fromEntries(s.order.map((id) => [id, plural(s.got[id]!, 'pair')])),
    progress: { label: 'Pairs found', text: \`\${s.config.pairs - left(s)} of \${s.config.pairs}\`, value: 1 - left(s) / s.config.pairs },
  }),
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    const alone = Object.keys(s.names).length === 1
    if (s.phase !== 'done' && (s.order.length > 1 || alone) && s.order.length) return null
    const best = Math.max(0, ...s.order.map((id) => s.got[id]!))
    const winners = s.order.length === 1 ? s.order : s.order.filter((id) => s.got[id] === best)
    return {
      outcome: winners.length === 1 ? 'win' : 'draw', winnerIds: winners.length === 1 ? winners : [],
      ...(alone && s.phase === 'done' ? { headline: \`All found in \${s.turns} turns\` } : {}),
      reason: s.phase !== 'done' ? 'The others left' : alone ? 'Try to need fewer turns next time' : winners.length === 1 ? 'The most pairs' : 'The same number of pairs',
      ranking: rankBy(s.order, (id) => s.got[id]!, (id) => plural(s.got[id]!, 'pair')),
      stats: [{ label: 'Turns', value: String(s.turns) }, { label: 'Longest run', value: plural(s.best, 'pair') }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    if (s.turn === id) { s.turn = nextAfter(s.order, id); s.up = []; s.run = 0; s.phase = 'pick'; s.last = null }
    s.order = s.order.filter((x) => x !== id)
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};