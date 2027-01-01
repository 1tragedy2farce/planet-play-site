var e=`import { z } from 'zod'
import { no, ok, plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, seededRng, shuffle } from '../../../shared/rng'
import { BINGO, BLANK, judge, TILES, value, type Board, type Tile, type Word } from './layout'

export const crosscutConfig = z.strictObject({
  words: z.enum(['challenge', 'own', 'checked']),
  rack: z.union([z.literal(7), z.literal(9)]),
  finishLine: z.enum(['off', 'beginner', 'intermediate', 'expert', 'mixed']),
})
export type CrosscutConfig = z.infer<typeof crosscutConfig>
export const LEVELS = ['beginner', 'intermediate', 'expert'] as const
export type Level = (typeof LEVELS)[number]
/** Points needed in a finish line game, by number of players. */
export const FINISH_LINE: Record<number, Record<Level, number>> = {
  2: { beginner: 70, intermediate: 120, expert: 200 },
  3: { beginner: 60, intermediate: 100, expert: 180 },
  4: { beginner: 50, intermediate: 90, expert: 160 },
}

/** level: mixed finish line players choose. turn: somebody composes a play. check: it may be challenged. ruling: the table looks it up. */
export type Phase = 'level' | 'turn' | 'check' | 'ruling' | 'done'
export interface Play { n: number; playerId: string; tiles: Tile[]; words: Word[]; bingo: boolean; score: number }
export interface Ending { why: 'out' | 'passes' | 'line' | 'walkover'; before: Record<string, number>; change: Record<string, number> }
export interface CrosscutState {
  config: CrosscutConfig
  order: string[]
  names: Record<string, string>
  phase: Phase
  turn: number
  board: Board
  /** Secret: each player's letters, with '_' for a blank. */
  racks: Record<string, string[]>
  /** Secret: the tiles still in the pouch, next one last. */
  pouch: string[]
  /** Secret: for mixing a leaver's tiles back in. */
  seed: number
  scores: Record<string, number>
  /** Turns each player still has to miss. */
  misses: Record<string, number>
  /** Passes in a row. */
  passes: number
  targets: Record<string, number> | null
  /** What everyone drew for first play, redraws included. */
  draw: Record<string, string[]>
  last: Play | null
  challenger: string | null
  best: { playerId: string; word: string; score: number } | null
  plays: number
  bingos: number
  note: string
  ending: Ending | null
}
export type CrosscutAction =
  | { type: 'level'; level: Level }
  | { type: 'play'; tiles: Tile[] }
  | { type: 'exchange'; letters: string[] }
  | { type: 'pass' } | { type: 'start' } | { type: 'challenge' }
  | { type: 'rule'; good: boolean }

export interface CrosscutPublic extends PanelInfo {
  config: CrosscutConfig
  phase: Phase
  turn: string
  /** Who may close the challenge window by starting their turn. */
  next: string
  board: Board
  scores: Record<string, number>
  racks: Record<string, number>
  misses: Record<string, number>
  pouch: number
  targets: Record<string, number> | null
  draw: Record<string, string[]>
  last: Play | null
  challenger: string | null
  /** One more pass ends the game. */
  lastPass: boolean
  note: string
}
export interface CrosscutPrivate { rack: string[] }

const tile = z.strictObject({ at: z.number().int().min(0).max(224), letter: z.string().regex(/^[A-Z]$/), blank: z.boolean() })
const play = z.strictObject({ type: z.literal('play'), tiles: z.array(tile).min(1).max(9) })
const exchange = z.strictObject({ type: z.literal('exchange'), letters: z.array(z.string().regex(/^[A-Z_]$/)).min(1).max(9) })
const simple = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('level'), level: z.enum(LEVELS) }), z.strictObject({ type: z.literal('rule'), good: z.boolean() }),
  z.strictObject({ type: z.literal('pass') }), z.strictObject({ type: z.literal('start') }), z.strictObject({ type: z.literal('challenge') }),
])

let dictionary: Set<string> | null = null
/** Whether the built-in dictionary lists a word. It is large, so the server loads it once with \`prepare\`. */
export function known(word: string): boolean {
  if (!dictionary) throw new Error('The dictionary is not loaded. Call prepare() before the first game.')
  return dictionary.has(word)
}

const current = (s: CrosscutState) => s.order[s.turn]!
/** The next player round the table has the say on whether the last play goes unchallenged, even if they are about to miss a turn. */
const neighbour = (s: CrosscutState) => s.order[(s.turn + 1) % s.order.length]!
/** Removes these letters from a rack, or returns null if they are not all there. */
export function without(rack: readonly string[], letters: readonly string[]): string[] | null {
  const left = [...rack]
  for (const l of letters) {
    const i = left.indexOf(l)
    if (i < 0) return null
    left.splice(i, 1)
  }
  return left
}
const list = (words: string[]) => (words.length < 2 ? words.join('') : \`\${words.slice(0, -1).join(', ')} and \${words.at(-1)}\`)
const badWords = (words: Word[]) => words.map((w) => w.word).filter((w) => !known(w))

/** Everyone draws a tile: closest to A starts and a blank beats any letter. Players who tie draw again. */
function drawForFirst(order: string[], tiles: () => string[]): { first: number; draw: Record<string, string[]> } {
  const draw: Record<string, string[]> = Object.fromEntries(order.map((id) => [id, []]))
  let level = order
  while (level.length > 1) {
    const pool = tiles()
    const rank = (id: string) => { const l = draw[id]!.at(-1)!; return l === BLANK ? 0 : l.charCodeAt(0) }
    for (const id of level) draw[id]!.push(pool.pop()!)
    const best = Math.min(...level.map(rank))
    level = level.filter((id) => rank(id) === best)
  }
  return { first: order.indexOf(level[0]!), draw }
}

export const engine: GameDefinition<CrosscutState, CrosscutAction, CrosscutConfig> = {
  id: 'crosscut',
  version: '1.0.0',
  title: 'Crosscut',
  tagline: 'Plays by the rules of Scrabble.',
  description: 'The crossword game with letter tiles, premium squares and challenges, set on a gem cutter’s bench. Your letters stay secret on your phone while the words grow on the big screen.',
  galaxy: 'The Classics',
  solarSystem: 'Word Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [45, 90],
  difficulty: 'medium',
  ageGuidance: '8+',
  mechanics: ['Word building', 'Tile placement', 'Challenges'],
  tags: ['family', 'words'],
  components: ['Board', '100 letter tiles', 'Pouch', 'Racks'],
  objective: 'Build crossing words and finish with the highest score.',
  credits: 'Plays by the rules of Scrabble. Unofficial. Not connected with the publisher. Artwork and rules text made for Planet Play. Dictionary: ENABLE by Alan Beale, in the public domain.',
  rules: (c) => [
    { title: 'Goal', body: c.finishLine === 'off' ? 'Build words crossword fashion and have the highest score when the letters run out.' : 'Build words crossword fashion and be the first to reach your finish line.' },
    { title: 'Setup', body: \`Everyone draws a tile, and the letter closest to A plays first. A blank beats any letter. Then everyone gets \${c.rack} letters, which only they can see.\` },
    { title: 'Your turn', body: 'Place letters in one row, across or down, to make a word. Everything they touch must read as words too. The first word needs at least two letters and must cover the center square. Then you draw new letters.' },
    { title: 'Scoring', body: 'Add up the letters of every word you made or changed. A letter that is part of two new words counts in both.' },
    { title: 'Premium squares', body: 'Light blue doubles a letter and dark blue triples it. Pink doubles the whole word and red triples it, after the letters are added up. Two word squares in one word multiply twice. A premium counts only on the turn you cover it.' },
    { title: 'Blanks', body: 'A blank can be any letter, and stays that letter. It is worth nothing, but still sets off a premium word square.' },
    { title: 'Bingo', body: c.rack === 9 ? \`Use 7, 8 or all 9 of your letters in one turn for \${BINGO} extra points.\` : \`Use all seven letters in one turn for \${BINGO} extra points.\` },
    { title: 'Exchange or pass', body: 'Instead of playing, swap any of your letters for new ones from the pouch, or swap none and pass. Either way your turn is over.' },
    { title: 'Words', body: 'Names, abbreviations, and words with a hyphen or apostrophe are not allowed.' },
    c.words === 'checked' ? { title: 'Dictionary', body: 'The built-in dictionary checks every word before it is placed, so there are no challenges.' }
      : { title: 'Challenges', body: \`Until the next player starts their turn, anyone may challenge the last play. \${c.words === 'own' ? 'Look the words up in your own dictionary and tap the verdict on any phone.' : 'The built-in dictionary decides.'} If any word is wrong, the player takes the tiles back and loses that turn. If all are fine, the challenger misses their next turn.\` },
    ...(c.finishLine === 'off' ? [] : [{ title: 'Finish line', body: \`\${c.finishLine === 'mixed' ? 'Everyone picks their own level.' : \`Everyone plays at \${c.finishLine} level.\`} Points needed with two, three or four players: \${LEVELS.filter((l) => c.finishLine === 'mixed' || c.finishLine === l).map((l) => \`\${l} \${FINISH_LINE[2]![l]}, \${FINISH_LINE[3]![l]} or \${FINISH_LINE[4]![l]}\`).join('; ')}.\` }]),
    { title: 'The end', body: \`The game ends when the pouch is empty and somebody plays their last letter, or when everyone passes twice in a row. Everyone loses the value of their unplayed letters, and a player who used every letter gains what the others lost. If scores are level, the higher score before that wins.\${c.finishLine === 'off' ? '' : ' Reaching a finish line ends the game at once, with nothing taken off.'}\` },
  ],
  defaultConfiguration: { words: 'challenge', rack: 7, finishLine: 'off' },
  configurationSchema: crosscutConfig,
  configurationFields: [
    { key: 'words', type: 'choice', label: 'Words', help: 'With challenges, you may try to bluff. Checked refuses wrong words before they are placed.', options: [{ value: 'challenge', label: 'Challenges' }, { value: 'own', label: 'Challenges, your own dictionary' }, { value: 'checked', label: 'Checked' }] },
    { key: 'rack', type: 'choice', label: 'Letters on your rack', help: 'Nine makes long words easier.', options: [{ value: 7, label: '7' }, { value: 9, label: '9' }] },
    { key: 'finishLine', type: 'choice', label: 'Finish line', help: 'A shorter game: first to a set score wins. With mixed levels, everyone picks their own.', options: [{ value: 'off', label: 'Off' }, { value: 'beginner', label: 'Beginner' }, { value: 'intermediate', label: 'Intermediate' }, { value: 'expert', label: 'Expert' }, { value: 'mixed', label: 'Mixed levels' }] },
  ],
  artwork: { skin: 'crosscut', planet: 'banded', landscape: 'mesas', primary: '#D2A95A', secondary: '#2F6B57', accent: '#EFE6D6', sky: '#15171C', ground: '#24272E' },

  async prepare() {
    dictionary ??= (await import('./words')).unpack()
  },

  createInitialState({ players, config, rng }) {
    const order = players.map((p) => p.id)
    const names = Object.fromEntries(players.map((p) => [p.id, p.name]))
    const { first, draw } = drawForFirst(order, () => shuffle(rng, TILES))
    const pouch = shuffle(rng, TILES)
    const racks = Object.fromEntries(order.map((id) => [id, pouch.splice(-config.rack)]))
    const zero = () => Object.fromEntries(order.map((id) => [id, 0]))
    const fixed = config.finishLine === 'off' || config.finishLine === 'mixed' ? null : FINISH_LINE[order.length]![config.finishLine]
    return {
      config, order, names, phase: config.finishLine === 'mixed' ? 'level' : 'turn', turn: first, board: {}, racks, pouch, seed: randomInt(rng, 1, 2 ** 31), scores: zero(), misses: zero(), passes: 0,
      targets: config.finishLine === 'off' ? null : fixed ? Object.fromEntries(order.map((id) => [id, fixed])) : {},
      draw, last: null, challenger: null, best: null, plays: 0, bingos: 0, note: \`\${names[order[first]!]} plays first\`, ending: null,
    }
  },
  getActivePlayers(s) {
    if (s.phase === 'done') return []
    if (s.phase === 'level') return s.order.filter((id) => s.targets![id] === undefined)
    if (s.phase === 'ruling') return [...s.order]
    // Everyone may challenge, but only one person is being waited for.
    return [s.phase === 'check' ? neighbour(s) : current(s)]
  },
  /** Everything except the plays themselves: there are far too many, so \`validateAction\` judges those. */
  getLegalActions(s, id) {
    if (!s.order.includes(id)) return []
    switch (s.phase) {
      case 'level': return s.targets![id] === undefined ? LEVELS.map((level) => ({ type: 'level', level })) : []
      case 'check': return id === s.last!.playerId ? [] : id === neighbour(s) ? [{ type: 'start' }, { type: 'challenge' }] : [{ type: 'challenge' }]
      case 'ruling': return [{ type: 'rule', good: true }, { type: 'rule', good: false }]
      case 'turn': {
        if (current(s) !== id) return []
        const swap = s.racks[id]!.slice(0, s.pouch.length)
        return swap.length ? [{ type: 'pass' }, { type: 'exchange', letters: swap }] : [{ type: 'pass' }]
      }
      default: return []
    }
  },
  validateAction(s, id, action) {
    if (s.phase === 'done') return no('This game is over.')
    if (!s.order.includes(id)) return no('You are not playing in this game.')
    const type = (action as { type?: unknown } | null)?.type
    if (type === 'play' || type === 'exchange' || type === 'pass') {
      if (s.phase === 'check') return no(id === neighbour(s) ? 'Start your turn first.' : 'The last play can still be challenged.')
      if (s.phase !== 'turn') return no('You cannot do that now.')
      if (current(s) !== id) return no(\`It is \${s.names[current(s)]}'s turn.\`)
    }
    if (type === 'play') {
      const a = play.safeParse(action)
      if (!a.success) return no('That is not a move in this game.')
      if (!without(s.racks[id]!, a.data.tiles.map((t) => (t.blank ? BLANK : t.letter)))) return no('Those letters are not on your rack.')
      const j = judge(s.board, a.data.tiles)
      if (!j.ok) return j
      if (s.config.words === 'checked') {
        const bad = badWords(j.words)
        if (bad.length) return no(\`\${list(bad)} \${bad.length > 1 ? 'are' : 'is'} not in the dictionary.\`)
      }
      return ok
    }
    if (type === 'exchange') {
      const a = exchange.safeParse(action)
      if (!a.success) return no('That is not a move in this game.')
      if (!without(s.racks[id]!, a.data.letters)) return no('Those letters are not on your rack.')
      return a.data.letters.length > s.pouch.length ? no(s.pouch.length ? \`The pouch has only \${plural(s.pouch.length, 'tile')} left.\` : 'The pouch is empty.') : ok
    }
    const a = simple.safeParse(action)
    if (!a.success) return no('That is not a move in this game.')
    switch (a.data.type) {
      case 'pass': return ok
      case 'level': return s.phase === 'level' && s.targets![id] === undefined ? ok : no('You cannot choose a level now.')
      case 'rule': return s.phase === 'ruling' ? ok : no('There is nothing to decide.')
      case 'start': return s.phase === 'check' && id === neighbour(s) ? ok : no('It is not your turn to start.')
      case 'challenge': return s.phase !== 'check' ? no('Too late: there is nothing to challenge now.') : id === s.last!.playerId ? no('You cannot challenge your own play.') : ok
    }
  },
  applyAction(prev, id, action, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const me = s.names[id]!
    switch (action.type) {
      case 'level': {
        s.targets![id] = FINISH_LINE[s.order.length]![action.level]
        say(s, events, \`\${me} plays at \${action.level} level, to \${s.targets![id]}\`, 'place', id)
        openWhenChosen(s, events)
        break
      }
      case 'play': {
        const j = judge(s.board, action.tiles)
        if (!j.ok) throw new Error(j.reason)
        s.racks[id] = without(s.racks[id]!, action.tiles.map((t) => (t.blank ? BLANK : t.letter)))!
        for (const t of action.tiles) s.board[t.at] = t.blank ? t.letter.toLowerCase() : t.letter
        s.scores[id]! += j.score
        s.plays++
        s.last = { n: s.plays, playerId: id, tiles: action.tiles, words: j.words, bingo: j.bingo, score: j.score }
        say(s, events, \`\${me} played \${list(j.words.map((w) => w.word))} for \${j.score}\`, j.bingo ? 'crown' : 'place', id)
        if (j.bingo) events.push({ kind: 'bingo', playerId: id, text: \`Bingo! \${BINGO} extra points for \${me}\` })
        if (s.config.words === 'checked') finishPlay(s, events)
        else s.phase = 'check'
        break
      }
      case 'start': finishPlay(s, events); break
      case 'challenge': {
        s.challenger = id
        say(s, events, \`\${me} challenged \${list(s.last!.words.map((w) => w.word))}\`, 'peek', id)
        if (s.config.words === 'own') s.phase = 'ruling'
        else settleChallenge(s, events, badWords(s.last!.words))
        break
      }
      case 'rule': settleChallenge(s, events, action.good ? [] : null); break
      case 'exchange': {
        const kept = without(s.racks[id]!, action.letters)!
        // Draw first, then mix the old letters in.
        s.racks[id] = [...kept, ...s.pouch.splice(-action.letters.length)]
        s.pouch = shuffle(rng, [...s.pouch, ...action.letters])
        s.passes = 0
        say(s, events, \`\${me} exchanged \${plural(action.letters.length, 'letter')}\`, 'flip', id)
        advance(s, events)
        break
      }
      case 'pass': {
        s.passes++
        say(s, events, \`\${me} passed\`, 'miss', id)
        if (s.passes >= s.order.length * 2) finish(s, events, 'passes')
        else advance(s, events)
        break
      }
    }
    return { state: s, events }
  },
  getPublicState(s): CrosscutPublic {
    return {
      config: s.config, order: s.order, phase: s.phase, turn: current(s), next: neighbour(s), board: s.board, scores: s.scores, misses: s.misses, targets: s.targets, draw: s.draw,
      racks: Object.fromEntries(s.order.map((id) => [id, s.racks[id]!.length])), pouch: s.pouch.length, last: s.last, challenger: s.challenger, lastPass: s.passes === s.order.length * 2 - 1, note: s.note,
      tally: Object.fromEntries(s.order.map((id) => [id, s.targets?.[id] ? \`\${s.scores[id]} of \${s.targets[id]}\` : \`\${s.scores[id]}\`])),
      progress: { label: 'Tiles in the pouch', text: \`\${s.pouch.length} left\`, value: 1 - s.pouch.length / TILES.length },
    }
  },
  getPlayerState: (s, id): CrosscutPrivate => ({ rack: s.racks[id] ?? [] }),
  getGameResult(s): GameResult | null {
    if (!s.ending) return null
    const { why, before, change } = s.ending
    // At a finish line only the player who crossed it wins, whatever the others scored against easier or harder targets.
    const crossed = (id: string) => (why === 'line' && s.last!.playerId === id ? 1 : 0)
    const key = (id: string) => [crossed(id), s.scores[id]!, before[id]!] as const
    const ahead = (a: string, b: string) => { const [x, y] = [key(a), key(b)]; const i = x.findIndex((v, k) => v !== y[k]); return i >= 0 && x[i]! > y[i]! }
    const rank = (id: string) => 1 + s.order.filter((o) => ahead(o, id)).length
    const top = s.order.filter((id) => rank(id) === 1)
    const winner = top.length === 1 ? s.names[top[0]!]! : ''
    const level = !!winner && why !== 'line' && s.order.some((id) => id !== top[0] && s.scores[id] === s.scores[top[0]!])
    return {
      outcome: winner ? 'win' : 'draw', winnerIds: winner ? top : [],
      reason: why === 'walkover' ? 'Everyone else left the game' : why === 'line' ? \`\${winner} reached \${s.targets![top[0]!]} points first\`
        : !winner ? \`\${list(top.map((id) => s.names[id]!))} tied on \${s.scores[top[0]!]}\` : level ? \`Level on points, but \${winner} led before the unplayed letters\` : why === 'out' ? 'Every letter was drawn and one rack is empty' : 'Everyone passed twice in a row',
      ranking: s.order.map((playerId) => {
        const c = change[playerId]!
        const points = plural(s.scores[playerId]!, 'point').replace('-', '−')
        return { playerId, score: s.scores[playerId]!, rank: rank(playerId), detail: c ? \`\${points}, \${c > 0 ? \`+\${c}\` : \`−\${-c}\`} for unplayed letters\` : points }
      }).sort((a, b) => a.rank - b.rank),
      stats: [{ label: 'Plays', value: String(s.plays) }, ...(s.best ? [{ label: 'Best play', value: \`\${s.best.word}, \${s.best.score}\` }] : []), { label: 'Bingos', value: String(s.bingos) }],
    }
  },
  serializeState: (s) => JSON.stringify(s),
  restoreState: (d) => JSON.parse(d) as CrosscutState,
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events }
    // A play nobody has challenged yet stands.
    if (s.phase === 'check' || s.phase === 'ruling') { finishPlay(s, events); if (s.ending) return { state: s, events } }
    const seat = s.order.indexOf(id)
    const wasTurn = s.turn === seat
    s.pouch = shuffle(seededRng(s.seed), [...s.pouch, ...s.racks[id]!])
    s.order.splice(seat, 1)
    for (const each of [s.racks, s.scores, s.misses, s.draw, s.targets ?? {}]) delete each[id]
    s.passes = 0
    if (s.turn > seat) s.turn--
    s.turn %= s.order.length
    say(s, events, \`\${s.names[id]} left. Their letters go back in the pouch\`, 'left', id)
    if (s.order.length === 1) finish(s, events, 'walkover')
    else if (s.phase === 'level') openWhenChosen(s, events)
    else if (wasTurn) skipMissing(s, events)
    return { state: s, events }
  },
  async suggestAction(s, id, rng) {
    const { suggest } = await import('./suggest')
    return suggest(s, id, rng)
  },
}

function say(s: CrosscutState, events: GameEvent[], text: string, kind: string, playerId?: string) {
  events.push({ kind, playerId, text })
  s.note = text
}
function openWhenChosen(s: CrosscutState, events: GameEvent[]) {
  if (s.order.some((id) => s.targets![id] === undefined)) return
  s.phase = 'turn'
  say(s, events, \`\${s.names[current(s)]} plays first\`, 'turn', current(s))
}
function skipMissing(s: CrosscutState, events: GameEvent[]) {
  while (s.misses[current(s)]! > 0) {
    s.misses[current(s)]!--
    events.push({ kind: 'miss', playerId: current(s), text: \`\${s.names[current(s)]} misses this turn\` })
    s.turn = (s.turn + 1) % s.order.length
  }
}
function advance(s: CrosscutState, events: GameEvent[]) {
  s.phase = 'turn'
  s.challenger = null
  s.turn = (s.turn + 1) % s.order.length
  skipMissing(s, events)
}
/** The last play stands: draw new letters, then see whether it ended the game. */
function finishPlay(s: CrosscutState, events: GameEvent[]) {
  const { playerId: id, score, words, bingo } = s.last!
  const rack = s.racks[id]!
  const need = Math.min(s.config.rack - rack.length, s.pouch.length)
  if (need > 0) rack.push(...s.pouch.splice(-need))
  s.passes = 0
  if (bingo) s.bingos++
  if (!s.best || score > s.best.score) s.best = { playerId: id, word: words[0]!.word, score }
  if (s.targets && s.scores[id]! >= s.targets[id]!) finish(s, events, 'line')
  else if (!rack.length) finish(s, events, 'out')
  else advance(s, events)
}
/** \`bad\` lists the wrong words, is empty when the play is good, or is null when the table ruled against it without naming one. */
function settleChallenge(s: CrosscutState, events: GameEvent[], bad: string[] | null) {
  const p = s.last!
  const name = s.names[p.playerId]!
  const by = s.challenger!
  if (bad && !bad.length) {
    s.misses[by]!++
    say(s, events, \`\${list(p.words.map((w) => w.word))} \${p.words.length > 1 ? 'are' : 'is'} good. \${s.names[by]} misses a turn\`, 'match', by)
    const note = s.note
    finishPlay(s, events)
    if (!s.ending) s.note = note
    return
  }
  for (const t of p.tiles) { delete s.board[t.at]; s.racks[p.playerId]!.push(t.blank ? BLANK : t.letter) }
  s.scores[p.playerId]! -= p.score
  s.plays--
  s.last = null
  s.passes = 0
  say(s, events, \`\${bad ? \`\${list(bad)} \${bad.length > 1 ? 'are' : 'is'} not in the dictionary\` : 'The play was ruled out'}. \${name} takes the tiles back\`, 'capture', p.playerId)
  const note = s.note
  advance(s, events)
  s.note = note
}
function finish(s: CrosscutState, events: GameEvent[], why: Ending['why']) {
  const before = { ...s.scores }
  const change = Object.fromEntries(s.order.map((id) => [id, 0]))
  if (why === 'out' || why === 'passes') {
    const left = (id: string) => s.racks[id]!.reduce((n, l) => n + value(l), 0)
    for (const id of s.order) change[id] = -left(id) || 0
    const out = s.order.find((id) => !s.racks[id]!.length)
    if (out) change[out] = s.order.reduce((n, id) => n + left(id), 0)
    for (const id of s.order) s.scores[id]! += change[id]!
  }
  s.ending = { why, before, change }
  s.phase = 'done'
  s.challenger = null
  say(s, events, why === 'out' ? \`\${s.names[s.last!.playerId]} played the last letter\` : why === 'line' ? \`\${s.names[s.last!.playerId]} crossed the finish line\` : why === 'passes' ? 'Everyone passed twice in a row' : 'The game is over', 'end')
}
`;export{e as default};