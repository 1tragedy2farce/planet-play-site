var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle } from '../../../shared/rng'
import { judge, nextAfter, saves, seatsOf, type Seats } from '../../kit/engine'
import { cardName, DOORS, reach, ROOMS, roomOf, STARTS, SUSPECTS, suspectOf, weaponOf, WEAPONS, type CardId, type RoomId, type Spot, type SuspectId, type WeaponId } from './mansion'

export const config = z.strictObject({ faceUp: z.boolean() })
export type Config = z.infer<typeof config>
export interface Theory { suspect: SuspectId; weapon: WeaponId; room: RoomId }
/** One Suggestion as everybody at the table saw it. The card itself is never here. */
export interface Asked extends Theory { by: string; passed: string[]; shownBy: string | null }
export type Phase = 'start' | 'move' | 'suggest' | 'disprove' | 'end' | 'accusing' | 'done'
export interface State extends Seats {
  config: Config
  seats: string[]
  tokens: Record<string, SuspectId>
  /** Secret. */
  caseFile: Theory
  hands: Record<string, CardId[]>
  /** Cards somebody has been shown, and by whom. Private to the player who saw them. */
  seen: Record<string, { card: CardId; from: string }[]>
  spots: Record<SuspectId, Spot>
  weapons: Record<WeaponId, RoomId>
  /** Players whose token was called into a room by somebody else since their last turn. */
  called: string[]
  /** Players who made a wrong Accusation. */
  out: string[]
  /** Cards lying face up for everybody. */
  table: CardId[]
  turn: string
  phase: Phase
  roll: number | null
  asked: Asked[]
  asking: string | null
  /** Where a player who thinks better of accusing goes back to. */
  back: 'start' | 'end'
  accused: (Theory & { by: string }) | null
  winner: string | null
  ending: 'solved' | 'unsolved' | 'left' | null
}
export type Action =
  | { type: 'roll' } | { type: 'passage' } | { type: 'stay' } | { type: 'suggest-here' } | { type: 'move'; cell: number } | { type: 'enter'; room: RoomId }
  | { type: 'suggest'; suspect: SuspectId; weapon: WeaponId } | { type: 'show'; card: CardId } | { type: 'end' }
  | { type: 'accusing' } | { type: 'back' } | ({ type: 'accuse' } & Theory)
export interface Public extends PanelInfo {
  config: Config; seats: string[]; names: Record<string, string>; tokens: Record<string, SuspectId>; spots: Record<SuspectId, Spot>; weapons: Record<WeaponId, RoomId>; out: string[]; table: CardId[]; held: Record<string, number>
  turn: string; phase: Phase; roll: number | null; asked: Asked[]; asking: string | null; accused: State['accused']; winner: string | null; ending: State['ending']; caseFile: Theory | null
}
export interface Private { hand: CardId[]; seen: { card: CardId; from: string }[]; caseFile: Theory | null }

const spotOf = (s: State, id: string) => s.spots[s.tokens[id]!]
/** Hallway squares with a token on, apart from this player's own. */
const taken = (s: State, id: string) => new Set(SUSPECTS.filter((x) => x.id !== s.tokens[id]).flatMap((x) => { const p = s.spots[x.id]; return 'cell' in p ? [p.cell] : [] }))
/** Can this player's token leave where it stands at all? */
const free = (s: State, id: string) => { const r = reach(spotOf(s, id), 1, taken(s, id)); return r.cells.length + r.rooms.length > 0 }
const matching = (s: State, id: string, t: Theory) => s.hands[id]!.filter((c) => c === t.suspect || c === t.weapon || c === t.room)
const theory = (t: Theory) => \`\${cardName(t.suspect)} in the \${cardName(t.room)} with the \${cardName(t.weapon)}\`

function endTurn(s: State, events: GameEvent[]) {
  s.called = s.called.filter((x) => x !== s.turn)
  Object.assign(s, { roll: null, asking: null })
  const left = s.order.filter((id) => !s.out.includes(id))
  if (!left.length) {
    Object.assign(s, { phase: 'done', ending: 'unsolved' })
    events.push({ kind: 'flip', text: \`Nobody solved it. It was \${theory(s.caseFile)}\` })
    return
  }
  s.turn = nextAfter(s.seats, s.turn, (id) => left.includes(id))
  s.phase = 'start'
}

/** Passes the Suggestion on to the first player after \`from\` who holds a match. */
function ask(s: State, from: string, events: GameEvent[]) {
  const q = s.asked.at(-1)!
  for (let id = nextAfter(s.seats, from); id !== q.by; id = nextAfter(s.seats, id)) {
    if (!s.order.includes(id)) continue
    if (matching(s, id, q).length) { Object.assign(s, { asking: id, phase: 'disprove' }); return }
    q.passed.push(id)
  }
  Object.assign(s, { asking: null, phase: 'end' })
  events.push({ kind: 'miss', playerId: q.by, text: 'Nobody could prove it false' })
}

export const engine: GameDefinition<State, Action, Config> = {
  id: 'ravenmoor',
  version: '1.0.0',
  title: 'Murder at Ravenmoor',
  tagline: 'Who, where, and with what? Plays by the rules of Clue.',
  description: 'Sir Magnus Ravenmoor is dead, and one of his six guests did it. Walk the house, make Suggestions, and work out the three cards in the Case File before anyone else does.',
  galaxy: 'The Classics',
  solarSystem: 'Party Games',
  parentGameId: null,
  minPlayers: 3,
  maxPlayers: 6,
  engineLimits: { min: 2, max: 6 },
  estimatedDuration: [30, 60],
  difficulty: 'medium',
  ageGuidance: '8+',
  mechanics: ['Deduction', 'Dice', 'Hidden cards'],
  tags: ['family', 'mystery'],
  components: ['A mansion with nine rooms', 'Six Suspects', 'Six Weapons', '21 cards', 'A Case File', 'One die'],
  objective: 'Work out who did it, in which room and with what weapon, then make the one correct Accusation.',
  credits: 'Played to the rules of Clue (1986). House, guests and artwork made for Planet Play. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'Three cards are hidden in the Case File: one Suspect, one Weapon and one Room. Be the first to name all three.' },
    { title: 'Your cards', body: \`All the other cards are dealt out, and some players may get one more than others. A card in your hand cannot be in the Case File.\${c.faceUp ? ' Cards left over after an even deal lie face up for all to see.' : ''}\` },
    { title: 'Moving', body: 'Roll the die and move exactly that many squares, across or down but never diagonally. No square twice in a turn, and no square with a token on it. Going into a room ends your move, even with steps to spare. You cannot go back into the room you left this turn.' },
    { title: 'Secret Passages', body: 'Corner rooms are joined in pairs: Kitchen and Study, Conservatory and Lounge. At the start of your turn you may slip through instead of rolling.' },
    { title: 'Trapped', body: 'A token on the square outside a door blocks it. If every way out is blocked you have to wait for one to clear.' },
    { title: 'Making a Suggestion', body: 'As soon as you enter a room, name a Suspect and a Weapon. Both are brought to that room. You may name cards you hold yourself, to learn something or to mislead.' },
    { title: 'Proving it false', body: 'Starting on your left, each player looks for one of the three cards. The first who has one must show it to you, and only you. With more than one they choose which.' },
    { title: 'Called into a room', body: 'If somebody’s Suggestion brought your token to a room, you may make a Suggestion there on your next turn instead of moving.' },
    { title: 'Making an Accusation', body: 'On your turn you may name any Suspect, Weapon and Room. You get one Accusation in the whole game. If it is right you win. If it is wrong you take no more turns, but you still show cards.' },
  ],
  defaultConfiguration: { faceUp: false },
  configurationSchema: config,
  configurationFields: [{ key: 'faceUp', type: 'boolean', label: 'Even hands', help: 'Everyone gets the same number of cards. Any left over lie face up.' }],
  artwork: { skin: 'ravenmoor', planet: 'banded', landscape: 'mesas', primary: '#8E2F33', secondary: '#C79A4B', accent: '#F0D9A8', sky: '#0F1A16', ground: '#24443A' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const pick = <T,>(xs: readonly T[]) => xs[randomInt(rng, 0, xs.length - 1)]!
    const caseFile: Theory = { suspect: pick(SUSPECTS).id, weapon: pick(WEAPONS).id, room: pick(ROOMS).id }
    const rest = shuffle(rng, [...SUSPECTS, ...WEAPONS, ...ROOMS].map((c) => c.id as CardId).filter((c) => c !== caseFile.suspect && c !== caseFile.weapon && c !== caseFile.room))
    const table = config.faceUp ? rest.splice(rest.length - (rest.length % seats.order.length)) : []
    const homes = shuffle(rng, ROOMS.map((r) => r.id))
    return {
      ...seats, config, seats: seats.order, caseFile, table,
      tokens: Object.fromEntries(seats.order.map((id, i) => [id, SUSPECTS[i]!.id])),
      hands: Object.fromEntries(seats.order.map((id, i) => [id, rest.filter((_, k) => k % seats.order.length === i)])),
      seen: Object.fromEntries(seats.order.map((id) => [id, []])),
      spots: Object.fromEntries(SUSPECTS.map((x) => [x.id, { cell: STARTS[x.id] }])) as State['spots'],
      weapons: Object.fromEntries(WEAPONS.map((w, i) => [w.id, homes[i]!])) as State['weapons'],
      called: [], out: [], turn: seats.order[0]!, phase: 'start', roll: null, asked: [], asking: null, back: 'start', accused: null, winner: null, ending: null,
    }
  },
  getActivePlayers: (s) => (s.phase === 'done' ? [] : [s.phase === 'disprove' ? s.asking! : s.turn]),
  getLegalActions(s, id) {
    if (this.getActivePlayers(s)[0] !== id) return []
    const here = spotOf(s, id)
    switch (s.phase) {
      case 'start': return [
        free(s, id) ? { type: 'roll' } : { type: 'stay' },
        ...('room' in here && roomOf(here.room).passage ? [{ type: 'passage' } as const] : []),
        ...('room' in here && s.called.includes(id) ? [{ type: 'suggest-here' } as const] : []),
        { type: 'accusing' },
      ]
      case 'move': {
        const r = reach(here, s.roll!, taken(s, id))
        return [...r.rooms.map((room): Action => ({ type: 'enter', room })), ...r.cells.map((cell): Action => ({ type: 'move', cell }))]
      }
      case 'suggest': return SUSPECTS.flatMap((x) => WEAPONS.map((w): Action => ({ type: 'suggest', suspect: x.id, weapon: w.id })))
      case 'disprove': return matching(s, id, s.asked.at(-1)!).map((card) => ({ type: 'show', card }))
      case 'end': return [{ type: 'end' }, { type: 'accusing' }]
      case 'accusing': return [{ type: 'back' }, ...SUSPECTS.flatMap((x) => WEAPONS.flatMap((w) => ROOMS.map((r): Action => ({ type: 'accuse', suspect: x.id, weapon: w.id, room: r.id }))))]
      case 'done': return []
    }
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => a.type === 'move' ? \`You cannot get there with \${s.roll ?? 'no roll'}.\` : a.type === 'enter' ? 'You cannot reach that room this turn.' : a.type === 'roll' ? (s.phase === 'start' ? 'Every way out is blocked.' : 'You have already moved.')
      : a.type === 'passage' ? 'There is no Secret Passage to take now.' : a.type === 'show' ? 'That card does not match the Suggestion.' : a.type === 'suggest' ? 'You make a Suggestion when you enter a room.' : 'You cannot do that now.')
  },
  applyAction(prev, id, action, rng) {
    const s = structuredClone(prev)
    const me = s.names[id]!
    const token = s.tokens[id]!
    const events: GameEvent[] = []
    switch (action.type) {
      case 'roll': {
        s.roll = randomInt(rng, 1, 6)
        events.push({ kind: 'roll', playerId: id, text: \`\${me} rolled \${s.roll}\` })
        const r = reach(s.spots[token], s.roll, taken(s, id))
        if (r.cells.length + r.rooms.length) s.phase = 'move'
        else { s.phase = 'end'; events.push({ kind: 'miss', playerId: id, text: \`\${me} cannot move \${plural(s.roll, 'square')} from here\` }) }
        break
      }
      case 'passage': case 'enter': {
        const from = s.spots[token]
        const room = action.type === 'enter' ? action.room : roomOf(('room' in from && from.room) as RoomId).passage!
        s.spots[token] = { room }
        s.phase = 'suggest'
        events.push({ kind: action.type === 'enter' ? 'move' : 'rocket', playerId: id, text: \`\${me} \${action.type === 'enter' ? 'entered' : 'took the Secret Passage to'} the \${roomOf(room).name}\` })
        break
      }
      case 'move': s.spots[token] = { cell: action.cell }; s.phase = 'end'; events.push({ kind: 'move', playerId: id, text: \`\${me} moved \${plural(s.roll!, 'square')}\` }); break
      case 'stay': s.phase = 'end'; events.push({ kind: 'miss', playerId: id, text: \`\${me} is trapped and has to wait\` }); break
      case 'suggest-here': s.phase = 'suggest'; break
      case 'suggest': {
        const room = (s.spots[token] as { room: RoomId }).room
        const { suspect, weapon } = action
        const there = s.spots[suspect]
        if (!('room' in there && there.room === room)) {
          s.spots[suspect] = { room }
          const owner = s.order.find((x) => s.tokens[x] === suspect)
          if (owner && owner !== id && !s.called.includes(owner)) s.called.push(owner)
        }
        s.weapons[weapon] = room
        s.asked.push({ by: id, suspect, weapon, room, passed: [], shownBy: null })
        events.push({ kind: 'place', playerId: id, text: \`\${me} suggests \${theory({ suspect, weapon, room })}\` })
        ask(s, id, events)
        break
      }
      case 'show': {
        const q = s.asked.at(-1)!
        q.shownBy = id
        // The newest card is always last, even when it has been shown before.
        s.seen[q.by] = [...s.seen[q.by]!.filter((c) => c.card !== action.card), { card: action.card, from: id }]
        Object.assign(s, { asking: null, phase: 'end' })
        events.push({ kind: 'peek', playerId: id, text: \`\${me} showed \${s.names[q.by]} a card\` })
        break
      }
      case 'end': endTurn(s, events); break
      case 'accusing': s.back = s.phase === 'start' ? 'start' : 'end'; s.phase = 'accusing'; break
      case 'back': s.phase = s.back; break
      case 'accuse': {
        const { suspect, weapon, room } = action
        s.accused = { by: id, suspect, weapon, room }
        const right = suspect === s.caseFile.suspect && weapon === s.caseFile.weapon && room === s.caseFile.room
        if (right) {
          Object.assign(s, { phase: 'done', winner: id, ending: 'solved' })
          events.push({ kind: 'capture', playerId: id, text: \`\${me} solved it: \${theory(action)}\` })
          break
        }
        s.out.push(id)
        events.push({ kind: 'hazard', playerId: id, text: \`\${me} accused \${theory(action)}. Wrong!\` })
        const spot = s.spots[token]
        const door = 'cell' in spot ? DOORS.find((d) => d.outside === spot.cell) : undefined
        if (door) s.spots[token] = { room: door.room }
        endTurn(s, events)
      }
    }
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, seats: s.seats, names: s.names, tokens: s.tokens, spots: s.spots, weapons: s.weapons, out: s.out, table: s.table, held: Object.fromEntries(s.order.map((id) => [id, s.hands[id]!.length])),
    turn: s.turn, phase: s.phase, roll: s.roll, asked: s.asked, asking: s.asking, accused: s.accused, winner: s.winner, ending: s.ending, caseFile: s.phase === 'done' ? s.caseFile : null,
    tally: Object.fromEntries(s.order.map((id) => [id, s.out.includes(id) ? 'Accused wrongly' : \`\${suspectOf(s.tokens[id]!).short}\`])),
  }),
  getPlayerState: (s, id): Private => ({ hand: s.hands[id] ?? [], seen: s.seen[id] ?? [], caseFile: s.phase === 'done' || s.out.includes(id) ? s.caseFile : null }),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const place = (id: string) => (id === s.winner ? 1 : !s.winner ? 1 : 2)
    const answer = \`It was \${theory(s.caseFile)}\`
    return {
      outcome: s.winner ? 'win' : 'draw', winnerIds: s.winner ? [s.winner] : [],
      ...(s.ending === 'unsolved' ? { headline: 'The case goes unsolved' } : {}),
      reason: s.ending === 'left' ? 'Everyone else left the house' : answer,
      ranking: [...s.order].sort((a, b) => place(a) - place(b)).map((playerId) => ({ playerId, score: playerId === s.winner ? 1 : 0, detail: playerId === s.winner ? (s.ending === 'solved' ? 'Solved the case' : 'Last in the house') : s.out.includes(playerId) ? 'Accused wrongly' : 'Still working it out', rank: place(playerId) })),
      stats: [{ label: 'Who', value: suspectOf(s.caseFile.suspect).name }, { label: 'Where', value: roomOf(s.caseFile.room).name }, { label: 'With what', value: weaponOf(s.caseFile.weapon).name }, { label: 'Suggestions', value: String(s.asked.length) }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left. Their cards lie face up\` }]
    s.order = s.order.filter((x) => x !== id)
    s.table.push(...s.hands[id]!)
    s.hands[id] = []
    s.out = s.out.filter((x) => x !== id)
    if (s.order.length === 1) Object.assign(s, { phase: 'done', winner: s.order[0]!, ending: 'left', asking: null })
    else if (s.turn === id) endTurn(s, events)
    else if (s.asking === id) ask(s, id, events)
    return { state: s, events }
  },
}
`;export{e as default};