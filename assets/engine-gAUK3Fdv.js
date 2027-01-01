var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle, type Rng } from '../../../shared/rng'
import { judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { POWER, POWERS, RACE, RACES, type Power, type Race } from './beasts'
import { LANDS, type Region } from './lands'

export const config = z.strictObject({ short: z.boolean() })
export type Config = z.infer<typeof config>
export interface Plot {
  /** Nobody, the Lost Tribe, or a player. */
  owner: string | null
  race: Race | 'tribe' | null
  n: number
  /** Tokens In Decline. */
  old: boolean
  den: boolean; fort: boolean; camps: number; burrow: boolean; dragon: boolean; hero: boolean
}
export interface Combo { race: Race; power: Power; coins: number }
export interface Side {
  race: Race | null
  power: Power | null
  /** Tokens in hand, and Encampments and Heroes off the land. */
  hand: number
  camps: number
  heroes: number
  burrows: number
  /** The four Geese that only attack. */
  aside: number
  /** Snails In Decline that were driven out. */
  oldHand: number
  declined: { race: Race; power: Power }[]
  fresh: boolean
  coins: number
}
export type March = 'active' | 'old'
export interface State extends Seats {
  config: Config
  land: number
  rounds: number
  round: number
  plots: Plot[]
  sides: Record<string, Side>
  tray: Record<Race, number>
  combos: Combo[]
  races: Race[]
  powers: Power[]
  usedPowers: Power[]
  first: string
  turn: string
  phase: 'start' | 'pick' | 'conquer' | 'deploy' | 'stout' | 'retreat' | 'over'
  march: March
  /** Regions this force conquered this turn, and which of them were not empty. */
  taken: { at: number; full: boolean }[]
  /** Reckless: the die that waits for a Region. */
  die: number | null
  dragonUsed: boolean
  fortUsed: boolean
  charmed: string[]
  attacked: string[]
  /** Diplomatic peace: who may not attack whom. */
  peace: Record<string, string>
  retreats: { id: string; march: March }[]
  last: { playerId: string; type: string; at?: number; who?: string; race?: Race; power?: Power; die?: number; won?: boolean; coins?: number; n: number } | null
  end: Record<string, number> | null
}
export type Action =
  | { type: 'pick'; combo: number } | { type: 'decline' } | { type: 'ready' }
  | { type: 'abandon' | 'conquer' | 'roll' | 'dragon' | 'charm'; at: number } | { type: 'die' } | { type: 'halt' }
  | { type: 'station' | 'recall'; at: number; n: number } | { type: 'camp' | 'fort' | 'hero'; at: number } | { type: 'spread' } | { type: 'peace'; who: string | null } | { type: 'done' } | { type: 'end' }
export interface Public extends PanelInfo {
  config: Config; land: number; rounds: number; round: number; plots: Plot[]; sides: Record<string, Omit<Side, 'coins'>>; combos: Combo[]; stack: number; turn: string; waiting: string; phase: State['phase']; march: March; taken: State['taken']; die: number | null; peace: State['peace']; last: State['last']; end: State['end']
}
export interface Private { coins: number }

const PIPS = [0, 0, 0, 1, 2, 3] as const
export const regionsOf = (s: Pick<State, 'land'>): Region[] => LANDS[s.land]!.regions
const water = (r: Region) => r.terrain === 'sea' || r.terrain === 'lake'
const empty = (): Plot => ({ owner: null, race: null, n: 0, old: false, den: false, fort: false, camps: 0, burrow: false, dragon: false, hero: false })
const all = <T>(list: readonly T[]) => list.map((_, i) => i)
/** The Regions of one force of a player: the Active race, or the Snails In Decline. */
export const held = (s: Pick<State, 'plots'>, id: string, march: March = 'active') => all(s.plots).filter((i) => { const p = s.plots[i]!; return p.owner === id && (march === 'active' ? !p.old : p.old && p.race === 'snails') })
const raceOf = (s: State, id: string, march: March): Race | null => (march === 'active' ? s.sides[id]!.race : s.sides[id]!.declined.some((d) => d.race === 'snails') ? 'snails' : null)
/** Powers and gifts work for the Active race only. */
const power = (s: State, id: string, march: March = 'active') => (march === 'active' ? s.sides[id]!.power : null)
const hand = (s: State, id: string, march: March) => (march === 'active' ? s.sides[id]!.hand : s.sides[id]!.oldHand)
const add = (s: State, id: string, march: March, n: number) => { if (march === 'active') s.sides[id]!.hand += n; else s.sides[id]!.oldHand += n }

/** How many tokens a Region costs this force. */
export function cost(s: State, id: string, at: number, march: March = 'active'): number {
  const map = regionsOf(s), r = map[at]!, p = s.plots[at]!, pow = power(s, id, march), race = raceOf(s, id, march)
  let n = 2 + p.n + p.camps + (r.terrain === 'mountain' ? 1 : 0) + (p.den ? 1 : 0) + (p.fort ? 1 : 0)
  if (pow === 'fierce') n--
  if (pow === 'mounted' && (r.terrain === 'hill' || r.terrain === 'farmland')) n--
  if (pow === 'burrowing' && r.sign === 'cavern') n--
  if (race === 'goats' && r.near.some((k) => map[k]!.terrain === 'mountain' && s.plots[k]!.owner === id && !s.plots[k]!.old)) n--
  if (race === 'otters' && r.near.some((k) => water(map[k]!))) n--
  return Math.max(1, n)
}
/** Regions this force can march into, whatever the price. */
export function reach(s: State, id: string, march: March = 'active'): number[] {
  const map = regionsOf(s), mine = held(s, id, march), pow = power(s, id, march), race = raceOf(s, id, march)
  const near = (at: number) => {
    const r = map[at]!
    if (pow === 'flying') return true
    if (!mine.length) return race === 'rabbits' || r.rim || r.near.some((k) => map[k]!.terrain === 'sea' && map[k]!.rim)
    return r.near.some((k) => mine.includes(k)) || (pow === 'burrowing' && r.sign === 'cavern' && mine.some((k) => map[k]!.sign === 'cavern'))
  }
  return all(map).filter((at) => {
    const p = s.plots[at]!
    if (mine.includes(at) || p.burrow || p.dragon || p.hero) return false
    if (water(map[at]!) && pow !== 'seafaring') return false
    // Peace covers Active races on both sides.
    if (p.owner && !p.old && march === 'active' && s.peace[p.owner] === id) return false
    return near(at)
  })
}
const charms = (s: State, id: string) => {
  const mine = held(s, id), near = new Set(mine.flatMap((k) => regionsOf(s)[k]!.near))
  return reach(s, id).filter((at) => { const p = s.plots[at]!; return near.has(at) && !!p.owner && p.owner !== id && !p.old && p.n === 1 && !p.camps && !s.charmed.includes(p.owner) })
}
const waiting = (s: State) => (s.phase === 'retreat' ? s.retreats[0]!.id : s.turn)
const force = (s: State): March => (s.phase === 'retreat' ? s.retreats[0]!.march : s.march)

function conquests(s: State, id: string): Action[] {
  const out: Action[] = [], have = hand(s, id, s.march), pow = power(s, id, s.march), can = reach(s, id, s.march)
  if (!s.taken.length && s.die === null) for (const at of held(s, id, s.march)) out.push({ type: 'abandon', at })
  if (have > 0) {
    const die = s.die ?? 0, price = (at: number) => Math.max(1, cost(s, id, at, s.march) - die)
    out.push(...can.filter((at) => price(at) <= have).map((at): Action => ({ type: 'conquer', at })))
    if (s.die === null) {
      if (pow === 'reckless') { if (can.some((at) => price(at) <= have + 3)) out.push({ type: 'die' }) }
      else out.push(...can.filter((at) => price(at) > have && price(at) <= have + 3).map((at): Action => ({ type: 'roll', at })))
    }
    if (pow === 'dragon' && !s.dragonUsed) out.push(...can.map((at): Action => ({ type: 'dragon', at })))
    if (s.march === 'active' && s.sides[id]!.race === 'foxes' && s.tray.foxes > 0) out.push(...charms(s, id).map((at): Action => ({ type: 'charm', at })))
  }
  out.push({ type: 'halt' })
  return out
}
function placing(s: State, id: string, march: March): Action[] {
  const mine = held(s, id, march), have = hand(s, id, march), side = s.sides[id]!, out: Action[] = []
  if (march === 'active') {
    if (side.camps) out.push(...mine.map((at): Action => ({ type: 'camp', at })))
    if (side.heroes && s.phase === 'deploy') out.push(...mine.filter((at) => !s.plots[at]!.hero).map((at): Action => ({ type: 'hero', at })))
  }
  for (const at of mine) for (let n = 1; n <= have; n++) out.push({ type: 'station', at, n })
  if (mine.length && (have || (march === 'active' && (side.camps || (side.heroes && s.phase === 'deploy' && mine.some((at) => !s.plots[at]!.hero)))))) out.push({ type: 'spread' })
  return out
}
function duties(s: State, id: string): Action[] {
  const side = s.sides[id]!
  switch (s.phase) {
    case 'start': return [{ type: 'ready' }, { type: 'decline' }]
    case 'pick': return s.combos.flatMap((_, combo): Action[] => (combo <= side.coins ? [{ type: 'pick', combo }] : []))
    case 'conquer': return conquests(s, id)
    case 'stout': return [{ type: 'end' }, { type: 'decline' }]
    case 'retreat': return placing(s, id, s.retreats[0]!.march)
    case 'deploy': {
      const mine = held(s, id, s.march), out = placing(s, id, s.march)
      for (const at of mine) for (let n = 1; n < s.plots[at]!.n; n++) out.push({ type: 'recall', at, n })
      if (s.march === 'active') {
        if (side.power === 'fortified' && !s.fortUsed && s.plots.filter((p) => p.fort).length < 6) out.push(...mine.filter((at) => !s.plots[at]!.fort).map((at): Action => ({ type: 'fort', at })))
        if (side.power === 'diplomatic') for (const who of s.order) if (who !== id && !s.attacked.includes(who) && s.sides[who]!.race && s.peace[id] !== who) out.push({ type: 'peace', who })
      }
      // Nothing may stay in hand while there is a Region to put it.
      if (!out.some((a) => a.type === 'spread')) out.push({ type: 'done' })
      return out
    }
    default: return []
  }
}

const card = (r: Race, p: Power) => \`\${POWER[p].name} \${RACE[r].name}\`
/** Puts a banner back once the last token of a declined race is gone. */
function vanish(s: State) {
  for (const id of s.order) {
    const side = s.sides[id]!
    side.declined = side.declined.filter((d) => {
      if (s.plots.some((p) => p.owner === id && p.old && p.race === d.race) || (d.race === 'snails' && side.oldHand)) return true
      s.races.push(d.race)
      if (d.power === 'haunting') s.usedPowers.push(d.power)
      return false
    })
  }
}
function fill(s: State, rng?: Rng) {
  while (s.combos.length < 6 && s.races.length) {
    if (!s.powers.length) { s.powers = rng ? shuffle(rng, s.usedPowers) : s.usedPowers; s.usedPowers = [] }
    const power = s.powers.shift()
    if (!power) return
    s.combos.push({ race: s.races.shift()!, power, coins: 0 })
  }
}
/** Takes a Region from whoever is there. Their tokens go back in hand, less the usual loss. */
function drive(s: State, at: number, by: string) {
  const p = s.plots[at]!
  if (p.owner && p.race && p.race !== 'tribe') {
    const lost = p.race === 'cats' && !p.old ? 0 : 1
    s.tray[p.race] += lost
    const left = p.n - lost
    if (p.old && p.race !== 'snails') s.tray[p.race] += left
    else add(s, p.owner, p.old ? 'old' : 'active', left)
    s.sides[p.owner]!.camps += p.camps
    if (!p.old && p.owner !== by && !s.attacked.includes(p.owner)) s.attacked.push(p.owner)
  }
  s.plots[at] = empty()
}
function occupy(s: State, id: string, at: number, n: number, fromHand = true) {
  const full = s.plots[at]!.n > 0, march = s.march
  drive(s, at, id)
  if (fromHand) add(s, id, march, -n)
  const race = raceOf(s, id, march)!
  s.plots[at] = { ...empty(), owner: id, race, n, old: march === 'old', den: race === 'hedgehogs' }
  if (race === 'rabbits' && s.sides[id]!.burrows) { s.sides[id]!.burrows--; s.plots[at]!.burrow = true }
  s.taken.push({ at, full })
}
/** Gives up a Region: markers go, and the tokens come back in hand. */
function leave(s: State, id: string, at: number) { const p = s.plots[at]!; add(s, id, p.old ? 'old' : 'active', p.n); s.sides[id]!.camps += p.camps; if (p.hero) s.sides[id]!.heroes++; s.plots[at] = empty() }
/** All tokens but one a Region come back in hand. */
function ready(s: State, id: string, march: March) { for (const at of held(s, id, march)) { const p = s.plots[at]!; add(s, id, march, p.n - 1); p.n = 1 } if (march === 'active') { const side = s.sides[id]!; side.hand += side.aside; side.aside = 0 } }
/** Spreads what is in hand over the weakest Regions, and stands Heroes and camps where they help. */
function spread(s: State, id: string, march: March) {
  const mine = held(s, id, march), side = s.sides[id]!, worth = (at: number) => cost(s, s.order.find((o) => o !== id) ?? id, at, 'old') + (s.plots[at]!.burrow || s.plots[at]!.dragon || s.plots[at]!.hero ? 90 : 0)
  if (!mine.length) return
  const weakest = () => mine.reduce((a, b) => (worth(b) < worth(a) ? b : a))
  if (march === 'active' && s.phase === 'deploy') while (side.heroes) { const free = mine.filter((at) => !s.plots[at]!.hero); if (!free.length) break; const at = free.reduce((a, b) => (worth(b) < worth(a) ? b : a)); s.plots[at]!.hero = true; side.heroes-- }
  while (hand(s, id, march)) { s.plots[weakest()]!.n++; add(s, id, march, -1) }
  if (march === 'active') while (side.camps) { s.plots[weakest()]!.camps++; side.camps-- }
}
/** What a player's land is worth now, item by item. */
export function income(s: State, id: string): { label: string; coins: number }[] {
  const map = regionsOf(s), side = s.sides[id]!, act = held(s, id), old = all(s.plots).filter((i) => s.plots[i]!.owner === id && s.plots[i]!.old), full = s.taken.filter((t) => t.full && s.plots[t.at]!.owner === id && !s.plots[t.at]!.old).length
  const on = (list: number[], f: (r: Region) => boolean) => list.filter((i) => f(map[i]!)).length
  const out = [{ label: 'Regions', coins: act.length + old.length }]
  const put = (label: string, coins: number) => { if (coins) out.push({ label, coins }) }
  if (side.race === 'moles') put('Moles', on(act, (r) => r.sign === 'mine'))
  put('Moles In Decline', old.filter((i) => s.plots[i]!.race === 'moles' && map[i]!.sign === 'mine').length)
  if (side.race === 'hens') put('Hens', on(act, (r) => r.terrain === 'farmland'))
  if (side.race === 'owls') put('Owls', on(act, (r) => r.sign === 'magic'))
  if (side.race === 'boars') put('Boars', full)
  const p = side.power
  if (p) put(POWER[p].name, p === 'goldmaking' ? 2 : p === 'forest' || p === 'hill' || p === 'swamp' ? on(act, (r) => r.terrain === p) : p === 'merchant' ? act.length : p === 'plundering' ? full : p === 'fortified' ? act.filter((i) => s.plots[i]!.fort).length : p === 'rich' && side.fresh ? 7 : 0)
  return out
}
function score(s: State, id: string, events: GameEvent[]) {
  const coins = income(s, id).reduce((n, x) => n + x.coins, 0)
  s.sides[id]!.coins += coins
  s.sides[id]!.fresh = false
  s.last = { playerId: id, type: 'score', coins, n: (s.last?.n ?? 0) + 1 }
  events.push({ kind: 'score', playerId: id, text: \`\${s.names[id]} earns \${plural(coins, 'coin')}\` })
}
function goDecline(s: State, id: string) {
  const side = s.sides[id]!, race = side.race!, pow = side.power!
  // Only one race In Decline each, but Haunting ones do not count.
  if (pow !== 'haunting') for (const d of side.declined) if (d.power !== 'haunting') {
    s.plots.forEach((p, i) => { if (p.owner === id && p.old && p.race === d.race) { s.tray[d.race] += p.n; s.plots[i] = empty() } })
    if (d.race === 'snails') { s.tray.snails += side.oldHand; side.oldHand = 0 }
  }
  for (const at of held(s, id)) {
    const p = s.plots[at]!
    if (race !== 'snails') { s.tray[race] += p.n - 1; p.n = 1 }
    Object.assign(p, { old: true, camps: 0, burrow: false, dragon: false, hero: false })
  }
  if (race === 'snails') side.oldHand += side.hand
  else s.tray[race] += side.hand + side.aside
  side.declined.push({ race, power: pow })
  if (pow !== 'haunting') s.usedPowers.push(pow)
  Object.assign(side, { race: null, power: null, hand: 0, aside: 0, camps: 0, heroes: 0, burrows: 0 })
  delete s.peace[id]
  vanish(s)
}
function begin(s: State, id: string) {
  s.turn = id
  Object.assign(s, { taken: [], die: null, dragonUsed: false, fortUsed: false, charmed: [], attacked: [], retreats: [], march: 'active' })
  delete s.peace[id]
  if (s.sides[id]!.race) s.phase = 'start'
  else advance(s, id)
}
const marching = (s: State, id: string) => s.sides[id]!.declined.some((d) => d.race === 'snails')
/** Snails In Decline march first, then the Active race, picking one if there is none. */
function advance(s: State, id: string) {
  if (s.march === 'active' && !s.taken.length && marching(s, id)) { s.march = 'old'; s.phase = 'conquer'; ready(s, id, 'old'); return }
  s.march = 'active'
  s.taken = []
  if (s.sides[id]!.race) { ready(s, id, 'active'); s.phase = 'conquer' } else s.phase = 'pick'
}
function deploy(s: State, id: string, rng: Rng, events: GameEvent[]) {
  s.phase = 'deploy'
  s.die = null
  if (s.march === 'old') return
  const side = s.sides[id]!
  if (side.race === 'frogs') { const more = Math.min(s.tray.frogs, Math.floor(s.taken.filter((t) => t.full).length / 2)); if (more) { side.hand += more; s.tray.frogs -= more; events.push({ kind: 'draw', playerId: id, text: \`\${s.names[id]} gets \${plural(more, 'new Frog')}\` }) } }
  if (side.race === 'geese') { for (const at of held(s, id)) { side.hand += s.plots[at]!.n - 1; s.plots[at]!.n = 1 } side.aside = Math.min(4, side.hand); side.hand -= side.aside }
  for (const at of held(s, id)) { const p = s.plots[at]!; if (p.hero) { p.hero = false; side.heroes++ } side.camps += p.camps; p.camps = 0 }
}
function finishTurn(s: State, rng: Rng) {
  const id = s.turn
  vanish(s)
  fill(s, rng)
  s.phase = 'retreat'
  for (const o of s.order) if (o !== id) for (const march of ['active', 'old'] as const) if (held(s, o, march).length && (hand(s, o, march) || (march === 'active' && s.sides[o]!.camps))) s.retreats.push({ id: o, march })
  // The Snails may have driven out this player's own Active race, or the other way round.
  if (held(s, id, 'old').length && s.sides[id]!.oldHand) s.retreats.push({ id, march: 'old' })
  settle(s)
}
function settle(s: State) {
  while (s.retreats.length) { const { id, march } = s.retreats[0]!; if (hand(s, id, march) || (march === 'active' && s.sides[id]!.camps)) return; s.retreats.shift() }
  pass(s)
}
function pass(s: State) {
  const next = nextAfter(s.order, s.turn)
  if (next === s.first) s.round++
  if (s.round > s.rounds) { s.phase = 'over'; s.end = Object.fromEntries(s.order.map((id) => [id, s.plots.filter((p) => p.owner === id).reduce((n, p) => n + p.n, 0)])); return }
  begin(s, next)
}
const better = (s: State, a: string, b: string) => s.sides[b]!.coins - s.sides[a]!.coins || s.end![b]! - s.end![a]!

export const engine: GameDefinition<State, Action, Config> = {
  id: 'elbow-room',
  version: '1.0.0',
  title: 'Elbow Room',
  tagline: 'Too many beasts, not enough parchment. Plays by the rules of Small World.',
  description: 'Pick a race of beasts with a surprising Special Power, conquer Regions and collect Victory coins. When they are spread too thin, put them In Decline and start again with fresh ones.',
  galaxy: 'The Classics',
  solarSystem: 'Modern Classics',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 5,
  engineLimits: { min: 2, max: 5 },
  estimatedDuration: [40, 80],
  difficulty: 'medium',
  ageGuidance: '8+',
  mechanics: ['Area control', 'Variable powers', 'Conquest'],
  tags: ['strategy', 'fantasy', 'conflict'],
  components: ['Four lands', '14 races', '20 Special Powers', 'Victory coins', 'A Reinforcement Die'],
  objective: 'Have the most Victory coins when the last turn is over.',
  credits: 'Original edition with its own lands, beasts, art and wording. Plays by the rules of Small World. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: \`Have the most Victory coins after the last turn. The game lasts 10 turns with two or three players, 9 with four and 8 with five\${c.short ? ', less three in this shorter game' : ''}. Coins are secret. Everybody starts with 5.\` },
    { title: 'Pick a race', body: 'Six pairs of a race and a Special Power are on offer. The top one is free. For any other, put one coin on each pair above it. Coins lying on your pair are yours. You get as many tokens as both numbers add up to.' },
    { title: 'Conquer', body: 'A Region costs 2 tokens, plus 1 for each token, Mountain, Fortress, Encampment or Den in it. Your first Region must lie at the edge of the land or at a Sea on the edge, the next ones next to your own. Water cannot be conquered.' },
    { title: 'Reinforcement Die', body: 'If you are 1 to 3 tokens short for your last conquest, name the Region and roll. The die shows 0, 0, 0, 1, 2 or 3. Whatever happens, your conquests are over.' },
    { title: 'Losses', body: 'A beaten player loses one token for good and puts the others in own Regions at the end of the turn.' },
    { title: 'Redeploy', body: 'After your conquests move your tokens between your Regions as you like, with at least one in each.' },
    { title: 'Score', body: 'Take 1 coin for each Region you hold, Active or In Decline, and the bonuses of your race and power.' },
    { title: 'Next turns', body: 'Take all tokens but one a Region back in hand and conquer more. You may also give up Regions first.' },
    { title: 'In Decline', body: 'Instead of conquering, flip your race: one token stays in each Region, still scores 1 coin, but has no powers. Next turn you pick a new race. Only one of your races can be In Decline: an older one leaves the land.' },
    { title: 'Races', body: RACES.map((r) => \`\${RACE[r].name} (\${RACE[r].tokens}): \${RACE[r].text}\`).join(' ') },
    { title: 'Special Powers', body: POWERS.map((p) => \`\${POWER[p].name} (\${POWER[p].tokens}): \${POWER[p].text}\`).join(' ') },
    { title: 'Ties', body: 'go to the player with more tokens on the land.' },
  ],
  defaultConfiguration: { short: false },
  configurationSchema: config,
  configurationFields: [{ key: 'short', type: 'boolean', label: 'Shorter game', help: 'Three turns less than the rulebook asks for.' }],
  artwork: { skin: 'elbow-room', planet: 'forest', landscape: 'peaks', primary: '#C8452F', secondary: '#1E2F5C', accent: '#F1E2BC', sky: '#37508A', ground: '#121A36' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players), land = seats.order.length, first = seats.order[randomInt(rng, 0, land - 1)]!
    const s: State = {
      ...seats, config, land, rounds: LANDS[land]!.rounds - (config.short ? 3 : 0), round: 1, plots: LANDS[land]!.regions.map((r) => (r.tribe ? { ...empty(), race: 'tribe', n: 1 } : empty())),
      sides: Object.fromEntries(seats.order.map((id) => [id, { race: null, power: null, hand: 0, camps: 0, heroes: 0, burrows: 0, aside: 0, oldHand: 0, declined: [], fresh: false, coins: 5 }])),
      tray: Object.fromEntries(RACES.map((r) => [r, RACE[r].all])) as Record<Race, number>, combos: [], races: shuffle(rng, RACES), powers: shuffle(rng, POWERS), usedPowers: [], first, turn: first, phase: 'pick', march: 'active', taken: [], die: null, dragonUsed: false, fortUsed: false, charmed: [], attacked: [], peace: {}, retreats: [], last: null, end: null,
    }
    fill(s, rng)
    return s
  },
  getActivePlayers: (s) => (s.phase === 'over' ? [] : [waiting(s)]),
  getLegalActions: (s, id) => (s.phase === 'over' || waiting(s) !== id ? [] : duties(s, id)),
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => {
      const at = Number(a.at), p = s.plots[at]
      if (s.phase === 'pick') return a.type === 'pick' ? 'You do not have the coins for that pair.' : 'Pick a race first.'
      if (s.phase === 'start') return 'Choose first: conquer, or go In Decline.'
      if (s.phase === 'conquer' && p) {
        if (a.type === 'abandon') return 'You can only give up Regions before your first conquest.'
        if (p.burrow || p.dragon || p.hero) return 'That Region is protected.'
        if (!reach(s, id, s.march).includes(at)) return 'You cannot reach that Region.'
        return 'You do not have enough tokens for that Region.'
      }
      if ((s.phase === 'deploy' || s.phase === 'retreat') && a.type === 'done') return 'Put all your tokens on the land first.'
      return 'That is not a move in this game.'
    })
  },
  applyAction(prev, id, a, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const name = s.names[id]!, side = s.sides[id]!, map = regionsOf(s), march = force(s)
    const mark = (last: Omit<NonNullable<State['last']>, 'playerId' | 'n'>) => { s.last = { playerId: id, ...last, n: (s.last?.n ?? 0) + 1 } }
    const say = (kind: string, text: string) => events.push({ kind, text, playerId: id })
    const place = (at: number) => { const r = map[at]!; return r.terrain === 'sea' || r.terrain === 'lake' ? \`the \${r.terrain === 'sea' ? 'Sea' : 'Lake'}\` : \`a \${r.terrain[0]!.toUpperCase()}\${r.terrain.slice(1)}\` }
    const take = (at: number, n: number, how: string) => { const p = s.plots[at]!, who = p.owner; occupy(s, id, at, n, how !== 'charm'); mark({ type: how, at, ...(who ? { who } : {}), won: true }); say(who || p.race === 'tribe' ? 'hit' : 'place', who && who !== id ? \`\${name} conquers \${place(at)} from \${s.names[who]}\` : \`\${name} conquers \${place(at)}\`) }
    switch (a.type) {
      case 'pick': {
        const [c] = s.combos.splice(a.combo, 1) as [Combo]
        for (let i = 0; i < a.combo; i++) s.combos[i]!.coins++
        side.coins += c.coins - a.combo
        const n = Math.min(s.tray[c.race], RACE[c.race].tokens + (c.race === 'geese' ? 4 : 0) + POWER[c.power].tokens)
        s.tray[c.race] -= n
        Object.assign(side, { race: c.race, power: c.power, hand: n, aside: 0, camps: c.power === 'camping' ? 5 : 0, heroes: c.power === 'heroic' ? 2 : 0, burrows: c.race === 'rabbits' ? 2 : 0, fresh: true })
        fill(s, rng)
        mark({ type: 'pick', race: c.race, power: c.power })
        say('card', \`\${name} picks the \${card(c.race, c.power)}\`)
        s.phase = 'conquer'
        break
      }
      case 'ready': advance(s, id); break
      case 'decline': {
        const stout = s.phase === 'stout'
        mark({ type: 'decline', race: side.race! })
        say('flip', \`The \${RACE[side.race!].name} of \${name} go In Decline\`)
        goDecline(s, id)
        if (!stout) score(s, id, events)
        finishTurn(s, rng)
        break
      }
      case 'abandon': leave(s, id, a.at); mark({ type: 'abandon', at: a.at }); break
      case 'conquer': { const n = Math.max(1, cost(s, id, a.at, march) - (s.die ?? 0)); s.die = null; take(a.at, n, 'conquer'); break }
      case 'die': {
        s.die = PIPS[randomInt(rng, 0, 5)]!
        mark({ type: 'die', die: s.die })
        say('dice', \`\${name} rolls \${s.die}\`)
        if (!reach(s, id, march).some((at) => Math.max(1, cost(s, id, at, march) - s.die!) <= side.hand)) deploy(s, id, rng, events)
        break
      }
      case 'roll': {
        const die = PIPS[randomInt(rng, 0, 5)]!, have = hand(s, id, march), won = have + die >= cost(s, id, a.at, march)
        say('dice', \`\${name} rolls \${die}\`)
        if (won) take(a.at, have, 'conquer')
        mark({ type: 'roll', at: a.at, die, won })
        deploy(s, id, rng, events)
        break
      }
      case 'dragon': { const from = s.plots.find((p) => p.dragon); if (from) from.dragon = false; take(a.at, 1, 'dragon'); s.plots[a.at]!.dragon = true; s.dragonUsed = true; break }
      case 'charm': {
        const p = s.plots[a.at]!, who = p.owner!
        s.charmed.push(who)
        // The token itself is swapped, so even a Cat is lost.
        if (p.race === 'cats') { s.tray.cats++; s.sides[who]!.hand-- }
        s.tray.foxes--
        take(a.at, 1, 'charm')
        break
      }
      case 'halt': deploy(s, id, rng, events); break
      case 'station': s.plots[a.at]!.n += a.n; add(s, id, march, -a.n); break
      case 'recall': s.plots[a.at]!.n -= a.n; add(s, id, march, a.n); break
      case 'camp': s.plots[a.at]!.camps++; side.camps--; break
      case 'hero': s.plots[a.at]!.hero = true; side.heroes--; break
      case 'fort': s.plots[a.at]!.fort = true; s.fortUsed = true; mark({ type: 'fort', at: a.at }); say('build', \`\${name} builds a Fortress\`); break
      case 'spread': spread(s, id, march); break
      case 'peace': if (a.who) { s.peace[id] = a.who; mark({ type: 'peace', who: a.who }); say('heart', \`\${name} makes peace with \${s.names[a.who]}\`) } else delete s.peace[id]; break
      case 'done':
        if (s.march === 'old') { advance(s, id); break }
        score(s, id, events)
        if (side.power === 'stout') s.phase = 'stout'
        else finishTurn(s, rng)
        break
      case 'end': finishTurn(s, rng); break
    }
    if (s.phase === 'retreat' && s.retreats.length) settle(s)
    return { state: s, events }
  },
  getPublicState: (s): Public => ({
    config: s.config, order: s.order, land: s.land, rounds: s.rounds, round: Math.min(s.round, s.rounds), plots: s.plots, sides: Object.fromEntries(s.order.map((id) => { const { coins: _, ...rest } = s.sides[id]!; return [id, rest] })), combos: s.combos, stack: s.races.length, turn: s.turn, waiting: s.phase === 'over' ? s.turn : waiting(s), phase: s.phase, march: force(s), taken: s.taken, die: s.die, peace: s.peace, last: s.last, end: s.end ? Object.fromEntries(s.order.map((id) => [id, s.sides[id]!.coins])) : null,
    tally: Object.fromEntries(s.order.map((id) => { const side = s.sides[id]!; return [id, side.race ? RACE[side.race].name : 'no race'] })), progress: { label: 'Turn', text: \`\${Math.min(s.round, s.rounds)} of \${s.rounds}\`, value: (Math.min(s.round, s.rounds) - 1) / s.rounds },
  }),
  getPlayerState: (s, id): Private => ({ coins: s.sides[id]?.coins ?? 0 }),
  getGameResult(s): GameResult | null {
    if (!s.end) return null
    const sorted = [...s.order].sort((a, b) => better(s, a, b)), winners = s.order.filter((id) => better(s, sorted[0]!, id) === 0)
    const place = (id: string) => 1 + s.order.filter((o) => better(s, id, o) > 0).length
    return {
      outcome: winners.length > 1 ? 'draw' : 'win', winnerIds: winners.length > 1 ? [] : winners, reason: \`Best score: \${plural(s.sides[sorted[0]!]!.coins, 'Victory coin')}\`,
      ranking: rankBy(s.order, (id) => s.sides[id]!.coins, (id) => \`\${plural(s.sides[id]!.coins, 'coin')}, \${plural(s.end![id]!, 'token')} on the land\`).map((r) => ({ ...r, rank: place(r.playerId) })).sort((a, b) => a.rank - b.rank),
      stats: [{ label: 'Turns', value: String(s.rounds) }, { label: 'Regions held', value: \`\${s.plots.filter((p) => p.owner).length} of \${s.plots.length}\` }],
    }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    if (s.end || !s.order.includes(id)) return { state: s, events: [] }
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    const next = nextAfter(s.order, id), wrapped = next === s.first && s.turn === id, side = s.sides[id]!
    s.plots.forEach((p, i) => { if (p.owner === id) { if (p.race && p.race !== 'tribe') s.tray[p.race] += p.n; s.plots[i] = empty() } })
    if (side.race) { s.tray[side.race] += side.hand + side.aside; s.races.push(side.race); s.usedPowers.push(side.power!) }
    s.tray.snails += side.oldHand
    side.oldHand = 0
    Object.assign(side, { race: null, power: null, hand: 0, aside: 0 })
    vanish(s)
    s.order = s.order.filter((x) => x !== id)
    s.retreats = s.retreats.filter((r) => r.id !== id)
    delete s.peace[id]
    for (const k of Object.keys(s.peace)) if (s.peace[k] === id) delete s.peace[k]
    if (s.last?.playerId === id || s.last?.who === id) s.last = null
    if (s.first === id) s.first = next
    if (s.order.length < 2) { s.phase = 'over'; s.end = Object.fromEntries(s.order.map((o) => [o, 0])) }
    else if (s.turn === id) {
      if (wrapped) s.round++
      fill(s)
      if (s.round > s.rounds) { s.phase = 'over'; s.end = Object.fromEntries(s.order.map((o) => [o, 0])) } else begin(s, next)
    } else if (s.phase === 'retreat') settle(s)
    return { state: s, events }
  },
}
`;export{e as default};