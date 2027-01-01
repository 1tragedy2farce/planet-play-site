var e=`import { z } from 'zod'
import { matchesLegal, no, ok, plural, type GameDefinition, type GameEvent, type GameResult } from '../../shared/game'
import { shuffle } from '../../shared/rng'

export const SYMBOL_COUNT = 24
export const MAX_CARDS = 48

export const twinConfig = z
  .strictObject({
    sets: z.number().int().min(3).max(SYMBOL_COUNT),
    matchSize: z.union([z.literal(2), z.literal(3)]),
    extraTurn: z.boolean(),
    peeks: z.number().int().min(0).max(3),
  })
  .refine((c) => c.sets * c.matchSize <= MAX_CARDS, { message: \`The table holds up to \${MAX_CARDS} cards\`, path: ['sets'] })
export type TwinConfig = z.infer<typeof twinConfig>

export interface TwinState {
  config: TwinConfig
  order: string[]
  names: Record<string, string>
  /** Secret: which symbol is on each card. Never leaves the server for face-down cards. */
  deck: number[]
  owner: (string | null)[]
  faceUp: number[]
  turn: number
  phase: 'pick' | 'reveal' | 'done'
  scores: Record<string, number>
  streak: number
  bestStreak: number
  tries: number
  peeksLeft: Record<string, number>
  /** Secret per player: the card they looked at with their telescope. */
  peek: Record<string, { card: number; symbol: number } | null>
  walkover: boolean
}
export type TwinAction = { type: 'flip'; card: number } | { type: 'peek'; card: number }

export interface TwinPublic {
  config: TwinConfig
  order: string[]
  /** symbol is null while the card is face down. */
  cards: { symbol: number | null; owner: string | null; up: boolean }[]
  columns: number
  turn: number
  phase: TwinState['phase']
  scores: Record<string, number>
  setsLeft: number
  peeksLeft: Record<string, number>
}
export interface TwinPrivate { peek: { card: number; symbol: number } | null; peeksLeft: number }

/** Shared layout so that card "C2" is in the same place on the TV and on every phone. */
export function columnsFor(cards: number): number {
  for (const [max, cols] of [[8, 4], [12, 4], [15, 5], [20, 5], [24, 6], [30, 6], [36, 6]] as const) if (cards <= max) return cols
  return 8
}
export const cardName = (i: number, columns: number) => \`\${String.fromCharCode(65 + (i % columns))}\${Math.floor(i / columns) + 1}\`

export const twinStars: GameDefinition<TwinState, TwinAction, TwinConfig> = {
  id: 'twin-stars',
  version: '1.0.0',
  title: 'Twin Stars',
  tagline: 'Every star has a twin. Remember where.',
  description:
    'A memory game under a double sunset. Turn over cards, remember what you saw and reunite the matching pairs. Quiet, quick and surprisingly tense in the final few cards.',
  galaxy: 'Family Games',
  solarSystem: 'Card Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 6,
  engineLimits: { min: 2, max: 8 },
  estimatedDuration: [5, 15],
  difficulty: 'easy',
  ageGuidance: '4+',
  mechanics: ['Memory', 'Set collection', 'Hidden information'],
  tags: ['quick', 'family', 'party'],
  components: ['Illustrated star cards'],
  objective: 'Collect more matching sets than anyone else.',
  credits: 'Traditional game (pairs, or concentration). All 24 card illustrations made for Planet Play.',
  rules: (c) => {
    const set = c.matchSize === 2 ? 'pair' : 'triplet'
    return [
      { title: 'Goal', body: \`Find more matching \${set}s than anyone else. There are \${c.sets} on the table.\` },
      { title: 'On your turn', body: \`Turn over \${c.matchSize} cards, one at a time. If they all match you keep the \${set}. If not, everyone gets a moment to look before they turn back over.\` },
      { title: 'After a match', body: c.extraTurn ? \`Finding a \${set} earns another turn straight away.\` : \`Finding a \${set} scores, then play passes on.\` },
      ...(c.peeks ? [{ title: 'Secret telescope', body: \`Each player may privately look at \${plural(c.peeks, 'card')} per game, on their own turn before turning anything over. Only your phone shows what you saw.\` }] : []),
      { title: 'Ending', body: 'When the table is clear, the most sets wins. Equal scores share the win as a draw.' },
    ]
  },
  defaultConfiguration: { sets: 10, matchSize: 2, extraTurn: true, peeks: 0 },
  configurationSchema: twinConfig,
  configurationFields: [
    { key: 'sets', type: 'integer', label: 'Sets to find', help: 'Number of matching sets on the table (48 cards at most).', min: 3, max: SYMBOL_COUNT },
    { key: 'matchSize', type: 'choice', label: 'Match', help: 'Triplets are much harder.', options: [{ value: 2, label: 'Pairs' }, { value: 3, label: 'Triplets' }] },
    { key: 'extraTurn', type: 'boolean', label: 'Extra turn', help: 'Go again after finding a match.' },
    { key: 'peeks', type: 'integer', label: 'Telescope peeks', help: 'Secret looks each player gets per game.', min: 0, max: 3 },
  ],
  artwork: { planet: 'binary', landscape: 'dunes', primary: '#A78BFF', secondary: '#FF8FD0', accent: '#FFC85C', sky: '#1C1250', ground: '#4A2A86' },
  template: { name: 'Memory matching', blurb: 'Players uncover hidden cards and collect matching sets.' },

  createInitialState({ players, config, rng }) {
    const symbols = shuffle(rng, Array.from({ length: SYMBOL_COUNT }, (_, i) => i)).slice(0, config.sets)
    const deck = shuffle(rng, symbols.flatMap((x) => Array<number>(config.matchSize).fill(x)))
    const each = <T,>(v: T) => Object.fromEntries(players.map((p) => [p.id, v]))
    return {
      config, order: players.map((p) => p.id), names: Object.fromEntries(players.map((p) => [p.id, p.name])),
      deck, owner: deck.map(() => null), faceUp: [], turn: 0, phase: 'pick', scores: each(0),
      streak: 0, bestStreak: 0, tries: 0, peeksLeft: each(config.peeks), peek: each(null), walkover: false,
    }
  },
  getActivePlayers: (s) => (s.phase === 'pick' ? [s.order[s.turn]!] : []),
  getLegalActions(s, id) {
    if (s.phase !== 'pick' || s.order[s.turn] !== id) return []
    const down = s.deck.map((_, i) => i).filter((i) => !s.owner[i] && !s.faceUp.includes(i))
    const out: TwinAction[] = down.map((card) => ({ type: 'flip', card }))
    if (!s.faceUp.length && s.peeksLeft[id]! > 0) out.push(...down.map((card): TwinAction => ({ type: 'peek', card })))
    return out
  },
  validateAction(s, id, action) {
    if (s.phase === 'done') return no('This game is over.')
    if (!s.order.includes(id)) return no('You are not playing in this game.')
    if (s.phase === 'reveal') return no('Take a good look. The cards are about to turn back over.')
    if (s.order[s.turn] !== id) return no(\`It is \${s.names[s.order[s.turn]!]}'s turn.\`)
    if (matchesLegal(this.getLegalActions(s, id), action)) return ok
    const a = (action ?? {}) as { type?: unknown; card?: unknown }
    if (a.type === 'peek') return no(s.faceUp.length ? 'Use the telescope before turning over a card.' : 'You have no telescope peeks left.')
    if (typeof a.card === 'number' && s.owner[a.card]) return no('That card has already been collected.')
    if (typeof a.card === 'number' && s.faceUp.includes(a.card)) return no('That card is already face up.')
    return no('That is not a card on this table.')
  },
  applyAction(prev, id, action) {
    const s = structuredClone(prev)
    const me = s.names[id]!
    const label = cardName(action.card, columnsFor(s.deck.length))
    if (action.type === 'peek') {
      s.peeksLeft[id]!--
      s.peek[id] = { card: action.card, symbol: s.deck[action.card]! }
      return { state: s, events: [{ kind: 'peek', playerId: id, text: \`\${me} pointed a telescope at \${label}\` }] }
    }
    s.peek[id] = null
    s.faceUp.push(action.card)
    const events: GameEvent[] = [{ kind: 'flip', playerId: id, text: \`\${me} turned over \${label}\` }]
    const same = s.faceUp.every((c) => s.deck[c] === s.deck[s.faceUp[0]!])
    // A triplet attempt fails as soon as two cards differ.
    if (!same) {
      s.tries++
      s.streak = 0
      s.phase = 'reveal'
      events.push({ kind: 'miss', playerId: id, text: 'No match this time' })
    } else if (s.faceUp.length === s.config.matchSize) {
      s.tries++
      s.faceUp.forEach((c) => (s.owner[c] = id))
      s.faceUp = []
      s.scores[id]!++
      s.streak++
      s.bestStreak = Math.max(s.bestStreak, s.streak)
      events.push({ kind: 'match', playerId: id, text: \`\${me} found a match!\` })
      if (s.owner.every(Boolean)) {
        s.phase = 'done'
        events.push({ kind: 'end', text: 'Every star has found its twin' })
      } else if (!s.config.extraTurn) nextTurn(s)
    }
    return { state: s, events }
  },
  getTimedStep: (s) => (s.phase === 'reveal' ? { afterMs: 1900, key: \`reveal-\${s.tries}\` } : null),
  applyTimedStep(prev) {
    const s = structuredClone(prev)
    s.faceUp = []
    s.phase = 'pick'
    nextTurn(s)
    return { state: s, events: [{ kind: 'conceal', text: \`Over to \${s.names[s.order[s.turn]!]}\` }] }
  },
  getPublicState(s): TwinPublic {
    return {
      config: s.config, order: s.order, columns: columnsFor(s.deck.length), turn: s.turn, phase: s.phase, scores: s.scores,
      cards: s.deck.map((symbol, i) => {
        const up = s.faceUp.includes(i)
        return { symbol: up || s.owner[i] ? symbol : null, owner: s.owner[i]!, up }
      }),
      setsLeft: s.owner.filter((o) => !o).length / s.config.matchSize,
      peeksLeft: s.peeksLeft,
    }
  },
  getPlayerState: (s, id): TwinPrivate => ({ peek: s.peek[id] ?? null, peeksLeft: s.peeksLeft[id] ?? 0 }),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const best = Math.max(...s.order.map((id) => s.scores[id]!))
    const winners = s.order.filter((id) => s.scores[id] === best)
    const draw = winners.length > 1
    const set = s.config.matchSize === 2 ? 'pair' : 'triplet'
    return {
      outcome: draw ? 'draw' : 'win', winnerIds: draw ? [] : winners,
      reason: s.walkover ? 'Everyone else left the game' : draw ? \`\${winners.map((w) => s.names[w]).join(' and ')} tied on \${plural(best, set)}\` : \`Found \${plural(best, set)}\`,
      ranking: s.order
        .map((playerId) => ({ playerId, score: s.scores[playerId]!, detail: plural(s.scores[playerId]!, set), rank: 1 + s.order.filter((o) => s.scores[o]! > s.scores[playerId]!).length }))
        .sort((a, b) => a.rank - b.rank),
      stats: [
        { label: 'Attempts', value: String(s.tries) },
        { label: 'Longest streak', value: String(s.bestStreak) },
        { label: 'Cards', value: String(s.deck.length) },
      ],
    }
  },
  serializeState: (s) => JSON.stringify(s),
  restoreState: (d) => JSON.parse(d) as TwinState,
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    const seat = s.order.indexOf(id)
    if (seat < 0 || s.phase === 'done') return { state: s, events: [] }
    s.order.splice(seat, 1)
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    if (s.order.length === 1) {
      s.phase = 'done'
      s.walkover = true
      return { state: s, events }
    }
    if (seat === s.turn) {
      s.faceUp = []
      s.phase = 'pick'
      s.streak = 0
    }
    if (s.turn > seat) s.turn--
    s.turn %= s.order.length
    return { state: s, events }
  },
}

function nextTurn(s: TwinState) {
  s.peek[s.order[s.turn]!] = null
  s.turn = (s.turn + 1) % s.order.length
  s.streak = 0
}
`;export{e as default};