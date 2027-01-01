var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { shuffle } from '../../../shared/rng'
import { judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { ahead, cardName, DECK, LAST, PICTURES, SHORTCUTS, SPACES, STICKY, type Card } from './trail'

export const config = z.strictObject({ sticky: z.boolean(), backwards: z.boolean() })
export type Config = z.infer<typeof config>
export interface State extends Seats {
  config: Config
  at: Record<string, number>
  stuck: Record<string, boolean>
  turn: string
  /** Secret: the face-down deck, next card last. */
  deck: Card[]
  discard: Card[]
  last: { playerId: string; card: Card; from: number; to: number; via: number | null; note: string; n: number } | null
  winner: string | null
  draws: number
  slips: number
}
export type Action = { type: 'draw' }
export interface Public extends PanelInfo { config: Config; at: Record<string, number>; stuck: Record<string, boolean>; turn: string; deckLeft: number; last: State['last']; winner: string | null }

export const engine: GameDefinition<State, Action, Config> = {
  id: 'sugar-trail',
  version: '1.0.0',
  title: 'Sugar Trail',
  tagline: 'No reading, no counting, just sweets. Plays by the rules of Candy Land.',
  description: 'Turn over a card and skip along the sweets to the next space of that colour. Watch out for the sticky spots on the way to the castle.',
  galaxy: 'Family Games',
  solarSystem: 'First Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 6 },
  estimatedDuration: [10, 20],
  difficulty: 'easy',
  ageGuidance: '3+',
  mechanics: ['Race', 'Card drawing', 'Luck'],
  tags: ['family', 'kids', 'race'],
  components: ['Winding path of 134 spaces', '64 cards', 'Playing pieces'],
  objective: 'Be the first to reach the Castle at the end of the path.',
  credits: 'Original sweets and artwork made for Planet Play, with the rules of Candy Land (1984). Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'Be the first to reach the Castle at the end of the path.' },
    { title: 'On your turn', body: 'Draw one card and your piece moves where it says. Then your turn is over. Let the youngest player go first.' },
    { title: 'One colour block', body: 'Move ahead to the first space of that colour.' },
    { title: 'Two colour blocks', body: 'Move ahead to the second space of that colour.' },
    { title: 'Picture cards', body: c.backwards ? 'Move to the pink space with the same picture, forwards or backwards.' : 'Move forward to the pink space with the same picture. If it is behind you, stay where you are.' },
    { title: 'Shortcuts', body: 'Land exactly on the space under the Rainbow Bridge or the Gumdrop Tunnel and you go straight across to the other side.' },
    ...(c.sticky ? [{ title: 'Sticky spots', body: 'Land exactly on one of the three sticky spaces and you are stuck. You still draw a card each turn, but you only move once you draw the colour of the space you are on: yellow in the Gumdrop Goo, blue in the Lollipop Thicket, red in the Treacle Bog.' }] : []),
    { title: 'Sharing', body: 'Any number of pieces may be on one space.' },
    { title: 'Winning', body: 'Reach the last purple space, or draw a colour that has no space left ahead of you, and you are in the Castle.' },
  ],
  defaultConfiguration: { sticky: true, backwards: true },
  configurationSchema: config,
  configurationFields: [
    { key: 'sticky', type: 'boolean', label: 'Sticky spots', help: 'Three spaces hold you until you draw their colour.' },
    { key: 'backwards', type: 'boolean', label: 'Pictures can send you back', help: 'Turn this off for a kinder game with small children.' },
  ],
  artwork: { skin: 'sugar-trail', planet: 'banded', landscape: 'mesas', primary: '#F26CA7', secondary: '#7A3B8F', accent: '#FFE7B8', sky: '#3B1236', ground: '#6A2350' },

  createInitialState: ({ players, config, rng }) => ({
    ...seatsOf(players), config, at: Object.fromEntries(players.map((p) => [p.id, 0])), stuck: Object.fromEntries(players.map((p) => [p.id, false])),
    turn: players[0]!.id, deck: shuffle(rng, DECK), discard: [], last: null, winner: null, draws: 0, slips: 0,
  }),
  getActivePlayers: (s) => (s.winner ? [] : [s.turn]),
  getLegalActions: (s, id) => (!s.winner && s.turn === id ? [{ type: 'draw' }] : []),
  validateAction(s, id, action) { return judge(this, s, id, action) },
  applyAction(prev, id, _a, rng) {
    const s = structuredClone(prev)
    const me = s.names[id]!
    if (!s.deck.length) { s.deck = shuffle(rng, s.discard); s.discard = [] }
    const card = s.deck.pop()!
    s.discard.push(card)
    s.draws++
    const from = s.at[id]!
    let to: number = card.picture ? PICTURES[card.picture] : ahead(from, card.colour!, card.two)
    let via: number | null = null
    let note = \`\${me} drew \${cardName(card)}\`
    let kind = 'move'
    const colourHere = SPACES[from]?.colour
    if (s.stuck[id] && card.colour !== colourHere) {
      to = from
      note += \` and is still stuck in \${STICKY[from]}\`
      kind = 'miss'
    } else {
      s.stuck[id] = false
      if (card.picture && to < from) {
        if (s.config.backwards) { s.slips++; note += ' and slid back'; kind = 'hazard' }
        else { to = from; note += ', which is behind them'; kind = 'miss' }
      }
      if (to !== from && SHORTCUTS[to]) { via = to; note += \` and took the \${SHORTCUTS[to].name}\`; to = SHORTCUTS[to].to; kind = 'match' }
      else if (to !== from && STICKY[to] && s.config.sticky) { s.stuck[id] = true; note += \` and got stuck in \${STICKY[to]}\`; kind = 'hazard' }
    }
    s.at[id] = to
    s.last = { playerId: id, card, from, to, via, note, n: s.draws }
    const events: GameEvent[] = [{ kind, playerId: id, text: note }]
    if (to >= LAST) { s.winner = id; events.push({ kind: 'crown', playerId: id, text: \`\${me} reached the Castle\` }) }
    else s.turn = nextAfter(s.order, id)
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, at: s.at, stuck: s.stuck, turn: s.turn, deckLeft: s.deck.length, last: s.last, winner: s.winner,
    tally: Object.fromEntries(s.order.map((id) => [id, s.at[id]! >= LAST ? 'Home' : s.stuck[id] ? 'Stuck' : \`\${LAST - s.at[id]!} to go\`])),
  }),
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (!s.winner) return null
    return {
      outcome: 'win', winnerIds: [s.winner], reason: s.at[s.winner]! >= LAST ? 'First to the Castle' : 'Everyone else left the table',
      ranking: rankBy(s.order, (id) => s.at[id]!, (id) => (s.at[id]! >= LAST ? 'the Castle' : \`\${plural(LAST - s.at[id]!, 'space')} to go\`), [s.winner]),
      stats: [{ label: 'Cards drawn', value: String(s.draws) }, { label: 'Slides back', value: String(s.slips) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.winner) return { state: s, events: [] }
    const next = nextAfter(s.order, id)
    s.order = s.order.filter((x) => x !== id)
    delete s.at[id]; delete s.stuck[id]
    if (s.turn === id) s.turn = next
    if (s.last?.playerId === id) s.last = null
    if (s.order.length === 1) s.winner = s.order[0]!
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};