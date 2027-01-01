var e=`import { z } from 'zod'
import { no, ok, plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle, type Rng } from '../../../shared/rng'
import { highestStarts, judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { BORDERS, CONTINENTS, LANDS } from './world'

export const config = z.strictObject({
  mode: z.enum(['world', 'capital', 'capital-short', 'mission']), setup: z.enum(['claim', 'dealt']), sets: z.enum(['rising', 'slow']), fortify: z.enum(['adjacent', 'connected']),
  defence: z.enum(['auto', 'ask']), rounds: z.union([z.literal(0), z.literal(8), z.literal(12), z.literal(20)]),
})
export type Config = z.infer<typeof config>
/** Owner of armies that belong to nobody. */
export const NEUTRAL = 'neutral'
export const WILD = 42
export const ARMS = ['Infantry', 'Cavalry', 'Artillery'] as const
/** The picture on a card. Cards 0 to 41 are the territories, 42 and 43 are wild. */
export const armOf = (card: number) => (card >= WILD ? -1 : card % 3)
const START: Record<number, number> = { 2: 40, 3: 35, 4: 30, 5: 25, 6: 20 }
export type Mission = { kind: 'destroy'; who: string } | { kind: 'hold'; continents: number[] } | { kind: 'lands'; n: number; armies: number }
const COMMON: Mission[] = [
  { kind: 'hold', continents: [4, 1] }, { kind: 'hold', continents: [4, 3] }, { kind: 'hold', continents: [0, 3] }, { kind: 'hold', continents: [0, 5] },
  { kind: 'lands', n: 18, armies: 2 }, { kind: 'lands', n: 24, armies: 1 },
]
export interface Battle { from: number; to: number; attack: number[]; defend: number[]; lost: [number, number]; captured: boolean; n: number }
export interface State extends Seats {
  config: Config
  owner: string[]
  armies: number[]
  /** Armies still in hand. */
  pool: Record<string, number>
  phase: 'claim' | 'place' | 'muster' | 'capital' | 'deploy' | 'attack' | 'defend' | 'occupy' | 'forced' | 'fortify' | 'done'
  /** In a two-player set-up: your armies still to place this turn, then the neutral one. */
  step: number
  turn: string
  round: number
  first: string
  deck: number[]
  discard: number[]
  cards: Record<string, number[]>
  traded: number
  /** Where the armies of this turn came from. */
  income: { lands: number; continents: number[]; sets: number } | null
  bonusUsed: boolean
  battle: Battle | null
  pending: { from: number; to: number; dice: number } | null
  captured: boolean
  capitals: Record<string, number>
  missions: Record<string, Mission>
  out: string[]
  winner: string | null
  reason: string
  battles: number
  last: { playerId: string; text: string; n: number } | null
}
export type Action =
  | { type: 'claim'; at: number } | { type: 'deploy'; at: number; n: number } | { type: 'capital'; at: number } | { type: 'trade'; cards: number[]; bonus: number }
  | { type: 'attack'; from: number; to: number; dice: number } | { type: 'blitz'; from: number; to: number } | { type: 'defend'; dice: number } | { type: 'occupy'; n: number }
  | { type: 'halt' } | { type: 'fortify'; from: number; to: number; n: number } | { type: 'end' }
export interface Public extends PanelInfo {
  config: Config; owner: string[]; armies: number[]; pool: Record<string, number>; phase: State['phase']; step: number; turn: string; round: number; counts: Record<string, number>; deck: number; nextSet: number
  income: State['income']; battle: Battle | null; pending: State['pending']; captured: boolean; out: string[]; capitals: Record<string, number> | null; missions: Record<string, Mission> | null; lands: Record<string, number>; troops: Record<string, number>; held: (string | null)[]
  winner: string | null; last: State['last']; neutral: boolean
}
export interface Private { cards: number[]; mission: Mission | null; capital: number | null }

const all = LANDS.map((_, t) => t)
export const mode = (s: Pick<State, 'config'> & { seats?: number }, players: number) => (s.config.mode === 'mission' && players < 3 ? 'world' : s.config.mode)
export const landsOf = (s: Pick<State, 'owner'>, id: string) => all.filter((t) => s.owner[t] === id)
const holds = (s: Pick<State, 'owner'>, id: string, c: number) => CONTINENTS[c]!.lands.every((t) => s.owner[t] === id)
const alive = (s: State) => s.order.filter((id) => !s.out.includes(id))
/** What the next set of cards is worth, counting every set traded by anybody. */
export const setValue = (traded: number, sets: Config['sets']) => (sets === 'slow' ? 4 + traded : traded < 5 ? 4 + 2 * traded : 15 + 5 * (traded - 5))
export function isSet(cards: readonly number[]): boolean {
  if (cards.length !== 3 || new Set(cards).size !== 3) return false
  const arms = cards.map(armOf).filter((a) => a >= 0)
  return arms.length < 3 || new Set(arms).size !== 2
}
export function setsOf(cards: readonly number[]): number[][] {
  const out: number[][] = []
  for (let a = 0; a < cards.length; a++) for (let b = a + 1; b < cards.length; b++) for (let c = b + 1; c < cards.length; c++) { const s = [cards[a]!, cards[b]!, cards[c]!]; if (isSet(s)) out.push(s) }
  return out
}
/** Your own territories that can be reached from one of yours without leaving your land. */
export function linked(s: Pick<State, 'owner'>, from: number): number[] {
  const seen = new Set([from])
  for (const t of seen) for (const n of BORDERS[t]!) if (s.owner[n] === s.owner[from]) seen.add(n)
  seen.delete(from)
  return [...seen]
}
export const targets = (s: Pick<State, 'owner' | 'armies'>, from: number) => (s.armies[from]! < 2 ? [] : BORDERS[from]!.filter((t) => s.owner[t] !== s.owner[from]))
export const moveTargets = (s: Pick<State, 'owner' | 'armies' | 'config'>, from: number) => (s.armies[from]! < 2 ? [] : s.config.fortify === 'connected' ? linked(s, from) : BORDERS[from]!.filter((t) => s.owner[t] === s.owner[from]))
export const missionText = (m: Mission, names: (id: string) => string) => m.kind === 'destroy' ? \`See every army of \${names(m.who)} gone from the board\` : m.kind === 'hold' ? \`Hold \${m.continents.map((c) => CONTINENTS[c]!.name).join(' and ')}\` : m.armies > 1 ? \`Hold \${m.n} territories with at least \${m.armies} armies on each\` : \`Hold \${m.n} territories of your choice\`

const amount = z.number().int().min(1).max(999)
const land = z.number().int().min(0).max(41)
const free = z.discriminatedUnion('type', [z.strictObject({ type: z.literal('deploy'), at: land, n: amount }), z.strictObject({ type: z.literal('fortify'), from: land, to: land, n: amount }), z.strictObject({ type: z.literal('occupy'), n: amount })])

export const engine: GameDefinition<State, Action, Config> = {
  id: 'tin-empires',
  version: '1.0.0',
  title: 'Tin Empires',
  tagline: 'The whole world on the nursery rug. Plays by the rules of Risk.',
  description: 'Tin soldiers march across a woven map of the world. Gather armies, trade cards, roll against your neighbours and decide just how far you trust that treaty.',
  galaxy: 'The Classics',
  solarSystem: 'Strategy Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 6,
  engineLimits: { min: 2, max: 6 },
  estimatedDuration: [60, 180],
  difficulty: 'medium',
  ageGuidance: '10+',
  mechanics: ['Area control', 'Dice battles', 'Set collection'],
  tags: ['strategy', 'long'],
  components: ['A map of 42 territories', 'Six armies', '44 cards', 'Red and white dice'],
  objective: 'Conquer the world, or finish your mission first.',
  credits: 'Played to the rules of Risk (1993). Woven map and tin soldiers made for Planet Play. Unofficial. Not connected with the publisher.',
  simultaneous: true,
  rules: (c) => [
    { title: 'Goal', body: c.mode === 'mission' ? 'Everyone has a secret mission on their phone. The first whose mission is complete wins, even if somebody else finished it for them. With two players there are no missions, and you play for the world.' : c.mode === 'world' ? 'Conquer the world: be the last player with armies on the map.' : \`Everyone picks one of their territories as Headquarters, in secret, and all are revealed together. Hold your own and \${c.mode === 'capital' ? 'every other Headquarters' : 'enough others to win: all of them with two or three players, 2 with four players, 3 with five or six'}. Losing your own does not put you out.\` },
    { title: 'Setting up', body: \`Armies each: 35 for three players, 30 for four, 25 for five, 20 for six. \${c.setup === 'claim' && c.mode !== 'mission' ? 'The highest throw claims a territory with one army, then the next player, until all 42 are taken. Then take turns to add one army at a time.' : 'The territories are dealt out with one army on each. Then everyone places the rest of their armies.'}\\nTwo players: each gets 14 territories and 40 armies, and a neutral army holds the rest. Take turns to place two of your own and one neutral army. Neutral armies only defend.\` },
    { title: 'New armies', body: \`At the start of your turn you get one army for every three territories, but never fewer than 3. Holding a whole continent adds: \${CONTINENTS.map((x) => \`\${x.name} \${x.bonus}\`).join(', ')}.\` },
    { title: 'Cards', body: \`If you captured anything this turn you get one card. Three with the same picture, three different ones, or any two and a wild card make a set. Trade a set at the start of your turn. You must if you hold 5 or more. \${c.sets === 'rising' ? 'Sets are worth 4, 6, 8, 10, 12, 15, then 5 more each time, whoever trades them.' : 'The first set is worth 4, and each one after that is worth 1 more, whoever trades it.'} If a card shows a territory you hold, put 2 extra armies there, once a turn.\` },
    { title: 'Attacking', body: 'Attack a territory that touches yours or is joined to it by a dashed line, from one with at least two armies. You throw up to three dice, always fewer than the armies you attack with. The defender throws up to two, but needs two armies for that. Compare the highest dice, then the next. The lower one loses an army, and the defender wins ties. Attack as often as you like.' },
    { title: 'Capturing', body: 'When the last defender falls, move in at least as many armies as the dice you threw, and leave at least one behind. If you wipe out a player you take their cards. With 6 or more you must trade sets at once until you have 4 or fewer.' },
    { title: 'Fortifying', body: c.fortify === 'adjacent' ? 'To end your turn you may move armies from one territory to one that touches it. Leave at least one behind.' : 'To end your turn you may move armies as often as you like between territories that are joined through your own land. Leave at least one behind.' },
    ...(c.rounds ? [{ title: 'Time limit', body: \`After \${c.rounds} rounds the player with the most territories wins. If level, the most armies.\` }] : []),
  ],
  defaultConfiguration: { mode: 'world', setup: 'claim', sets: 'rising', fortify: 'adjacent', defence: 'auto', rounds: 0 },
  configurationSchema: config,
  configurationFields: [
    { key: 'mode', type: 'choice', label: 'Goal', help: 'Secret missions need three players or more.', options: [{ value: 'world', label: 'World domination' }, { value: 'capital', label: 'Headquarters' }, { value: 'capital-short', label: 'Headquarters, shorter' }, { value: 'mission', label: 'Secret missions' }] },
    { key: 'setup', type: 'choice', label: 'Set-up', help: 'Dealing the territories is much quicker.', options: [{ value: 'claim', label: 'Claim in turn' }, { value: 'dealt', label: 'Dealt out' }] },
    { key: 'rounds', type: 'choice', label: 'Length', help: 'A limit is our own addition for evenings with an end.', options: [{ value: 0, label: 'To the end' }, { value: 8, label: '8 rounds' }, { value: 12, label: '12 rounds' }, { value: 20, label: '20 rounds' }] },
    { key: 'defence', type: 'choice', label: 'Defender’s dice', help: 'The defender can choose one or two dice for every throw, which takes longer.', options: [{ value: 'auto', label: 'As many as allowed' }, { value: 'ask', label: 'Defender chooses' }] },
    { key: 'sets', type: 'choice', label: 'Value of sets', help: 'Rule for experts: sets grow by only one army.', options: [{ value: 'rising', label: 'Classic, 4 6 8 10 12 15' }, { value: 'slow', label: 'Slow, 4 5 6 7' }] },
    { key: 'fortify', type: 'choice', label: 'Fortifying', help: 'Rule for experts: move along connected territories.', options: [{ value: 'adjacent', label: 'One move to a neighbour' }, { value: 'connected', label: 'Any connected moves' }] },
  ],
  artwork: { skin: 'tin-empires', planet: 'banded', landscape: 'mesas', primary: '#D9A441', secondary: '#A6382E', accent: '#F6E7C6', sky: '#2A1A14', ground: '#5B3A26' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const n = players.length
    const each = <T,>(make: () => T) => Object.fromEntries(seats.order.map((id) => [id, make()]))
    const { starter, total } = highestStarts(rng, seats.order, 1)
    const s: State = {
      ...seats, config, owner: all.map(() => ''), armies: all.map(() => 0), pool: each(() => START[n]!), phase: 'claim', step: 0, turn: starter, round: 1, first: starter, deck: shuffle(rng, Array.from({ length: 44 }, (_, i) => i)), discard: [], cards: each(() => []), traded: 0,
      income: null, bonusUsed: false, battle: null, pending: null, captured: false, capitals: {}, missions: {}, out: [], winner: null, reason: '', battles: 0, last: { playerId: starter, text: \`\${seats.names[starter]} threw \${total} and goes first\`, n: 0 },
    }
    const m = mode(s, n)
    if (m === 'mission') {
      const deck = shuffle(rng, [...seats.order.map((who): Mission => ({ kind: 'destroy', who })), ...COMMON])
      seats.order.forEach((id, i) => { const d = deck[i]!; s.missions[id] = d.kind === 'destroy' && d.who === id ? { kind: 'lands', n: 24, armies: 1 } : d })
    }
    if (n === 2 || config.setup === 'dealt' || m === 'mission') {
      const hands = n === 2 ? [...seats.order, NEUTRAL] : seats.order
      if (n === 2) s.pool[NEUTRAL] = START[2]!
      shuffle(rng, all).forEach((t, i) => { const id = hands[i % hands.length]!; s.owner[t] = id; s.armies[t] = 1; s.pool[id]!-- })
      s.phase = n === 2 ? 'place' : 'muster'
      s.step = 2
    }
    return s
  },
  getActivePlayers(s) {
    switch (s.phase) {
      case 'done': return []
      case 'muster': return s.order.filter((id) => s.pool[id])
      case 'capital': return s.order.filter((id) => s.capitals[id] === undefined)
      case 'defend': { const o = s.owner[s.pending!.to]!; return [o === NEUTRAL ? alive(s).find((id) => id !== s.turn)! : o] }
      default: return [s.turn]
    }
  },
  getLegalActions(s, id) {
    if (!this.getActivePlayers(s).includes(id)) return []
    const mine = landsOf(s, id)
    // Any number may be deployed. The list has one, and all of them.
    const some = (n: number) => (n > 1 ? [1, n] : [1])
    switch (s.phase) {
      case 'claim': return all.filter((t) => !s.owner[t]).map((at) => ({ type: 'claim', at }))
      case 'place': return (s.step ? mine : landsOf(s, NEUTRAL)).map((at) => ({ type: 'deploy', at, n: 1 }))
      case 'muster': return mine.flatMap((at) => some(s.pool[id]!).map((n): Action => ({ type: 'deploy', at, n })))
      case 'capital': return mine.map((at) => ({ type: 'capital', at }))
      case 'forced': return trades(s, id)
      case 'deploy': return s.cards[id]!.length >= 5 && s.income && !s.captured ? trades(s, id) : [...(s.captured ? [] : trades(s, id)), ...mine.flatMap((at) => some(s.pool[id]!).map((n): Action => ({ type: 'deploy', at, n })))]
      case 'attack': return [{ type: 'halt' }, ...mine.flatMap((from) => targets(s, from).flatMap((to): Action[] => [...[1, 2, 3].filter((d) => d < s.armies[from]!).map((dice): Action => ({ type: 'attack', from, to, dice })), ...(s.config.defence === 'auto' && s.armies[from]! > 3 ? [{ type: 'blitz', from, to } as const] : [])]))]
      case 'defend': return [1, 2].filter((d) => d <= s.armies[s.pending!.to]!).map((dice) => ({ type: 'defend', dice }))
      case 'occupy': { const { from, attack } = s.battle!; const most = s.armies[from]! - 1; return [...new Set([Math.min(attack.length, most), most])].map((n) => ({ type: 'occupy', n })) }
      case 'fortify': return [{ type: 'end' }, ...mine.flatMap((from) => moveTargets(s, from).flatMap((to) => some(s.armies[from]! - 1).map((n): Action => ({ type: 'fortify', from, to, n }))))]
    }
    return []
  },
  validateAction(s, id, action) {
    const p = free.safeParse(action)
    if (p.success && this.getActivePlayers(s).includes(id)) {
      const a = p.data
      if (a.type === 'deploy' && ((s.phase === 'deploy' && (s.captured || s.cards[id]!.length < 5)) || s.phase === 'muster')) return s.owner[a.at] !== id ? no('You can only place armies on your own territories.') : a.n > s.pool[id]! ? no(\`You have \${plural(s.pool[id]!, 'army', 'armies')} to place.\`) : ok
      if (a.type === 'occupy' && s.phase === 'occupy') { const { from, attack } = s.battle!; return a.n >= attack.length && a.n < s.armies[from]! ? ok : no(\`Move at least \${attack.length} and leave one behind.\`) }
      if (a.type === 'fortify' && s.phase === 'fortify') return s.owner[a.from] !== id || !moveTargets(s, a.from).includes(a.to) ? no('You cannot move armies there.') : a.n < s.armies[a.from]! ? ok : no('Leave at least one army behind.')
    }
    return judge(this, s, id, action, (a) => (s.phase === 'deploy' && s.cards[id]!.length >= 5 && a.type === 'deploy' ? 'You hold five cards or more, so trade a set first.' : s.phase === 'forced' ? 'You have too many cards. Trade a set first.' : a.type === 'attack' || a.type === 'blitz' ? 'You cannot attack like that.' : a.type === 'claim' ? 'Somebody already holds that territory.' : 'You cannot do that now.'))
  },
  applyAction(prev, id, action, rng) {
    const s = structuredClone(prev)
    const me = s.names[id]!
    const events: GameEvent[] = []
    const say = (kind: string, text: string, who = id) => { events.push({ kind, playerId: who, text }); s.last = { playerId: who, text, n: (s.last?.n ?? 0) + 1 } }
    switch (action.type) {
      case 'claim': {
        s.owner[action.at] = id
        s.armies[action.at] = 1
        s.pool[id]!--
        say('place', \`\${me} claimed \${LANDS[action.at]}\`)
        s.turn = nextAfter(s.order, id)
        if (!s.owner.includes('')) { s.phase = 'place'; s.step = 1 }
        break
      }
      case 'deploy': {
        const mine = s.phase !== 'place' || s.step > 0
        const from = mine ? id : NEUTRAL
        s.armies[action.at]! += action.n
        s.pool[from]! -= action.n
        say('place', \`\${mine ? me : 'Neutral'}: \${plural(action.n, 'army', 'armies')} to \${LANDS[action.at]}\`)
        if (s.phase === 'place') {
          if (s.pool[NEUTRAL] === undefined) s.turn = nextAfter(s.order, id, (o) => s.pool[o]! > 0)
          else if (s.step) s.step--
          else { s.step = 2; s.turn = nextAfter(s.order, id) }
        }
        if (s.phase === 'deploy') { if (!s.pool[id]) s.phase = 'attack' }
        else if (Object.values(s.pool).every((n) => !n)) begin(s, events)
        break
      }
      case 'capital': {
        s.capitals[id] = action.at
        events.push({ kind: 'place', playerId: id, text: \`\${me} has chosen a Headquarters\` })
        if (s.order.every((o) => s.capitals[o] !== undefined)) { s.turn = s.first; startTurn(s, events) }
        break
      }
      case 'trade': {
        const worth = setValue(s.traded, s.config.sets)
        s.traded++
        s.cards[id] = s.cards[id]!.filter((c) => !action.cards.includes(c))
        s.discard.push(...action.cards)
        s.pool[id]! += worth
        if (s.income) s.income.sets += worth
        if (action.bonus >= 0) { s.armies[action.bonus]! += 2; s.bonusUsed = true }
        say('match', \`\${me} traded a set for \${worth} armies\${action.bonus >= 0 ? \`, and 2 more on \${LANDS[action.bonus]}\` : ''}\`)
        if (s.phase === 'forced' && s.cards[id]!.length <= 4) s.phase = 'deploy'
        break
      }
      case 'attack': {
        const dice = s.armies[action.to]! > 1 ? 2 : 1
        if (s.config.defence === 'ask' && dice > 1) { s.pending = { from: action.from, to: action.to, dice: action.dice }; s.phase = 'defend'; say('peek', \`\${me} attacks \${LANDS[action.to]} from \${LANDS[action.from]}\`) }
        else fight(s, action.from, action.to, action.dice, dice, rng, say)
        break
      }
      case 'blitz': {
        // Three dice against as many as the defender may throw, until it falls or three dice are no longer possible.
        const [a, d] = [s.armies[action.from]!, s.armies[action.to]!]
        while (s.phase === 'attack' && s.armies[action.from]! > 3) fight(s, action.from, action.to, 3, Math.min(2, s.armies[action.to]!), rng, () => {})
        const b = s.battle!
        b.lost = [a - s.armies[action.from]!, d - (b.captured ? 0 : s.armies[action.to]!)]
        say(b.captured ? 'capture' : 'miss', \`\${me} \${b.captured ? 'took' : 'could not take'} \${LANDS[action.to]}. Losses: \${b.lost[0]} attacking, \${b.lost[1]} defending\`)
        break
      }
      case 'defend': { const p = s.pending!; s.pending = null; s.phase = 'attack'; fight(s, p.from, p.to, p.dice, action.dice, rng, say); break }
      case 'occupy': occupy(s, action.n, events); break
      case 'halt': {
        if (s.captured) {
          if (!s.deck.length) { s.deck = shuffle(rng, s.discard); s.discard = [] }
          const card = s.deck.pop()
          if (card !== undefined) { s.cards[id]!.push(card); events.push({ kind: 'peek', playerId: id, text: \`\${me} earned a card\` }) }
        }
        s.phase = 'fortify'
        if (!landsOf(s, id).some((t) => moveTargets(s, t).length)) endTurn(s, events)
        break
      }
      case 'fortify': {
        s.armies[action.from]! -= action.n
        s.armies[action.to]! += action.n
        say('move', \`\${me} moved \${plural(action.n, 'army', 'armies')} from \${LANDS[action.from]} to \${LANDS[action.to]}\`)
        if (s.config.fortify === 'adjacent') endTurn(s, events)
        break
      }
      case 'end': endTurn(s, events); break
    }
    if (s.phase === 'occupy') {
      const { from, attack } = s.battle!
      if (s.armies[from]! - 1 <= attack.length) occupy(s, s.armies[from]! - 1, events)
    }
    judgeWin(s, events)
    return { state: s, events }
  },
  getPublicState(s): Public {
    const over = s.phase === 'done'
    const lands = Object.fromEntries(s.order.map((id) => [id, landsOf(s, id).length]))
    return {
      config: s.config, order: s.order, owner: s.owner, armies: s.armies, pool: s.pool, phase: s.phase, step: s.step, turn: s.turn, round: s.round, counts: Object.fromEntries(s.order.map((id) => [id, s.cards[id]!.length])), deck: s.deck.length, nextSet: setValue(s.traded, s.config.sets),
      income: s.income, battle: s.battle, pending: s.pending, captured: s.captured, out: s.out, capitals: s.phase === 'capital' || !Object.keys(s.capitals).length ? null : s.capitals, missions: over && Object.keys(s.missions).length ? s.missions : null,
      lands, troops: Object.fromEntries(s.order.map((id) => [id, landsOf(s, id).reduce((n, t) => n + s.armies[t]!, 0)])), held: CONTINENTS.map((_, c) => s.order.find((id) => holds(s, id, c)) ?? null), winner: s.winner, last: s.last, neutral: s.owner.includes(NEUTRAL),
      tally: Object.fromEntries(s.order.map((id) => [id, s.out.includes(id) ? 'Out' : plural(lands[id]!, 'territory', 'territories')])),
      progress: s.config.rounds ? { label: 'Round', text: \`\${Math.min(s.round, s.config.rounds)} of \${s.config.rounds}\`, value: Math.min(1, s.round / s.config.rounds) } : (() => { const top = Math.max(...Object.values(lands)); return { label: \`Round \${s.round}\`, text: \`\${top} of 42 territories\`, value: top / 42 } })(),
    }
  },
  getPlayerState: (s, id): Private => ({ cards: s.cards[id] ?? [], mission: s.missions[id] ?? null, capital: s.capitals[id] ?? null }),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const n = (id: string) => landsOf(s, id).length
    return {
      outcome: 'win', winnerIds: [s.winner!], reason: s.reason, ranking: rankBy(s.order, n, (id) => plural(n(id), 'territory', 'territories'), [s.winner!]),
      stats: [{ label: 'Rounds', value: String(s.round) }, { label: 'Battles', value: String(s.battles) }, { label: 'Card sets traded', value: String(s.traded) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game. Their armies are neutral now\` }]
    const next = nextAfter(s.order, id, (o) => !s.out.includes(o))
    // Whoever hunted them needs something else to do.
    for (const m of Object.keys(s.missions)) { const x = s.missions[m]!; if (x.kind === 'destroy' && x.who === id && !s.out.includes(id)) s.missions[m] = { kind: 'lands', n: 24, armies: 1 } }
    s.order = s.order.filter((o) => o !== id)
    s.out = s.out.filter((o) => o !== id)
    s.owner = s.owner.map((o) => (o === id ? NEUTRAL : o))
    s.discard.push(...s.cards[id]!)
    delete s.pool[id]
    delete s.capitals[id]
    if (s.first === id) s.first = next
    const mine = s.turn === id
    if (mine) s.turn = next
    if (s.phase === 'claim' || s.phase === 'place') {
      if (mine) s.step = 2
      if (s.phase === 'place' && !s.pool[s.turn]) s.turn = nextAfter(s.order, s.turn, (o) => s.pool[o]! > 0)
      if (s.phase === 'place' && Object.values(s.pool).every((n) => !n)) begin(s, events)
    } else if (s.phase === 'muster') { if (Object.values(s.pool).every((n) => !n)) begin(s, events) }
    else if (s.phase === 'capital') { if (s.order.every((o) => s.capitals[o] !== undefined)) { s.turn = s.first; startTurn(s, events) } }
    else if (mine) startTurn(s, events)
    else if (s.phase === 'defend' && s.owner[s.pending!.to] === NEUTRAL && s.order.length > 1) { /* somebody else throws for the neutral army */ }
    judgeWin(s, events)
    return { state: s, events }
  },
}

/** Every way to trade a set: which cards, and which pictured territory gets the 2 extra armies (-1 for none). */
function trades(s: State, id: string): Action[] {
  return setsOf(s.cards[id]!).flatMap((cards) => {
    const own = s.bonusUsed ? [] : cards.filter((c) => c < WILD && s.owner[c] === id)
    return (own.length ? own : [-1]).map((bonus): Action => ({ type: 'trade', cards, bonus }))
  })
}
/** All armies are on the map. */
function begin(s: State, events: GameEvent[]) {
  if (mode(s, s.order.length).startsWith('capital')) { s.phase = 'capital'; return }
  s.turn = s.first
  startTurn(s, events)
}
function startTurn(s: State, events: GameEvent[]) {
  const mine = landsOf(s, s.turn)
  const continents = CONTINENTS.flatMap((_, c) => (holds(s, s.turn, c) ? [c] : []))
  const lands = Math.max(3, Math.floor(mine.length / 3))
  Object.assign(s, { phase: 'deploy', income: { lands, continents, sets: 0 }, bonusUsed: false, captured: false, battle: null, pending: null, step: 0 })
  s.pool[s.turn] = lands + continents.reduce((n, c) => n + CONTINENTS[c]!.bonus, 0)
  events.push({ kind: 'start', playerId: s.turn, text: \`\${s.names[s.turn]} gets \${plural(s.pool[s.turn]!, 'new army', 'new armies')}\` })
}
function endTurn(s: State, events: GameEvent[]) {
  const next = nextAfter(s.order, s.turn, (o) => !s.out.includes(o))
  // A round is over when play comes back past the first seat.
  if (s.order.indexOf(next) <= s.order.indexOf(s.turn)) {
    if (s.config.rounds && s.round >= s.config.rounds) {
      const size = (id: string) => landsOf(s, id).length * 1000 + landsOf(s, id).reduce((n, t) => n + s.armies[t]!, 0)
      const best = [...alive(s)].sort((a, b) => size(b) - size(a))[0]!
      Object.assign(s, { phase: 'done', winner: best, reason: \`The most territories after \${s.config.rounds} rounds\` })
      events.push({ kind: 'round-win', playerId: best, text: \`Time is up. \${s.names[best]} holds the most\` })
      return
    }
    s.round++
  }
  s.turn = next
  startTurn(s, events)
}
function fight(s: State, from: number, to: number, a: number, d: number, rng: Rng, say: (kind: string, text: string) => void) {
  const roll = (n: number) => Array.from({ length: n }, () => randomInt(rng, 1, 6)).sort((x, y) => y - x)
  const [attack, defend] = [roll(a), roll(d)]
  const lost: [number, number] = [0, 0]
  for (let i = 0; i < Math.min(a, d); i++) lost[attack[i]! > defend[i]! ? 1 : 0]++
  s.armies[from]! -= lost[0]
  s.armies[to]! -= lost[1]
  s.battles++
  const captured = s.armies[to] === 0
  s.battle = { from, to, attack, defend, lost, captured, n: s.battles }
  if (captured) s.phase = 'occupy'
  const cost = [lost[0] ? \`loses \${lost[0]}\` : '', lost[1] ? \`\${captured ? 'takes' : 'beats ' + lost[1] + ' in'} \${LANDS[to]}\` : ''].filter(Boolean).join(' and ')
  say(captured ? 'capture' : 'roll', \`\${s.names[s.turn]} \${cost || \`attacks \${LANDS[to]}\`}\`)
}
function occupy(s: State, n: number, events: GameEvent[]) {
  const { from, to } = s.battle!
  const loser = s.owner[to]!
  s.owner[to] = s.turn
  s.armies[to] = n
  s.armies[from]! -= n
  s.phase = 'attack'
  s.captured = true
  if (loser === NEUTRAL || landsOf(s, loser).length) return
  s.out.push(loser)
  events.push({ kind: 'hazard', playerId: loser, text: \`\${s.names[loser]} is out. \${s.names[s.turn]} takes their cards\` })
  s.cards[s.turn]!.push(...s.cards[loser]!)
  s.cards[loser] = []
  if (s.cards[s.turn]!.length >= 6) s.phase = 'forced'
}
export function complete(s: State, id: string): boolean {
  const m = s.missions[id]
  if (!m) return false
  if (m.kind === 'destroy') return s.out.includes(m.who)
  if (m.kind === 'hold') return m.continents.every((c) => holds(s, id, c))
  return landsOf(s, id).filter((t) => s.armies[t]! >= m.armies).length >= m.n
}
function judgeWin(s: State, events: GameEvent[]) {
  if (s.phase === 'done') return
  const win = (id: string, reason: string) => { Object.assign(s, { phase: 'done', winner: id, reason }); events.push({ kind: 'round-win', playerId: id, text: \`\${s.names[id]} wins. \${reason}\` }) }
  const left = alive(s)
  if (left.length === 1) return win(left[0]!, s.out.length ? 'Conquered every rival' : 'Everybody else left')
  if (['claim', 'place', 'muster', 'capital', 'occupy'].includes(s.phase)) return
  if (Object.keys(s.missions).length) {
    const done = [s.turn, ...left].find((id) => complete(s, id))
    if (done) win(done, \`Mission complete: \${missionText(s.missions[done]!, (x) => s.names[x]!).toLowerCase()}\`)
  } else if (Object.keys(s.capitals).length) {
    const rivals = Object.keys(s.capitals).length - 1
    const need = s.config.mode === 'capital' ? rivals : Math.min(rivals, s.order.length >= 5 ? 3 : s.order.length === 4 ? 2 : rivals)
    const done = left.find((id) => s.owner[s.capitals[id]!] === id && Object.entries(s.capitals).filter(([o, t]) => o !== id && s.owner[t] === id).length >= need)
    if (done && need) win(done, \`Holds \${plural(need, 'enemy Headquarters', 'enemy Headquarters')}\`)
  }
}
`;export{e as default};