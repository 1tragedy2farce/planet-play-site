var e=`import { z } from 'zod'
import { type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle, type Rng } from '../../../shared/rng'
import { judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { DAYS, DEALS, MAIL, PAYDAY, spaceName } from './cards'

export const SALARY = 3500
export const config = z.strictObject({ months: z.number().int().min(1).max(6) })
export type Config = z.infer<typeof config>
/** Cards are numbers: a place in \`MAIL\` or \`DEALS\`. */
export interface Player { day: number; month: number; cash: number; loan: number; bills: number[]; deals: number[]; done: boolean }
export interface State extends Seats {
  config: Config
  players: Record<string, Player>
  turn: string
  phase: 'roll' | 'neighbor' | 'mad' | 'move' | 'deal' | 'buyer' | 'ante' | 'pick' | 'draw' | 'radio' | 'walk' | 'payday' | 'done'
  /** Who has to act in a contest, or everybody still to answer. */
  waiting: string[]
  die: number | null
  rolls: number
  mail: number[]
  mailOut: number[]
  dealPile: number[]
  dealsOut: number[]
  yard: number
  jackpot: number
  /** Mail cards of this turn that still ask for a decision. The first one is on the table. */
  queue: number[]
  drawn: number[]
  offer: number | null
  lottery: { in: string[]; picks: Record<string, number>; rolls: number[]; winner: string | null } | null
  contest: { playerId: string; die: number }[]
  slip: null | { playerId: string; interest: number; repaid: number; bills: number; carried: number; borrowed: number; month: number }
  log: { text: string; playerId: string | null; n: number }[]
  loans: number
}
export type Action =
  | { type: 'roll' } | { type: 'player'; id: string } | { type: 'go'; to: 'deal' | 'buyer' } | { type: 'buy' } | { type: 'skip' } | { type: 'sell'; deal: number }
  | { type: 'ante'; in: boolean } | { type: 'pick'; n: number } | { type: 'payday'; repay: number; clear: number[] }
export interface Public extends PanelInfo {
  months: number; players: State['players']; turn: string; phase: State['phase']; waiting: string[]; active: string[]; die: number | null; rolls: number; jackpot: number; card: number | null; drawn: number[]; offer: number | null
  lottery: State['lottery']; contest: State['contest']; slip: State['slip']; log: State['log']; left: { mail: number; deals: number }
}

export const money = (n: number) => \`\${n < 0 ? '−' : ''}$\${Math.abs(n).toLocaleString('en-US')}\`
export const worth = (p: Player) => p.cash - p.loan
export const interest = (p: Pick<Player, 'loan'>) => p.loan / 10
/** Bills due on Pay Day, without the Monster Charges. */
export const due = (p: Pick<Player, 'bills'>) => p.bills.reduce((n, c) => n + (MAIL[c]!.kind === 'bill' ? MAIL[c]!.sum : 0), 0)
export const monsters = (p: Pick<Player, 'bills'>) => p.bills.filter((c) => MAIL[c]!.kind === 'monster')
/** What a loan has to be to pay this, in steps of $1,000. */
export const shortBy = (cash: number, sum: number) => Math.max(0, Math.ceil((sum - cash) / 1000) * 1000)
/** The next space of a kind before Pay Day. */
export const ahead = (day: number, kind: 'deal' | 'buyer') => { const i = DAYS.findIndex((s, d) => d > day && s.kind === kind); return i < 0 ? null : i }
const subsets = (list: number[]): number[][] => list.reduce<number[][]>((all, x) => [...all, ...all.map((s) => [...s, x])], [[]])
const from = (order: readonly string[], id: string) => { const i = order.indexOf(id); return [...order.slice(i), ...order.slice(0, i)] }

type Say = (kind: string, text: string, id?: string | null) => void
/** Pays, with a loan when there is not enough cash. */
function pay(s: State, id: string, sum: number, say?: Say) {
  const p = s.players[id]!
  const loan = shortBy(p.cash, sum)
  if (loan) { p.loan += loan; p.cash += loan; s.loans += loan; say?.('hazard', \`\${s.names[id]} takes out a loan of \${money(loan)}\`, id) }
  p.cash -= sum
}
const others = (s: State, id: string) => s.order.filter((o) => o !== id && !s.players[o]!.done)
const takeMail = (s: State, rng: Rng) => { if (!s.mail.length) { s.mail = shuffle(rng, s.mailOut); s.mailOut = [] } return s.mail.pop() ?? null }
const takeDeal = (s: State, rng: Rng) => { if (!s.dealPile.length) { s.dealPile = shuffle(rng, s.dealsOut); s.dealsOut = [] } return s.dealPile.pop() ?? null }

function endTurn(s: State) {
  s.queue = []
  s.offer = null
  s.waiting = []
  if (s.order.every((id) => s.players[id]!.done)) { s.phase = 'done'; return }
  s.turn = nextAfter(s.order, s.turn, (id) => !s.players[id]!.done)
  s.phase = 'roll'
}
/** After a Deal or a buyer: there may still be a second card that moves you on. */
const carryOn = (s: State, say: Say) => { s.offer = null; if (s.queue.length) readMail(s, s.turn, say); else endTurn(s) }
/** Works through the mail until a card asks for a decision. */
function readMail(s: State, id: string, say: Say) {
  for (;;) {
    const card = s.queue[0]
    if (card === undefined) return endTurn(s)
    const m = MAIL[card]!
    if ((m.kind === 'neighbor' || m.kind === 'mad') && others(s, id).length) { s.phase = m.kind; return }
    if (m.kind === 'move' && (ahead(s.players[id]!.day, 'deal') || ahead(s.players[id]!.day, 'buyer'))) { s.phase = 'move'; return }
    s.queue.shift()
    if (m.kind === 'bill' || m.kind === 'monster') { s.players[id]!.bills.push(card); continue }
    if (m.kind === 'charity') { pay(s, id, m.sum, say); s.jackpot += m.sum; say('move', \`\${s.names[id]} gives \${money(m.sum)} to charity\`) }
    s.mailOut.push(card)
  }
}
function land(s: State, id: string, rng: Rng, say: Say) {
  const p = s.players[id]!
  const space = DAYS[p.day]!
  const name = s.names[id]!
  switch (space.kind) {
    case 'mail': {
      s.drawn = Array.from({ length: space.n }, () => takeMail(s, rng)).filter((c): c is number => c !== null)
      // A card that moves you on is read last.
      s.queue = [...s.drawn].sort((a, b) => Number(MAIL[a]!.kind === 'move') - Number(MAIL[b]!.kind === 'move'))
      say('flip', \`\${name} gets \${space.n === 1 ? 'a letter' : \`\${space.n} letters\`}\`)
      readMail(s, id, say)
      return
    }
    case 'deal': {
      s.offer = takeDeal(s, rng)
      if (s.offer === null) return carryOn(s, say)
      say('flip', \`\${name} is offered a Deal: \${DEALS[s.offer]!.name}\`)
      s.phase = 'deal'
      return
    }
    case 'buyer':
      if (p.deals.length) { say('peek', \`\${name} has found a buyer\`); s.phase = 'buyer' } else { say('miss', \`\${name} has found a buyer, but has nothing to sell\`); carryOn(s, say) }
      return
    case 'sweepstakes': p.cash += 5000; say('crown', \`\${name} wins the Sweepstakes: \${money(5000)}\`); endTurn(s); return
    case 'pay': pay(s, id, space.sum, say); s.jackpot += space.sum; say('move', \`\${space.name}: \${name} puts \${money(space.sum)} in the Jackpot\`); endTurn(s); return
    case 'birthday': {
      for (const o of s.order) if (o !== id) { pay(s, o, 100, say); p.cash += 100 }
      say('match', \`Happy birthday! \${name} gets $100 from everybody\`)
      endTurn(s)
      return
    }
    case 'yard': {
      const sum = s.die! * 100
      pay(s, id, sum, say)
      p.deals.push(s.yard)
      say('match', \`Yard Sale: \${name} gets \${DEALS[s.yard]!.name} for \${money(sum)}\`)
      s.yard = takeDeal(s, rng) ?? s.yard
      endTurn(s)
      return
    }
    case 'walk': say('turn', 'Walk for Charity: everybody else rolls'); s.phase = 'walk'; s.contest = []; s.waiting = s.order.filter((o) => o !== id); return
    case 'radio': say('turn', 'Radio Phone-In Contest: the first to roll a 3 wins $1,000'); s.phase = 'radio'; s.contest = []; s.waiting = [id]; return
    case 'lottery': say('turn', 'Lottery! The bank puts in $1,000'); s.phase = 'ante'; s.lottery = { in: [], picks: {}, rolls: [], winner: null }; s.waiting = [...s.order]; return
    case 'payday': p.cash += SALARY; say('match', \`Pay Day! \${name} collects \${money(SALARY)}\`); s.phase = 'payday'; return
    case 'start': endTurn(s)
  }
}
/** Everybody has said whether they play in the lottery. */
function openLottery(s: State, say: Say) {
  const l = s.lottery!
  l.in = from(s.order, s.turn).filter((id) => l.in.includes(id))
  if (!l.in.length) { say('miss', 'Nobody plays in the lottery'); s.lottery = null; return endTurn(s) }
  s.phase = 'pick'
  s.waiting = [l.in[0]!]
}

export const engine: GameDefinition<State, Action, Config> = {
  id: 'months-end',
  version: '1.0.0',
  title: 'Month’s End',
  tagline: 'Where does all the money go? Plays by the rules of Payday.',
  description: 'One calendar on the fridge, thirty-one days, and a mailbox full of bills. Make a few clever deals, dodge the Monster Charge, and try to have some money left at the end of the month.',
  galaxy: 'Family Games',
  solarSystem: 'Money Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 6,
  engineLimits: { min: 2, max: 6 },
  estimatedDuration: [30, 60],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Dice', 'Money', 'Cards'],
  tags: ['family', 'money', 'luck'],
  components: ['Calendar of 31 days', '48 Mail cards', '24 Deal cards', 'Die', 'Money'],
  objective: 'Have the most cash after playing through the months.',
  credits: 'Original edition with its own calendar, cards, art and wording. Plays by the rules of Payday. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: \`Go through the calendar \${c.months === 1 ? 'once' : \`\${c.months} times\`} and end up with the most money. Loans you still have count against you.\` },
    { title: 'Your turn', body: 'Everybody starts with $3,500. Roll the die, move that many days along the calendar, and do what the space says.' },
    { title: 'Loans', body: 'If you cannot pay, you get a loan in steps of $1,000. Every Pay Day costs 10% interest. You can pay a loan back only on Pay Day.' },
    { title: 'Mail', body: 'Draw as many Mail cards as the space shows. Keep bills until Pay Day. Act on the other cards at once: Pay a Neighbor, Mad Money (somebody pays you), Charity (into the Jackpot), or Deal or Buyer (move ahead to the next space of the kind you choose).' },
    { title: 'Monster Charge', body: 'On Pay Day, pay it off with 10% interest, or pay only the interest and keep the card for the next month.' },
    { title: 'Deals', body: 'On a Deal space you may buy the top Deal card at its cost. Keep it until you land on Found a Buyer. There the bank pays the value of one of your cards.' },
    { title: 'Yard Sale', body: 'Pay $100 times your roll and get a surprise Deal card.' },
    { title: 'Jackpot', body: 'Several spaces and cards put money in the Jackpot. If you roll a 6 to move, you collect all of it.' },
    { title: 'Lottery', body: 'The bank puts in $1,000 and everybody may add $100. Players who are in pick different numbers. The player on the space rolls until a number comes up, and that player wins it all.' },
    { title: 'Contests', body: 'Radio Phone-In Contest: roll in turn, and the first 3 wins $1,000. Walk for Charity: everybody else rolls and puts $100 times the number in the Jackpot. Happy Birthday: get $100 from everybody. Sweepstakes: collect $5,000.' },
    { title: 'Pay Day', body: 'Always stop here. Collect $3,500, pay 10% interest on your loan, pay back as much of it as you like, then pay your bills. You go back to Start.' },
    { title: 'The end', body: 'After your last Pay Day, Deal cards you still have are worth nothing. You wait for the others, but still join in the Lottery, Radio Phone-In Contest, Happy Birthday and Walk for Charity.' },
  ],
  defaultConfiguration: { months: 2 },
  configurationSchema: config,
  configurationFields: [{ key: 'months', type: 'integer', label: 'Months', help: 'Two or more are best. With four players, three months take about an hour.', min: 1, max: 6 }],
  artwork: { skin: 'months-end', planet: 'banded', landscape: 'mesas', primary: '#E0762F', secondary: '#7C8B3A', accent: '#F7EBCB', sky: '#F0C75E', ground: '#6B4A2B' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const dealPile = shuffle(rng, DEALS.map((_, i) => i))
    return {
      ...seats, config, players: Object.fromEntries(seats.order.map((id) => [id, { day: 0, month: 1, cash: SALARY, loan: 0, bills: [], deals: [], done: false }])), turn: seats.order[randomInt(rng, 0, seats.order.length - 1)]!, phase: 'roll', waiting: [], die: null, rolls: 0,
      mail: shuffle(rng, MAIL.map((_, i) => i)), mailOut: [], yard: dealPile.pop()!, dealPile, dealsOut: [], jackpot: 0, queue: [], drawn: [], offer: null, lottery: null, contest: [], slip: null, log: [], loans: 0,
    }
  },
  getActivePlayers: (s) => (s.phase === 'done' ? [] : ['ante', 'pick', 'radio', 'walk'].includes(s.phase) ? s.waiting : [s.turn]),
  getLegalActions(s, id) {
    if (!this.getActivePlayers(s).includes(id)) return []
    const p = s.players[id]!
    switch (s.phase) {
      case 'roll': case 'draw': case 'radio': case 'walk': return [{ type: 'roll' }]
      case 'neighbor': case 'mad': return others(s, id).map((o) => ({ type: 'player', id: o }))
      case 'move': return (['deal', 'buyer'] as const).filter((k) => ahead(p.day, k)).map((to) => ({ type: 'go', to }))
      case 'deal': return [{ type: 'buy' }, { type: 'skip' }]
      case 'buyer': return [...p.deals.map((deal) => ({ type: 'sell', deal }) as const), { type: 'skip' }]
      case 'ante': return [{ type: 'ante', in: true }, { type: 'ante', in: false }]
      case 'pick': { const taken = Object.values(s.lottery!.picks); return [1, 2, 3, 4, 5, 6].filter((n) => !taken.includes(n)).map((n) => ({ type: 'pick', n })) }
      case 'payday': {
        const most = Math.min(p.loan, Math.floor(Math.max(0, p.cash - interest(p)) / 1000) * 1000)
        // Nothing can be carried past the last month.
        const clears = p.month >= s.config.months ? [monsters(p)] : subsets(monsters(p))
        return Array.from({ length: most / 1000 + 1 }, (_, i) => i * 1000).flatMap((repay) => clears.map((clear) => ({ type: 'payday', repay, clear })))
      }
      default: return []
    }
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => {
      if (s.phase === 'roll') return 'Roll the die first.'
      if (s.phase === 'pick') return 'Pick a number that nobody has.'
      if (s.phase === 'payday') return a.type === 'payday' && monsters(s.players[id]!).length && s.players[id]!.month >= s.config.months ? 'This is your last Pay Day, so everything has to be paid.' : 'You cannot pay back that much.'
      return s.phase === 'neighbor' || s.phase === 'mad' ? 'Choose another player who is still in the game.' : 'You cannot do that now.'
    })
  },
  applyAction(prev, id, a, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const p = s.players[id]!
    const name = s.names[id]!
    const say: Say = (kind, text, who = id) => { events.push({ kind, text, ...(who ? { playerId: who } : {}) }); s.log = [...s.log.slice(-5), { text, playerId: who, n: (s.log.at(-1)?.n ?? 0) + 1 }] }
    const answered = () => { s.waiting = s.waiting.filter((x) => x !== id) }
    switch (a.type) {
      case 'roll': {
        const die = randomInt(rng, 1, 6)
        if (s.phase === 'roll') {
          s.die = die
          s.rolls++
          s.slip = null
          s.lottery = null
          s.contest = []
          s.drawn = []
          say('roll', \`\${name} rolls a \${die}\`)
          if (die === 6 && s.jackpot) { say('crown', \`A 6! \${name} collects the Jackpot of \${money(s.jackpot)}\`); p.cash += s.jackpot; s.jackpot = 0 }
          p.day = Math.min(PAYDAY, p.day + die)
          land(s, id, rng, say)
        } else if (s.phase === 'draw') {
          const l = s.lottery!
          const picked = Object.values(l.picks)
          let n = die
          l.rolls.push(n)
          while (!picked.includes(n)) l.rolls.push((n = randomInt(rng, 1, 6)))
          l.winner = Object.keys(l.picks).find((x) => l.picks[x] === n)!
          const prize = 1000 + l.in.length * 100
          s.players[l.winner]!.cash += prize
          say('crown', \`Number \${n}! \${s.names[l.winner]} wins \${money(prize)} in the Lottery\`, l.winner)
          endTurn(s)
        } else if (s.phase === 'radio') {
          s.contest.push({ playerId: id, die })
          if (die === 3) { p.cash += 1000; say('crown', \`A 3! \${name} wins the Radio Phone-In Contest and $1,000\`); endTurn(s) } else { say('roll', \`\${name} rolls a \${die}\`); s.waiting = [nextAfter(s.order, id)] }
        } else {
          s.contest.push({ playerId: id, die })
          pay(s, id, die * 100, say)
          s.jackpot += die * 100
          say('move', \`\${name} walks for \${money(die * 100)}\`)
          answered()
          if (!s.waiting.length) endTurn(s)
        }
        break
      }
      case 'player': {
        const card = s.queue.shift()!
        const m = MAIL[card]!
        const [payer, payee] = m.kind === 'neighbor' ? [id, a.id] : [a.id, id]
        pay(s, payer, m.sum, say)
        s.players[payee]!.cash += m.sum
        s.mailOut.push(card)
        say('move', \`\${s.names[payer]} pays \${s.names[payee]} \${money(m.sum)}\`)
        readMail(s, id, say)
        break
      }
      case 'go': {
        s.mailOut.push(s.queue.shift()!)
        p.day = ahead(p.day, a.to)!
        say('move', \`\${name} moves ahead to \${spaceName(p.day)}\`)
        land(s, id, rng, say)
        break
      }
      case 'buy': {
        const d = DEALS[s.offer!]!
        pay(s, id, d.cost, say)
        p.deals.push(s.offer!)
        say('place', \`\${name} buys \${d.name} for \${money(d.cost)}\`)
        carryOn(s, say)
        break
      }
      case 'skip': {
        if (s.phase === 'deal') { s.dealsOut.push(s.offer!); say('miss', \`\${name} lets the Deal go\`) } else say('miss', \`\${name} does not sell\`)
        carryOn(s, say)
        break
      }
      case 'sell': {
        const d = DEALS[a.deal]!
        p.deals = p.deals.filter((x) => x !== a.deal)
        s.dealsOut.push(a.deal)
        p.cash += d.value
        say('crown', \`\${name} sells \${d.name} for \${money(d.value)}\`)
        carryOn(s, say)
        break
      }
      case 'ante': {
        if (a.in) { pay(s, id, 100, say); s.lottery!.in.push(id) }
        answered()
        if (!s.waiting.length) openLottery(s, say)
        break
      }
      case 'pick': {
        const l = s.lottery!
        l.picks[id] = a.n
        say('place', \`\${name} picks \${a.n}\`)
        const next = l.in.find((x) => l.picks[x] === undefined)
        if (next) s.waiting = [next]
        else { s.phase = 'draw'; s.waiting = [] }
        break
      }
      case 'payday': {
        const before = p.loan
        const cost = interest(p)
        pay(s, id, cost)
        const midway = p.loan
        p.cash -= a.repay
        p.loan -= a.repay
        const kept = monsters(p).filter((c) => !a.clear.includes(c))
        const sum = due(p) + monsters(p).reduce((n, c) => n + MAIL[c]!.sum / 10 + (a.clear.includes(c) ? MAIL[c]!.sum : 0), 0)
        pay(s, id, sum)
        s.slip = { playerId: id, interest: cost, repaid: a.repay, bills: sum, carried: kept.reduce((n, c) => n + MAIL[c]!.sum, 0), borrowed: midway - before + (p.loan - (midway - a.repay)), month: p.month }
        s.mailOut.push(...p.bills.filter((c) => !kept.includes(c)))
        p.bills = kept
        say('move', \`\${name} pays \${money(sum + cost)}\${s.slip.borrowed ? \` and has to borrow \${money(s.slip.borrowed)}\` : ''}\`)
        p.day = 0
        p.month++
        if (p.month > s.config.months) {
          p.done = true
          s.dealsOut.push(...p.deals)
          p.deals = []
          say('win', \`\${name} has finished with \${money(worth(p))}\`)
        }
        endTurn(s)
        break
      }
    }
    return { state: s, events }
  },
  getPublicState(s): Public {
    return {
      order: s.order, months: s.config.months, players: s.players, turn: s.turn, phase: s.phase, waiting: s.waiting, active: this.getActivePlayers(s), die: s.die, rolls: s.rolls, jackpot: s.jackpot, card: ['neighbor', 'mad', 'move'].includes(s.phase) ? s.queue[0]! : null, drawn: s.drawn, offer: s.offer,
      lottery: s.lottery, contest: s.contest, slip: s.slip, log: s.log, left: { mail: s.mail.length, deals: s.dealPile.length },
      tally: Object.fromEntries(s.order.map((id) => [id, money(worth(s.players[id]!))])),
    }
  },
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const best = Math.max(...s.order.map((id) => worth(s.players[id]!)))
    return {
      outcome: 'win', winnerIds: s.order.filter((id) => worth(s.players[id]!) === best), reason: best < 0 ? \`The smallest debt: \${money(best)}\` : \`\${money(best)} after the last Pay Day\`,
      ranking: rankBy(s.order, (id) => worth(s.players[id]!), (id) => (s.players[id]!.loan ? \`\${money(worth(s.players[id]!))}, after a loan of \${money(s.players[id]!.loan)}\` : money(worth(s.players[id]!)))),
      stats: [{ label: 'Rolls', value: String(s.rolls) }, { label: 'Borrowed altogether', value: money(s.loans) }, { label: 'Left in the Jackpot', value: money(s.jackpot) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    const say: Say = (kind, text, who) => { events.push({ kind, text, ...(who ? { playerId: who } : {}) }) }
    const next = nextAfter(s.order, id, (x) => x !== id && !s.players[x]!.done)
    const mine = s.turn === id
    s.mailOut.push(...s.players[id]!.bills, ...(mine ? s.queue : []))
    s.dealsOut.push(...s.players[id]!.deals, ...(mine && s.offer !== null ? [s.offer] : []))
    s.order = s.order.filter((x) => x !== id)
    delete s.players[id]
    s.waiting = s.waiting.filter((x) => x !== id)
    s.log = s.log.map((l) => (l.playerId === id ? { ...l, playerId: null } : l))
    s.contest = s.contest.filter((c) => c.playerId !== id)
    if (s.slip?.playerId === id) s.slip = null
    const l = s.lottery
    if (l) { l.in = l.in.filter((x) => x !== id); delete l.picks[id]; if (l.winner === id) s.lottery = null }
    if (s.order.length === 1 || s.order.every((x) => s.players[x]!.done)) { s.phase = 'done'; return { state: s, events } }
    if (mine) { s.queue = []; s.offer = null; s.waiting = []; s.lottery = null; s.turn = next; s.phase = 'roll' }
    else if (s.phase === 'ante' && !s.waiting.length) openLottery(s, say)
    else if (s.phase === 'pick') {
      const nextPick = l!.in.find((x) => l!.picks[x] === undefined)
      if (nextPick) s.waiting = [nextPick]
      else if (l!.in.length) { s.phase = 'draw'; s.waiting = [] } else endTurn(s)
    } else if (s.phase === 'draw' && !l!.in.length) endTurn(s)
    else if (s.phase === 'radio' && !s.waiting.length) s.waiting = [next]
    else if (s.phase === 'walk' && !s.waiting.length) endTurn(s)
    else if ((s.phase === 'neighbor' || s.phase === 'mad') && !others(s, s.turn).length) readMail(s, s.turn, say)
    return { state: s, events }
  },
}
`;export{e as default};