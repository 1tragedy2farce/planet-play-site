var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { seededRng, shuffle } from '../../../shared/rng'
import { judge, newSeed, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { FACES, QUESTIONS } from './people'

export const config = z.strictObject({ people: z.union([z.literal(1), z.literal(2)]), wins: z.union([z.literal(1), z.literal(3), z.literal(5)]), flip: z.enum(['auto', 'self']) })
export type Config = z.infer<typeof config>
export type Who = 'one' | 'either' | 'both'
export interface Asked { by: string; q: string | null; who: Who; yes: boolean | null }
export interface State extends Seats {
  config: Config
  seats: [string, string]
  seed: number
  mystery: Record<string, number[]>
  down: Record<string, number[]>
  phase: 'ask' | 'answer' | 'flip' | 'reveal' | 'done'
  turn: string
  /** Who began this game. The other one begins the next. */
  first: string
  asked: Asked | null
  count: Record<string, number>
  guess: { by: string; faces: number[]; right: boolean } | null
  points: Record<string, number>
  game: number
  questions: number
}
export type Action = { type: 'ask'; q: string; who: Who } | { type: 'aloud' } | { type: 'answer'; yes: boolean } | { type: 'flip'; face: number } | { type: 'end' } | { type: 'guess'; faces: number[] }
export interface Public extends PanelInfo { config: Config; seats: [string, string]; phase: State['phase']; turn: string; asked: Asked | null; up: Record<string, number>; count: Record<string, number>; guess: State['guess']; mystery: Record<string, number[]> | null; points: Record<string, number>; game: number }
export interface Private { mystery: number[]; down: number[] }

const other = (s: Pick<State, 'seats'>, id: string) => s.seats[s.seats[0] === id ? 1 : 0]
/** The true answer about one or two people. */
export const truth = (q: string, who: Who, people: readonly number[]) => { const t = people.map((p) => QUESTIONS[q]!.test(FACES[p]!)); return who === 'both' ? t.every(Boolean) : t.some(Boolean) }
/** The faces an answer rules out for certain. */
export function ruledOut(q: string, who: Who, yes: boolean): number[] {
  const test = (i: number) => QUESTIONS[q]!.test(FACES[i]!)
  const out = who === 'one' ? (i: number) => test(i) !== yes : who === 'either' ? (i: number) => !yes && test(i) : (i: number) => yes && !test(i)
  return FACES.flatMap((_, i) => (out(i) ? [i] : []))
}
function deal(s: State) {
  const rng = seededRng(s.seed)
  const cards = shuffle(rng, FACES.map((_, i) => i))
  s.seed = newSeed(rng)
  for (const id of s.seats) { s.mystery[id] = cards.splice(0, s.config.people).sort((a, b) => a - b); s.down[id] = []; s.count[id] = 0 }
  s.phase = 'ask'; s.turn = s.first; s.asked = null; s.guess = null
}
const legal = (s: State, id: string): Action[] => {
  if (s.phase === 'answer') return [{ type: 'answer', yes: true }, { type: 'answer', yes: false }]
  if (s.phase === 'flip') return [...FACES.map((_, face): Action => ({ type: 'flip', face })), { type: 'end' }]
  const whos: Who[] = s.config.people === 1 ? ['one'] : ['either', 'both']
  const asks = Object.keys(QUESTIONS).flatMap((q) => whos.map((who): Action => ({ type: 'ask', q, who })))
  const one = FACES.map((_, i) => [i])
  const sets = s.config.people === 1 ? one : one.flatMap(([a]) => one.flatMap(([b]) => (b! > a! ? [[a!, b!]] : [])))
  return [...asks, { type: 'aloud' }, ...sets.filter((f) => f.every((x) => !s.down[id]!.includes(x))).map((faces): Action => ({ type: 'guess', faces }))]
}

export const engine: GameDefinition<State, Action, Config> = {
  id: 'photo-booth',
  version: '1.0.0',
  title: 'Photo Booth',
  tagline: 'Whose picture is it? Plays by the rules of Guess Who?',
  description: 'Twenty-four people squeezed into the photo booth today, and your opponent is holding one of the pictures. Ask yes-or-no questions, flip down the faces that do not fit, and name the Mystery Person before yours is found out.',
  galaxy: 'Family Games',
  solarSystem: 'First Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 2,
  engineLimits: { min: 2, max: 2 },
  estimatedDuration: [5, 15],
  difficulty: 'easy',
  ageGuidance: '6+',
  mechanics: ['Deduction', 'Hidden information', 'Questions'],
  tags: ['two-player', 'family', 'children', 'quick'],
  components: ['24 faces for each player', '24 Mystery cards'],
  objective: 'Guess your opponent’s Mystery Person before they guess yours.',
  credits: 'Original edition with its own faces and wording. Plays by the rules of Guess Who? Unofficial. Not connected with the publisher.',
  rules: (c) => { const two = c.people === 2; return [
    { title: 'Goal', body: two ? 'Find out who both of your opponent’s Mystery People are before they find out yours.' : 'Find out who your opponent’s Mystery Person is before they find out yours.' },
    { title: 'Setup', body: \`Both players have the same 24 faces on their phone. Each gets \${two ? 'two secret Mystery cards' : 'one secret Mystery card'}.\` },
    { title: 'On your turn', body: 'Either ask one question or make your guess, not both.' },
    { title: 'Questions', body: \`Every question needs a yes or no answer, such as “Does your person wear a hat?” \${two ? 'Say whether you mean both of them or either of them. ' : ''}Pick one from the list, and the game answers truthfully. Or ask your own out loud, and your opponent answers on their phone.\` },
    { title: 'Flipping faces', body: \`\${c.flip === 'auto' ? 'After a question from the list, the faces that cannot be right flip down by themselves. You may flip more, or bring some back.' : 'Flip down the faces that no longer fit. It is up to you to get it right.'} Then your turn ends.\${two ? ' Careful: if either of them has a beard, the other one may not.' : ''}\` },
    { title: 'Guessing', body: \`When you are ready, name \${two ? 'both Mystery People in the same turn' : 'the Mystery Person'} instead of asking. If you are right, you win. If you are wrong, you lose!\` },
    ...(c.wins > 1 ? [{ title: 'Championship', body: \`Every game you win is one point. The first to win \${c.wins} games is the Champion. The players take turns to begin.\` }] : []),
  ] },
  defaultConfiguration: { people: 1, wins: 1, flip: 'auto' },
  configurationSchema: config,
  configurationFields: [
    { key: 'people', type: 'choice', label: 'Mystery People', help: 'The Challenge Game has two each, and you have to name both.', options: [{ value: 1, label: 'One each' }, { value: 2, label: 'Two each, the Challenge Game' }] },
    { key: 'wins', type: 'choice', label: 'Games to win', help: 'Championship Play goes to five.', options: [{ value: 1, label: 'One game' }, { value: 3, label: 'First to 3' }, { value: 5, label: 'First to 5, the Championship' }] },
    { key: 'flip', type: 'choice', label: 'Flipping faces', help: 'Flipping them yourself is part of the fun, and where mistakes happen.', options: [{ value: 'auto', label: 'The game helps' }, { value: 'self', label: 'All by yourself' }] },
  ],
  artwork: { skin: 'photo-booth', planet: 'banded', landscape: 'mesas', primary: '#E4572E', secondary: '#1F6F78', accent: '#FFF3DC', sky: '#F3A712', ground: '#7A3B2E' },

  createInitialState({ players, config, rng }) {
    const seats: [string, string] = [players[0]!.id, players[1]!.id]
    const zero = () => ({ [seats[0]]: 0, [seats[1]]: 0 })
    const s: State = { ...seatsOf(players), config, seats, seed: newSeed(rng), mystery: {}, down: {}, phase: 'ask', turn: seats[0], first: seats[0], asked: null, count: zero(), guess: null, points: zero(), game: 1, questions: 0 }
    deal(s)
    return s
  },
  getActivePlayers: (s) => (s.order.length < 2 || s.phase === 'reveal' || s.phase === 'done' ? [] : [s.phase === 'answer' ? other(s, s.turn) : s.turn]),
  getLegalActions(s, id) { return this.getActivePlayers(s).includes(id) ? legal(s, id) : [] },
  validateAction(s, id, action) { return judge(this, s, id, action, (a) => (s.phase === 'flip' ? 'Flip the faces that do not fit, then end your turn.' : s.phase === 'answer' ? 'Answer yes or no.' : a.type === 'guess' ? 'Choose who you think it is, among the faces still up.' : 'Ask a question or make a guess.')) },
  applyAction(prev, id, a) {
    const s = structuredClone(prev)
    const name = s.names[id]
    const events: GameEvent[] = []
    if (a.type === 'ask' || a.type === 'aloud') { s.count[id]!++; s.questions++ }
    if (a.type === 'ask') {
      const yes = truth(a.q, a.who, s.mystery[other(s, id)]!)
      s.asked = { by: id, q: a.q, who: a.who, yes }
      if (s.config.flip === 'auto') s.down[id] = [...new Set([...s.down[id]!, ...ruledOut(a.q, a.who, yes)])]
      s.phase = 'flip'
      events.push({ kind: yes ? 'match' : 'miss', playerId: id, text: \`\${name} asked about \${QUESTIONS[a.q]!.label.toLowerCase()}: \${yes ? 'yes' : 'no'}\` })
    } else if (a.type === 'aloud') {
      s.asked = { by: id, q: null, who: 'one', yes: null }
      s.phase = 'answer'
      events.push({ kind: 'peek', playerId: id, text: \`\${name} asks a question out loud\` })
    } else if (a.type === 'answer') {
      s.asked!.yes = a.yes
      s.phase = 'flip'
      events.push({ kind: a.yes ? 'match' : 'miss', playerId: id, text: \`\${name} says \${a.yes ? 'yes' : 'no'}\` })
    } else if (a.type === 'flip') {
      const d = s.down[id]!
      s.down[id] = d.includes(a.face) ? d.filter((x) => x !== a.face) : [...d, a.face]
    } else if (a.type === 'end') {
      s.turn = other(s, id)
      s.phase = 'ask'
      events.push({ kind: 'turn', playerId: id, text: \`\${name} has \${plural(FACES.length - s.down[id]!.length, 'face')} left\` })
    } else {
      const right = a.faces.every((f) => s.mystery[other(s, id)]!.includes(f))
      s.guess = { by: id, faces: a.faces, right }
      const winner = right ? id : other(s, id)
      s.points[winner]!++
      s.phase = 'reveal'
      events.push({ kind: right ? 'round-win' : 'hazard', playerId: id, text: \`\${name} guesses \${a.faces.map((f) => FACES[f]!.name).join(' and ')}, and is \${right ? 'right' : 'wrong'}\` })
    }
    return { state: s, events }
  },
  getTimedStep: (s) => (s.phase === 'reveal' ? { afterMs: 5500, key: \`reveal-\${s.game}\` } : null),
  applyTimedStep(prev) {
    const s = structuredClone(prev)
    if (s.seats.some((id) => s.points[id]! >= s.config.wins)) { s.phase = 'done'; return { state: s, events: [] } }
    s.game++
    s.first = other(s, s.first)
    deal(s)
    return { state: s, events: [{ kind: 'start', text: \`Game \${s.game}\` }] }
  },
  getPublicState: (s): Public => {
    const up = Object.fromEntries(s.seats.map((id) => [id, FACES.length - s.down[id]!.length]))
    const top = Math.max(...s.seats.map((id) => s.points[id]!))
    return {
      config: s.config, order: s.order, seats: s.seats, phase: s.phase, turn: s.turn, asked: s.asked, up, count: s.count, guess: s.guess, mystery: s.phase === 'reveal' || s.phase === 'done' ? s.mystery : null, points: s.points, game: s.game,
      tally: Object.fromEntries(s.order.map((id) => [id, s.config.wins > 1 ? \`\${plural(s.points[id]!, 'point')}\` : \`\${up[id]} faces up\`])),
      progress: s.config.wins > 1 ? { label: \`Game \${s.game}\`, text: \`\${top} of \${s.config.wins} won\`, value: top / s.config.wins } : null,
    }
  },
  getPlayerState: (s, id): Private => ({ mystery: s.mystery[id] ?? [], down: s.down[id] ?? [] }),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done' && s.order.length > 1) return null
    const winners = s.order.length === 1 ? s.order : s.seats.filter((id) => s.points[id]! >= s.config.wins)
    const g = s.guess
    return {
      outcome: 'win', winnerIds: winners, reason: s.order.length === 1 ? 'The other player left' : s.config.wins > 1 ? \`First to win \${s.config.wins} games\` : g!.right ? \`Guessed \${g!.faces.map((f) => FACES[f]!.name).join(' and ')}\` : \`\${s.names[g!.by]} guessed wrong\`,
      ranking: rankBy(s.order, (id) => s.points[id]!, (id) => (s.config.wins > 1 ? plural(s.points[id]!, 'point') : plural(s.count[id]!, 'question')), winners),
      stats: [{ label: 'Questions', value: String(s.questions) }, { label: 'Games', value: String(s.game) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    s.order = s.order.filter((x) => x !== id)
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};