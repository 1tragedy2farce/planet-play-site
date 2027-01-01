var e=`import { z } from 'zod'
import { no, ok, plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, seededRng, shuffle, type Rng } from '../../../shared/rng'
import { newSeed, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { without } from '../crosscut/engine'
import { ALL_SEVEN, judge, LEFT_OVER, put, RACK, SIZE, TILES, type Board, type Tile, type Word } from './layout'

export const config = z.strictObject({ words: z.enum(['challenge', 'checked', 'own']) })
export type Config = z.infer<typeof config>
/** Playing alone, this many letters may be exchanged. */
export const SOLO_EXCHANGES = 5
export interface Play { playerId: string; tiles: Tile[]; words: Word[]; all: boolean; score: number }
export interface State extends Seats {
  config: Config
  board: Board
  bag: string[]
  racks: Record<string, string[]>
  scores: Record<string, number>
  turn: string
  /** turn: somebody makes a word. check: it can be challenged. ruling: the table looks it up. */
  phase: 'turn' | 'check' | 'ruling' | 'done'
  draw: { id: string; letters: string[] }[]
  last: Play | null
  challenger: string | null
  passes: number
  exchanges: number
  plays: number
  best: { playerId: string; word: string; score: number } | null
  note: { text: string; playerId: string | null; n: number }
  seed: number
  ending: null | { why: string; before: Record<string, number>; left: Record<string, string[]> }
}
export type Action = { type: 'play'; tiles: Tile[] } | { type: 'exchange'; letter: string } | { type: 'pass' } | { type: 'start' } | { type: 'challenge' } | { type: 'rule'; good: boolean }
export interface Public extends PanelInfo {
  config: Config; board: Board; bag: number; held: Record<string, number>; scores: Record<string, number>; turn: string; next: string; phase: State['phase']; draw: State['draw']; last: Play | null; challenger: string | null
  lastPass: boolean; exchangesLeft: number | null; note: State['note']; ending: State['ending']
}
export interface Private { rack: string[] }

const at = z.number().int().min(0).max(SIZE * SIZE - 1)
const letter = z.string().regex(/^[A-Z]$/)
const actions = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('play'), tiles: z.array(z.strictObject({ at, letter })).min(1).max(RACK) }), z.strictObject({ type: z.literal('exchange'), letter }), z.strictObject({ type: z.literal('rule'), good: z.boolean() }),
  z.strictObject({ type: z.literal('pass') }), z.strictObject({ type: z.literal('start') }), z.strictObject({ type: z.literal('challenge') }),
])
let dictionary: Set<string> | null = null
const known = (word: string) => {
  if (!dictionary) throw new Error('The dictionary is not loaded. Call prepare() before the first game.')
  return dictionary.has(word)
}
const list = (words: string[]) => (words.length < 2 ? words.join('') : \`\${words.slice(0, -1).join(', ')} and \${words.at(-1)}\`)
const bad = (words: Word[]) => words.map((w) => w.word).filter((w) => !known(w))
const nextOf = (s: State) => nextAfter(s.order, s.turn)
type Say = (kind: string, text: string, id?: string) => void

function finish(s: State, why: string, say: Say) {
  s.ending = { why, before: { ...s.scores }, left: structuredClone(s.racks) }
  for (const id of s.order) s.scores[id]! -= s.racks[id]!.length * LEFT_OVER
  s.phase = 'done'
  say('win', why)
}
/** The word stands: draw new letters, then the next player. */
function settle(s: State, say: Say) {
  const rack = s.racks[s.turn]!
  while (rack.length < RACK && s.bag.length) rack.push(s.bag.pop()!)
  s.passes = 0
  advance(s, say)
}
function advance(s: State, say: Say) {
  s.phase = 'turn'
  s.challenger = null
  if (s.order.every((id) => !s.racks[id]!.length)) return finish(s, 'All the letters have been played', say)
  s.turn = nextAfter(s.order, s.turn, (id) => s.racks[id]!.length > 0)
}

export const engine: GameDefinition<State, Action, Config> = {
  id: 'layer-cake',
  version: '1.0.0',
  title: 'Layer Cake',
  tagline: 'Words that rise. Plays by the rules of Upwords.',
  description: 'Bake a crossword on the pastry counter, then stack new letters on top: WOOD turns into WOOL, WOOL into POOL. The taller the word, the sweeter the score.',
  galaxy: 'The Classics',
  solarSystem: 'Word Games',
  parentGameId: null,
  minPlayers: 1,
  maxPlayers: 4,
  engineLimits: { min: 1, max: 4 },
  estimatedDuration: [35, 70],
  difficulty: 'medium',
  ageGuidance: '8+',
  mechanics: ['Word building', 'Stacking', 'Challenges'],
  tags: ['family', 'words', 'secret hand', 'solo'],
  components: ['Board of 100 squares', '100 letter tiles', 'Racks'],
  objective: 'Score the most points by making words across, down and on top of other words.',
  credits: 'Original edition with its own art and wording. Plays by the rules of Upwords. Unofficial. Not connected with the publisher. Dictionary: ENABLE by Alan Beale, in the public domain.',
  rules: (c) => [
    { title: 'Goal', body: 'Score the most points with words you build across, down and on top of other words.' },
    { title: 'Setup', body: 'Everybody draws a tile, and the one nearest to A goes first. Then everybody has seven secret letters.' },
    { title: 'First word', body: 'It needs at least two letters and covers one of the four center squares.' },
    { title: 'Your turn', body: 'Place letters in one row, across or down, without gaps. They must connect with the letters on the board, and every row of letters you make or change must be a word. Then draw back up to seven.' },
    { title: 'Stacking', body: 'You may put letters on top of others to change a word. Only one letter on each stack in a turn, never on the same letter, and no stack higher than five. At least one letter of every old word must stay uncovered.' },
    { title: 'Plurals', body: 'You cannot simply add an S to a word. You can if the S is also part of another new word.' },
    { title: 'Scoring', body: 'If every letter of a word is one tile high, it scores 2 points for each letter, and 2 more for Qu. If any letter is stacked, it scores 1 point for every tile in the word, including the ones underneath. Every word you make or change counts.' },
    { title: 'All seven', body: \`Use all seven letters in one turn for \${ALL_SEVEN} extra points.\` },
    { title: 'Is it a word?', body: c.words === 'checked' ? 'The built-in dictionary checks every word before it is placed.' : \`No names, abbreviations, or words with a hyphen or apostrophe. Anybody can challenge a word before the next player starts. \${c.words === 'own' ? 'Look it up in a dictionary of your own and enter what it says.' : 'The built-in dictionary decides.'} If it is wrong, the player takes the letters back, and plays another word or passes.\` },
    { title: 'Pass or exchange', body: 'You may pass at any time. Or put one letter back and draw another, which costs your turn.' },
    { title: 'The end', body: \`The game ends when all letters have been played, or when everybody passes in a row. Everybody loses \${LEFT_OVER} points for each letter they still have.\` },
    { title: 'Playing alone', body: \`Make as many points as you can. You may exchange \${SOLO_EXCHANGES} letters. The game ends when you pass.\` },
  ],
  defaultConfiguration: { words: 'challenge' },
  configurationSchema: config,
  configurationFields: [{ key: 'words', type: 'choice', label: 'Checking words', help: 'With challenges, players may try a word that does not exist.', options: [{ value: 'challenge', label: 'Challenges' }, { value: 'checked', label: 'Always checked' }, { value: 'own', label: 'Our own dictionary' }] }],
  artwork: { skin: 'layer-cake', planet: 'banded', landscape: 'dunes', primary: '#D9657F', secondary: '#5B8C7B', accent: '#FFF3DF', sky: '#F7D9CF', ground: '#6B3A2E' },

  async prepare() { dictionary ??= (await import('../crosscut/words')).unpack() },
  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const draw = seats.order.map((id) => ({ id, letters: [] as string[] }))
    let level = draw
    while (level.length > 1) {
      const pool = shuffle(rng, TILES)
      for (const d of level) d.letters.push(pool.pop()!)
      const best = level.map((d) => d.letters.at(-1)!).sort()[0]
      level = level.filter((d) => d.letters.at(-1) === best)
    }
    const bag = shuffle(rng, TILES)
    return {
      ...seats, config, board: Array.from({ length: SIZE * SIZE }, () => []), racks: Object.fromEntries(seats.order.map((id) => [id, bag.splice(-RACK)])), bag, scores: Object.fromEntries(seats.order.map((id) => [id, 0])), turn: level[0]!.id, phase: 'turn', draw,
      last: null, challenger: null, passes: 0, exchanges: 0, plays: 0, best: null, note: { text: '', playerId: null, n: 0 }, seed: newSeed(rng), ending: null,
    }
  },
  getActivePlayers(s) {
    if (s.phase === 'done') return []
    return s.phase === 'turn' ? [s.turn] : s.phase === 'ruling' ? s.order : s.order.filter((id) => id !== s.last!.playerId)
  },
  /** Everything except the words themselves: there are far too many, so \`validateAction\` judges those. */
  getLegalActions(s, id) {
    if (!this.getActivePlayers(s).includes(id)) return []
    if (s.phase === 'check') return id === nextOf(s) ? [{ type: 'start' }, { type: 'challenge' }] : [{ type: 'challenge' }]
    if (s.phase === 'ruling') return [{ type: 'rule', good: true }, { type: 'rule', good: false }]
    const swap = s.bag.length && (s.order.length > 1 || s.exchanges < SOLO_EXCHANGES) ? [...new Set(s.racks[id]!)].map((letter) => ({ type: 'exchange', letter }) as const) : []
    return [{ type: 'pass' }, ...swap]
  },
  validateAction(s, id, action) {
    if (s.phase === 'done') return no('This game is over.')
    if (!s.order.includes(id)) return no('You are not playing in this game.')
    const parsed = actions.safeParse(action)
    if (!parsed.success) return no('That is not a move in this game.')
    const a = parsed.data
    if (a.type === 'play' || a.type === 'exchange' || a.type === 'pass') {
      if (s.phase !== 'turn') return no(s.phase === 'check' && id === nextOf(s) ? 'Start your turn first.' : 'The last word is still being settled.')
      if (s.turn !== id) return no(\`It is \${s.names[s.turn]}'s turn.\`)
      if (a.type === 'pass') return ok
      if (!without(s.racks[id]!, a.type === 'play' ? a.tiles.map((t) => t.letter) : [a.letter])) return no('Those letters are not on your rack.')
      if (a.type === 'exchange') return !s.bag.length ? no('There are no tiles left to draw.') : s.order.length === 1 && s.exchanges >= SOLO_EXCHANGES ? no(\`You have exchanged \${SOLO_EXCHANGES} letters already.\`) : ok
      const j = judge(s.board, a.tiles)
      if (!j.ok) return j
      const wrong = s.config.words === 'checked' || s.order.length === 1 ? bad(j.words) : []
      return wrong.length ? no(\`\${list(wrong)} \${wrong.length > 1 ? 'are' : 'is'} not in the dictionary.\`) : ok
    }
    if (a.type === 'rule') return s.phase === 'ruling' ? ok : no('There is nothing to decide.')
    if (s.phase !== 'check') return no(a.type === 'start' ? 'It is not your turn to start.' : 'Too late: there is nothing to challenge now.')
    if (a.type === 'start') return id === nextOf(s) ? ok : no('It is not your turn to start.')
    return id === s.last!.playerId ? no('You cannot challenge your own word.') : ok
  },
  applyAction(prev, id, a, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const me = s.names[id]!
    const say: Say = (kind, text, who = id) => { events.push({ kind, playerId: who, text }); s.note = { text, playerId: who, n: s.note.n + 1 } }
    const ruled = (wrong: string[] | null) => {
      const play = s.last!
      const maker = s.names[play.playerId]!
      if (wrong && !wrong.length) { say('match', \`\${list(play.words.map((w) => w.word))} \${play.words.length > 1 ? 'are' : 'is'} fine\`, play.playerId); settle(s, say); return }
      for (const t of play.tiles) s.board[t.at]!.pop()
      s.racks[play.playerId]!.push(...play.tiles.map((t) => t.letter))
      s.scores[play.playerId]! -= play.score
      if (s.best?.playerId === play.playerId && s.best.score === Math.max(...play.words.map((w) => w.score))) s.best = null
      s.last = null
      s.challenger = null
      s.phase = 'turn'
      say('hazard', wrong ? \`\${list(wrong)} \${wrong.length > 1 ? 'are' : 'is'} not in the dictionary. \${maker} takes the letters back\` : \`Not a word. \${maker} takes the letters back\`, play.playerId)
    }
    switch (a.type) {
      case 'play': {
        const j = judge(s.board, a.tiles)
        if (!j.ok) throw new Error(j.reason)
        s.board = put(s.board, a.tiles)
        s.racks[id] = without(s.racks[id]!, a.tiles.map((t) => t.letter))!
        s.scores[id]! += j.score
        s.plays++
        s.last = { playerId: id, tiles: a.tiles, words: j.words, all: j.all, score: j.score }
        for (const w of j.words) if (!s.best || w.score > s.best.score) s.best = { playerId: id, word: w.word, score: w.score }
        say(j.all ? 'crown' : 'place', \`\${me} played \${list(j.words.map((w) => w.word))} for \${j.score}\${j.all ? ', with all seven letters' : ''}\`)
        if (s.config.words === 'checked' || s.order.length === 1) settle(s, say)
        else s.phase = 'check'
        break
      }
      case 'start': settle(s, say); break
      case 'challenge': {
        s.challenger = id
        say('peek', \`\${me} challenged \${list(s.last!.words.map((w) => w.word))}\`)
        if (s.config.words === 'own') s.phase = 'ruling'
        else ruled(bad(s.last!.words))
        break
      }
      case 'rule': ruled(a.good ? [] : null); break
      case 'exchange': {
        // Draw first, then mix the old letter in.
        s.racks[id] = [...without(s.racks[id]!, [a.letter])!, s.bag.pop()!]
        s.bag = shuffle(rng, [...s.bag, a.letter])
        s.passes = 0
        s.exchanges++
        say('flip', \`\${me} exchanged a letter\`)
        advance(s, say)
        break
      }
      case 'pass': {
        s.passes++
        say('miss', \`\${me} passed\`)
        if (s.passes >= s.order.length) finish(s, s.order.length > 1 ? 'Everybody passed in a row' : 'No more words', say)
        else advance(s, say)
        break
      }
    }
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, board: s.board, bag: s.bag.length, held: Object.fromEntries(s.order.map((id) => [id, s.racks[id]!.length])), scores: s.scores, turn: s.turn, next: nextOf(s), phase: s.phase, draw: s.draw, last: s.last, challenger: s.challenger,
    lastPass: s.passes === s.order.length - 1, exchangesLeft: s.order.length === 1 ? SOLO_EXCHANGES - s.exchanges : null, note: s.note, ending: s.ending,
    tally: Object.fromEntries(s.order.map((id) => [id, \`\${s.scores[id]}\`])),
    progress: { label: 'Letters to draw', text: \`\${s.bag.length} left\`, value: 1 - s.bag.length / TILES.length },
  }),
  getPlayerState: (s, id): Private => ({ rack: s.racks[id] ?? [] }),
  getGameResult(s): GameResult | null {
    if (!s.ending) return null
    const top = Math.max(...s.order.map((id) => s.scores[id]!))
    const winners = s.order.filter((id) => s.scores[id] === top)
    const alone = Object.keys(s.names).length === 1
    return {
      outcome: 'win', winnerIds: winners, reason: s.ending.why, ...(alone ? { headline: \`\${plural(top, 'point')}!\` } : winners.length > 1 ? { headline: 'A shared win!' } : {}),
      ranking: rankBy(s.order, (id) => s.scores[id]!, (id) => { const n = s.ending!.left[id]!.length; return \`\${plural(s.scores[id]!, 'point').replace('-', '−')}\${n ? \`, \${plural(n, 'letter')} left\` : ''}\` }),
      stats: [{ label: 'Words played', value: String(s.plays) }, ...(s.best ? [{ label: 'Best word', value: \`\${s.best.word}, \${s.best.score}\` }] : []), { label: 'Tallest stack', value: String(Math.max(...s.board.map((c) => c.length))) }],
    }
  },
  async suggestAction(s, id, rng) {
    if (s.phase === 'check') return id === nextOf(s) ? { type: 'start' } : null
    if (s.phase !== 'turn') return null
    const { EVERYDAY } = await import('../crosscut/suggest')
    const tiles = findPlay(s.board, s.racks[id]!, EVERYDAY, rng)
    if (tiles) return { type: 'play', tiles }
    return s.bag.length && s.order.length > 1 && rng.next() < 0.7 ? { type: 'exchange', letter: s.racks[id]![randomInt(rng, 0, s.racks[id]!.length - 1)]! } : { type: 'pass' }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    const say: Say = (kind, text) => { events.push({ kind, text }); s.note = { text, playerId: null, n: s.note.n + 1 } }
    s.note = { text: events[0]!.text, playerId: null, n: s.note.n + 1 }
    // A word of theirs that nobody challenged stands.
    if (s.phase !== 'turn' && s.last!.playerId === id) { s.phase = 'turn'; s.challenger = null; s.last = null }
    else if (s.phase === 'ruling' && s.challenger === id) { s.phase = 'check'; s.challenger = null }
    const next = nextAfter(s.order, id, (x) => x !== id && s.racks[x]!.length > 0)
    s.bag = shuffle(seededRng(s.seed + s.plays), [...s.bag, ...s.racks[id]!])
    s.order = s.order.filter((x) => x !== id)
    delete s.racks[id]
    delete s.scores[id]
    if (s.last?.playerId === id) s.last = null
    if (s.order.length === 1) finish(s, 'Everyone else left the table', say)
    else if (s.turn === id) s.turn = next
    return { state: s, events }
  },
}

/** A modest player for demos and tests: the best of the first few plays it finds. */
export function findPlay(board: Board, rack: readonly string[], words: readonly string[], rng: Rng): Tile[] | null {
  let best: { tiles: Tile[]; score: number } | null = null
  let found = 0
  const allowed = (w: string) => (dictionary ? dictionary.has(w) : words.includes(w))
  for (const word of shuffle(rng, words)) {
    const letters = word.replace(/QU/g, 'Q')
    if (letters.length > SIZE) continue
    for (const start of shuffle(rng, board.map((_, i) => i))) for (const down of [false, true]) {
      if ((down ? Math.floor(start / SIZE) : start % SIZE) + letters.length > SIZE) continue
      const left = [...rack]
      const tiles: Tile[] = []
      let fits = true
      for (let i = 0; i < letters.length; i++) {
        const cell = start + i * (down ? SIZE : 1)
        if (board[cell]!.at(-1) === letters[i]) continue
        const k = left.indexOf(letters[i]!)
        if (k < 0) { fits = false; break }
        left.splice(k, 1)
        tiles.push({ at: cell, letter: letters[i]! })
      }
      if (!fits || !tiles.length) continue
      const j = judge(board, tiles)
      if (!j.ok || !j.words.every((w) => allowed(w.word))) continue
      if (!best || j.score > best.score) best = { tiles, score: j.score }
      if (++found >= 10) return best.tiles
    }
  }
  return best?.tiles ?? null
}
`;export{e as default};