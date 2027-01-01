var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle } from '../../../shared/rng'
import { judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { ALL, GODS, SIMPLE, type God } from './gods'

export const config = z.strictObject({ gods: z.enum(['off', 'simple', 'all']), choice: z.enum(['dealt', 'challenger']) })
export type Config = z.infer<typeof config>
export const N = 5
export const CELLS = N * N
/** The space next door in each of the eight directions, clockwise from up, or null. */
export const step = (c: number, d: number): number | null => { const x = (c % N) + [0, 1, 1, 1, 0, -1, -1, -1][d]!, y = Math.floor(c / N) + [-1, -1, 0, 1, 1, 1, 0, -1][d]!; return x < 0 || y < 0 || x >= N || y >= N ? null : y * N + x }
const D8 = [0, 1, 2, 3, 4, 5, 6, 7]
export const NEAR: number[][] = Array.from({ length: CELLS }, (_, c) => D8.flatMap((d) => step(c, d) ?? []))
export const edge = (c: number) => NEAR[c]!.length < 8
const toward = (a: number, b: number) => D8.find((d) => step(a, d) === b)!
/** \`level\` counts blocks, 0 to 3. */
export interface Tower { level: number; dome: boolean }
/** Workers of a side that is out. Everybody else keeps their number. */
export const GONE = -1
export interface Worker { team: number; at: number }
export interface State extends Seats {
  config: Config
  /** Which side a player is on. Only four players share sides, two and two. */
  team: Record<string, number>
  towers: Tower[]
  workers: Worker[]
  gods: Record<string, God>
  /** God Powers on offer, and who chose them. */
  offer: God[]
  challenger: string | null
  phase: 'offer' | 'choose' | 'starter' | 'place' | 'play' | 'done'
  turn: string
  /** What has happened in this turn. */
  now: Now
  /** Players of Athena who moved up on their last turn. */
  rose: string[]
  out: string[]
  last: { playerId: string; type: 'place' | 'move' | 'build' | 'force' | 'raze'; from?: number; to: number; worker?: number; n: number } | null
  winner: number | null
  reason: string
  turns: number
}
export interface Now { worker: number | null; start: number; moves: number; from: number; up: boolean; early: boolean; built: number[]; extra: number; forced: boolean; stage: 'move' | 'again' | 'build' | 'more' }
export type Action =
  | { type: 'offer'; god: God } | { type: 'choose'; god: God } | { type: 'starter'; id: string } | { type: 'place'; at: number }
  | { type: 'move'; worker: number; to: number } | { type: 'build'; worker: number; at: number; dome: boolean } | { type: 'force'; worker: number; victim: number } | { type: 'raze'; at: number } | { type: 'end' }
export interface Public extends PanelInfo { config: Config; team: State['team']; towers: Tower[]; workers: Worker[]; gods: State['gods']; offer: God[]; need: number; challenger: string | null; phase: State['phase']; turn: string; now: Now; rose: string[]; out: string[]; last: State['last']; winner: number | null; turns: number }

const fresh = (): Now => ({ worker: null, start: -1, moves: 0, from: -1, up: false, early: false, built: [], extra: 0, forced: false, stage: 'move' })
export const complete = (t: Tower) => t.level === 3 && t.dome
const workerAt = (s: State, c: number) => s.workers.findIndex((w) => w.at === c)
const free = (s: State, c: number) => !s.towers[c]!.dome && workerAt(s, c) < 0
const live = (s: State) => s.order.filter((id) => !s.out.includes(id))
/** Gods of the other sides that are still in the game. */
const foes = (s: State, id: string, god: God) => live(s).filter((o) => s.team[o] !== s.team[id] && s.gods[o] === god)
const mine = (s: State, id: string) => s.workers.flatMap((w, i) => (w.team === s.team[id] && w.at >= 0 ? [i] : []))

/** Where a Worker may go in one move, before asking whether it can still build. */
function hops(s: State, id: string, w: number): { to: number; push?: number }[] {
  const god = s.gods[id], at = s.workers[w]!.at, level = s.towers[at]!.level
  const cannotRise = foes(s, id, 'athena').some((o) => s.rose.includes(o)) || (god === 'prometheus' && s.now.early)
  // Hypnus looks at the start of the turn, so a Worker that has just moved up may move again. Hermes only ever moves on the level.
  if ((!s.now.moves || god === 'hermes') && foes(s, id, 'hypnus').length) { const team = mine(s, id).map((i) => s.towers[s.workers[i]!.at]!.level); if (level === Math.max(...team) && team.filter((l) => l === level).length === 1 && team.length > 1) return [] }
  return NEAR[at]!.flatMap((to): { to: number; push?: number }[] => {
    const up = s.towers[to]!.level - level
    if (s.towers[to]!.dome || up > 1 || (up > 0 && cannotRise)) return []
    const other = workerAt(s, to)
    if (other < 0) return [{ to }]
    if (s.workers[other]!.team === s.team[id]) return []
    if (god === 'apollo') return [{ to, push: at }]
    if (god === 'minotaur') { const back = step(to, toward(at, to)); return back !== null && free(s, back) ? [{ to, push: back }] : [] }
    return []
  })
}
/** Does this move win at once? */
function wins(s: State, id: string, from: number, to: number): boolean {
  const a = s.towers[from]!.level, b = s.towers[to]!.level
  if (edge(to) && foes(s, id, 'hera').length) return false
  return (b === 3 && a < 3) || (s.gods[id] === 'pan' && a - b >= 2)
}
/** Where a Worker may build. */
function sites(s: State, id: string, w: number): { at: number; dome: boolean }[] {
  const god = s.gods[id], here = s.workers[w]!.at
  const hungry = foes(s, id, 'limus').flatMap((o) => mine(s, o).flatMap((i) => NEAR[s.workers[i]!.at]!))
  const out = NEAR[here]!.filter((c) => free(s, c)).flatMap((at) => { const top = s.towers[at]!.level === 3; return [{ at, dome: top }, ...(god === 'atlas' && !top ? [{ at, dome: true }] : [])] })
  if (god === 'zeus' && s.towers[here]!.level < 3) out.push({ at: here, dome: false })
  return out.filter((b) => !hungry.includes(b.at) || (b.dome && s.towers[b.at]!.level === 3))
}
/** The board after a move, for looking ahead. */
function moved(s: State, w: number, hop: { to: number; push?: number }): State {
  const t: State = { ...s, workers: s.workers.map((x) => ({ ...x })), now: { ...s.now, moves: s.now.moves + 1 } }
  if (hop.push !== undefined) t.workers[workerAt(t, hop.to)]!.at = hop.push
  t.workers[w]!.at = hop.to
  return t
}
/** Moves that win, or that leave a building site. Persephone may insist on going up. */
function goodHops(s: State, id: string, only: number[]): { worker: number; to: number; push?: number }[] {
  const all = only.flatMap((worker) => hops(s, id, worker).map((h) => ({ worker, ...h })))
  const good = all.filter((h) => { const from = s.workers[h.worker]!.at; if (wins(s, id, from, h.to)) return true; const t = moved(s, h.worker, h); return sites(t, id, h.worker).length > 0 || ((s.gods[id] === 'artemis' || s.gods[id] === 'triton') && hops(t, id, h.worker).length > 0) })
  if (!s.now.up && foes(s, id, 'persephone').length) { const rising = good.filter((h) => s.towers[h.to]!.level > s.towers[s.workers[h.worker]!.at]!.level); if (rising.length) return rising }
  return good
}
const mustRise = (s: State, id: string) => !s.now.up && foes(s, id, 'persephone').length > 0
/** All that a player may do now. */
function options(s: State, id: string): Action[] {
  const n = s.now, god = s.gods[id]
  const own = mine(s, id)
  const move = (l: { worker: number; to: number }[]): Action[] => l.map(({ worker, to }) => ({ type: 'move', worker, to }))
  const build = (w: number, ok: (b: { at: number; dome: boolean }) => boolean = () => true): Action[] => sites(s, id, w).filter(ok).map((b) => ({ type: 'build', worker: w, ...b }))
  if (n.stage === 'move') {
    // Hermes: any number of moves on the same level, with both Workers.
    if (god === 'hermes') {
      const level = (c: number) => s.towers[c]!.level
      const all = goodHops(s, id, own)
      const flat = n.moves ? all.filter((h) => level(h.to) === level(s.workers[h.worker]!.at)) : all
      const rising = mustRise(s, id) && all.some((h) => level(h.to) > level(s.workers[h.worker]!.at))
      return [...move(flat), ...(rising ? [] : own.flatMap((w) => build(w)))]
    }
    const go = move(goodHops(s, id, n.worker === null ? own : [n.worker]))
    if (god === 'charon' && !n.forced) for (const w of own) for (const c of NEAR[s.workers[w]!.at]!) { const v = workerAt(s, c); const to = step(s.workers[w]!.at, (toward(s.workers[w]!.at, c) + 4) % 8); if (v >= 0 && s.workers[v]!.team !== s.team[id] && to !== null && free(s, to)) { const t = { ...moved(s, v, { to }), now: { ...n, forced: true, worker: w } }; if (goodHops(t, id, [w]).length) go.push({ type: 'force', worker: w, victim: v }) } }
    if (god === 'prometheus' && !n.early && !mustRise(s, id)) for (const w of own) for (const b of sites(s, id, w)) { const t: State = { ...s, towers: s.towers.map((x, i) => (i === b.at ? { level: b.dome ? x.level : x.level + 1, dome: b.dome } : x)), now: { ...n, early: true, worker: w } }; if (goodHops(t, id, [w]).length) go.push({ type: 'build', worker: w, ...b }) }
    return go
  }
  const w = n.worker!
  if (n.stage === 'again') return [...move(goodHops(s, id, [w]).filter((h) => god !== 'artemis' || h.to !== n.start)), ...(mustRise(s, id) && goodHops(s, id, [w]).some((h) => s.towers[h.to]!.level > s.towers[s.workers[w]!.at]!.level) ? [] : build(w))]
  if (n.stage === 'build') return build(w)
  const first = n.built[0]!
  const still = own.find((x) => x !== w)
  const more: Action[] = god === 'demeter' ? build(w, (b) => b.at !== first) : god === 'hestia' ? build(w, (b) => !edge(b.at)) : god === 'hephaestus' ? build(w, (b) => b.at === first && !b.dome)
    : god === 'poseidon' && still !== undefined && s.towers[s.workers[still]!.at]!.level === 0 && n.extra < 3 ? build(still)
      : god === 'ares' && still !== undefined && !n.extra ? NEAR[s.workers[still]!.at]!.filter((c) => free(s, c) && s.towers[c]!.level > 0).map((at) => ({ type: 'raze', at })) : []
  return more.length ? [...more, { type: 'end' }] : []
}
type Say = (kind: string, text: string, id?: string) => void
const sideName = (s: State, team: number) => s.order.filter((id) => s.team[id] === team).map((id) => s.names[id]).join(' and ')
function win(s: State, team: number, reason: string, say: Say) { s.phase = 'done'; s.winner = team; s.reason = reason; say('win', reason, s.order.find((id) => s.team[id] === team)) }
/** A player who can neither move nor build is out, with the whole side. */
function begin(s: State, say: Say) { s.now = fresh(); check(s, say) }
function check(s: State, say: Say) {
  while (s.phase === 'play' && !options(s, s.turn).length) {
    const team = s.team[s.turn]!
    say('miss', \`\${s.names[s.turn]} cannot move and build\`, s.turn)
    const next = nextAfter(s.order, s.turn, (id) => !s.out.includes(id) && s.team[id] !== team)
    const who = sideName(s, team)
    drop(s, team)
    const teams = [...new Set(live(s).map((id) => s.team[id]!))]
    if (teams.length === 1) return win(s, teams[0]!, \`\${who} could not move and build\`, say)
    s.turn = next
    s.now = fresh()
  }
}
function drop(s: State, team: number) { s.out.push(...s.order.filter((id) => s.team[id] === team && !s.out.includes(id))); for (const w of s.workers) if (w.team === team) w.at = GONE; s.rose = s.rose.filter((id) => s.team[id] !== team) }
function endTurn(s: State, say: Say) {
  s.rose = s.rose.filter((id) => id !== s.turn)
  if (s.now.up && s.gods[s.turn] === 'athena') s.rose.push(s.turn)
  s.turn = nextAfter(s.order, s.turn, (id) => !s.out.includes(id))
  s.turns++
  begin(s, say)
}
/** Chronus wins on anybody's turn, as soon as the fifth tower is complete. */
function towers(s: State, say: Say) { const id = live(s).find((o) => s.gods[o] === 'chronus'); if (id && s.towers.filter(complete).length >= 5) win(s, s.team[id]!, 'Five Complete Towers for Chronus', say) }
const put = (s: State, at: number, dome: boolean) => { const t = s.towers[at]!; if (dome) t.dome = true; else t.level++ }
const powers = (c: Config, n: number) => (c.gods === 'off' && n === 2 ? null : c.gods === 'all' ? ALL : SIMPLE)
/** The side that places Workers next, or the first turn. */
function goPlace(s: State, starter: string, say: Say) {
  s.phase = 'place'
  s.turn = starter
  say('round', \`\${s.names[starter]} places Workers first\`, starter)
}

export const engine: GameDefinition<State, Action, Config> = {
  id: 'temple-terrace',
  version: '1.0.0',
  title: 'Temple Terrace',
  tagline: 'Build it up, then climb it first. Plays by the rules of Santorini.',
  description: 'Two Workers, one small island and towers that grow with every turn. Step up to the third level before the others put a dome on it. Later the gods lend a hand, each in their own way.',
  galaxy: 'The Classics',
  solarSystem: 'Modern Classics',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 4,
  engineLimits: { min: 2, max: 4 },
  estimatedDuration: [10, 20],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Strategy', 'Building', 'Special powers'],
  tags: ['two-player', 'quick to learn', 'teams'],
  components: ['Island of 25 spaces', '6 Workers', 'Blocks and domes', '21 God Powers'],
  objective: 'Move one of your Workers up to the third level.',
  credits: 'Original edition with its own art and wording. Plays by the rules of Santorini. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: 'You win at once when one of your Workers moves up to level 3 on your turn.' },
    { title: 'Setup', body: 'The Start Player puts two Workers on free spaces, then the others do the same.' },
    { title: 'Your turn', body: 'Choose one of your Workers. It moves, and then it builds. Both have to happen: a player who cannot do that loses.' },
    { title: 'Move', body: 'Go to one of the eight neighboring spaces. You may go up one level at most, or down as far as you like. The space must be free, without a Worker or a dome.' },
    { title: 'Build', body: 'Add a block to a free space next to the Worker that moved. On top of the third block goes a dome, and that makes a Complete Tower. Nobody can stand on a dome.' },
    { title: 'God Powers', body: \`\${c.gods === 'off' ? 'Two players play without them. With three or four, everybody gets one.' : 'Everybody gets one God Power, which changes the rules for them.'} A Worker that is forced somewhere has not moved, so it cannot win like that.\${c.choice === 'challenger' ? ' One player, the Challenger, picks as many as there are players. The others choose first, and the Challenger gets the last one and names the Start Player.' : ''}\` },
    { title: 'Three players', body: 'Everybody has two Workers. If you lose, your Workers leave the board and the others play on.' },
    { title: 'Four players', body: 'Two teams, sitting opposite, share two Workers and take turns with them. Everybody has a God Power of their own, and cannot use their teammate’s. If one of a team wins or loses, both do.' },
  ],
  defaultConfiguration: { gods: 'off', choice: 'dealt' },
  configurationSchema: config,
  configurationFields: [
    { key: 'gods', type: 'choice', label: 'God Powers', help: 'With three or four players there are always God Powers.', options: [{ value: 'off', label: 'None for two players' }, { value: 'simple', label: 'The ten Simple Gods' }, { value: 'all', label: 'Simple and Advanced Gods' }] },
    { key: 'choice', type: 'choice', label: 'Who gets which god', help: 'The Challenger is how the original does it.', options: [{ value: 'dealt', label: 'Dealt by chance' }, { value: 'challenger', label: 'Chosen by a Challenger' }] },
  ],
  artwork: { skin: 'temple-terrace', planet: 'cratered', landscape: 'mesas', primary: '#C75B2A', secondary: '#1F1A17', accent: '#F2DDB8', sky: '#E3A869', ground: '#4B2314' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const n = seats.order.length
    const list = powers(config, n)
    const lead = seats.order[randomInt(rng, 0, n - 1)]!
    const s: State = { ...seats, config, team: Object.fromEntries(seats.order.map((id, i) => [id, n === 4 ? i % 2 : i])), towers: Array.from({ length: CELLS }, () => ({ level: 0, dome: false })), workers: [], gods: {}, offer: [], challenger: null, phase: 'place', turn: lead, now: fresh(), rose: [], out: [], last: null, winner: null, reason: '', turns: 0 }
    if (list && config.choice === 'dealt') shuffle(rng, list).slice(0, n).forEach((g, i) => { s.gods[seats.order[i]!] = g })
    if (list && config.choice === 'challenger') { s.phase = 'offer'; s.challenger = lead }
    return s
  },
  getActivePlayers: (s) => (s.phase === 'done' ? [] : [s.turn]),
  getLegalActions(s, id) {
    if (s.phase === 'done' || s.turn !== id) return []
    switch (s.phase) {
      case 'offer': return powers(s.config, s.order.length)!.filter((g) => !s.offer.includes(g)).map((god) => ({ type: 'offer', god }))
      case 'choose': return s.offer.map((god) => ({ type: 'choose', god }))
      case 'starter': return s.order.map((o) => ({ type: 'starter', id: o }))
      case 'place': return Array.from({ length: CELLS }, (_, at) => at).filter((at) => workerAt(s, at) < 0).map((at) => ({ type: 'place', at }))
      default: return options(s, id)
    }
  },
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => {
      if (s.phase !== 'play') return s.phase === 'place' ? 'Choose a free space for your Worker.' : 'That choice is not open now.'
      if (a.type === 'end') return s.now.stage === 'more' ? 'Your turn is not over yet.' : 'You have to move and then build.'
      if (a.type === 'move') return s.now.stage === 'build' || s.now.stage === 'more' ? 'You have moved already. Now build.' : 'Your Worker cannot go there.'
      return s.now.stage === 'move' ? 'Move first, then build.' : 'You cannot build there.'
    })
  },
  applyAction(prev, id, a) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const say: Say = (kind, text, who) => events.push({ kind, text, ...(who ? { playerId: who } : {}) })
    const name = s.names[id]!, god = s.gods[id]
    const mark = (last: Omit<NonNullable<State['last']>, 'playerId' | 'n'>) => { s.last = { playerId: id, ...last, n: (s.last?.n ?? 0) + 1 } }
    if (a.type === 'offer') {
      s.offer.push(a.god)
      say('flip', \`\${name} offers \${GODS[a.god].name}\`, id)
      if (s.offer.length === s.order.length) { s.phase = 'choose'; s.turn = nextAfter(s.order, id) }
      return { state: s, events }
    }
    if (a.type === 'choose') {
      s.gods[id] = a.god
      s.offer = s.offer.filter((g) => g !== a.god)
      say('claim', \`\${name} plays with \${GODS[a.god].name}\`, id)
      s.turn = nextAfter(s.order, id)
      if (s.offer.length === 1) { s.gods[s.challenger!] = s.offer[0]!; s.offer = []; s.phase = 'starter'; s.turn = s.challenger! }
      return { state: s, events }
    }
    if (a.type === 'starter') { goPlace(s, a.id, say); return { state: s, events } }
    if (a.type === 'place') {
      s.workers.push({ team: s.team[id]!, at: a.at })
      mark({ type: 'place', to: a.at, worker: s.workers.length - 1 })
      say('place', \`\${name} places a Worker\`, id)
      if (mine(s, id).length === 2) {
        s.turn = nextAfter(s.order, id)
        // In teams the first player of each side places, and then the second player of the first side begins.
        if (mine(s, s.turn).length === 2) { s.phase = 'play'; begin(s, say) }
      }
      return { state: s, events }
    }
    const n = s.now
    if (a.type === 'end') { endTurn(s, say); return { state: s, events } }
    if (a.type === 'force') {
      const from = s.workers[a.victim]!.at, at = s.workers[a.worker]!.at
      s.workers[a.victim]!.at = step(at, (toward(at, from) + 4) % 8)!
      n.forced = true
      n.worker = a.worker
      mark({ type: 'force', from, to: s.workers[a.victim]!.at, worker: a.victim })
      say('miss', \`\${name} ferries a Worker across\`, id)
      check(s, say)
      return { state: s, events }
    }
    if (a.type === 'raze') {
      s.towers[a.at]!.level--
      n.extra++
      mark({ type: 'raze', to: a.at })
      say('hit', \`\${name} takes a block away\`, id)
      endTurn(s, say)
      return { state: s, events }
    }
    if (a.type === 'move') {
      const w = s.workers[a.worker]!, from = w.at
      const hop = hops(s, id, a.worker).find((h) => h.to === a.to)!
      const won = wins(s, id, from, a.to)
      const rise = s.towers[a.to]!.level - s.towers[from]!.level
      if (hop.push !== undefined) { const v = workerAt(s, a.to); s.workers[v]!.at = hop.push; say('hit', \`\${name} pushes a Worker aside\`, id) }
      w.at = a.to
      if (n.start < 0 || n.worker !== a.worker) n.start = from
      n.from = from
      n.worker = a.worker
      n.moves++
      if (rise > 0) n.up = true
      mark({ type: 'move', from, to: a.to, worker: a.worker })
      say('move', rise > 0 ? \`\${name} climbs to level \${s.towers[a.to]!.level}\` : rise < 0 ? \`\${name} steps down\` : \`\${name} moves\`, id)
      if (won) { win(s, s.team[id]!, s.towers[a.to]!.level === 3 ? \`\${name} stands on level 3\` : \`\${name} jumps down for Pan\`, say); return { state: s, events } }
      n.stage = god === 'artemis' && n.moves === 1 ? 'again' : god === 'triton' && edge(a.to) ? 'again' : god === 'hermes' && rise === 0 ? 'move' : 'build'
      check(s, say)
      return { state: s, events }
    }
    const early = n.stage === 'move' && god === 'prometheus'
    put(s, a.at, a.dome)
    n.worker ??= a.worker
    if (god === 'hermes') n.worker = a.worker
    mark({ type: 'build', to: a.at })
    say('place', a.dome ? (s.towers[a.at]!.level === 3 ? \`\${name} completes a tower\` : \`\${name} builds a dome on level \${s.towers[a.at]!.level}\`) : \`\${name} builds level \${s.towers[a.at]!.level}\`, id)
    towers(s, say)
    if ((s.phase as string) === 'done') return { state: s, events }
    if (early) { n.early = true; check(s, say); return { state: s, events } }
    if (n.stage === 'more') { n.extra++; if (god === 'poseidon' && options(s, id).length) return { state: s, events }; endTurn(s, say); return { state: s, events } }
    n.built.push(a.at)
    n.stage = 'more'
    if (!options(s, id).length) endTurn(s, say)
    return { state: s, events }
  },
  getPublicState: (s): Public => {
    const best = Math.max(0, ...s.workers.map((w) => s.towers[w.at]?.level ?? 0))
    return {
      config: s.config, order: s.order, team: s.team, towers: s.towers, workers: s.workers, gods: s.gods, offer: s.offer, need: s.order.length, challenger: s.challenger, phase: s.phase, turn: s.turn, now: s.now, rose: s.rose, out: s.out, last: s.last, winner: s.winner, turns: s.turns,
      tally: Object.fromEntries(s.order.map((id) => [id, s.out.includes(id) ? 'Out' : s.gods[id] ? GODS[s.gods[id]!].name : \`Level \${Math.max(0, ...mine(s, id).map((i) => s.towers[s.workers[i]!.at]!.level))}\`])), progress: { label: 'Highest Worker', text: \`Level \${best} of 3\`, value: best / 3 },
    }
  },
  getPlayerState: () => ({}),
  getGameResult(s): GameResult | null {
    if (s.phase !== 'done') return null
    const winners = s.order.filter((id) => s.team[id] === s.winner)
    const height = (id: string) => Math.max(0, ...mine(s, id).map((i) => s.towers[s.workers[i]!.at]!.level))
    return {
      outcome: 'win', winnerIds: winners, reason: s.reason, ...(winners.length > 1 ? { headline: \`\${sideName(s, s.winner!)} win!\` } : {}),
      ranking: rankBy(s.order, height, (id) => \`\${s.gods[id] ? \`\${GODS[s.gods[id]!].name}, \` : ''}\${s.out.includes(id) ? 'out' : \`level \${height(id)}\`}\`, winners),
      stats: [{ label: 'Turns', value: String(s.turns + 1) }, { label: 'Blocks', value: String(s.towers.reduce((n, t) => n + t.level, 0)) }, { label: 'Complete Towers', value: plural(s.towers.filter(complete).length, 'tower') }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (s.phase === 'done' || !s.order.includes(id)) return { state: s, events: [] }
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    const say: Say = (kind, text, who) => events.push({ kind, text, ...(who ? { playerId: who } : {}) })
    const next = nextAfter(s.order, id, (x) => !s.out.includes(x))
    const team = s.team[id]!
    const mate = s.order.some((x) => x !== id && s.team[x] === team)
    s.order = s.order.filter((x) => x !== id)
    s.rose = s.rose.filter((x) => x !== id)
    s.out = s.out.filter((x) => x !== id)
    if (s.last?.playerId === id) s.last = null
    if (!mate) drop(s, team)
    delete s.gods[id]
    const teams = [...new Set(live(s).map((x) => s.team[x]!))]
    if (teams.length === 1) { win(s, teams[0]!, 'The others left', say); return { state: s, events } }
    if (s.phase === 'offer' || s.phase === 'choose' || s.phase === 'starter') {
      // The choosing starts over with the players who are left.
      s.gods = {}; s.offer = []; s.phase = 'offer'; s.challenger = s.order[0]!; s.turn = s.order[0]!
    } else if (s.turn === id) { s.turn = next; if (s.phase === 'play') begin(s, say) }
    if (s.phase === 'place' && live(s).every((x) => mine(s, x).length === 2)) { s.phase = 'play'; begin(s, say) } else if (s.phase === 'place' && mine(s, s.turn).length === 2) s.turn = nextAfter(s.order, s.turn, (x) => mine(s, x).length < 2)
    return { state: s, events }
  },
}
`;export{e as default};