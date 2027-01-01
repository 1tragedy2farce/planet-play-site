var e=`import { z } from 'zod'
import { no, ok, plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle, type Rng } from '../../../shared/rng'
import { judge, rankBy, saves, seatsOf, tick, TICK, type Seats } from '../../kit/engine'

/** The 16 cubes of the classic set. The rulebook does not list them. */
export const CUBES = ['AACIOT', 'ABILTY', 'ABJMOQ', 'ACDEMP', 'ACELRS', 'ADENVZ', 'AHMORS', 'BIFORX', 'DENOSW', 'DKNOTU', 'EEFHIY', 'EGKLUY', 'EGINTV', 'EHINPS', 'ELPSTU', 'GILRUW']
/** Six awkward letters for the challenge cube. */
export const CHALLENGE = 'IKLMQU'
export const MIN = 3
/** Rounds in a row in which nobody scores, after which the game stops. */
const DULL = 3
export const config = z.strictObject({ target: z.union([z.literal(0), z.literal(25), z.literal(50), z.literal(100)]), minutes: z.union([z.literal(1), z.literal(2), z.literal(3)]), challenge: z.boolean() })
export type Config = z.infer<typeof config>
export interface Found { word: string; path: number[] }
export interface Scored extends Found { points: number; shared: boolean; bonus: boolean }
export interface State extends Seats {
  config: Config
  round: number
  /** Sixteen letters, row by row. Q stands for Qu. */
  grid: string[]
  /** Where the challenge cube lies, or -1. */
  special: number
  left: number
  phase: 'play' | 'review' | 'done'
  /** Secret until time is up. */
  found: Record<string, Found[]>
  waiting: string[]
  scores: Record<string, number>
  results: Record<string, Scored[]>
  best: { word: string; points: number; playerId: string } | null
  words: number
  dull: number
}
export type Action = { type: 'word'; path: number[] } | { type: 'done' } | { type: 'next' }
export interface Public extends PanelInfo {
  config: Config; round: number; grid: string[]; special: number; left: number; phase: State['phase']; counts: Record<string, number>; waiting: string[]; scores: Record<string, number>; results: Record<string, Scored[]>
}
export interface Private { found: Found[] }

let dictionary: Set<string> | null = null
const known = (word: string) => {
  if (!dictionary) throw new Error('The dictionary is not loaded. Call prepare() before the first game.')
  return dictionary.has(word)
}
export const beside = (a: number, b: number) => a !== b && Math.abs((a % 4) - (b % 4)) <= 1 && Math.abs((a >> 2) - (b >> 2)) <= 1
export const face = (letter: string) => (letter === 'Q' ? 'Qu' : letter)
export const spell = (grid: readonly string[], path: readonly number[]) => path.map((c) => face(grid[c]!)).join('').toUpperCase()
/** Letters must adjoin in sequence, and no cube is used twice. */
export const joined = (path: readonly number[]) => new Set(path).size === path.length && path.every((c, i) => !i || beside(path[i - 1]!, c))

export function worth(word: string, challenge: boolean): number {
  const n = Math.min(word.length, 8)
  return n < MIN ? 0 : challenge ? n - 2 : [1, 1, 2, 3, 5, 11][n - 3]!
}
function roll(rng: Rng, challenge: boolean) {
  const cubes = shuffle(rng, CUBES)
  if (challenge) cubes[0] = CHALLENGE
  const laid = shuffle(rng, cubes)
  return { grid: laid.map((c) => c[randomInt(rng, 0, 5)]!), special: challenge ? laid.indexOf(CHALLENGE) : -1 }
}
const shape = z.strictObject({ type: z.literal('word'), path: z.array(z.number().int().min(0).max(15)).min(1).max(16) })
const seconds = (c: Config) => c.minutes * 60

export const engine: GameDefinition<State, Action, Config> = {
  id: 'type-riot',
  version: '1.0.0',
  title: 'Type Riot',
  tagline: 'Three minutes to press. Plays by the rules of Boggle.',
  description: 'Sixteen blocks of wood type land in the tray. Everyone hunts for words at once, linking letters on their phone, and only the words nobody else found make the front page.',
  galaxy: 'The Classics',
  solarSystem: 'Word Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 8,
  engineLimits: { min: 2, max: 8 },
  estimatedDuration: [10, 30],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Word finding', 'Real time'],
  tags: ['family', 'party', 'words'],
  components: ['16 letter cubes', 'A dictionary', 'A timer'],
  objective: 'Find words that nobody else finds.',
  credits: 'Played to the rules of Boggle (1983). Print shop artwork made for Planet Play. Dictionary: the public domain ENABLE word list. Unofficial. Not connected with the publisher.',
  simultaneous: true,
  rules: (c) => [
    { title: 'Goal', body: \`List as many words as you can before the timer runs out. You have \${plural(c.minutes, 'minute')}.\` },
    { title: 'Finding words', body: 'Link adjoining letters: across, up and down, or diagonally. Letters must follow each other in the right order, and no cube may be used twice in one word. The Qu cube counts as two letters.' },
    { title: 'Which words count', body: 'Any word of three letters or more in the dictionary. Plurals and words inside other words count too. Your phone checks each one. The same word counts once, wherever you find it.' },
    { title: 'Crossing off', body: 'When time is up, all lists are compared. A word that appears on more than one list is crossed off every list.' },
    { title: 'Scoring', body: c.challenge ? '3 letters: 1\\n4 letters: 2\\n5 letters: 3\\n6 letters: 4\\n7 letters: 5\\n8 or more: 6\\nA word that uses the red challenge cube earns 5 extra.' : '3 or 4 letters: 1\\n5 letters: 2\\n6 letters: 3\\n7 letters: 5\\n8 or more: 11' },
    { title: 'Winning', body: \`\${c.target ? \`Play rounds until somebody has \${c.target} points. The highest score then wins.\` : 'The most points after one round wins.'} If nobody scores in \${DULL} rounds running, the game stops there.\` },
  ],
  defaultConfiguration: { target: 50, minutes: 3, challenge: false },
  configurationSchema: config,
  configurationFields: [
    { key: 'target', type: 'choice', label: 'Play to', help: 'The first to reach this score ends the game.', options: [{ value: 0, label: 'One round' }, { value: 25, label: '25 points' }, { value: 50, label: '50 points' }, { value: 100, label: '100 points' }] },
    { key: 'minutes', type: 'choice', label: 'Timer', help: 'The classic timer runs for three minutes.', options: [1, 2, 3].map((v) => ({ value: v, label: plural(v, 'minute') })) },
    { key: 'challenge', type: 'boolean', label: 'Challenge cube', help: 'One cube has harder letters. Words that use it earn 5 extra points, and the other scores change.' },
  ],
  artwork: { skin: 'type-riot', planet: 'banded', landscape: 'mesas', primary: '#D8432B', secondary: '#C99A5B', accent: '#F5EEDC', sky: '#1B1A1E', ground: '#4A3426' },

  async prepare() { dictionary ??= (await import('../crosscut/words')).unpack() },
  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const each = <T,>(make: () => T) => Object.fromEntries(seats.order.map((id) => [id, make()]))
    return { ...seats, config, round: 1, ...roll(rng, config.challenge), left: seconds(config), phase: 'play', found: each(() => []), waiting: [...seats.order], scores: each(() => 0), results: {}, best: null, words: 0, dull: 0 }
  },
  getActivePlayers: (s) => (s.phase === 'done' ? [] : s.waiting),
  // Words are not listed, since the list would give the answers away.
  getLegalActions: (s, id) => (s.phase === 'done' || !s.waiting.includes(id) ? [] : [{ type: s.phase === 'play' ? 'done' : 'next' }]),
  async suggestAction(s, id, rng) {
    if (s.phase !== 'play' || !s.waiting.includes(id)) return null
    await this.prepare!()
    const words: number[][] = []
    const walk = (path: number[]) => {
      const w = spell(s.grid, path)
      if (w.length >= MIN && known(w) && !s.found[id]!.some((f) => f.word === w)) words.push(path)
      if (path.length < 5) for (let c = 0; c < 16; c++) if (beside(path.at(-1)!, c) && !path.includes(c)) walk([...path, c])
    }
    walk([randomInt(rng, 0, 15)])
    return words.length ? { type: 'word', path: words[randomInt(rng, 0, words.length - 1)]! } : null
  },
  validateAction(s, id, action) {
    const p = shape.safeParse(action)
    if (!p.success) return judge(this, s, id, action)
    if (!s.order.includes(id)) return no('You are not playing in this game.')
    if (s.phase !== 'play') return no('Time is up.')
    if (!s.waiting.includes(id)) return no('You have handed in your list.')
    const { path } = p.data
    if (!joined(path)) return no('Letters must adjoin, and each cube is used once.')
    const word = spell(s.grid, path)
    if (word.length < MIN) return no('Words need three letters or more.')
    if (s.found[id]!.some((f) => f.word === word)) return no(\`You already have \${word}.\`)
    return known(word) ? ok : no(\`\${word} is not in the dictionary.\`)
  },
  applyAction(prev, id, action, rng) {
    const s = structuredClone(prev)
    if (action.type === 'word') {
      s.found[id]!.push({ word: spell(s.grid, action.path), path: action.path })
      return { state: s, events: [] }
    }
    s.waiting = s.waiting.filter((x) => x !== id)
    const events: GameEvent[] = action.type === 'done' ? [{ kind: 'place', playerId: id, text: \`\${s.names[id]} handed in \${plural(s.found[id]!.length, 'word')}\` }] : []
    if (!s.waiting.length) { if (s.phase === 'play') events.push(...count(s)); else events.push(...deal(s, rng)) }
    return { state: s, events }
  },
  getTimedStep: (s) => (s.phase === 'play' ? tick(s.left, \`round-\${s.round}\`) : null),
  applyTimedStep(prev) {
    const s = structuredClone(prev)
    s.left = Math.max(0, s.left - TICK)
    return { state: s, events: s.left ? [] : [{ kind: 'miss', text: 'Time is up' }, ...count(s)] }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, round: s.round, grid: s.grid, special: s.special, left: s.left, phase: s.phase, counts: Object.fromEntries(s.order.map((id) => [id, s.found[id]!.length])), waiting: s.waiting, scores: s.scores, results: s.results,
    tally: Object.fromEntries(s.order.map((id) => [id, plural(s.scores[id]!, 'point')])),
    ...(s.config.target ? { progress: (() => { const top = Math.max(...s.order.map((id) => s.scores[id]!)); return { label: \`Round \${s.round}\`, text: \`\${top} of \${s.config.target}\`, value: Math.min(1, top / s.config.target) } })() } : {}),
  }),
  getPlayerState: (s, id): Private => ({ found: s.found[id] ?? [] }),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const best = Math.max(...s.order.map((id) => s.scores[id]!))
    const winners = s.order.filter((id) => s.scores[id] === best)
    const one = winners.length === 1
    return {
      outcome: one ? 'win' : 'draw', winnerIds: one ? winners : [], reason: s.order.length === 1 ? 'Everybody else left' : one ? plural(best, 'point') : best ? \`Level on \${plural(best, 'point')}\` : 'Nobody scored',
      ranking: rankBy(s.order, (id) => s.scores[id]!, (id) => plural(s.scores[id]!, 'point')),
      stats: [{ label: 'Rounds', value: String(s.round) }, { label: 'Words found', value: String(s.words) }, { label: 'Best word', value: s.best ? \`\${s.best.word}, \${plural(s.best.points, 'point')}\` : 'None' }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    s.order = s.order.filter((x) => x !== id)
    s.waiting = s.waiting.filter((x) => x !== id)
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    if (s.order.length === 1) s.phase = 'done'
    else if (!s.waiting.length) {
      if (s.phase === 'play') events.push(...count(s))
      // Nobody is left to wait for, but a new tray needs dice. The next tap rolls them.
      else s.waiting = [s.order[0]!]
    }
    return { state: s, events }
  },
}

/** Time is up: cross off shared words and add up the rest. */
function count(s: State): GameEvent[] {
  const lists = new Map<string, number>()
  for (const id of s.order) for (const f of s.found[id]!) lists.set(f.word, (lists.get(f.word) ?? 0) + 1)
  s.results = {}
  let top: State['best'] = null
  let sum = 0
  for (const id of s.order) {
    s.results[id] = s.found[id]!.map((f) => {
      const shared = lists.get(f.word)! > 1
      const bonus = f.path.includes(s.special)
      const points = shared ? 0 : worth(f.word, s.config.challenge) + (bonus ? 5 : 0)
      if (points > (top?.points ?? 0)) top = { word: f.word, points, playerId: id }
      s.scores[id]! += points
      sum += points
      return { ...f, points, shared, bonus }
    }).sort((a, b) => b.points - a.points || a.word.localeCompare(b.word))
    s.words += s.found[id]!.length
  }
  if (top && (top as NonNullable<State['best']>).points > (s.best?.points ?? 0)) s.best = top
  s.dull = sum ? 0 : s.dull + 1
  const over = !s.config.target || s.dull >= DULL || s.order.some((id) => s.scores[id]! >= s.config.target)
  s.phase = over ? 'done' : 'review'
  s.waiting = over ? [] : [...s.order]
  const t = top as State['best']
  return [{ kind: 'round-win', ...(t ? { playerId: t.playerId } : {}), text: t ? \`\${s.names[t.playerId]} found \${t.word} for \${plural(t.points, 'point')}\` : 'No points this round' }]
}
function deal(s: State, rng: Rng): GameEvent[] {
  s.round++
  Object.assign(s, roll(rng, s.config.challenge), { left: seconds(s.config), phase: 'play', waiting: [...s.order], results: {}, found: Object.fromEntries(s.order.map((id) => [id, []])) })
  return [{ kind: 'start', text: \`Round \${s.round}\` }]
}
`;export{e as default};