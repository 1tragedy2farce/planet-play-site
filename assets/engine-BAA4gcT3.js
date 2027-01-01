var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { shuffle, type Rng } from '../../../shared/rng'
import { judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { DECK, entryOf, HOME, SAFE, SLIDES, START, toGo, walk } from './moves'

export const config = z.strictObject({ hand: z.boolean() })
export type Config = z.infer<typeof config>
export interface State extends Seats {
  config: Config
  /** Which side of the board each player has. Kept for players who leave. */
  sides: Record<string, number>
  pawns: Record<string, number[]>
  turn: string
  phase: 'draw' | 'move' | 'done'
  /** The card being played. In the points game it is only set once played. */
  card: number | null
  /** Secret: next card last. */
  deck: number[]
  discard: number[]
  /** Secret, points game only. */
  hands: Record<string, number[]>
  last: { playerId: string; card: number; note: string; n: number } | null
  winner: string | null
  bumps: Record<string, number>
  slides: number
  cards: number
}
export type Move =
  | { type: 'start'; pawn: number }
  | { type: 'move'; pawn: number; by: number }
  | { type: 'split'; pawn: number; by: number; pawn2: number; by2: number }
  | { type: 'swap' | 'pardon'; pawn: number; target: string; their: number }
export type Action = { type: 'draw' } | { type: 'pass' } | { type: 'discard'; card: number } | (Move & { card: number })
export interface Public extends PanelInfo { config: Config; sides: Record<string, number>; pawns: Record<string, number[]>; turn: string; phase: State['phase']; card: number | null; deckLeft: number; last: State['last']; winner: string | null; points: Record<string, number> | null }
export interface Private { hand: number[] }

export const cardName = (c: number) => (c === 0 ? 'Beg Pardon!' : String(c))
export const CARD_TEXT: Record<number, string> = {
  0: 'Take a pawn from your Start to a rival’s space and send theirs back', 1: 'Start a pawn, or move 1', 2: 'Start a pawn, or move 2. Then draw again', 3: 'Move 3', 4: 'Move back 4', 5: 'Move 5',
  7: 'Move 7, or split it between two pawns', 8: 'Move 8', 10: 'Move 10, or back 1', 11: 'Move 11, or swap places with a rival', 12: 'Move 12',
}

type Board = Pick<State, 'pawns' | 'sides' | 'order'>
/** Puts a pawn down: bumps whoever is there, then slides if it is the start of somebody else's slide. Null if one of your own is in the way. */
function land(b: Board, id: string, pawn: number, to: number): { bumped: [string, number][]; slid: boolean } | null {
  const bumped: [string, number][] = []
  const mine = b.pawns[id]!
  if (to < HOME && mine.some((at, i) => i !== pawn && at === to)) return null
  const bump = (space: number, own: boolean) => {
    for (const o of b.order) b.pawns[o]!.forEach((at, i) => {
      if (at === space && !(o === id && (i === pawn || !own))) { b.pawns[o]![i] = START; bumped.push([o, i]) }
    })
  }
  mine[pawn] = to
  if (to >= SAFE) return { bumped, slid: false }
  bump(to, false)
  const slide = SLIDES.find((s) => s.from === to && s.side !== b.sides[id])
  if (slide) {
    for (let i = 1; i < slide.length; i++) bump(to + i, true)
    mine[pawn] = to + slide.length - 1
  }
  return { bumped, slid: !!slide }
}
const copy = (b: Board): Board => ({ order: b.order, sides: b.sides, pawns: structuredClone(b.pawns) })

/** Plays a move on the board, or returns null if it is not allowed. */
function play(b: Board, id: string, m: Move): { bumped: [string, number][]; slides: number } | null {
  const side = b.sides[id]!
  const step = (pawn: number, by: number) => { const to = walk(side, b.pawns[id]![pawn]!, by); return to === null ? null : land(b, id, pawn, to) }
  const one = (r: ReturnType<typeof land>) => r && { bumped: r.bumped, slides: Number(r.slid) }
  switch (m.type) {
    case 'start': return b.pawns[id]![m.pawn] === START ? one(land(b, id, m.pawn, entryOf(side))) : null
    case 'move': return one(step(m.pawn, m.by))
    case 'split': {
      const first = step(m.pawn, m.by)
      const second = first && step(m.pawn2, m.by2)
      return first && second && { bumped: [...first.bumped, ...second.bumped], slides: Number(first.slid) + Number(second.slid) }
    }
    case 'swap': case 'pardon': {
      const from = b.pawns[id]![m.pawn]!
      const there = b.pawns[m.target]?.[m.their]
      if (m.target === id || !b.order.includes(m.target) || there === undefined || there < 0 || there >= SAFE) return null
      if (m.type === 'pardon' ? from !== START : from < 0 || from >= SAFE) return null
      if (m.type === 'swap') b.pawns[m.target]![m.their] = from
      return one(land(b, id, m.pawn, there))
    }
  }
}

/** Every move this card allows. Pawns still in Start are all alike, so only the first is offered. */
export function movesFor(b: Board, id: string, card: number): Move[] {
  const mine = b.pawns[id]!
  const waiting = mine.indexOf(START)
  const out: Move[] = []
  const add = (m: Move) => { if (play(copy(b), id, m)) out.push(m) }
  const each = (by: number) => mine.forEach((_, pawn) => add({ type: 'move', pawn, by }))
  const rivals = (type: 'swap' | 'pardon', pawn: number) => b.order.forEach((target) => { if (target !== id) b.pawns[target]!.forEach((_, their) => add({ type, pawn, target, their })) })
  if (card === 0) { if (waiting >= 0) rivals('pardon', waiting); return out }
  if (card <= 2 && waiting >= 0) add({ type: 'start', pawn: waiting })
  each(card === 4 ? -4 : card)
  if (card === 10) each(-1)
  if (card === 7) mine.forEach((_, pawn) => mine.forEach((_, pawn2) => { if (pawn !== pawn2) for (let by = 1; by <= 6; by++) add({ type: 'split', pawn, by, pawn2, by2: 7 - by }) }))
  if (card === 11) mine.forEach((_, pawn) => rivals('swap', pawn))
  return out
}
/** What a move would lead to, without making it. */
export function outcome(b: Board, id: string, m: Move) {
  const after = copy(b)
  const r = play(after, id, m)
  return r && { ...r, pawns: after.pawns }
}
const canGo11 = (moves: Move[]) => moves.some((m) => m.type === 'move')
const home = (s: Pick<State, 'pawns'>, id: string) => s.pawns[id]!.filter((p) => p === HOME).length
const progress = (s: State, id: string) => s.pawns[id]!.reduce((n, at) => n + 65 - toGo(s.sides[id]!, at), 0)

/** The points game's scores, once somebody has won. */
export function points(s: Pick<State, 'order' | 'pawns' | 'winner'>): Record<string, number> {
  return Object.fromEntries(s.order.map((id) => {
    let n = home(s, id) * 5
    if (id === s.winner) {
      const others = s.order.filter((o) => o !== id).map((o) => home(s, o))
      const most = Math.max(0, ...others)
      n += others.reduce((a, h) => a + (4 - h) * 5, 0) + (most === 0 ? 100 : most <= 1 ? 50 : most <= 2 ? 25 : 0)
    }
    return [id, n]
  }))
}

export const engine: GameDefinition<State, Action, Config> = {
  id: 'beg-pardon',
  version: '1.0.0',
  title: 'Beg Pardon!',
  tagline: 'Terribly polite. Completely ruthless. Plays by the rules of Sorry!',
  description: 'Bring four pawns round the lawn and safely home. Slide, swap and split your moves, and when a rival is in the way, beg their pardon and send them back to the start.',
  galaxy: 'Family Games',
  solarSystem: 'Race Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [30, 45],
  difficulty: 'easy',
  ageGuidance: '6+',
  mechanics: ['Race', 'Cards', 'Bumping'],
  tags: ['family', 'race'],
  components: ['Board', '16 pawns', '45 cards'],
  objective: 'Be first to bring all four of your pawns Home.',
  credits: 'Played to the rules of Sorry! (1934, 1992). Garden party artwork made for Planet Play. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'Be first to move all four of your pawns from your Start to your Home.' },
    { title: 'Your turn', body: c.hand ? 'Everyone begins with one pawn on the circle outside their Start and holds five secret cards. Play one card and move by it, then draw back up to five. If no card lets you move, discard one and your turn ends.' : 'Turn over the top card and move by it. If you can move you must, even if you would rather not. If you cannot, your turn is over.' },
    { title: 'Starting a pawn', body: 'Only a 1 or a 2 brings a pawn out, onto the circle outside your Start. You cannot have two pawns on that circle.' },
    { title: 'The cards', body: '1: start a pawn or move 1.\\n2: start a pawn or move 2, then draw again, even if you could not move.\\n3, 5, 8, 12: move that many.\\n4: move back 4.\\n7: move 7, or split it between two of your pawns. It cannot start a pawn, and you must be able to use all seven.\\n10: move 10, or back 1.\\n11: move 11, or swap one of your pawns on the open track with a rival’s. You may pass if you cannot move 11 and do not want to swap.\\nBeg Pardon!: take a pawn from your Start, put it on a space held by a rival, and send their pawn back to its Start.\\nThere are no 6s or 9s.' },
    { title: 'Jumping and bumping', body: 'You may pass any pawn, counting its space. Land on a rival and that pawn goes back to its Start. You may never land on your own pawn.' },
    { title: 'Slides', body: 'Land exactly on the triangle at the start of a slide that is not your colour and you slide to its end, bumping every pawn on the way back to Start, your own included. On your own colour you stay on the triangle.' },
    { title: 'Safety Zone and Home', body: 'Only you may enter your own Safety Zone, and nobody can bump you there. You cannot move backwards into it, but a pawn may back out of it. A pawn that has moved back past its Safety Zone may walk straight in on a later turn. Home needs the exact number, and pawns there stay there.' },
    ...(c.hand ? [{ title: 'Points', body: 'Everyone scores 5 for each of their pawns that is Home. The winner adds 5 for each rival pawn that is not, plus 25 if no rival has more than two pawns Home, 50 if none has more than one, or 100 if none has any.' }] : []),
    { title: 'Winning', body: 'The first player with all four pawns Home wins.' },
  ],
  defaultConfiguration: { hand: false },
  configurationSchema: config,
  configurationFields: [{ key: 'hand', type: 'boolean', label: 'Play for points', help: 'The version for adults: hold five cards, choose which to play, and score at the end.' }],
  artwork: { skin: 'beg-pardon', planet: 'banded', landscape: 'mesas', primary: '#F0C04C', secondary: '#4E8A52', accent: '#FFF6DF', sky: '#1E3A2B', ground: '#5E8C4A' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const spots = players.length === 2 ? [0, 2] : [0, 1, 2, 3]
    const deck = shuffle(rng, DECK)
    const sides = Object.fromEntries(seats.order.map((id, i) => [id, spots[i]!]))
    return {
      ...seats, config, sides, turn: seats.order[0]!, phase: config.hand ? 'move' : 'draw', card: null,
      pawns: Object.fromEntries(seats.order.map((id) => [id, config.hand ? [entryOf(sides[id]!), START, START, START] : [START, START, START, START]])),
      hands: Object.fromEntries(seats.order.map((id) => [id, config.hand ? deck.splice(-5) : []])), deck, discard: [],
      last: null, winner: null, bumps: Object.fromEntries(seats.order.map((id) => [id, 0])), slides: 0, cards: 0,
    }
  },
  getActivePlayers: (s) => (s.phase === 'done' ? [] : [s.turn]),
  getLegalActions(s, id) {
    if (s.phase === 'done' || s.turn !== id) return []
    if (s.phase === 'draw') return [{ type: 'draw' }]
    const cards = s.config.hand ? [...new Set(s.hands[id]!)] : [s.card!]
    const out: Action[] = cards.flatMap((card) => movesFor(s, id, card).map((m) => ({ ...m, card })))
    if (s.config.hand) return out.length ? out : cards.map((card) => ({ type: 'discard', card }))
    if (s.card === 11 && !canGo11(movesFor(s, id, 11))) out.push({ type: 'pass' })
    return out
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => (s.phase === 'draw' ? 'Draw a card first.' : a.type === 'draw' ? 'Play the card you have first.' : a.type === 'pass' || a.type === 'discard' ? 'You can move, so you must.' : 'That pawn cannot make that move.'))
  },
  applyAction(prev, id, action, rng) {
    const s = structuredClone(prev)
    const me = s.names[id]!
    const events: GameEvent[] = []
    const say = (kind: string, text: string, card: number) => { s.last = { playerId: id, card, note: text, n: s.cards }; events.push({ kind, playerId: id, text }) }
    if (action.type === 'draw') {
      const card = draw(s, rng)
      s.card = card
      s.cards++
      if (!movesFor(s, id, card).length) {
        say('miss', \`\${me} drew \${cardName(card)} and cannot move\`, card)
        endTurn(s, id, card)
      } else { say('flip', \`\${me} drew \${cardName(card)}\`, card); s.phase = 'move' }
      return { state: s, events }
    }
    if (action.type === 'pass') {
      say('miss', \`\${me} chose not to swap\`, 11)
      endTurn(s, id, 11)
      return { state: s, events }
    }
    const { card } = action
    if (s.config.hand) {
      s.hands[id]!.splice(s.hands[id]!.indexOf(card), 1)
      s.discard.push(card)
      s.hands[id]!.push(draw(s, rng))
      s.card = card
      s.cards++
      if (action.type === 'discard') {
        say('miss', \`\${me} could not move and threw away a \${cardName(card)}\`, card)
        endTurn(s, id, 0)
        return { state: s, events }
      }
    }
    const move = action as Move
    const homeBefore = home(s, id)
    const r = play(s, id, move)!
    const what = move.type === 'start' ? 'brought a pawn out' : move.type === 'move' ? (move.by < 0 ? \`moved back \${-move.by}\` : \`moved \${move.by}\`) : move.type === 'split' ? \`split 7 into \${move.by} and \${move.by2}\` : move.type === 'swap' ? \`swapped places with \${s.names[move.target]}\` : \`begged \${s.names[move.target]}’s pardon\`
    say(move.type === 'start' ? 'place' : 'move', \`\${me} \${what}\`, card)
    if (r.slides) { s.slides += r.slides; events.push({ kind: 'rocket', playerId: id, text: \`\${me} slid along\` }) }
    for (const [who] of r.bumped) {
      s.bumps[id]!++
      events.push({ kind: 'capture', playerId: who, text: who === id ? \`\${me} bumped their own pawn\` : \`\${s.names[who]}’s pawn goes back to Start\` })
    }
    if (home(s, id) > homeBefore) events.push({ kind: 'crown', playerId: id, text: \`\${me} has \${home(s, id)} of 4 Home\` })
    if (home(s, id) === 4) { s.winner = id; s.phase = 'done'; if (!s.config.hand) s.discard.push(card); s.card = null }
    else endTurn(s, id, card)
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, sides: s.sides, pawns: s.pawns, turn: s.turn, phase: s.phase, card: s.card, deckLeft: s.deck.length, last: s.last, winner: s.winner, points: s.config.hand ? points(s) : null,
    tally: Object.fromEntries(s.order.map((id) => [id, \`\${home(s, id)} home\`])),
  }),
  getPlayerState: (s, id): Private => ({ hand: s.hands[id] ?? [] }),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const pts = points(s)
    const score = s.config.hand ? (id: string) => pts[id]! : (id: string) => home(s, id)
    // The race decides places among players with equally many pawns home.
    const ranking = rankBy(s.order, (id) => (s.config.hand ? pts[id]! : home(s, id) * 1000 + progress(s, id)), (id) => (s.config.hand ? plural(pts[id]!, 'point') : \`\${plural(home(s, id), 'pawn')} home\`), [s.winner!]).map((r) => ({ ...r, score: score(r.playerId) }))
    return {
      outcome: 'win', winnerIds: [s.winner!], reason: home(s, s.winner!) === 4 ? 'All four pawns are Home' : 'Everyone else left the table', ranking,
      stats: [{ label: 'Pardons begged', value: String(Object.values(s.bumps).reduce((a, b) => a + b, 0)) }, { label: 'Slides', value: String(s.slides) }, { label: 'Cards played', value: String(s.cards) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    const next = nextAfter(s.order, id)
    s.order = s.order.filter((x) => x !== id)
    s.discard.push(...s.hands[id]!)
    delete s.hands[id]; delete s.pawns[id]
    if (s.last?.playerId === id) s.last = null
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    if (s.order.length === 1) { s.winner = s.order[0]!; s.phase = 'done'; return { state: s, events } }
    if (s.turn === id) { if (s.card !== null && !s.config.hand) s.discard.push(s.card); s.card = null; s.turn = next; s.phase = s.config.hand ? 'move' : 'draw' }
    // The pawn a swap or pardon was aimed at may have gone with them.
    else if (s.phase === 'move' && !s.config.hand && !engine.getLegalActions(s, s.turn).length) endTurn(s, s.turn, s.card!)
    return { state: s, events }
  },
}

function draw(s: State, rng: Rng) {
  if (!s.deck.length) { s.deck = shuffle(rng, s.discard); s.discard = [] }
  return s.deck.pop()!
}
/** A 2 gives the same player another go. */
function endTurn(s: State, id: string, card: number) {
  if (!s.config.hand && s.card !== null) s.discard.push(s.card)
  if (!s.config.hand) s.card = null
  if (card !== 2) s.turn = nextAfter(s.order, id)
  s.phase = s.config.hand ? 'move' : 'draw'
}
`;export{e as default};