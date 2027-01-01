var e=`import { z } from 'zod'
import { matchesLegal, no, ok, plural, type GameDefinition, type GameEvent, type GameResult } from '../../shared/game'
import { randomInt, seededRng } from '../../shared/rng'

export interface Link { from: number; to: number }

export const BOARD_LENGTHS = [36, 49, 64, 81, 100, 121, 144]
const base = z.strictObject({
  boardLength: z.number().int().refine((n) => BOARD_LENGTHS.includes(n), { error: 'Choose one of the listed board lengths', abort: true }),
  finish: z.enum(['bounce', 'exact', 'any']),
  rockets: z.number().int().min(0).max(14),
  hazards: z.number().int().min(0).max(14),
  layoutSeed: z.number().int().min(1).max(9999),
  dice: z.union([z.literal(1), z.literal(2)]),
  rollAgainOnSix: z.boolean(),
  bump: z.boolean(),
  customLinks: z.array(z.strictObject({ from: z.number().int().min(1), to: z.number().int().min(1) })).max(28),
})
export const climbConfig = base.superRefine((c, ctx) => {
  // This also runs when the length was refused. Walking a board of a billion spaces would hang the server.
  if (!BOARD_LENGTHS.includes(c.boardLength)) return
  const problem = linkProblem(c.customLinks, c.boardLength)
  if (problem) ctx.addIssue({ code: 'custom', path: ['customLinks'], message: problem })
})
export type ClimbConfig = z.infer<typeof base>

export function linkProblem(links: Link[], length: number): string | null {
  const used = new Set<number>()
  for (const l of links) {
    if (l.from === l.to) return 'A special space must lead somewhere else'
    if (Math.max(l.from, l.to) > length) return 'A special space is off the end of the board'
    if (l.from === length) return 'The final space cannot be a hazard'
    if (l.from === 1) return 'The first space cannot be a special space'
    if (used.has(l.from) || used.has(l.to)) return 'Special spaces cannot share a space'
    used.add(l.from).add(l.to)
  }
  // Six hazards side by side could never be crossed with one die.
  const hazards = new Set(links.filter((l) => l.to < l.from).map((l) => l.from))
  for (let i = 1, run = 0; i <= length; i++) {
    run = hazards.has(i) ? run + 1 : 0
    if (run > 5) return 'No more than five hazards may sit side by side'
  }
  return null
}

/** Same settings and seed always give the same board, so a saved variation keeps its map. */
export function buildLinks(c: Pick<ClimbConfig, 'boardLength' | 'rockets' | 'hazards' | 'layoutSeed' | 'customLinks'>): Link[] {
  if (c.customLinks.length) return c.customLinks
  const rng = seededRng(c.layoutSeed * 7919 + c.boardLength)
  const side = Math.sqrt(c.boardLength)
  const used = new Set<number>([1, c.boardLength])
  const links: Link[] = []
  const add = (up: boolean) => {
    for (let tries = 0; tries < 200; tries++) {
      const low = randomInt(rng, 2, c.boardLength - side)
      const span = randomInt(rng, Math.ceil(side * 0.8), Math.ceil(c.boardLength * (tries < 100 ? 0.42 : 0.25)))
      const high = low + span
      if (high >= c.boardLength || used.has(low) || used.has(high)) continue
      if (Math.floor((low - 1) / side) === Math.floor((high - 1) / side)) continue
      const link = up ? { from: low, to: high } : { from: high, to: low }
      if (linkProblem([...links, link], c.boardLength)) continue
      used.add(low).add(high)
      links.push(link)
      return
    }
  }
  for (let i = 0; i < Math.max(c.rockets, c.hazards); i++) {
    if (i < c.rockets) add(true)
    if (i < c.hazards) add(false)
  }
  return links
}

export interface ClimbMove {
  id: number
  playerId: string
  dice: number[]
  from: number
  /** Space reached by the dice alone. */
  landed: number
  to: number
  via: 'rocket' | 'hazard' | null
  bounced: boolean
  bumped: string[]
}

export interface ClimbState {
  config: ClimbConfig
  links: Link[]
  order: string[]
  names: Record<string, string>
  positions: Record<string, number>
  turn: number
  /** "moving" gives every screen time to animate before the next roll. */
  phase: 'roll' | 'moving' | 'done'
  last: ClimbMove | null
  rolls: number
  rockets: Record<string, number>
  hazards: Record<string, number>
  winner: string | null
  reason: string
}
export type ClimbAction = { type: 'roll' }

export const cosmicClimb: GameDefinition<ClimbState, ClimbAction, ClimbConfig> = {
  id: 'cosmic-climb',
  version: '1.0.0',
  title: 'Cosmic Climb',
  tagline: 'Ride the rockets. Mind the black holes.',
  description:
    'Snakes and ladders with real lift-off. Roll the dice, race up the mountain of stars, catch a rocket when you can and hold on tight when gravity drags you back down. Anyone can win.',
  galaxy: 'Family Games',
  solarSystem: 'Race Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 6,
  engineLimits: { min: 2, max: 8 },
  estimatedDuration: [10, 25],
  difficulty: 'easy',
  ageGuidance: '4+',
  mechanics: ['Roll and move', 'Race', 'Luck'],
  tags: ['family', 'party'],
  components: ['One numbered track', 'Dice', 'Rocket boosts', 'Black holes', 'Player tokens'],
  objective: 'Be the first explorer to reach the final space.',
  credits: 'Traditional game (snakes and ladders). Artwork and engine made for Planet Play.',
  rules: (c) => [
    { title: 'Goal', body: \`Be first to reach space \${c.boardLength}. Everyone starts off the board.\` },
    { title: 'On your turn', body: \`Roll \${c.dice === 1 ? 'the die' : 'both dice'} and move that many spaces.\${c.dice === 2 ? ' Within six spaces of home you roll a single die.' : ''}\${c.rollAgainOnSix ? ' A six on a single die earns another roll.' : ''}\` },
    { title: 'Special spaces', body: 'Land at the base of a rocket and fly up to its tip. Land on a black hole and gravity pulls you back down.' },
    { title: 'Finishing', body: c.finish === 'any' ? 'Any roll that reaches or passes the final space wins.' : c.finish === 'exact' ? 'You need the exact number to finish. Roll too much and you stay where you are.' : 'You need the exact number to finish. Roll too much and you bounce back by the extra spaces.' },
    ...(c.bump ? [{ title: 'Collisions', body: 'Finish your move on another player’s space and they go back to the start.' }] : []),
    { title: 'Joining late', body: 'New explorers can join at any time and begin from the start.' },
  ],
  defaultConfiguration: { boardLength: 100, finish: 'bounce', rockets: 8, hazards: 8, layoutSeed: 42, dice: 1, rollAgainOnSix: false, bump: false, customLinks: [] },
  configurationSchema: climbConfig,
  configurationFields: [
    { key: 'boardLength', type: 'choice', label: 'Board length', help: 'Number of spaces to climb.', options: BOARD_LENGTHS.map((v) => ({ value: v, label: \`\${v}\` })) },
    { key: 'finish', type: 'choice', label: 'Finishing', help: 'What happens when a roll goes past the last space.', options: [{ value: 'bounce', label: 'Exact, bounce back' }, { value: 'exact', label: 'Exact, or stay put' }, { value: 'any', label: 'Any roll finishes' }] },
    { key: 'rockets', type: 'integer', label: 'Rockets', help: 'Boosts that carry players up the board.', min: 0, max: 14 },
    { key: 'hazards', type: 'integer', label: 'Black holes', help: 'Gravitational hazards that pull players down.', min: 0, max: 14 },
    { key: 'layoutSeed', type: 'integer', label: 'Star map', help: 'Each number is a different arrangement of rockets and black holes.', min: 1, max: 9999 },
    { key: 'dice', type: 'choice', label: 'Dice', help: 'Two dice make a faster game.', options: [{ value: 1, label: 'One die' }, { value: 2, label: 'Two dice' }] },
    { key: 'rollAgainOnSix', type: 'boolean', label: 'Six rolls again', help: 'A six on a single die earns another turn.' },
    { key: 'bump', type: 'boolean', label: 'Collisions', help: 'Landing on a rival sends them back to the start.' },
  ],
  artwork: { planet: 'molten', landscape: 'peaks', primary: '#FF736E', secondary: '#FFB74A', accent: '#60E6B0', sky: '#3A1140', ground: '#7A2348' },
  template: { name: 'Race to the finish', blurb: 'Players roll dice along a track with boosts and setbacks.' },

  createInitialState({ players, config }) {
    const zero = () => Object.fromEntries(players.map((p) => [p.id, 0]))
    return {
      config, links: buildLinks(config), order: players.map((p) => p.id),
      names: Object.fromEntries(players.map((p) => [p.id, p.name])),
      positions: zero(), turn: 0, phase: 'roll', last: null, rolls: 0,
      rockets: zero(), hazards: zero(), winner: null, reason: '',
    }
  },
  getActivePlayers: (s) => (s.phase === 'roll' ? [s.order[s.turn]!] : []),
  getLegalActions: (s, id) => (s.phase === 'roll' && s.order[s.turn] === id ? [{ type: 'roll' }] : []),
  validateAction(s, id, action) {
    if (s.phase === 'done') return no('This game is over.')
    if (!s.order.includes(id)) return no('You are not playing in this game.')
    if (s.phase === 'moving') return no('Wait for the last move to finish.')
    if (s.order[s.turn] !== id) return no(\`It is \${s.names[s.order[s.turn]!]}'s turn.\`)
    return matchesLegal([{ type: 'roll' }], action) ? ok : no('All you can do now is roll the dice.')
  },
  applyAction(prev, playerId, _action, rng) {
    const s = structuredClone(prev)
    const { boardLength: end, finish } = s.config
    const from = s.positions[playerId]!
    const me = s.names[playerId]!
    const count = s.config.dice === 2 && end - from > 6 ? 2 : 1
    const dice = Array.from({ length: count }, () => randomInt(rng, 1, 6))
    const total = dice.reduce((a, b) => a + b, 0)
    let landed = from + total
    let bounced = false
    if (landed > end) {
      if (finish === 'any') landed = end
      else {
        bounced = true
        landed = finish === 'bounce' ? end - (landed - end) : from
      }
    }
    // A player who stayed put did not land anywhere new.
    const link = landed === from ? undefined : s.links.find((l) => l.from === landed)
    const to = link?.to ?? landed
    const via = link ? (link.to > link.from ? 'rocket' : 'hazard') : null
    const events: GameEvent[] = [{ kind: 'roll', playerId, text: \`\${me} rolled \${dice.join(' + ')}\` }]
    if (bounced) events.push({ kind: 'bounce', playerId, text: finish === 'bounce' ? \`\${me} overshot and bounced back to \${landed}\` : \`\${me} needs exactly \${end - from} to finish\` })
    if (via === 'rocket') { s.rockets[playerId]!++; events.push({ kind: 'rocket', playerId, text: \`\${me} caught a rocket from \${landed} to \${to}\` }) }
    if (via === 'hazard') { s.hazards[playerId]!++; events.push({ kind: 'hazard', playerId, text: \`\${me} fell into a black hole, from \${landed} to \${to}\` }) }
    s.positions[playerId] = to
    s.rolls++
    const bumped = s.config.bump && to !== from && to !== end ? s.order.filter((id) => id !== playerId && s.positions[id] === to) : []
    for (const id of bumped) {
      s.positions[id] = 0
      events.push({ kind: 'bump', playerId, text: \`\${me} knocked \${s.names[id]} back to the start\` })
    }
    s.last = { id: s.rolls, playerId, dice, from, landed, to, via, bounced, bumped }
    if (to === end) {
      s.winner = playerId
      s.reason = \`Reached space \${end} first\`
      s.phase = 'done'
      events.push({ kind: 'finish', playerId, text: \`\${me} reached space \${end}!\` })
    } else s.phase = 'moving'
    return { state: s, events }
  },
  getTimedStep: (s) => (s.phase === 'moving' ? { afterMs: s.last?.via ? 3000 : 2100, key: \`move-\${s.rolls}\` } : null),
  applyTimedStep(prev) {
    const s = structuredClone(prev)
    const again = s.config.rollAgainOnSix && s.last?.dice.length === 1 && s.last.dice[0] === 6 && s.order[s.turn] === s.last.playerId
    s.phase = 'roll'
    if (again) return { state: s, events: [{ kind: 'again', playerId: s.last!.playerId, text: \`\${s.names[s.last!.playerId]} rolls again\` }] }
    // If the roller left mid-animation, \`turn\` already points at the next player.
    if (s.order[s.turn] === s.last?.playerId) s.turn = (s.turn + 1) % s.order.length
    return { state: s, events: [] }
  },
  getPublicState: (s) => s,
  getPlayerState(s, id) {
    const at = s.positions[id] ?? 0
    return { position: at, toGo: s.config.boardLength - at, rockets: s.rockets[id] ?? 0, hazards: s.hazards[id] ?? 0 }
  },
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done' || !s.winner) return null
    const rankOf = (id: string) => (id === s.winner ? 1 : 1 + s.order.filter((o) => o === s.winner || s.positions[o]! > s.positions[id]!).length)
    return {
      outcome: 'win', winnerIds: [s.winner], reason: s.reason,
      ranking: s.order.map((playerId) => ({ playerId, rank: rankOf(playerId), score: s.positions[playerId]!, detail: \`space \${s.positions[playerId]}\` })).sort((a, b) => a.rank - b.rank),
      stats: [
        { label: 'Dice rolls', value: String(s.rolls) },
        { label: 'Rockets caught', value: String(Object.values(s.rockets).reduce((a, b) => a + b, 0)) },
        { label: 'Black holes', value: String(Object.values(s.hazards).reduce((a, b) => a + b, 0)) },
      ],
    }
  },
  serializeState: (s) => JSON.stringify(s),
  restoreState: (d) => JSON.parse(d) as ClimbState,
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    const seat = s.order.indexOf(id)
    if (seat < 0 || s.phase === 'done') return { state: s, events: [] }
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    s.order.splice(seat, 1)
    delete s.positions[id]
    if (s.order.length === 1) {
      s.phase = 'done'
      s.winner = s.order[0]!
      s.reason = 'Last explorer standing'
      return { state: s, events }
    }
    if (s.turn > seat) s.turn--
    s.turn %= s.order.length
    return { state: s, events }
  },
  addPlayer(prev, p) {
    const s = structuredClone(prev)
    s.order.push(p.id)
    s.names[p.id] = p.name
    s.positions[p.id] = s.rockets[p.id] = s.hazards[p.id] = 0
    return { state: s, events: [{ kind: 'joined', playerId: p.id, text: \`\${p.name} joined the climb (\${plural(s.order.length, 'player')})\` }] }
  },
}
`;export{e as default};