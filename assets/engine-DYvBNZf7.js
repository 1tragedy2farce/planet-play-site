var e=`import { z } from 'zod'
import { matchesLegal, no, ok, plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle } from '../../../shared/rng'
import { JAIL, LOTS, POORHOUSE, price, rent, SPACES } from './spaces'

export const landlordConfig = z.strictObject({ circuits: z.number().int().min(1).max(8), lotTickets: z.boolean() })
export type LandlordConfig = z.infer<typeof landlordConfig>

export const WAGES = 100
export const LOAN = 100
const TICKETS_DRAWN = 12

/** One bank mortgage: a hundred dollars against these lots. */
export interface Mortgage { lots: number[] }
export interface Holder {
  cash: number
  at: number
  circuits: number
  luxuries: number
  legacies: number
  mortgages: Mortgage[]
  place: 'board' | 'jail' | 'poorhouse'
  /** Spaces thrown so far towards leaving the poorhouse. */
  progress: number
  misses: number
}
export type Phase = 'tickets' | 'roll' | 'pass' | 'direction' | 'buy' | 'luxury' | 'debt' | 'done'
export interface LandlordState {
  config: LandlordConfig
  order: string[]
  names: Record<string, string>
  players: Record<string, Holder>
  turn: number
  phase: Phase
  /** Lot number to owner. */
  deeds: Record<number, string>
  /** Franchise name to charter holder. */
  charters: Record<string, string>
  /** Secret until bought: the undrawn lot tickets, next one last. */
  tickets: number[]
  dice: { playerId: string; values: [number, number]; n: number } | null
  /** Spaces still to move when a railroad pass or a direction must be chosen. */
  steps: number
  owed: { amount: number; to: string | null; why: string } | null
  note: string
  finished: boolean
  walkover: boolean
}
export type LandlordAction =
  | { type: 'buy' } | { type: 'decline' } | { type: 'roll' } | { type: 'fine' } | { type: 'borrow' } | { type: 'repay' }
  | { type: 'ride' } | { type: 'walk' } | { type: 'forward' } | { type: 'back' }

export interface LandlordPublic extends PanelInfo {
  config: LandlordConfig
  players: Record<string, Holder & { worth: number }>
  turn: string
  phase: Phase
  deeds: Record<number, string>
  charters: Record<string, string>
  mortgaged: number[]
  ticketsLeft: number
  dice: LandlordState['dice']
  owed: LandlordState['owed']
  note: string
}
export interface LandlordPrivate { ticket: number | null }

const current = (s: LandlordState) => s.order[s.turn]!
export const lotsOf = (deeds: Record<number, string>, id: string) => Object.keys(deeds).map(Number).filter((n) => deeds[n] === id).sort((a, b) => a - b)
const mortgagedLots = (s: LandlordState) => Object.values(s.players).flatMap((p) => p.mortgages.flatMap((m) => m.lots))
export const worth = (s: LandlordState, id: string) => {
  const p = s.players[id]!
  return lotsOf(s.deeds, id).reduce((n, l) => n + price(l), 0) + p.cash + p.luxuries * 60 - p.mortgages.length * LOAN
}
/** The cheapest set of free lots worth at least ten dollars more than the loan. */
export function collateral(s: LandlordState, id: string): number[] | null {
  const used = mortgagedLots(s)
  const free = lotsOf(s.deeds, id).filter((l) => !used.includes(l))
  const single = free.find((l) => price(l) >= LOAN + 10)
  if (single) return [single]
  const set: number[] = []
  let sum = 0
  for (const l of [...free].reverse()) {
    set.push(l)
    sum += price(l)
    if (sum >= LOAN + 10) return set
  }
  return null
}

export const engine: GameDefinition<LandlordState, LandlordAction, LandlordConfig> = {
  id: 'landlords-game',
  version: '1.0.0',
  title: 'The Landlord’s Game',
  tagline: 'Buy the land, collect the rent, mind the jail.',
  description: 'The 1904 property game by Lizzie J. Magie. Travel the board, earn wages from Mother Earth, buy lots and charge your friends rent. After five times around, the greatest wealth wins.',
  galaxy: 'The Classics',
  solarSystem: 'Territory and Trade',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [30, 60],
  difficulty: 'medium',
  ageGuidance: '8+',
  mechanics: ['Property', 'Dice', 'Loans and mortgages'],
  tags: ['family'],
  components: ['Board', 'Lot tickets', 'Deeds', 'Charters', 'Luxury and legacy tickets', 'Dice'],
  objective: 'Have the greatest wealth when everyone has gone around.',
  credits: 'Designed by Lizzie J. Magie. Made from US patent 748,626 (1904), which is in the public domain. Artwork redrawn for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: \`Have the most wealth once every player has been around the board \${c.circuits === 1 ? 'once' : \`\${c.circuits} times\`}. Wealth is the price of your lots, your cash, and $60 for each luxury, less $100 for each loan you still owe.\` },
    { title: 'Setup', body: c.lotTickets ? 'Everyone starts with $500. Players take turns drawing twelve lot tickets. Only you see the ticket you draw. Buy that lot, or put the ticket back.' : 'Everyone starts with $100. No lot tickets are drawn, so lots are bought when players land on them.' },
    { title: 'On your turn', body: 'Throw two dice and move that many spaces.' },
    { title: 'Mother Earth', body: 'Each time you pass or reach the start you collect $100 wages for your labour, and you have been around once more.' },
    { title: 'Lots', body: 'On a lot nobody owns, buy it for the higher price or pay the lower price as rent to the Public Treasury. On another player’s lot, pay them the rent. Your own lots are free.' },
    { title: 'Sharing a lot', body: 'If one other player is already stopping on a lot, you pay them half the rent instead, with any odd dollar going to them. On Lot 1 they get all of it. If the player already there owns the lot, pay the full rent as usual. A third player cannot stop there and moves one space less.' },
    { title: 'Absolute Necessities', body: 'Bread, coal, shelter and clothing cost $5 in taxes.' },
    { title: 'Railroads', body: 'Stopping on a railroad costs $5. If you throw a double and would pass a railroad, you get a pass: you may jump ahead to the next railroad and finish your move from there.' },
    { title: 'Franchises', body: 'The first player to stop on Light or Water takes its charter for free. After that, everyone else pays that player $5 to stop there.' },
    { title: 'Luxury', body: 'Buy a luxury for $50 and it counts $60 at the end. If you do not buy it, you miss your next turn.' },
    { title: 'Legacy', body: 'Collect $100 and a legacy ticket.' },
    { title: 'Public Park', body: 'Rest here for free.' },
    { title: 'No Trespassing', body: 'Go to jail. You get out by throwing a double, which also moves you, or by paying a $50 fine before you throw.' },
    { title: 'Borrowing', body: 'On your turn the Bank lends you $100 at a time against lots worth at least $110. Each loan costs $5 whenever you receive wages. Repay it on your turn for $100.' },
    { title: 'The Poorhouse', body: 'If you cannot pay and have nothing left to borrow against, you go to the Poorhouse. Your throws are added up there, and once they reach 20 you have finished the round and collect your wages.' },
    { title: 'After your last round', body: 'You keep playing but earn no more wages. If you owe the Bank nothing, you may move in either direction. The game ends when the last player finishes.' },
    { title: 'Between players', body: 'The original also lets players lend each other money on any terms they agree. The game does not track private loans.' },
  ],
  defaultConfiguration: { circuits: 5, lotTickets: true },
  configurationSchema: landlordConfig,
  configurationFields: [
    { key: 'circuits', type: 'integer', label: 'Times around', help: 'Five in the original. Fewer makes a shorter game.', min: 1, max: 8 },
    { key: 'lotTickets', type: 'boolean', label: 'Lot tickets', help: 'Draw twelve lots before the start with $500 each. Without them everyone starts with $100.' },
  ],
  artwork: { skin: 'landlords-game', planet: 'banded', landscape: 'mesas', primary: '#3F7A4E', secondary: '#6B4A86', accent: '#E3B64A', sky: '#1C2A22', ground: '#33443A' },

  createInitialState({ players, config, rng }) {
    return {
      config, order: players.map((p) => p.id), names: Object.fromEntries(players.map((p) => [p.id, p.name])),
      players: Object.fromEntries(players.map((p) => [p.id, { cash: config.lotTickets ? 500 : 100, at: 0, circuits: 0, luxuries: 0, legacies: 0, mortgages: [], place: 'board', progress: 0, misses: 0 } satisfies Holder])),
      turn: 0, phase: config.lotTickets ? 'tickets' : 'roll', deeds: {}, charters: {},
      tickets: config.lotTickets ? shuffle(rng, Array.from({ length: LOTS }, (_, i) => i + 1)).slice(0, TICKETS_DRAWN) : [],
      dice: null, steps: 0, owed: null, note: config.lotTickets ? 'Drawing the lot tickets' : 'Ready to start', finished: false, walkover: false,
    }
  },
  getActivePlayers: (s) => (s.phase === 'done' ? [] : [current(s)]),
  getLegalActions(s, id) {
    if (s.phase === 'done' || current(s) !== id) return []
    const p = s.players[id]!
    const out: LandlordAction[] = []
    const loan = collateral(s, id) !== null
    switch (s.phase) {
      case 'tickets': if (p.cash >= price(s.tickets.at(-1)!)) out.push({ type: 'buy' }); out.push({ type: 'decline' }); break
      case 'roll':
        out.push({ type: 'roll' })
        if (p.place === 'jail' && p.cash >= 50) out.push({ type: 'fine' })
        if (p.mortgages.length && p.cash >= LOAN) out.push({ type: 'repay' })
        if (loan) out.push({ type: 'borrow' })
        break
      case 'pass': out.push({ type: 'ride' }, { type: 'walk' }); break
      case 'direction': out.push({ type: 'forward' }, { type: 'back' }); break
      case 'buy': {
        const space = SPACES[p.at]!
        if (space.kind === 'lot' && p.cash >= price(space.lot)) out.push({ type: 'buy' })
        out.push({ type: 'decline' })
        if (loan) out.push({ type: 'borrow' })
        break
      }
      case 'luxury': if (p.cash >= 50) out.push({ type: 'buy' }); out.push({ type: 'decline' }); if (loan) out.push({ type: 'borrow' }); break
      case 'debt': out.push({ type: 'borrow' }); break
    }
    return out
  },
  validateAction(s, id, action) {
    if (s.phase === 'done') return no('This game is over.')
    if (!s.order.includes(id)) return no('You are not playing in this game.')
    if (current(s) !== id) return no(\`It is \${s.names[current(s)]}'s turn.\`)
    if (matchesLegal(this.getLegalActions(s, id), action)) return ok
    const type = (action as { type?: unknown } | null)?.type
    if (type === 'buy') return no('You do not have enough cash for that.')
    if (type === 'borrow') return no('The Bank needs unmortgaged lots worth at least $110.')
    if (type === 'repay') return no('You need $100 in cash and a loan to repay.')
    return no('You cannot do that now.')
  },
  applyAction(prev, id, action, rng) {
    const s = structuredClone(prev)
    const p = s.players[id]!
    const me = s.names[id]!
    const events: GameEvent[] = []
    const say = (text: string, kind = 'place', playerId = id) => { events.push({ kind, playerId, text }); s.note = text }

    if (action.type === 'borrow') {
      const lots = collateral(s, id)!
      p.mortgages.push({ lots })
      p.cash += LOAN
      say(\`\${me} borrowed $100 from the Bank\`)
      if (s.phase === 'debt') pay(s, id, say)
    } else if (action.type === 'repay') {
      p.mortgages.shift()
      p.cash -= LOAN
      say(\`\${me} repaid a $100 loan\`)
    } else if (s.phase === 'tickets') {
      const lot = s.tickets.pop()!
      if (action.type === 'buy') { p.cash -= price(lot); s.deeds[lot] = id; say(\`\${me} bought Lot \${lot} for $\${price(lot)}\`) }
      else say(\`\${me} put a lot ticket back\`, 'flip')
      s.turn = (s.turn + 1) % s.order.length
      if (!s.tickets.length) { s.phase = 'roll'; s.turn = 0 }
    } else if (action.type === 'fine') {
      p.cash -= 50
      p.place = 'board'
      say(\`\${me} paid the $50 fine and left jail\`)
    } else if (action.type === 'roll') {
      const values: [number, number] = [randomInt(rng, 1, 6), randomInt(rng, 1, 6)]
      s.dice = { playerId: id, values, n: (s.dice?.n ?? 0) + 1 }
      const sum = values[0] + values[1]
      const double = values[0] === values[1]
      say(\`\${me} threw \${values[0]} and \${values[1]}\`, 'roll')
      if (p.place === 'jail' && !double) { say(\`\${me} stays in jail\`, 'miss'); endTurn(s, events); return { state: s, events } }
      if (p.place === 'poorhouse') {
        p.progress += sum
        if (p.progress >= SPACES.length - POORHOUSE) { p.place = 'board'; p.progress = 0; p.at = 0; around(s, id, say) }
        else say(\`\${me} needs \${SPACES.length - POORHOUSE - p.progress} more to leave the Poorhouse\`, 'miss')
        if (s.phase !== 'done') endTurn(s, events)
        return { state: s, events }
      }
      const jailed = p.place === 'jail'
      if (jailed) { p.place = 'board'; say(\`A double! \${me} is out of jail\`, 'match') }
      s.steps = sum
      if (p.circuits >= s.config.circuits && !p.mortgages.length) s.phase = 'direction'
      else if (double && !jailed && railroadPassed(p.at, sum) > 0) s.phase = 'pass'
      else travel(s, id, sum, say)
    } else if (action.type === 'forward' || action.type === 'back') {
      travel(s, id, action.type === 'back' ? -s.steps : s.steps, say)
    } else if (action.type === 'walk') {
      travel(s, id, s.steps, say)
    } else if (action.type === 'ride') {
      say(\`\${me} used a railroad pass\`, 'move')
      // Ten spaces ahead is always the next railroad.
      travel(s, id, 10 + s.steps, say)
    } else if (action.type === 'buy') {
      const space = SPACES[p.at]!
      if (space.kind === 'lot') { p.cash -= price(space.lot); s.deeds[space.lot] = id; say(\`\${me} bought Lot \${space.lot} for $\${price(space.lot)}\`) }
      else { p.cash -= 50; p.luxuries++; say(\`\${me} bought a luxury\`) }
      endTurn(s, events)
    } else {
      const space = SPACES[p.at]!
      if (space.kind === 'lot') charge(s, id, rent(space.lot), null, \`rent on Lot \${space.lot}\`, say)
      else { p.misses++; say(\`\${me} went without, and misses a turn\`, 'miss'); endTurn(s, events) }
    }
    return { state: s, events }

    /** Pays what is owed, asks for a loan if needed, or sends the player to the Poorhouse. */
    function pay(st: LandlordState, who: string, tell: typeof say) {
      const h = st.players[who]!
      const { amount, to, why } = st.owed!
      if (h.cash < amount) {
        if (collateral(st, who)) { st.phase = 'debt'; return }
        if (to) st.players[to]!.cash += h.cash
        h.cash = 0
        h.at = POORHOUSE
        h.place = 'poorhouse'
        h.progress = 0
        tell(\`\${st.names[who]} cannot pay the \${why} and goes to the Poorhouse\`, 'capture')
      } else {
        h.cash -= amount
        if (to) st.players[to]!.cash += amount
        tell(\`\${st.names[who]} paid $\${amount} \${why}\${to ? \` to \${st.names[to]}\` : ''}\`)
      }
      st.owed = null
      endTurn(st, events)
    }
    function charge(st: LandlordState, who: string, amount: number, to: string | null, why: string, tell: typeof say) {
      st.owed = { amount, to, why }
      pay(st, who, tell)
    }
    function travel(st: LandlordState, who: string, steps: number, tell: typeof say) {
      const h = st.players[who]!
      const others = (at: number) => st.order.filter((o) => o !== who && st.players[o]!.at === at)
      const full = (at: number) => SPACES[at]!.kind === 'lot' && others(at).length >= 2
      const n = SPACES.length
      const spot = (d: number) => ((h.at + d) % n + n) % n
      while (steps !== 0 && full(spot(steps))) steps -= Math.sign(steps)
      const passes = steps > 0 && h.at + steps >= n
      h.at = spot(steps)
      st.steps = 0
      st.phase = 'roll'
      if (passes) { around(st, who, tell); if ((st.phase as Phase) === 'done') return }
      land(st, who, tell)
    }
    /** Mother Earth pays wages, less interest, until the last round is complete. */
    function around(st: LandlordState, who: string, tell: typeof say) {
      const h = st.players[who]!
      if (h.circuits >= st.config.circuits) return
      h.circuits++
      const interest = h.mortgages.length * 5
      h.cash += WAGES - interest
      tell(\`\${st.names[who]} earned $100 wages\${interest ? \`, less $\${interest} interest\` : ''}\`, 'match')
      if (st.order.every((o) => st.players[o]!.circuits >= st.config.circuits)) { st.phase = 'done'; st.finished = true; events.push({ kind: 'end', text: 'Everyone has been around. Time to count up' }) }
    }
    function land(st: LandlordState, who: string, tell: typeof say) {
      const h = st.players[who]!
      const name = st.names[who]!
      const space = SPACES[h.at]!
      switch (space.kind) {
        case 'lot': {
          const owner = st.deeds[space.lot]
          if (owner === who) { tell(\`\${name} is at home on Lot \${space.lot}\`, 'move'); return endTurn(st, events) }
          const guest = st.order.find((o) => o !== who && st.players[o]!.at === h.at)
          if (guest && guest !== owner) return charge(st, who, Math.ceil(rent(space.lot) / 2), guest, \`half the rent on Lot \${space.lot}\`, tell)
          if (owner) return charge(st, who, rent(space.lot), owner, \`rent on Lot \${space.lot}\`, tell)
          tell(\`\${name} reached Lot \${space.lot}, which is for sale\`, 'move')
          st.phase = 'buy'
          return
        }
        case 'necessity': return charge(st, who, 5, null, \`taxes on \${space.name.toLowerCase()}\`, tell)
        case 'railroad': return charge(st, who, 5, null, 'railroad fare', tell)
        case 'franchise': {
          const holder = st.charters[space.name]
          if (!holder) { st.charters[space.name] = who; tell(\`\${name} takes the \${space.name} charter\`, 'crown') }
          else if (holder !== who) return charge(st, who, 5, holder, \`for \${space.name.toLowerCase()}\`, tell)
          else tell(\`\${name} holds the \${space.name} charter\`, 'move')
          return endTurn(st, events)
        }
        case 'luxury': tell(\`\${name} is tempted by a luxury\`, 'move'); st.phase = 'luxury'; return
        case 'legacy': h.cash += 100; h.legacies++; tell(\`\${name} received a $100 legacy\`, 'match'); return endTurn(st, events)
        case 'trespass': h.at = JAIL; h.place = 'jail'; tell(\`\${name} was caught trespassing and goes to jail\`, 'capture'); return endTurn(st, events)
        case 'park': tell(\`\${name} rests in the Public Park\`, 'move'); return endTurn(st, events)
        case 'start': return endTurn(st, events)
      }
    }
  },
  getPublicState(s): LandlordPublic {
    const p = Object.fromEntries(s.order.map((id) => [id, { ...s.players[id]!, worth: worth(s, id) }]))
    const goal = s.order.length * s.config.circuits
    const done = s.order.reduce((n, id) => n + s.players[id]!.circuits, 0)
    return {
      config: s.config, order: s.order, players: p, turn: current(s), phase: s.phase, deeds: s.deeds, charters: s.charters, mortgaged: mortgagedLots(s), ticketsLeft: s.tickets.length,
      dice: s.dice, owed: s.owed, note: s.note,
      tally: Object.fromEntries(s.order.map((id) => [id, \`$\${s.players[id]!.cash}\`])),
      progress: { label: 'Rounds of the board', text: \`\${done} of \${goal}\`, value: done / goal },
    }
  },
  getPlayerState: (s, id): LandlordPrivate => ({ ticket: s.phase === 'tickets' && current(s) === id ? s.tickets.at(-1)! : null }),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const total = (id: string) => worth(s, id)
    const best = Math.max(...s.order.map(total))
    const winners = s.order.filter((id) => total(id) === best)
    const draw = winners.length > 1
    return {
      outcome: draw ? 'draw' : 'win', winnerIds: draw ? [] : winners,
      reason: s.walkover ? 'Everyone else left the game' : draw ? \`\${winners.map((w) => s.names[w]).join(' and ')} tied on $\${best}\` : \`The greatest wealth, $\${best}\`,
      ranking: s.order.map((playerId) => ({ playerId, score: total(playerId), detail: \`$\${total(playerId)}, \${plural(lotsOf(s.deeds, playerId).length, 'lot')}\`, rank: 1 + s.order.filter((o) => total(o) > total(playerId)).length })).sort((a, b) => a.rank - b.rank),
      stats: [{ label: 'Lots sold', value: \`\${Object.keys(s.deeds).length} of \${LOTS}\` }, { label: 'Throws', value: String(s.dice?.n ?? 0) }],
    }
  },
  serializeState: (s) => JSON.stringify(s),
  restoreState: (d) => JSON.parse(d) as LandlordState,
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    const seat = s.order.indexOf(id)
    if (seat < 0 || s.phase === 'done') return { state: s, events: [] }
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left. Their lots are for sale again\` }]
    const wasTurn = current(s) === id
    s.order.splice(seat, 1)
    delete s.players[id]
    for (const l of lotsOf(s.deeds, id)) delete s.deeds[l]
    for (const c of Object.keys(s.charters)) if (s.charters[c] === id) delete s.charters[c]
    if (s.owed?.to === id) s.owed.to = null
    if (s.turn > seat) s.turn--
    s.turn %= s.order.length
    if (s.order.length === 1 || s.order.every((o) => s.players[o]!.circuits >= s.config.circuits)) { s.phase = 'done'; s.walkover = s.order.length === 1; return { state: s, events } }
    if (wasTurn) {
      s.owed = null
      s.steps = 0
      if (s.phase !== 'tickets') { s.phase = 'roll'; skipMissing(s, events) }
    }
    return { state: s, events }
  },
}

/** Steps to the first railroad this move would pass over, or 0. Stopping on one is not passing it. */
export function railroadPassed(at: number, steps: number): number {
  for (let i = 1; i < steps; i++) if (SPACES[(at + i) % SPACES.length]!.kind === 'railroad') return i
  return 0
}
function skipMissing(s: LandlordState, events: GameEvent[]) {
  while (s.players[current(s)]!.misses > 0) {
    s.players[current(s)]!.misses--
    events.push({ kind: 'miss', playerId: current(s), text: \`\${s.names[current(s)]} misses this turn\` })
    s.turn = (s.turn + 1) % s.order.length
  }
}
function endTurn(s: LandlordState, events: GameEvent[]) {
  s.phase = 'roll'
  s.turn = (s.turn + 1) % s.order.length
  skipMissing(s, events)
}
`;export{e as default};