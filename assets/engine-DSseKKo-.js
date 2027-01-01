var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt } from '../../../shared/rng'
import { highestStarts, judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'

export const UPPER = ['aces', 'twos', 'threes', 'fours', 'fives', 'sixes'] as const
export const LOWER = ['three', 'four', 'house', 'small', 'large', 'five', 'chance'] as const
export const BOXES = [...UPPER, ...LOWER] as const
export type Box = (typeof BOXES)[number]
export const BOX_NAME: Record<Box, string> = {
  aces: 'Aces', twos: 'Twos', threes: 'Threes', fours: 'Fours', fives: 'Fives', sixes: 'Sixes',
  three: '3 of a Kind', four: '4 of a Kind', house: 'Full House', small: 'Small Straight', large: 'Large Straight', five: '5 of a Kind', chance: 'Chance',
}
export const config = z.strictObject({ jokers: z.boolean() })
export type Config = z.infer<typeof config>
export type Card = Partial<Record<Box, number>>
export interface State extends Seats {
  config: Config
  cards: Record<string, Card>
  /** 100-point bonus chips for extra fives of a kind. */
  chips: Record<string, number>
  turn: string
  dice: number[]
  /** Dice kept from the previous roll, for the TV. */
  kept: boolean[]
  rolls: number
  opening: { starter: string; total: number }
  last: { playerId: string; box: Box; points: number; chip: boolean } | null
  done: boolean
}
export type Action = { type: 'roll'; keep: boolean[] } | { type: 'score'; box: Box }
export interface Public extends PanelInfo { config: Config; cards: Record<string, Card>; chips: Record<string, number>; totals: Record<string, Totals>; turn: string; dice: number[]; kept: boolean[]; rolls: number; opening: State['opening']; last: State['last']; worth: Partial<Record<Box, number>>; done: boolean }
export interface Totals { upper: number; bonus: number; lower: number; chips: number; total: number }

const sum = (d: readonly number[]) => d.reduce((a, b) => a + b, 0)
/** What these dice score in a box on their own merits. */
export function plainScore(dice: readonly number[], box: Box): number {
  const n = [0, 0, 0, 0, 0, 0, 0]
  dice.forEach((d) => n[d]!++)
  const most = Math.max(...n)
  const run = (len: number) => [1, 2, 3].some((from) => from + len <= 7 && Array.from({ length: len }, (_, i) => n[from + i]!).every(Boolean))
  switch (box) {
    case 'three': return most >= 3 ? sum(dice) : 0
    case 'four': return most >= 4 ? sum(dice) : 0
    case 'house': return n.includes(3) && n.includes(2) ? 25 : 0
    case 'small': return run(4) ? 30 : 0
    case 'large': return run(5) ? 40 : 0
    case 'five': return most === 5 ? 50 : 0
    case 'chance': return sum(dice)
    default: { const face = UPPER.indexOf(box) + 1; return n[face]! * face }
  }
}
const isFive = (dice: readonly number[]) => dice.every((d) => d === dice[0])
/**
 * Every box that may be filled now, with its score. A second five of a kind follows the Joker rules:
 * its own upper box first, then any lower box at full value, then a zero in the upper section.
 */
export function options(card: Card, dice: readonly number[], jokers: boolean): Partial<Record<Box, number>> {
  const open = BOXES.filter((b) => card[b] === undefined)
  if (jokers && isFive(dice) && card.five !== undefined) {
    const own = UPPER[dice[0]! - 1]!
    if (card[own] === undefined) return { [own]: sum(dice) }
    const low = LOWER.filter((b) => card[b] === undefined)
    if (low.length) return Object.fromEntries(low.map((b) => [b, b === 'house' ? 25 : b === 'small' ? 30 : b === 'large' ? 40 : sum(dice)]))
    return Object.fromEntries(open.map((b) => [b, 0]))
  }
  return Object.fromEntries(open.map((b) => [b, plainScore(dice, b)]))
}
export function totals(card: Card, chips: number): Totals {
  const upper = UPPER.reduce((a, b) => a + (card[b] ?? 0), 0)
  const bonus = upper >= 63 ? 35 : 0
  const lower = LOWER.reduce((a, b) => a + (card[b] ?? 0), 0)
  return { upper, bonus, lower, chips: chips * 100, total: upper + bonus + lower + chips * 100 }
}
const filled = (c: Card) => Object.keys(c).length
const total = (s: State, id: string) => totals(s.cards[id]!, s.chips[id]!).total
const NONE = [false, false, false, false, false]
/** Every way to keep some of the dice, apart from keeping them all. */
const KEEPS = Array.from({ length: 31 }, (_, m) => [0, 1, 2, 3, 4].map((i) => Boolean(m & (1 << i))))

export const engine: GameDefinition<State, Action, Config> = {
  id: 'riverboat-five',
  version: '1.0.0',
  title: 'Riverboat Five',
  tagline: 'Three rolls, thirteen boxes, one hot streak. Plays by the rules of Yahtzee.',
  description: 'Roll five dice up to three times, keep what you like and fill a box on your score card. Every box counts once, so choose when to be bold.',
  galaxy: 'The Classics',
  solarSystem: 'Dice Games',
  parentGameId: null,
  minPlayers: 1,
  maxPlayers: 8,
  engineLimits: { min: 1, max: 8 },
  estimatedDuration: [20, 40],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Dice', 'Push your luck', 'Set collection'],
  tags: ['family', 'party', 'solo'],
  components: ['Five dice', 'Dice cup', 'Score cards', 'Bonus chips'],
  objective: 'Have the highest total when every score card is full.',
  credits: 'Dice game played to the rules of Yahtzee. Paddle steamer artwork made for Planet Play. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'Have the highest total once everyone has filled all 13 boxes.' },
    { title: 'Your turn', body: 'Roll all five dice. You may then roll again twice more, keeping any dice you like each time, even ones you rolled again before. You can stop after any roll. Everyone rolls once before the game, and the highest total goes first.' },
    { title: 'Scoring', body: 'After rolling you must fill one empty box. If your dice do not fit, or you prefer to, take a zero. A box is only filled once.' },
    { title: 'Upper section', body: 'Aces to Sixes score the total of that number only. Reach 63 or more in this section for a bonus of 35.' },
    { title: 'Lower section', body: '3 of a Kind and 4 of a Kind: the total of all five dice.\\nFull House, three of one number and two of another: 25.\\nSmall Straight, four in sequence: 30.\\nLarge Straight, five in sequence: 40.\\n5 of a Kind: 50.\\nChance: the total of any five dice.' },
    ...(c.jokers ? [
      { title: 'Bonus chips', body: 'Roll another 5 of a Kind after scoring 50 for the first one and you earn a bonus chip worth 100. If you took a zero there, you get no chip.' },
      { title: 'Joker rules', body: 'Once the 5 of a Kind box is filled, a new 5 of a Kind must go in the upper box for its number. If that is taken, it may fill any open lower box at full value: 25 for a Full House, 30 for a Small Straight, 40 for a Large Straight, or the total of the dice. If those are taken too, it is a zero in an open upper box.' },
    ] : []),
    { title: 'Winning', body: 'The highest grand total wins. You can also play alone and try to beat your best.' },
  ],
  defaultConfiguration: { jokers: true },
  configurationSchema: config,
  configurationFields: [{ key: 'jokers', type: 'boolean', label: 'Bonus chips and Joker rules', help: 'Extra fives of a kind earn 100 points and can fill other boxes.' }],
  artwork: { skin: 'riverboat-five', planet: 'banded', landscape: 'mesas', primary: '#E2A93B', secondary: '#1E5A66', accent: '#F9E9C6', sky: '#10222E', ground: '#5B2A2F' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const opening = players.length > 1 ? highestStarts(rng, seats.order, 5) : { starter: players[0]!.id, total: 0 }
    return {
      ...seats, config, cards: Object.fromEntries(seats.order.map((id) => [id, {}])), chips: Object.fromEntries(seats.order.map((id) => [id, 0])),
      turn: opening.starter, dice: [1, 2, 3, 4, 5], kept: NONE, rolls: 0, opening, last: null, done: false,
    }
  },
  getActivePlayers: (s) => (s.done ? [] : [s.turn]),
  getLegalActions(s, id) {
    if (s.done || s.turn !== id) return []
    if (!s.rolls) return [{ type: 'roll', keep: NONE }]
    return [
      ...(Object.keys(options(s.cards[id]!, s.dice, s.config.jokers)) as Box[]).map((box): Action => ({ type: 'score', box })),
      ...(s.rolls < 3 ? KEEPS.map((keep): Action => ({ type: 'roll', keep })) : []),
    ]
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => a.type === 'roll' ? (s.rolls >= 3 ? 'You have rolled three times. Fill a box now.' : 'Choose which dice to roll again.')
      : a.type === 'score' ? (!s.rolls ? 'Roll the dice first.' : s.cards[id]![a.box as Box] !== undefined ? 'That box is already filled.' : 'A second 5 of a Kind cannot go there yet.') : 'That is not a move in this game.')
  },
  applyAction(prev, id, action, rng) {
    const s = structuredClone(prev)
    const me = s.names[id]!
    if (action.type === 'roll') {
      s.dice = s.dice.map((d, i) => (action.keep[i] ? d : randomInt(rng, 1, 6)))
      s.kept = [...action.keep]
      s.rolls++
      const events: GameEvent[] = [{ kind: 'roll', playerId: id, text: \`\${me} rolled \${s.dice.join(' ')}\` }]
      if (isFive(s.dice)) events.push({ kind: 'crown', playerId: id, text: \`Five of a kind for \${me}!\` })
      return { state: s, events }
    }
    const points = options(s.cards[id]!, s.dice, s.config.jokers)[action.box]!
    const chip = s.config.jokers && isFive(s.dice) && s.cards[id]!.five === 50
    if (chip) s.chips[id]!++
    s.cards[id]![action.box] = points
    s.last = { playerId: id, box: action.box, points, chip }
    const events: GameEvent[] = [{ kind: points ? 'match' : 'miss', playerId: id, text: \`\${me} scored \${points} in \${BOX_NAME[action.box]}\${chip ? ' and won a bonus chip' : ''}\` }]
    advance(s, id)
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, cards: s.cards, chips: s.chips, totals: Object.fromEntries(s.order.map((id) => [id, totals(s.cards[id]!, s.chips[id]!)])), turn: s.turn, dice: s.dice, kept: s.kept, rolls: s.rolls,
    opening: s.opening, last: s.last, worth: s.rolls && !s.done ? options(s.cards[s.turn]!, s.dice, s.config.jokers) : {}, done: s.done,
    tally: Object.fromEntries(s.order.map((id) => [id, String(total(s, id))])),
    progress: (() => { const n = s.order.reduce((a, id) => a + filled(s.cards[id]!), 0); const of = s.order.length * 13; return { label: 'Boxes filled', text: \`\${n} of \${of}\`, value: n / of } })(),
  }),
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (!s.done) return null
    const best = Math.max(...s.order.map((id) => total(s, id)))
    const winners = s.order.filter((id) => total(s, id) === best)
    const alone = s.order.length === 1
    const one = winners.length === 1
    return {
      outcome: one ? 'win' : 'draw', winnerIds: one ? winners : [], ...(alone ? { headline: \`\${best} points\` } : {}),
      reason: alone ? 'A full score card' : one ? \`The highest total, \${best}\` : \`Level on \${best}\`,
      ranking: rankBy(s.order, (id) => total(s, id), (id) => plural(total(s, id), 'point')),
      stats: [
        { label: 'Fives of a kind', value: String(s.order.reduce((a, id) => a + (s.cards[id]!.five === 50 ? 1 : 0) + s.chips[id]!, 0)) },
        { label: 'Upper bonuses', value: String(s.order.filter((id) => totals(s.cards[id]!, 0).bonus).length) },
        { label: 'Boxes left at zero', value: String(s.order.reduce((a, id) => a + Object.values(s.cards[id]!).filter((v) => v === 0).length, 0)) },
      ],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.done) return { state: s, events: [] }
    const next = nextAfter(s.order, id)
    s.order = s.order.filter((x) => x !== id)
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    if (s.last?.playerId === id) s.last = null
    if (s.order.length <= 1) s.done = true
    else if (s.turn === id) { s.turn = next; s.rolls = 0; if (filled(s.cards[next]!) === 13) advance(s, next) }
    return { state: s, events }
  },
}

/** Passes the dice to the next player with an empty box, or ends the game. */
function advance(s: State, from: string) {
  s.rolls = 0
  s.kept = NONE
  const canPlay = (id: string) => filled(s.cards[id]!) < 13
  if (!s.order.some(canPlay)) s.done = true
  else s.turn = nextAfter(s.order, from, canPlay)
}
`;export{e as default};