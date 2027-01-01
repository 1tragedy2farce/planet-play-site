var e=`import { z } from 'zod'
import type { GameDefinition, GameEvent, GameResult, PanelInfo } from '../../../shared/game'
import { no, ok, plural } from '../../../shared/game'
import { randomInt, shuffle } from '../../../shared/rng'
import { highestStarts, judge, nextAfter, rankBy, saves, seatsOf, TICK, tick, type Seats } from '../../kit/engine'
import { line } from '../../party/text'
import { HUB, reach, SPACES } from './wheel'
import { CATEGORIES, QUESTIONS } from './questions'

export const config = z.strictObject({ wedges: z.number().int().min(2).max(6), answers: z.enum(['aloud', 'typed']), clock: z.union([z.literal(0), z.literal(20), z.literal(30), z.literal(60)]) })
export type Config = z.infer<typeof config>

export interface Asked { cat: number; no: number; /** Who reads it out and judges. */ reader: string; /** The game-winning question. */ win: boolean; typed: string | null; left: number }
export interface State extends Seats {
  config: Config
  turn: string
  phase: 'roll' | 'move' | 'choose' | 'vote' | 'answer' | 'judge' | 'done'
  at: Record<string, number>
  wedges: Record<string, number[]>
  die: number | null
  asked: Asked | null
  votes: Record<string, number>
  /** The cards of each category, the next one first. */
  cards: number[][]
  /** Who has had a turn. */
  had: string[]
  winners: string[]
  /** After a win in the very first turn: those who may still equal it. */
  chasers: string[] | null
  /** Right answers in this turn. */
  streak: number
  last: { text: string; id: string | null; n: number; spaces: number[]; /** Shown once it has been judged. */ card: { cat: number; q: string; a: string; right: boolean } | null }
  asks: Record<string, { right: number; all: number }>
}
export type Action = { type: 'roll' } | { type: 'go'; to: number } | { type: 'choose'; cat: number } | { type: 'vote'; cat: number } | { type: 'answer'; text: string } | { type: 'judge'; right: boolean }
export interface Public extends PanelInfo {
  config: Config; turn: string; phase: State['phase']; active: string[]; at: State['at']; wedges: State['wedges']; die: number | null; goes: { to: number; spaces: number[] }[]; asked: (Omit<Asked, 'no'> & { q: string }) | null; votes: number; winners: string[]; chasers: string[] | null; streak: number; last: State['last']; asks: State['asks']
}
/** Only the reader sees the answer. */
export interface Private { answer: { a: string; also: string[] } | null; vote: number | null }

type Say = (kind: string, text: string, id?: string) => void
const note = (s: State, text: string, id: string | null, more: Partial<State['last']> = {}) => { s.last = { spaces: [], card: null, ...more, text, id, n: s.last.n + 1 } }
const full = (s: State, id: string) => s.wedges[id]!.length >= s.config.wedges
const typed = z.strictObject({ type: z.literal('answer'), text: line(60) })

function begin(s: State, id: string) { s.turn = id; s.phase = 'roll'; s.die = null; s.asked = null; s.votes = {}; s.streak = 0; if (!s.had.includes(id)) s.had.push(id) }
function endTurn(s: State) {
  if (!s.chasers) { begin(s, nextAfter(s.order, s.turn)); return }
  const next = s.chasers.shift()
  if (next) begin(s, next); else { s.phase = 'done'; s.asked = null }
}
function ask(s: State, cat: number, win: boolean, say: Say) {
  const no = s.cards[cat]!.shift()!
  s.cards[cat]!.push(no)
  s.asked = { cat, no, reader: nextAfter(s.order, s.turn), win, typed: null, left: s.config.clock }
  s.phase = s.config.answers === 'typed' ? 'answer' : 'judge'
  say('deal', \`\${CATEGORIES[cat]}\${win ? ', for the game' : ''}\`, s.turn)
}
const count = (votes: Record<string, number>) => { const n = CATEGORIES.map(() => 0); for (const v of Object.values(votes)) n[v]!++; return n }

export const engine: GameDefinition<State, Action, Config> = {
  id: 'smarty-pie',
  version: '1.0.0',
  title: 'Smarty Pie',
  tagline: 'Six slices of knowledge. Plays by the rules of Trivial Pursuit.',
  description: 'The diner is open late and the pie is fresh. Answer questions in six categories, win a wedge at each headquarters, and get back to the middle for the question that wins it all.',
  galaxy: 'The Classics',
  solarSystem: 'Party Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 6,
  engineLimits: { min: 2, max: 6 },
  estimatedDuration: [30, 90],
  difficulty: 'medium',
  ageGuidance: '12+',
  mechanics: ['Trivia', 'Roll and move', 'Set collection'],
  tags: ['trivia', 'party', 'teams', 'classic'],
  components: ['Wheel with 73 spaces', '36 scoring wedges', '360 question cards', 'One die'],
  objective: 'Collect a wedge in every category, then answer the last question in the hub.',
  credits: 'Original edition with its own questions, art and wording. Plays by the rules of Trivial Pursuit. Unofficial. Not connected with the publisher.',
  simultaneous: true,
  rules: (c) => [
    { title: 'Goal', body: \`Collect \${c.wedges === 6 ? 'a wedge in each of the six categories' : \`wedges in \${c.wedges} different categories\`}, go back to the hub, and answer one more question there.\` },
    { title: 'Setup', body: 'Everybody starts in the hub in the middle. The highest roll goes first. You can also play in teams: share a phone and talk it over.' },
    { title: 'Your turn', body: 'Roll the die and move exactly that many spaces: down a spoke, or round the track in either direction. You may not turn back in the same move. Any number of pies can share a space.' },
    { title: 'Questions', body: \`The colour of your space is the category. The player to your left reads the question and sees the answer on their phone. \${c.answers === 'typed' ? 'Type your answer. The reader then says whether it is right.' : 'Say your answer out loud, and the reader says whether it is right.'} What stands in brackets after an answer is not needed.\` },
    { title: 'Right or wrong', body: 'If you are right, roll again. If you are wrong, the next player has a turn. A guess is always better than no answer.' },
    { title: 'Headquarters', body: 'There are six, at the ends of the spokes. Answer a question there and you win the wedge of that colour. If you miss it, you have to leave and come back to try again.' },
    { title: 'Roll Again', body: 'Twelve spaces on the track have no question. Roll again and move on.' },
    { title: 'The hub', body: 'You can move straight through it, or turn into another spoke. If you land there by exact count before you have all your wedges, choose any category.' },
    { title: 'The last question', body: 'With all your wedges you have to land in the hub by exact count. The other players then choose the category together. If you are right, you win. If not, leave the hub and come back on a later turn.' },
    { title: 'A win in the first turn', body: 'If somebody does it all in their very first turn, every player who has not had a turn yet may try to do the same and share the win.' },
    ...(c.clock ? [{ title: 'Time', body: \`You have \${c.clock} seconds for an answer. \${c.answers === 'typed' ? 'After that the question counts as not answered.' : 'After that the reader decides.'}\` }] : []),
  ],
  defaultConfiguration: { wedges: 6, answers: 'aloud', clock: 0 },
  configurationSchema: config,
  configurationFields: [
    { key: 'wedges', type: 'choice', label: 'Wedges to collect', help: 'Four or five make a shorter game.', options: [{ value: 6, label: 'All six' }, { value: 5, label: 'Five' }, { value: 4, label: 'Four' }, { value: 3, label: 'Three, quick' }, { value: 2, label: 'Two, very quick' }] },
    { key: 'answers', type: 'choice', label: 'Answers', help: 'Typing helps when you are not in the same room.', options: [{ value: 'aloud', label: 'Out loud' }, { value: 'typed', label: 'Typed' }] },
    { key: 'clock', type: 'choice', label: 'Time to answer', help: 'The TV shows the seconds.', options: [{ value: 0, label: 'No limit' }, { value: 20, label: '20 seconds' }, { value: 30, label: '30 seconds' }, { value: 60, label: '60 seconds' }] },
  ],
  artwork: { skin: 'smarty-pie', planet: 'banded', landscape: 'mesas', primary: '#E4572E', secondary: '#2A9D8F', accent: '#F4C95D', sky: '#FBE3C0', ground: '#4A2A33' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players), { order } = seats
    const each = <T>(make: () => T) => Object.fromEntries(order.map((id) => [id, make()])) as Record<string, T>
    const { starter, total } = highestStarts(rng, order, 1)
    return {
      ...seats, config, turn: starter, phase: 'roll', at: each(() => HUB), wedges: each(() => []), die: null, asked: null, votes: {}, cards: QUESTIONS.map((q) => shuffle(rng, q.map((_, i) => i))), had: [starter], winners: [], chasers: null, streak: 0,
      last: { text: \`\${seats.names[starter]} rolls \${total} and goes first\`, id: starter, n: 0, spaces: [], card: null }, asks: each(() => ({ right: 0, all: 0 })),
    }
  },
  getActivePlayers(s) {
    if (s.phase === 'done' || s.order.length < 2) return []
    if (s.phase === 'vote') return s.order.filter((id) => id !== s.turn && !(id in s.votes))
    return [s.phase === 'judge' ? s.asked!.reader : s.turn]
  },
  getLegalActions(s, id): Action[] {
    if (!this.getActivePlayers(s).includes(id)) return []
    switch (s.phase) {
      case 'roll': return [{ type: 'roll' }]
      case 'move': return reach(s.at[id]!, s.die!).map(({ to }) => ({ type: 'go', to }))
      case 'choose': return CATEGORIES.map((_, cat) => ({ type: 'choose', cat }))
      case 'vote': return CATEGORIES.map((_, cat) => ({ type: 'vote', cat }))
      case 'answer': return [{ type: 'answer', text: 'Apple pie' }]
      case 'judge': return [{ type: 'judge', right: true }, { type: 'judge', right: false }]
      default: return []
    }
  },
  validateAction(s, id, action) {
    if (s.phase === 'answer' && !this.getGameResult(s) && s.turn === id && action && typeof action === 'object' && (action as { type?: unknown }).type === 'answer') return typed.safeParse(action).success ? ok : no('Type an answer of up to 60 characters.')
    return judge(this, s, id, action, (a) => (a.type === 'go' ? 'You have to move exactly as many spaces as you rolled.' : 'That is not possible now.'))
  },
  applyAction(prev, id, action, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const say: Say = (kind, text, playerId) => events.push({ kind, text, ...(playerId ? { playerId } : {}) })
    const who = s.names[id]!
    switch (action.type) {
      case 'roll': s.die = randomInt(rng, 1, 6); s.phase = 'move'; note(s, \`\${who} rolls \${s.die}\`, id); say('roll', s.last.text, id); break
      case 'go': {
        const from = s.at[id]!, { spaces } = reach(from, s.die!).find((r) => r.to === action.to)!, space = SPACES[action.to]!
        s.at[id] = action.to; s.die = null
        if (space.kind === 'again') { s.phase = 'roll'; note(s, \`\${who} may roll again\`, id, { spaces: [from, ...spaces] }); say('move', s.last.text, id); break }
        if (space.kind === 'hub') {
          s.phase = full(s, id) ? 'vote' : 'choose'
          note(s, full(s, id) ? \`\${who} is in the hub with all the wedges!\` : \`\${who} lands in the hub and may choose\`, id, { spaces: [from, ...spaces] }); say('move', s.last.text, id)
          break
        }
        note(s, \`\${who} lands on \${CATEGORIES[space.cat]}\${space.kind === 'headquarters' ? ' headquarters' : ''}\`, id, { spaces: [from, ...spaces] }); say('move', s.last.text, id)
        ask(s, space.cat, false, say)
        break
      }
      case 'choose': note(s, \`\${who} chooses \${CATEGORIES[action.cat]}\`, id); ask(s, action.cat, false, say); break
      case 'vote': {
        s.votes[id] = action.cat; say('place', \`\${who} has chosen\`, id)
        if (this.getActivePlayers(s).length) break
        const n = count(s.votes), most = n.flatMap((k, i) => (k === Math.max(...n) ? [i] : [])), cat = most[randomInt(rng, 0, most.length - 1)]!
        note(s, \`The others choose \${CATEGORIES[cat]}\`, null); say('match', s.last.text)
        ask(s, cat, true, say)
        break
      }
      case 'answer': s.asked!.typed = typed.parse(action).text; s.phase = 'judge'; say('place', \`\${who} has answered\`, id); break
      case 'judge': {
        const { cat, no, win } = s.asked!, me = s.turn, name = s.names[me]!, { q, a } = QUESTIONS[cat]![no]!, { right } = action
        const card = { cat, q, a, right }
        s.asks[me]!.all++; s.asked = null; s.votes = {}
        if (!right) { note(s, \`\${name} misses it\`, me, { card }); say('miss', s.last.text, me); endTurn(s); break }
        s.asks[me]!.right++; s.streak++
        if (win) {
          s.winners.push(me); note(s, \`\${name} answers the last question!\`, me, { card }); say('win', s.last.text, me)
          s.chasers ??= s.order.filter((o) => !s.had.includes(o))
          endTurn(s)
          break
        }
        const fresh = SPACES[s.at[me]!]!.kind === 'headquarters' && !s.wedges[me]!.includes(cat)
        if (fresh) s.wedges[me]!.push(cat)
        note(s, fresh ? \`\${name} wins the wedge for \${CATEGORIES[cat]}!\` : \`\${name} is right and rolls again\`, me, { card }); say(fresh ? 'capture' : 'match', s.last.text, me)
        s.phase = 'roll'
      }
    }
    return { state: s, events }
  },
  getTimedStep: (s) => (s.config.clock && s.asked && s.asked.left > 0 && s.asked.typed === null && (s.phase === 'answer' || s.phase === 'judge') ? tick(s.asked.left, \`\${s.last.n}\`) : null),
  applyTimedStep(prev) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    if (!s.asked) return { state: s, events }
    s.asked.left = Math.max(0, s.asked.left - TICK)
    if (s.asked.left <= 0) { events.push({ kind: 'pass', text: 'Time is up', playerId: s.turn }); if (s.phase === 'answer') { s.asked.typed = ''; s.phase = 'judge' } }
    return { state: s, events }
  },
  getPublicState(s): Public {
    const most = Math.max(...s.order.map((id) => s.wedges[id]!.length))
    return {
      config: s.config, order: s.order, turn: s.turn, phase: s.phase, active: this.getActivePlayers(s), at: s.at, wedges: s.wedges, die: s.die, goes: s.phase === 'move' ? reach(s.at[s.turn]!, s.die!) : [],
      asked: s.asked ? { cat: s.asked.cat, reader: s.asked.reader, win: s.asked.win, typed: s.asked.typed, left: s.asked.left, q: QUESTIONS[s.asked.cat]![s.asked.no]!.q } : null,
      votes: Object.keys(s.votes).length, winners: s.winners, chasers: s.chasers, streak: s.streak, last: s.last, asks: s.asks,
      tally: Object.fromEntries(s.order.map((id) => [id, plural(s.wedges[id]!.length, 'wedge')])),
      progress: { label: 'Fullest pie', text: \`\${most} of \${s.config.wedges} wedges\`, value: Math.min(1, most / s.config.wedges) },
    }
  },
  getPlayerState: (s, id): Private => ({ answer: s.phase === 'judge' && s.asked?.reader === id ? { a: QUESTIONS[s.asked.cat]![s.asked.no]!.a, also: QUESTIONS[s.asked.cat]![s.asked.no]!.also } : null, vote: s.votes[id] ?? null }),
  getGameResult(s): GameResult | null {
    const only = s.order.length === 1
    if (s.phase !== 'done' && !only) return null
    const won = s.winners.length ? s.winners : s.order
    return {
      outcome: 'win', winnerIds: won, reason: only ? 'The last one at the table' : won.length > 1 ? 'Both did it in one turn' : 'Answered the last question in the hub',
      ranking: rankBy(s.order, (id) => s.wedges[id]!.length, (id) => plural(s.wedges[id]!.length, 'wedge'), won),
      stats: [{ label: 'Questions', value: \`\${Object.values(s.asks).reduce((n, x) => n + x.all, 0)}\` }, { label: 'Right', value: \`\${Object.values(s.asks).reduce((n, x) => n + x.right, 0)}\` }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events }
    events.push({ kind: 'left', text: \`\${s.names[id]} left the game\`, playerId: id })
    const next = nextAfter(s.order, id)
    s.order = s.order.filter((o) => o !== id)
    s.winners = s.winners.filter((o) => o !== id)
    if (s.chasers) s.chasers = s.chasers.filter((o) => o !== id)
    delete s.votes[id]
    if (s.order.length < 2) { s.turn = s.order[0]!; s.asked = null; return { state: s, events } }
    if (s.turn === id) {
      if (s.chasers && !s.chasers.length) s.chasers = s.winners.length ? [] : null
      if (s.chasers) { const chaser = s.chasers.shift(); if (chaser) begin(s, chaser); else s.phase = 'done' } else begin(s, next)
    } else if (s.asked?.reader === id) s.asked.reader = nextAfter(s.order, s.turn)
    // Everybody who is left has voted.
    else if (s.phase === 'vote' && !this.getActivePlayers(s).length) { const n = count(s.votes), cat = n.indexOf(Math.max(...n)); ask(s, cat, true, (kind, text, playerId) => events.push({ kind, text, ...(playerId ? { playerId } : {}) })) }
    return { state: s, events }
  },
}
`;export{e as default};