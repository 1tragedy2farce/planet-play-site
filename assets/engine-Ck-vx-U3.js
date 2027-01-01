var e=`import { z } from 'zod'
import { matchesLegal, no, ok, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle, type Rng } from '../../../shared/rng'
import { highestStarts, judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { CARDS, COLLEGE, ENTRY, EXIT, HOSPITAL, LENGTH, OUTER, PATHS, PAYDAY, UNEMPLOYMENT, type Gain, type Space } from './town'

export const START_CASH = 4
export const START_SALARY = 2
/** What a hospital bill costs, and what it costs to buy your way out of Unemployment. */
export const BILL = 1
export const WAY_OUT = 1
export const money = (n: number) => (n < 0 ? '-' : '') + \`$\${(Math.abs(n) * 1000).toLocaleString('en-US')}\`
export const gainText = (g: Gain) => [g.star && \`\${g.star > 0 ? '+' : '−'}\${Math.abs(g.star)} fame\`, g.heart && \`\${g.heart > 0 ? '+' : '−'}\${Math.abs(g.heart)} happiness\`, g.cash && \`\${g.cash > 0 ? '+' : '−'}\${money(Math.abs(g.cash))}\`, g.raise && \`salary \${g.raise > 0 ? '+' : '−'}\${money(Math.abs(g.raise))}\`].filter(Boolean).join(', ')

export const config = z.strictObject({ points: z.union([z.literal(20), z.literal(30), z.literal(60)]), formula: z.enum(['own', 'even']), perform: z.boolean() })
export type Config = z.infer<typeof config>
export interface Formula { star: number; cash: number; heart: number }
/** On the outer track \`path\` is null. Inside a career, \`at\` counts from 0. */
export interface Place { path: number | null; at: number }
export interface Life { star: number; heart: number; cash: number; salary: number; insurance: number; degree: number | null; done: number[] }
export interface Moved { id: string; dice: number[]; from: Place; to: Place; n: number }
export interface State extends Seats {
  config: Config
  formula: Record<string, Formula | null>
  life: Record<string, Life>
  place: Record<string, Place>
  started: string[]
  turn: string
  phase: 'formula' | 'roll' | 'enter' | 'spree' | 'perform' | 'degree' | 'done'
  /** The entrance in question costs nothing, because opportunity knocked. */
  free: boolean
  prompt: string | null
  votes: Record<string, boolean>
  deck: number[]
  degrees: number[]
  card: { id: string; card: number; n: number } | null
  moved: Moved | null
  verdict: { id: string; good: boolean; yes: number; n: number } | null
  winner: string | null
  turns: number
  n: number
}
export type Action = { type: 'formula'; star: number; cash: number; heart: number } | { type: 'roll' } | { type: 'pay' } | { type: 'enter' } | { type: 'stay' } | { type: 'buy' } | { type: 'pass' } | { type: 'vote'; good: boolean } | { type: 'degree'; path: number }
export interface Public extends PanelInfo {
  config: Config; ready: string[]; formulas: Record<string, Formula> | null; life: Record<string, Life>; place: Record<string, Place>; started: string[]; turn: string; active: string[]; phase: State['phase']; free: boolean
  prompt: string | null; voted: string[]; degrees: number[]; card: State['card']; moved: Moved | null; verdict: State['verdict']; turns: number; n: number
}
export interface Private { formula: Formula | null }

export const spaceOf = (p: Place): Space => (p.path === null ? OUTER[p.at]! : PATHS[p.path]!.spaces[p.at]!)
/** How somebody may get into a career, best way first, or null when they cannot. */
export function way(l: Life, path: number, free: boolean): 'free' | 'experience' | 'degree' | 'fee' | null {
  if (path === COLLEGE && l.degree !== null) return null
  return free ? 'free' : l.done.includes(path) ? 'experience' : l.degree === path ? 'degree' : l.cash >= PATHS[path]!.fee ? 'fee' : null
}
export const reached = (f: Formula, l: Life) => l.star >= f.star && l.heart >= f.heart && l.cash >= f.cash
const adds = (f: Formula, points: number) => [f.star, f.cash, f.heart].every((n) => Number.isInteger(n) && n >= 0) && f.star + f.cash + f.heart === points

type Say = (kind: string, text: string, id?: string) => void
function gain(s: State, id: string, g: Gain, say: Say, why: string) {
  const l = s.life[id]!
  l.star = Math.max(0, l.star + (g.star ?? 0)); l.heart = Math.max(0, l.heart + (g.heart ?? 0)); l.cash = Math.max(0, l.cash + (g.cash ?? 0)); l.salary = Math.max(1, l.salary + (g.raise ?? 0))
  say((g.star ?? 0) + (g.heart ?? 0) + (g.cash ?? 0) + (g.raise ?? 0) >= 0 ? 'coin' : 'pass', \`\${s.names[id]}: \${why} (\${gainText(g)})\`, id)
}
function finishTurn(s: State, say: Say) {
  // The player whose turn it is reached the goal first.
  const won = [s.turn, ...s.order.filter((id) => id !== s.turn)].find((id) => s.formula[id] && reached(s.formula[id]!, s.life[id]!))
  if (won) { s.winner = won; s.phase = 'done'; say('win', \`\${s.names[won]} has made it: the whole Success Formula\`, won); return }
  s.turn = nextAfter(s.order, s.turn); s.phase = 'roll'; s.free = false; s.prompt = null; s.votes = {}; s.turns++
}
/** To another space of the outer track, clockwise, with a salary for passing Payday. */
function jump(s: State, id: string, to: number, paid: boolean, say: Say) {
  const from = s.place[id]!
  const at = from.path === null ? from.at : ENTRY[from.path]!
  if (paid && (to === PAYDAY || to < at)) payday(s, id, say)
  s.place[id] = { path: null, at: to }
  s.moved = { id, dice: [], from, to: s.place[id]!, n: ++s.n }
}
const payday = (s: State, id: string, say: Say) => { s.life[id]!.cash += s.life[id]!.salary; say('coin', \`Payday! \${s.names[id]} collects \${money(s.life[id]!.salary)}\`, id) }
/** Whoever stood there loses their place, except in the two places where everybody fits. */
function bump(s: State, id: string, say: Say) {
  const p = s.place[id]!
  if (p.path === null && (p.at === HOSPITAL || p.at === UNEMPLOYMENT)) return
  for (const o of s.order) if (o !== id && s.place[o]!.path === p.path && s.place[o]!.at === p.at && s.started.includes(o)) { s.place[o] = { path: null, at: UNEMPLOYMENT }; say('capture', \`\${s.names[id]} bumps \${s.names[o]} into Unemployment\`, o) }
}
/** Moves by dice, out of a career when it ends. Returns whether a career was completed. */
function walk(s: State, id: string, dice: number[], say: Say): number | null {
  const from = s.place[id]!
  const steps = dice.reduce((a, b) => a + b, 0)
  let left: number | null = null
  let to: Place
  if (from.path !== null && from.at + steps < LENGTH) to = { path: from.path, at: from.at + steps }
  else if (from.path !== null) { left = from.path; to = { path: null, at: (EXIT[from.path]! + from.at + steps - LENGTH) % OUTER.length } }
  else { const at = from.at + steps; if (at >= OUTER.length) payday(s, id, say); to = { path: null, at: at % OUTER.length } }
  s.place[id] = to
  s.moved = { id, dice, from, to, n: ++s.n }
  bump(s, id, say)
  return left
}
function arrive(s: State, id: string, say: Say, rng: Rng): void {
  const p = s.place[id]!
  const x = spaceOf(p)
  const who = s.names[id]!
  switch (x.kind) {
    case 'gain': gain(s, id, x.gain, say, x.text); return finishTurn(s, say)
    case 'dice': { const n = randomInt(rng, 1, 6); gain(s, id, { cash: n }, say, \`\${x.text.split('!')[0]}, rolls \${n}\`); return finishTurn(s, say) }
    case 'fall': say('capture', \`\${who}: \${x.text}. To \${x.to === 'hospital' ? 'the Hospital' : 'Unemployment'}\`, id); jump(s, id, x.to === 'hospital' ? HOSPITAL : UNEMPLOYMENT, false, say); return finishTurn(s, say)
    case 'spree': if (s.life[id]!.cash < x.cost) { say('pass', \`\${who} cannot afford it: \${x.text}\`, id); return finishTurn(s, say) } s.phase = 'spree'; return
    case 'perform':
      if (!s.config.perform || s.order.length < 2) { gain(s, id, x.gain, say, x.text); return finishTurn(s, say) }
      s.prompt = PATHS[p.path!]!.prompts[randomInt(rng, 0, PATHS[p.path!]!.prompts.length - 1)]!; s.votes = {}; s.phase = 'perform'; say('start', \`\${who} has to perform\`, id); return
    case 'knock': say('match', \`\${x.text}\`, id); jump(s, id, ENTRY[x.path]!, true, say); bump(s, id, say); return atDoor(s, id, true, say, rng)
    case 'entry': return atDoor(s, id, false, say, rng)
    default: say('move', \`\${who}: \${x.text}\`, id); return finishTurn(s, say)
  }
}
function atDoor(s: State, id: string, free: boolean, say: Say, rng: Rng): void {
  const { path } = OUTER[s.place[id]!.at] as { path: number }
  if (path === COLLEGE && s.life[id]!.degree !== null) { say('roll', \`\${s.names[id]} already has a degree and rolls again\`, id); return go(s, id, [randomInt(rng, 1, 6), randomInt(rng, 1, 6)], say, rng) }
  if (!way(s.life[id]!, path, free)) { say('pass', \`\${s.names[id]} cannot pay to become \${PATHS[path]!.job}\`, id); return finishTurn(s, say) }
  s.free = free
  s.phase = 'enter'
}
/** Moves and does whatever follows from that. */
function go(s: State, id: string, dice: number[], say: Say, rng: Rng): void {
  say('roll', \`\${s.names[id]} rolls \${dice.join(' and ')}\`, id)
  const left = walk(s, id, dice, say)
  if (left === null) return arrive(s, id, say, rng)
  if (left === COLLEGE) { say('match', \`\${s.names[id]} finishes College\`, id); s.phase = 'degree'; return }
  const l = s.life[id]!
  if (!l.done.includes(left)) l.done.push(left)
  say('match', \`\${s.names[id]} completes a career as \${PATHS[left]!.job}\`, id)
  const card = s.deck.shift()!
  const c = CARDS[card]!
  s.card = { id, card, n: s.n }
  // An Insurance card stays with its owner until a hospital bill takes it back to the bottom of the pile.
  if (c.kind === 'insurance') l.insurance++; else s.deck.push(card)
  if (c.kind === 'bonus') gain(s, id, c.gain, say, c.text)
  else say('draw', \`\${s.names[id]} draws: \${c.text}\`, id)
  if (c.kind !== 'go') return arrive(s, id, say, rng)
  if (c.to === 'hospital') { jump(s, id, HOSPITAL, false, say); return finishTurn(s, say) }
  if (c.to === 'payday') { jump(s, id, PAYDAY, true, say); bump(s, id, say); return finishTurn(s, say) }
  jump(s, id, ENTRY[c.to]!, true, say); bump(s, id, say)
  atDoor(s, id, true, say, rng)
}

export const engine: GameDefinition<State, Action, Config> = {
  id: 'day-job',
  version: '1.0.0',
  title: 'Day Job',
  tagline: 'Fame, fortune or happiness? You decide. Plays by the rules of Careers.',
  description: 'Write down in secret what success means to you: how much fame, how much money, how much happiness. Then bake, broadcast, tumble and invent your way there, one ridiculous career after another.',
  galaxy: 'Family Games',
  solarSystem: 'Dice Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 6,
  engineLimits: { min: 2, max: 6 },
  estimatedDuration: [45, 90],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Roll and move', 'Secret goals', 'Performing'],
  tags: ['family', 'dice', 'silly', 'secret goal'],
  components: ['Board with five careers and a College', 'Two dice', '25 Experience cards', '5 College degrees', 'Money'],
  objective: 'Be first to reach your own Success Formula of fame, money and happiness.',
  credits: 'Original edition with its own careers, board, cards and wording. Plays by the rules of Careers. Unofficial. Not connected with the publisher.',
  simultaneous: true,
  rules: (c) => [
    { title: 'Goal', body: \`Reach your own Success Formula first: \${c.points} points of fame, money and happiness together. Each $1,000 is one point.\${c.formula === 'even' ? '' : ' You choose the mix in secret before the game.'}\` },
    { title: 'Setup', body: \`Everybody starts with \${money(START_CASH)} and a salary of \${money(START_SALARY)}. The highest roll goes first and starts at \${PATHS[0]!.name}. The next player starts at the next entrance, and so on.\` },
    { title: 'Your first turn', body: 'Roll one die and go straight into the career you are standing at. It costs nothing this time.' },
    { title: 'Your turn', body: 'Roll two dice on the outer track, or one die inside a career. Move, then do what the space says.' },
    { title: 'Payday', body: 'Every time you pass Payday or land on it, you collect your salary.' },
    { title: 'Entering a career', body: 'On an entrance you may go in if you pay the entrance fee, have the right degree, or have done that career before. Then roll one die and move in. If you stay outside, your turn ends.' },
    { title: 'Opportunity knocks', body: 'Go to the entrance on the space, collecting your salary if you pass Payday. You may go in for free.' },
    { title: 'Inside a career', body: \`You stay until you come out at the other end, or until somebody or something throws you out.\${c.perform ? ' On a green space you have to perform. The others vote whether you earned the reward. A tie counts as yes.' : ''}\` },
    { title: 'Experience', body: 'When you come out of a career you have experience in it, and you draw one Experience card. Do what it says first. If it did not send you away, then do what the space you landed on says.' },
    { title: 'Experience cards', body: 'Keep an Insurance card until you need it. All other cards work at once and go back under the pile.' },
    { title: 'College', body: 'Finish College and you may pick any degree that is left. It lets you into that one career without paying. Everybody can have only one degree. If you land on the College entrance with a degree, roll again.' },
    { title: 'Bumping', body: 'If you land on somebody, they go to Unemployment. They get no Experience card and no salary on the way. In the Hospital and in Unemployment there is room for everybody.' },
    { title: 'Unemployment', body: \`On your turn, roll both dice. With 5, 7, 11 or a double you get out and move that far. Or pay \${money(WAY_OUT)} first and move with any roll.\` },
    { title: 'Hospital', body: \`On your next turn you pay a bill of \${money(BILL)}, or hand in an Insurance card, and then move on as usual. If you have less, you pay what you have.\` },
    { title: 'Shopping', body: 'Some spaces offer something for money. You choose whether to buy it.' },
    { title: 'Losses', body: 'Fame, money and happiness never go below zero. There are no debts. A salary is never less than $1,000.' },
    { title: 'Winning', body: 'The first player with at least as much of all three as in their Success Formula wins at once. Having more of something does no harm.' },
  ],
  defaultConfiguration: { points: 60, formula: 'own', perform: true },
  configurationSchema: config,
  configurationFields: [
    { key: 'points', type: 'choice', label: 'Success Formula', help: 'How many points it adds up to. The original has 60.', options: [{ value: 20, label: '20, quick' }, { value: 30, label: '30, short' }, { value: 60, label: '60' }] },
    { key: 'formula', type: 'choice', label: 'Who sets it', help: 'Beginners can all play for the same even mix.', options: [{ value: 'own', label: 'Everybody chooses in secret' }, { value: 'even', label: 'The same even mix for all' }] },
    { key: 'perform', type: 'boolean', label: 'Performances', help: 'Act on the green spaces while the others vote. Without this, green spaces simply pay out.' },
  ],
  artwork: { skin: 'day-job', planet: 'banded', landscape: 'mesas', primary: '#E4572E', secondary: '#17807E', accent: '#F3C13A', sky: '#F4E7CF', ground: '#2B3A42' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const { order } = seats
    const each = <T>(make: (id: string) => T) => Object.fromEntries(order.map((id) => [id, make(id)])) as Record<string, T>
    const { starter } = highestStarts(rng, order, 2)
    const first = order.indexOf(starter)
    const even = config.points === 20 ? { star: 7, cash: 6, heart: 7 } : { star: config.points / 3, cash: config.points / 3, heart: config.points / 3 }
    return {
      ...seats, config, formula: each(() => (config.formula === 'even' ? { ...even } : null)), life: each(() => ({ star: 0, heart: 0, cash: START_CASH, salary: START_SALARY, insurance: 0, degree: null, done: [] })),
      place: each((id) => ({ path: null, at: ENTRY[(order.indexOf(id) - first + order.length) % order.length]! })), started: [], turn: starter, phase: config.formula === 'even' ? 'roll' : 'formula', free: false, prompt: null, votes: {},
      deck: shuffle(rng, CARDS.map((_, i) => i)), degrees: PATHS.flatMap((p, i) => (p.degree ? [i] : [])), card: null, moved: null, verdict: null, winner: null, turns: 1, n: 0,
    }
  },
  getActivePlayers(s) {
    if (s.phase === 'done' || s.order.length < 2) return []
    if (s.phase === 'formula') return s.order.filter((id) => !s.formula[id])
    if (s.phase === 'perform') return s.order.filter((id) => id !== s.turn && s.votes[id] === undefined)
    return [s.turn]
  },
  getLegalActions(s, id): Action[] {
    if (!this.getActivePlayers(s).includes(id)) return []
    const l = s.life[id]!
    switch (s.phase) {
      // Every whole number is allowed. These are the round ones.
      case 'formula': { const step = s.config.points / 10; return Array.from({ length: 11 }, (_, a) => a).flatMap((a) => Array.from({ length: 11 - a }, (_, b): Action => ({ type: 'formula', star: a * step, cash: b * step, heart: (10 - a - b) * step }))) }
      case 'roll': return s.started.includes(id) && s.place[id]!.path === null && s.place[id]!.at === UNEMPLOYMENT && l.cash >= WAY_OUT ? [{ type: 'roll' }, { type: 'pay' }] : [{ type: 'roll' }]
      case 'enter': return [{ type: 'enter' }, { type: 'stay' }]
      case 'spree': return [{ type: 'buy' }, { type: 'pass' }]
      case 'perform': return [{ type: 'vote', good: true }, { type: 'vote', good: false }]
      case 'degree': return s.degrees.map((path) => ({ type: 'degree', path }))
      default: return []
    }
  },
  validateAction(s, id, action) {
    const a = action as Action
    if (s.phase === 'formula' && this.getActivePlayers(s).includes(id) && a && typeof a === 'object' && a.type === 'formula' && Object.keys(a).length === 4 && !matchesLegal(this.getLegalActions(s, id), a)) return adds(a, s.config.points) ? ok : no(\`Whole numbers that add up to \${s.config.points}, please.\`)
    return judge(this, s, id, action, 'That is not possible now.')
  },
  applyAction(prev, id, action, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const say: Say = (kind, text, playerId) => events.push({ kind, text, ...(playerId ? { playerId } : {}) })
    const who = s.names[id]!
    const l = s.life[id]!
    const die = () => randomInt(rng, 1, 6)
    switch (action.type) {
      case 'formula':
        s.formula[id] = { star: action.star, cash: action.cash, heart: action.heart }
        say('ready', \`\${who} knows what success means\`, id)
        if (s.order.every((o) => s.formula[o])) { s.phase = 'roll'; say('start', \`\${s.names[s.turn]} goes first\`, s.turn) }
        break
      case 'pay': l.cash -= WAY_OUT; say('coin', \`\${who} pays \${money(WAY_OUT)} to get out of Unemployment\`, id); go(s, id, [die(), die()], say, rng); break
      case 'roll': {
        const p = s.place[id]!
        if (!s.started.includes(id)) { s.started.push(id); s.place[id] = { path: (OUTER[p.at] as { path: number }).path, at: -1 }; go(s, id, [die()], say, rng); break }
        if (p.path !== null) { go(s, id, [die()], say, rng); break }
        const dice = [die(), die()]
        if (p.at === UNEMPLOYMENT && !([5, 7, 11].includes(dice[0]! + dice[1]!) || dice[0] === dice[1])) {
          s.moved = { id, dice, from: p, to: p, n: ++s.n }
          say('pass', \`\${who} rolls \${dice.join(' and ')} and stays unemployed\`, id)
          finishTurn(s, say)
          break
        }
        if (p.at === HOSPITAL) {
          if (l.insurance) { l.insurance--; s.deck.push(CARDS.findIndex((c, i) => c.kind === 'insurance' && !s.deck.includes(i))); say('match', \`\${who}’s Insurance pays the hospital bill\`, id) } else { const bill = Math.min(BILL, l.cash); l.cash -= bill; say('pass', \`\${who} pays a hospital bill of \${money(bill)}\`, id) }
        }
        go(s, id, dice, say, rng)
        break
      }
      case 'enter': {
        const { path } = OUTER[s.place[id]!.at] as { path: number }
        if (way(l, path, s.free) === 'fee') l.cash -= PATHS[path]!.fee
        say('move', \`\${who} becomes \${PATHS[path]!.job}\`, id)
        s.free = false
        s.place[id] = { path, at: -1 }
        go(s, id, [die()], say, rng)
        break
      }
      case 'stay': case 'pass': say('pass', action.type === 'stay' ? \`\${who} stays outside\` : \`\${who} keeps the money\`, id); finishTurn(s, say); break
      case 'buy': { const x = spaceOf(s.place[id]!) as Extract<Space, { kind: 'spree' }>; l.cash -= x.cost; gain(s, id, x.gain, say, \`\${x.text} for \${money(x.cost)}\`); finishTurn(s, say); break }
      case 'vote': s.votes[id] = action.good; if (!this.getActivePlayers(s).length) decide(s, say); break
      case 'degree': l.degree = action.path; s.degrees = s.degrees.filter((d) => d !== action.path); say('match', \`\${who} gets a degree in \${PATHS[action.path]!.degree}\`, id); arrive(s, id, say, rng)
    }
    return { state: s, events }
  },
  getPublicState(s): Public {
    const over = s.phase === 'done'
    return {
      config: s.config, order: s.order, ready: s.order.filter((id) => s.formula[id]), formulas: over || s.config.formula === 'even' ? (s.formula as Record<string, Formula>) : null, life: s.life, place: s.place, started: s.started, turn: s.turn, active: this.getActivePlayers(s), phase: s.phase, free: s.free,
      prompt: s.prompt, voted: Object.keys(s.votes), degrees: s.degrees, card: s.card, moved: s.moved, verdict: s.verdict, turns: s.turns, n: s.n,
      tally: Object.fromEntries(s.order.map((id) => { const l = s.life[id]!; return [id, \`★\${l.star} ♥\${l.heart} \${money(l.cash)}\`] })),
      progress: null,
    }
  },
  getPlayerState: (s, id): Private => ({ formula: s.formula[id] ?? null }),
  getGameResult(s): GameResult | null {
    const winner = s.winner ?? (s.order.length === 1 ? s.order[0]! : null)
    if (!winner) return null
    const f = (id: string) => s.formula[id]
    // How much of their own goal everybody got done.
    const share = (id: string) => { const x = f(id); if (!x) return 0; const l = s.life[id]!; return Math.min(l.star, x.star) + Math.min(l.heart, x.heart) + Math.min(l.cash, x.cash) }
    return {
      outcome: 'win', winnerIds: [winner], reason: s.winner ? 'First to reach a Success Formula' : 'Everybody else left',
      ranking: rankBy(s.order, share, (id) => { const x = f(id); const l = s.life[id]!; return x ? \`Fame \${l.star}/\${x.star}, happy \${l.heart}/\${x.heart}, $\${l.cash}k/$\${x.cash}k\` : '' }, [winner]).map((r) => ({ ...r, score: null })),
      stats: [{ label: 'Turns', value: \`\${s.turns}\` }, { label: 'Careers completed', value: \`\${s.order.reduce((n, id) => n + s.life[id]!.done.length, 0)}\` }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events }
    const say: Say = (kind, text, playerId) => events.push({ kind, text, ...(playerId ? { playerId } : {}) })
    say('left', \`\${s.names[id]} left the game\`, id)
    const mine = s.turn === id
    const after = nextAfter(s.order, id)
    s.order = s.order.filter((o) => o !== id)
    const l = s.life[id]!
    if (l.degree !== null) s.degrees.push(l.degree)
    for (let i = 0; i < l.insurance; i++) s.deck.push(CARDS.findIndex((c, k) => c.kind === 'insurance' && !s.deck.includes(k)))
    delete s.votes[id]
    if (mine) { s.turn = after; if (s.phase !== 'formula') { s.phase = 'roll'; s.free = false; s.prompt = null; s.votes = {}; s.turns++ } }
    if (s.order.length < 2) return { state: s, events }
    if (s.phase === 'formula' && s.order.every((o) => s.formula[o])) s.phase = 'roll'
    if (s.phase === 'perform' && !this.getActivePlayers(s).length) decide(s, say)
    return { state: s, events }
  },
}
/** All votes are in. A tie counts as earned. */
function decide(s: State, say: Say) {
  const id = s.turn
  const all = Object.values(s.votes)
  const yes = all.filter(Boolean).length
  const good = yes * 2 >= all.length
  const x = spaceOf(s.place[id]!) as Extract<Space, { kind: 'perform' }>
  s.verdict = { id, good, yes, n: ++s.n }
  if (good) gain(s, id, x.gain, say, 'the audience is convinced')
  else say('pass', \`The audience is not convinced by \${s.names[id]}\`, id)
  finishTurn(s, say)
}
`;export{e as default};