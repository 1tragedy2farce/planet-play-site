var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt } from '../../../shared/rng'
import { judge, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { berths, covers, fits, N, shipAt, SHIPS, shipOf, square, type Fleet, type ShipId } from './fleet'

export const config = z.strictObject({ salvo: z.boolean(), nameHits: z.boolean() })
export type Config = z.infer<typeof config>
export interface Shot { cell: number; hit: boolean }
export interface State extends Seats {
  config: Config
  seats: [string, string]
  /** Secret until the end. */
  fleets: Record<string, Fleet>
  ready: Record<string, boolean>
  /** Shots fired at this player's waters. */
  at: Record<string, Shot[]>
  sunk: Record<string, ShipId[]>
  turn: string
  /** Shots called so far in this salvo. */
  aim: number[]
  phase: 'place' | 'battle' | 'done'
  last: { playerId: string; text: string; cells: number[]; hits: number; n: number } | null
  winner: string | null
  walkover: boolean
}
export type Action =
  | { type: 'place'; ship: ShipId; cell: number; across: boolean } | { type: 'scatter' } | { type: 'clear' } | { type: 'ready' }
  | { type: 'fire'; cell: number } | { type: 'call'; cell: number } | { type: 'recall'; cell: number } | { type: 'salvo' }
export interface Public extends PanelInfo {
  config: Config; seats: [string, string]; ready: Record<string, boolean>; placed: Record<string, number>; at: Record<string, Shot[]>; sunk: Record<string, ShipId[]>
  turn: string; aim: number[]; shots: number; phase: State['phase']; last: State['last']; winner: string | null
  /** Ships everybody can see: sunk ones where hits are named, and all of them at the end. */
  shown: Record<string, Fleet>
}
export interface Private { fleet: Fleet }

const rival = (s: State, id: string) => s.seats.find((x) => x !== id)!
const open = (s: State, target: string) => Array.from({ length: N * N }, (_, c) => c).filter((c) => !s.at[target]!.some((x) => x.cell === c))
/** In a salvo you fire one shot for every ship you still have. */
export const shotsFor = (s: State, id: string) => (s.config.salvo ? Math.min(SHIPS.length - s.sunk[id]!.length, open(s, rival(s, id)).length) : 1)

export const engine: GameDefinition<State, Action, Config> = {
  id: 'broadside',
  version: '1.0.0',
  title: 'Broadside',
  tagline: 'Call your shot. Plays by the rules of Battleship.',
  description: 'Hide five ships on your phone, then take turns calling shots at waters you cannot see. The big chart keeps score of every splash and every hit.',
  galaxy: 'The Classics',
  solarSystem: 'Strategy Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 2,
  engineLimits: { min: 2, max: 2 },
  estimatedDuration: [15, 30],
  difficulty: 'easy',
  ageGuidance: '7+',
  mechanics: ['Hidden positions', 'Deduction', 'Grid'],
  tags: ['two-player', 'family'],
  components: ['Two 10 by 10 charts', 'Five ships each', 'Red and white pegs'],
  objective: 'Sink all five enemy ships before yours are sunk.',
  credits: 'Played to the rules of Battleship (1990). Chart room artwork made for Planet Play. Unofficial. Not connected with the publisher.',
  simultaneous: true,
  rules: (c) => [
    { title: 'Goal', body: 'Be first to sink all five of your opponent’s ships.' },
    { title: 'Your fleet', body: 'Carrier 5, Battleship 4, Cruiser 3, Submarine 3, Destroyer 2. Place each one across or down on your own ocean grid, never diagonally, over an edge or on top of another ship. Only your phone shows them. Once the battle starts they cannot move.' },
    ...(c.salvo ? [
      { title: 'Salvo', body: 'On your turn call a whole salvo: one shot for each ship you still have, five to begin with. Then fire, and all the results come back together. Every ship you lose costs you a shot.' },
    ] : [{ title: 'Calling a shot', body: 'On your turn call one square by its letter and number. Your opponent’s grid answers hit or miss, and your turn is over.' }]),
    { title: 'Hits and misses', body: \`A red peg marks a hit and a white peg a miss.\${c.nameHits ? ' You are told which ship was hit.' : ' You are not told which ship was hit.'}\` },
    { title: 'Sinking', body: 'A ship is sunk when every one of its squares is hit. Its name is always announced.' },
    { title: 'Winning', body: 'Sink the whole fleet to win.' },
  ],
  defaultConfiguration: { salvo: false, nameHits: true },
  configurationSchema: config,
  configurationFields: [
    { key: 'salvo', type: 'boolean', label: 'Salvo', help: 'Fire one shot for every ship you still have, all at once.' },
    { key: 'nameHits', type: 'boolean', label: 'Name the ship that is hit', help: 'Turn this off for a harder game.' },
  ],
  artwork: { skin: 'broadside', planet: 'banded', landscape: 'mesas', primary: '#D9A54A', secondary: '#C2452D', accent: '#F1E4C3', sky: '#0E2430', ground: '#27505C' },

  createInitialState: ({ players, config }) => {
    const seats = seatsOf(players)
    const each = <T,>(make: () => T) => Object.fromEntries(seats.order.map((id) => [id, make()]))
    return { ...seats, config, seats: [players[0]!.id, players[1]!.id], fleets: each(() => ({})), ready: each(() => false), at: each(() => []), sunk: each(() => []), turn: players[0]!.id, aim: [], phase: 'place', last: null, winner: null, walkover: false }
  },
  getActivePlayers: (s) => (s.phase === 'place' ? s.order.filter((id) => !s.ready[id]) : s.phase === 'battle' ? [s.turn] : []),
  getLegalActions(s, id) {
    if (s.phase === 'place' && s.order.includes(id) && !s.ready[id]) {
      const next = SHIPS.find((x) => !s.fleets[id]![x.id])
      return [{ type: 'scatter' }, ...(Object.keys(s.fleets[id]!).length ? [{ type: 'clear' } as const] : []), ...(next ? berths(s.fleets[id]!, next.id).map((b): Action => ({ type: 'place', ship: next.id, ...b })) : [{ type: 'ready' } as const])]
    }
    if (s.phase !== 'battle' || s.turn !== id) return []
    const free = open(s, rival(s, id))
    if (!s.config.salvo) return free.map((cell) => ({ type: 'fire', cell }))
    const full = s.aim.length >= shotsFor(s, id)
    return [...s.aim.map((cell): Action => ({ type: 'recall', cell })), ...(full ? [{ type: 'salvo' } as const] : free.filter((c) => !s.aim.includes(c)).map((cell): Action => ({ type: 'call', cell })))]
  },
  validateAction(s, id, action) {
    // Any ship may be moved until its owner is ready. The list only offers the next one to place.
    const p = z.strictObject({ type: z.literal('place'), ship: z.enum(SHIPS.map((x) => x.id) as [ShipId, ...ShipId[]]), cell: z.number().int(), across: z.boolean() }).safeParse(action)
    if (p.success && s.phase === 'place' && s.order.includes(id) && !s.ready[id] && fits(s.fleets[id]!, p.data.ship, p.data)) return { ok: true }
    return judge(this, s, id, action, (a) => a.type === 'place' ? 'That ship does not fit there.' : a.type === 'ready' ? 'Place all five ships first.' : a.type === 'salvo' ? \`Call \${plural(shotsFor(s, id), 'shot')} first.\`
      : a.type === 'call' && s.config.salvo && s.aim.length >= shotsFor(s, id) ? 'You have called every shot you have.' : a.type === 'fire' || a.type === 'call' ? 'You have already fired there.' : 'That is not a move in this game.')
  },
  applyAction(prev, id, action, rng) {
    const s = structuredClone(prev)
    const me = s.names[id]!
    const fleet = s.fleets[id]!
    switch (action.type) {
      case 'place': fleet[action.ship] = { cell: action.cell, across: action.across }; return { state: s, events: [] }
      case 'clear': s.fleets[id] = {}; return { state: s, events: [] }
      case 'scatter': {
        const f: Fleet = {}
        for (const ship of SHIPS) { const all = berths(f, ship.id); f[ship.id] = all[randomInt(rng, 0, all.length - 1)]! }
        s.fleets[id] = f
        return { state: s, events: [] }
      }
      case 'ready': {
        s.ready[id] = true
        const events: GameEvent[] = [{ kind: 'place', playerId: id, text: \`\${me}’s fleet is in position\` }]
        if (s.order.every((x) => s.ready[x])) { s.phase = 'battle'; events.push({ kind: 'start', text: \`\${s.names[s.turn]} fires first\` }) }
        return { state: s, events }
      }
      case 'call': s.aim.push(action.cell); return { state: s, events: [{ kind: 'peek', playerId: id, text: \`\${me} calls \${square(action.cell)}\` }] }
      case 'recall': s.aim = s.aim.filter((c) => c !== action.cell); return { state: s, events: [] }
    }
    const foe = rival(s, id)
    const cells = action.type === 'fire' ? [action.cell] : s.aim
    const enemy = s.fleets[foe]!
    const struck: ShipId[] = []
    for (const cell of cells) {
      const ship = shipAt(enemy, cell)
      if (ship) struck.push(ship)
      s.at[foe]!.push({ cell, hit: !!ship })
    }
    const down = SHIPS.filter((x) => !s.sunk[foe]!.includes(x.id) && covers(x.size, enemy[x.id]!)!.every((c) => s.at[foe]!.some((h) => h.cell === c)))
    s.sunk[foe]!.push(...down.map((d) => d.id))
    const named = [...new Set(struck)].map((x) => shipOf(x).name)
    const text = \`\${me} fired at \${cells.map(square).join(', ')}. \${!struck.length ? (cells.length > 1 ? 'All missed.' : 'Miss.') : \`\${cells.length > 1 ? plural(struck.length, 'hit') : 'Hit'}\${s.config.nameHits ? \`, \${named.join(' and ')}\` : ''}.\`}\${down.map((d) => \` \${d.name} sunk!\`).join('')}\`
    s.last = { playerId: id, text, cells, hits: struck.length, n: (s.last?.n ?? 0) + 1 }
    s.aim = []
    const events: GameEvent[] = [{ kind: struck.length ? 'capture' : 'miss', playerId: id, text }]
    if (s.sunk[foe]!.length === SHIPS.length) { s.phase = 'done'; s.winner = id }
    else s.turn = foe
    return { state: s, events }
  },
  getPublicState(s): Public {
    const shown = (id: string): Fleet => s.phase === 'done' ? s.fleets[id]! : s.config.nameHits ? Object.fromEntries(s.sunk[id]!.map((x) => [x, s.fleets[id]![x]])) : {}
    return {
      config: s.config, order: s.order, seats: s.seats, ready: s.ready, placed: Object.fromEntries(s.seats.map((id) => [id, Object.keys(s.fleets[id]!).length])), at: s.at, sunk: s.sunk, turn: s.turn, aim: s.aim,
      shots: s.phase === 'battle' ? shotsFor(s, s.turn) : 0, phase: s.phase, last: s.last, winner: s.winner, shown: Object.fromEntries(s.seats.map((id) => [id, shown(id)])),
      tally: Object.fromEntries(s.order.map((id) => [id, s.phase === 'place' ? (s.ready[id] ? 'Ready' : 'Placing') : \`\${SHIPS.length - s.sunk[id]!.length} afloat\`])),
    }
  },
  getPlayerState: (s, id): Private => ({ fleet: s.fleets[id] ?? {} }),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const sank = (id: string) => s.sunk[rival(s, id)]!.length
    const shots = s.seats.flatMap((id) => s.at[id]!)
    const won = s.at[rival(s, s.winner!)]!
    return {
      outcome: 'win', winnerIds: [s.winner!], reason: s.walkover ? 'The other player left' : \`Sank the whole fleet with \${plural(won.length, 'shot')}\`,
      ranking: rankBy(s.order, sank, (id) => \`\${plural(sank(id), 'ship')} sunk\`, [s.winner!]),
      stats: [{ label: 'Shots fired', value: String(shots.length) }, { label: 'Hits', value: String(shots.filter((x) => x.hit).length) }, { label: 'Winner’s accuracy', value: won.length ? \`\${Math.round((won.filter((x) => x.hit).length / won.length) * 100)}%\` : 'None fired' }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (!s.order.includes(id) || s.phase === 'done') return { state: s, events: [] }
    s.order = s.order.filter((x) => x !== id)
    Object.assign(s, { phase: 'done', winner: s.order[0]!, walkover: true })
    return { state: s, events: [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }] }
  },
}
`;export{e as default};