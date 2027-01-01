var e=`import { z } from 'zod'
import { plural, type GameDefinition, type GameEvent, type GameResult, type PanelInfo } from '../../../shared/game'
import { randomInt, shuffle, type Rng } from '../../../shared/rng'
import { judge, nextAfter, rankBy, saves, seatsOf, type Seats } from '../../kit/engine'
import { cardOf, DECK, powerOf, type Card, type PowerId } from './powers'

export const config = z.strictObject({ goal: z.union([z.literal(10), z.literal(15), z.literal(20)]), hearts: z.union([z.literal(8), z.literal(10), z.literal(12)]) })
export type Config = z.infer<typeof config>
/** The faces of a die: the numbers 1 to 3, and these. */
export const ENERGY = 4, CLAW = 5, HEART = 6
export const faceName = (f: number) => (f === ENERGY ? 'Energy' : f === CLAW ? 'claw' : f === HEART ? 'heart' : String(f))
type By = 'herd' | 'stretchy' | 'twist'
/** What is still to happen in this turn. The first entry is what the game is waiting for. */
export type Task =
  | { t: 'roll' } | { t: 'probe'; who: string } | { t: 'resolve' } | { t: 'hearts'; left: number; healed?: boolean }
  | { t: 'hit'; who: string; by: string | null; n: number; claws: boolean; ready?: boolean } | { t: 'yield'; who: string }
  | { t: 'enter' } | { t: 'buy' } | { t: 'offer'; who: string; cards: Card[] } | { t: 'load'; who: string } | { t: 'mimic'; who: string } | { t: 'end' } | { t: 'close' } | { t: 'next' }
type Table<T> = Record<string, T>
export interface State extends Seats {
  config: Config
  stars: Table<number>
  hearts: Table<number>
  energy: Table<number>
  cards: Table<Card[]>
  /** The card a Body Double copies. */
  copies: Table<Card | null>
  smoke: Table<number>
  battery: Table<number>
  poison: Table<number>
  shrink: Table<number>
  city: string | null
  bay: string | null
  out: string[]
  deck: Card[]
  shop: Card[]
  discard: Card[]
  turn: string
  /** The player whose regular turn it is or was. Extra turns do not change it. */
  seat: string
  extra: { id: string; fewer: number }[]
  fewer: number
  todo: Task[]
  dice: number[]
  rolls: number
  herd: number
  probed: boolean
  hurtSomeone: boolean
  /** Lost hearts to claws in this turn, so they may yield. */
  clawed: string[]
  shield: string[]
  round: number
  n: number
  /** What each player gained and lost with the last move. */
  change: Table<{ stars: number; hearts: number; energy: number }>
  last: { playerId: string; text: string } | null
  over: { winners: string[]; reason: string } | null
}
export type Action =
  | { type: 'roll'; again: number[] } | { type: 'stop' } | { type: 'dwell'; die: number } | { type: 'set'; die: number; face: number; by: By } | { type: 'telepath' } | { type: 'smoke' } | { type: 'patch' }
  | { type: 'probe'; die: number } | { type: 'pass' } | { type: 'heart'; use: 'self' | 'poison' | 'shrink' | 'other'; who?: string }
  | { type: 'wings' } | { type: 'take-it' } | { type: 'yield' } | { type: 'stay' }
  | { type: 'buy'; card: Card } | { type: 'sneak' } | { type: 'take'; from: string; card: Card } | { type: 'sweep' } | { type: 'done' }
  | { type: 'load'; n: number } | { type: 'mimic'; card: Card } | { type: 'morph'; card: Card }
export interface Public extends PanelInfo {
  config: Config; stars: State['stars']; hearts: State['hearts']; most: Table<number>; energy: State['energy']; cards: State['cards']; copies: State['copies']; smoke: State['smoke']; battery: State['battery']; poison: State['poison']; shrink: State['shrink']; city: string | null; bay: string | null; bayOpen: boolean; out: string[]; deck: number; shop: Card[]; prices: Table<number>; turn: string; waiting: string; task: Task | null; dice: number[]; rolls: number; count: number; round: number; n: number; change: State['change']; last: State['last']; over: State['over']; shield: string[]
}
/** The top card of the deck, for whoever has the Sneak Preview. */
export interface Private { peek: Card | null }

type Say = (kind: string, text: string, id?: string) => void
export const alive = (s: Pick<State, 'order' | 'out'>) => s.order.filter((id) => !s.out.includes(id))
const inPlay = (s: State, c: Card) => s.order.some((id) => s.cards[id]!.includes(c))
/** How many times a player has this power, a copy by a Body Double included. */
export function count(s: State, id: string, p: PowerId): number {
  const copied = s.copies[id]
  return (s.cards[id] ?? []).filter((c) => powerOf(c) === p).length + (copied && powerOf(copied) === p && inPlay(s, copied) && s.cards[id]!.some((c) => powerOf(c) === 'mimic') ? 1 : 0)
}
const has = (s: State, id: string, p: PowerId) => count(s, id, p) > 0
export const mostHearts = (s: State, id: string) => s.config.hearts + 2 * count(s, id, 'bigger')
const inTokyo = (s: State, id: string) => s.city === id || s.bay === id
const bayOpen = (s: State) => alive(s).length >= 5
const price = (s: State, id: string, c: Card) => Math.max(0, cardOf(c).cost - count(s, id, 'coupon'))
const gainEnergy = (s: State, id: string, n: number) => { if (n > 0) s.energy[id]! += n + count(s, id, 'children') }
const gainStars = (s: State, id: string, n: number) => { s.stars[id] = Math.max(0, s.stars[id]! + n) }
const heal = (s: State, id: string, n: number) => { if (n > 0) s.hearts[id] = Math.max(s.hearts[id]!, Math.min(mostHearts(s, id), s.hearts[id]! + n + count(s, id, 'regrow'))) }
const cap = (s: State) => { for (const id of alive(s)) s.hearts[id] = Math.min(s.hearts[id]!, mostHearts(s, id)) }
/** After a card or a copy is gone, whatever hung on it goes too. */
function tidy(s: State) {
  for (const id of s.order) {
    if (s.copies[id] && (!inPlay(s, s.copies[id]!) || !s.cards[id]!.some((c) => powerOf(c) === 'mimic'))) s.copies[id] = null
    if (!has(s, id, 'smoke')) s.smoke[id] = 0
    if (!has(s, id, 'battery') && !s.todo.some((t) => t.t === 'load' && t.who === id)) s.battery[id] = 0
  }
  cap(s)
}
/** A card that says "discard this card": the card itself, or else the copy of it. */
function useUp(s: State, id: string, p: PowerId) {
  const own = s.cards[id]!.find((c) => powerOf(c) === p)
  if (own) { s.cards[id] = s.cards[id]!.filter((c) => c !== own); s.discard.push(own) } else s.copies[id] = null
  tidy(s)
}
function enter(s: State, id: string, say: Say, where: 'city' | 'bay') { s[where] = id; gainStars(s, id, 1); say('claim', \`\${s.names[id]} enters \${where === 'city' ? 'Tokyo City' : 'Tokyo Bay'}\`, id) }
const leave = (s: State, id: string) => { if (s.city === id) s.city = null; if (s.bay === id) s.bay = null }
/** With four monsters or fewer, Tokyo Bay is closed. */
function closeBay(s: State) { if (s.bay && !bayOpen(s)) { if (!s.city) s.city = s.bay; s.bay = null } }
function knockOut(s: State, id: string, say: Say) {
  s.hearts[id] = 0
  for (const o of alive(s)) if (o !== id) gainStars(s, o, 3 * count(s, o, 'scavenger'))
  const again = has(s, id, 'child')
  s.discard.push(...s.cards[id]!)
  s.cards[id] = []
  s.copies[id] = null
  s.poison[id] = 0
  s.shrink[id] = 0
  leave(s, id)
  if (again) { s.stars[id] = 0; s.hearts[id] = s.config.hearts; say('swap', \`\${s.names[id]} is back in The Sequel\`, id) } else { s.energy[id] = 0; s.out.push(id); say('elimination', \`\${s.names[id]} is knocked out\`, id) }
  tidy(s)
}
/** Hearts really lost now. */
function lose(s: State, t: Extract<Task, { t: 'hit' }>, say: Say) {
  if (s.shield.includes(t.who) || t.n <= 0) return
  s.hearts[t.who]! -= t.n
  say('hit', \`\${s.names[t.who]} loses \${plural(t.n, 'heart')}\`, t.who)
  if (t.claws) s.clawed.push(t.who)
  if (t.n >= 2) gainEnergy(s, t.who, count(s, t.who, 'stronger'))
  if (t.by && t.by !== t.who) { if (t.by === s.turn) s.hurtSomeone = true; s.poison[t.who]! += count(s, t.by, 'spit'); s.shrink[t.who]! += count(s, t.by, 'shrink') }
  if (s.hearts[t.who]! <= 0) knockOut(s, t.who, say)
}
const clockwise = (s: State, from: string) => { const i = s.order.indexOf(from); return [...s.order.slice(i + 1), ...s.order.slice(0, i)].filter((id) => !s.out.includes(id)) }
const strike = (s: State, by: string, whom: string[], n: number): Task[] => whom.map((who) => ({ t: 'hit', who, by, n, claws: false }))
function resolve(s: State, say: Say): Task[] {
  const id = s.turn, n = [0, 1, 2, 3, 4, 5, 6].map((f) => s.dice.filter((d) => d === f).length)
  const before = s.stars[id]!
  for (const f of [1, 2, 3]) if (n[f]! >= 3) gainStars(s, id, f + n[f]! - 3)
  if (n[1]! >= 3) { gainStars(s, id, 2 * count(s, id, 'gourmet')); for (let i = 0; i < count(s, id, 'freeze'); i++) s.extra.push({ id, fewer: s.fewer + 1 }) }
  if (n[1] && n[2] && n[3]) gainStars(s, id, 2 * count(s, id, 'omnivore'))
  if ([1, 2, 3, 4, 5, 6].every((f) => n[f])) gainStars(s, id, 9 * count(s, id, 'finale'))
  if (n[CLAW]) gainStars(s, id, count(s, id, 'topbill'))
  if (s.stars[id]! > before) say('score', \`\${s.names[id]} gains \${plural(s.stars[id]! - before, 'star')}\`, id)
  if (n[ENERGY]) { gainEnergy(s, id, n[ENERGY]!); say('coins', \`\${s.names[id]} gains Energy\`, id) }
  const home = inTokyo(s, id), claws = n[CLAW]!
  let hit = claws + (claws ? count(s, id, 'spikes') : 0) + count(s, id, 'acid') + (n[2]! >= 3 ? 2 * count(s, id, 'quills') : 0)
  const others = clockwise(s, id)
  const targets = claws && has(s, id, 'nova') ? others : others.filter((o) => inTokyo(s, o) !== home)
  if (hit && home) hit += count(s, id, 'urban')
  const burrow = claws && !home ? count(s, id, 'burrow') : 0
  const hits: Task[] = hit ? targets.map((who) => ({ t: 'hit', who, by: id, n: hit + (inTokyo(s, who) ? burrow : 0), claws: claws > 0 })) : []
  if (hits.length && has(s, id, 'fire')) for (const who of new Set([others[0]!, others[others.length - 1]!])) { const x = hits.find((h) => h.t === 'hit' && h.who === who); if (x?.t === 'hit') x.n += count(s, id, 'fire'); else hits.push(...strike(s, id, [who], count(s, id, 'fire'))) }
  return [...(n[HEART] ? [{ t: 'hearts', left: n[HEART]! } as const] : []), ...hits, ...(claws ? targets.filter((o) => inTokyo(s, o)).map((who): Task => ({ t: 'yield', who })) : []), { t: 'enter' }, { t: 'buy' }, { t: 'end' }, { t: 'close' }]
}
/** Uses of a heart die, other than healing yourself. */
function heartUses(s: State): Action[] {
  const id = s.turn
  if (inTokyo(s, id)) return []
  return [
    ...(s.poison[id] ? [{ type: 'heart', use: 'poison' } as const] : []), ...(s.shrink[id] ? [{ type: 'heart', use: 'shrink' } as const] : []),
    ...(has(s, id, 'ray') ? alive(s).filter((o) => o !== id && s.hearts[o]! < mostHearts(s, o)).map((who): Action => ({ type: 'heart', use: 'other', who })) : []),
  ]
}
const canPatch = (s: State, id: string) => has(s, id, 'patch') && s.energy[id]! >= 2 && s.hearts[id]! < mostHearts(s, id)
const copyable = (s: State, id: string) => s.order.flatMap((o) => (o === id ? [] : s.cards[o]!)).filter((c) => powerOf(c) !== 'mimic' && c !== s.copies[id])
const setPowers = (s: State, id: string) => has(s, id, 'dweller') || (has(s, id, 'herd') && s.herd < count(s, id, 'herd')) || has(s, id, 'stretchy') || has(s, id, 'twist')
/** Who has to decide something for this task, or null when it runs by itself. */
function decider(s: State, t: Task): string | null {
  if ('who' in t && s.out.includes(t.who)) return null
  if (!('who' in t) && s.out.includes(s.turn)) return null
  switch (t.t) {
    case 'roll': return s.turn
    case 'probe': return has(s, t.who, 'probe') ? t.who : null
    case 'hearts': return t.left && heartUses(s).length ? s.turn : null
    case 'hit': return t.ready && !s.shield.includes(t.who) && (
      (t.claws && has(s, t.who, 'jets') && inTokyo(s, t.who)) || (has(s, t.who, 'wings') && s.energy[t.who]! >= 2) || (t.n >= s.hearts[t.who]! && canPatch(s, t.who) && s.hearts[t.who]! + 1 + count(s, t.who, 'regrow') > t.n)) ? t.who : null
    case 'yield': return s.clawed.includes(t.who) && inTokyo(s, t.who) ? t.who : null
    case 'buy': return shopping(s, s.turn).length || canPatch(s, s.turn) ? s.turn : null
    case 'offer': return t.cards.some((c) => s.shop.includes(c) && price(s, t.who, c) <= s.energy[t.who]!) && has(s, t.who, 'opportunist') ? t.who : null
    case 'load': return s.energy[t.who]! > 0 ? t.who : null
    case 'mimic': return copyable(s, t.who).length ? t.who : null
    case 'end': return has(s, s.turn, 'morph') ? s.turn : null
    default: return null
  }
}
function shopping(s: State, id: string): Action[] {
  const can = (c: Card) => price(s, id, c) <= s.energy[id]!
  return [
    ...s.shop.filter(can).map((card): Action => ({ type: 'buy', card })), ...(has(s, id, 'lab') && s.deck[0] && can(s.deck[0]) ? [{ type: 'sneak' } as const] : []),
    ...(has(s, id, 'tentacles') ? alive(s).flatMap((from) => (from === id ? [] : s.cards[from]!.filter(can).map((card): Action => ({ type: 'take', from, card })))) : []),
    ...(s.energy[id]! >= 2 && s.deck.length + s.discard.length ? [{ type: 'sweep' } as const] : []),
  ]
}
function draw(s: State, rng: Rng): Card | undefined { if (!s.deck.length) { s.deck = shuffle(rng, s.discard); s.discard = [] } return s.deck.shift() }
/** Lays out cards until there are three, and lets those First in Line look. */
function restock(s: State, rng: Rng) {
  const fresh: Card[] = []
  while (s.shop.length < 3) { const c = draw(s, rng); if (!c) break; s.shop.push(c); fresh.push(c) }
  if (fresh.length) s.todo.unshift(...clockwise(s, s.turn).filter((o) => has(s, o, 'opportunist')).map((who): Task => ({ t: 'offer', who, cards: fresh })))
}
/** A Keep card starts to work, bought or copied. */
function arrive(s: State, id: string, p: PowerId) {
  if (p === 'bigger') heal(s, id, 2)
  if (p === 'smoke') s.smoke[id]! += 3
  if (p === 'battery') s.todo.unshift({ t: 'load', who: id })
  if (p === 'mimic') s.todo.unshift({ t: 'mimic', who: id })
}
function obtain(s: State, id: string, card: Card, say: Say) {
  const p = powerOf(card), c = cardOf(card)
  say('buy', \`\${s.names[id]} buys \${c.name}\`, id)
  if (c.keep) s.cards[id]!.push(card)
  gainStars(s, id, count(s, id, 'press'))
  if (c.keep) return arrive(s, id, p)
  s.discard.push(card)
  const others = clockwise(s, id).filter((o) => o !== id)
  const hits = (whom: string[], n: number) => s.todo.unshift(...strike(s, id, whom, n))
  switch (p) {
    case 'flat': return gainStars(s, id, 3)
    case 'train': return gainStars(s, id, 2)
    case 'kiosk': return gainStars(s, id, 1)
    case 'tower': return gainStars(s, id, 4)
    case 'energize': return gainEnergy(s, id, 9)
    case 'heal': return heal(s, id, 2)
    case 'nuclear': gainStars(s, id, 2); return heal(s, id, 3)
    case 'evacuate': for (const o of others) gainStars(s, o, -5); return
    case 'blast': return void hits(others, 2)
    case 'refinery': gainStars(s, id, 2); return void hits(others, 3)
    case 'bombs': return void hits([...others, id], 3)
    case 'fighters': gainStars(s, id, 5); return void hits([id], 4)
    case 'guard': gainStars(s, id, 2); return void hits([id], 2)
    case 'tanks': gainStars(s, id, 4); return void hits([id], 3)
    case 'storm': gainStars(s, id, 2); for (const o of others) s.energy[o]! -= Math.floor(s.energy[o]! / 2); return
    case 'frenzy': s.extra.unshift({ id, fewer: 0 }); return
    case 'drop': {
      gainStars(s, id, 2)
      if (inTokyo(s, id)) return
      if (s.city && bayOpen(s) && !s.bay) return enter(s, id, say, 'bay')
      return enter(s, id, say, 'city')
    }
  }
}
function begin(s: State, id: string, fewer: number, say: Say) {
  s.turn = id
  s.fewer = fewer
  s.dice = []
  s.rolls = 3 + count(s, id, 'brain')
  s.herd = 0
  s.probed = false
  s.hurtSomeone = false
  s.clawed = []
  s.shield = []
  if (inTokyo(s, id)) { const n = 2 + count(s, id, 'urban'); gainStars(s, id, n); say('score', \`\${s.names[id]} starts in Tokyo: \${plural(n, 'star')}\`, id) }
  if (has(s, id, 'battery')) { const n = Math.min(2, s.battery[id]!); s.battery[id]! -= n; gainEnergy(s, id, n); if (!s.battery[id]) useUp(s, id, 'battery') }
  s.todo = [{ t: 'roll' }]
}
function finish(s: State, winners: string[], reason: string, say: Say) { s.over = { winners, reason }; s.todo = []; say(winners.length ? 'win' : 'elimination', reason, winners[0]) }
/** Carries on until somebody has to decide. */
function run(s: State, rng: Rng, say: Say) {
  for (;;) {
    if (s.over) return
    const t = s.todo[0]
    if (t?.t !== 'hit') {
      const left = alive(s)
      if (!left.length) return finish(s, [], 'All monsters are out. Everybody loses!', say)
      if (left.length === 1) return finish(s, left, \`\${s.names[left[0]!]} is the last one standing\`, say)
      closeBay(s)
    }
    if (!t) return
    if (decider(s, t)) return
    s.todo.shift()
    if ('who' in t ? s.out.includes(t.who) : s.out.includes(s.turn) && t.t !== 'close' && t.t !== 'next') continue
    switch (t.t) {
      case 'resolve': s.todo.unshift(...resolve(s, say)); break
      case 'hearts': if (!inTokyo(s, s.turn) && t.left) { const b = s.hearts[s.turn]!; heal(s, s.turn, t.left - (t.healed ? count(s, s.turn, 'regrow') : 0)); if (s.hearts[s.turn]! > b) say('heal', \`\${s.names[s.turn]} gains \${plural(s.hearts[s.turn]! - b, 'heart')}\`, s.turn) } break
      case 'hit': {
        if (t.ready) { lose(s, t, say); break }
        let n = t.n
        if (n === 1 && has(s, t.who, 'armor')) n = 0
        for (let c = count(s, t.who, 'camouflage'); c > 0; c--) for (let i = n; i > 0; i--) if (randomInt(rng, 1, 6) === HEART) n--
        if (n < t.n) say('miss', \`\${s.names[t.who]} shrugs off \${plural(t.n - n, 'heart')}\`, t.who)
        if (n > 0) s.todo.unshift({ ...t, n, ready: true })
        break
      }
      case 'enter': if (!inTokyo(s, s.turn)) { if (!s.city) enter(s, s.turn, say, 'city'); else if (bayOpen(s) && !s.bay) enter(s, s.turn, say, 'bay') } break
      case 'close': {
        const id = s.turn
        if (!s.out.includes(id)) {
          gainStars(s, id, Math.floor(s.energy[id]! / 6) * count(s, id, 'hoarder'))
          if (!s.energy[id] && has(s, id, 'solar')) gainEnergy(s, id, count(s, id, 'solar'))
          if (!s.hurtSomeone) gainStars(s, id, count(s, id, 'herbivore'))
          if (s.poison[id]) s.todo.unshift({ t: 'hit', who: id, by: null, n: s.poison[id]!, claws: false })
        }
        s.todo.push({ t: 'next' })
        break
      }
      case 'next': {
        const left = alive(s)
        for (const id of left) if (has(s, id, 'underdog') && left.every((o) => o === id || s.stars[o]! > s.stars[id]!)) gainStars(s, id, count(s, id, 'underdog'))
        const top = left.filter((id) => s.stars[id]! >= s.config.goal)
        if (top.length) { const w = top.includes(s.turn) ? s.turn : top.reduce((a, b) => (s.stars[b]! > s.stars[a]! ? b : a)); return finish(s, [w], \`\${s.names[w]} has \${s.stars[w]} stars\`, say) }
        let next = s.extra.shift()
        while (next && s.out.includes(next.id)) next = s.extra.shift()
        if (next) { say('round', \`\${s.names[next.id]} takes another turn\`, next.id); begin(s, next.id, next.fewer, say); break }
        const id = nextAfter(s.order, s.seat, (o) => !s.out.includes(o))
        if (s.order.indexOf(id) <= s.order.indexOf(s.seat)) s.round++
        s.seat = id
        begin(s, id, 0, say)
        break
      }
    }
  }
}
/** Dice to throw at the start of this turn. */
const handful = (s: State) => Math.max(0, 6 + count(s, s.turn, 'head') - s.shrink[s.turn]! - s.fewer)
const subsets = (n: number): number[][] => Array.from({ length: 2 ** n - 1 }, (_, i) => Array.from({ length: n }, (_, b) => b).filter((b) => ((i + 1) >> b) & 1))
function legal(s: State, id: string): Action[] {
  const t = s.todo[0]
  if (s.over || !t || decider(s, t) !== id) return []
  const patch: Action[] = canPatch(s, id) ? [{ type: 'patch' }] : []
  const dice = s.dice.map((_, i) => i)
  switch (t.t) {
    case 'roll': {
      const swap: Action[] = !s.dice.length && !s.probed && s.cards[id]!.some((c) => powerOf(c) === 'mimic') && s.energy[id]! >= 1 ? copyable(s, id).map((card) => ({ type: 'mimic', card })) : []
      if (!s.dice.length) return handful(s) ? [{ type: 'roll', again: [] }, ...swap, ...patch] : [{ type: 'stop' }, ...patch]
      const set = (by: By, faces: number[]): Action[] => dice.flatMap((die) => faces.filter((f) => f !== s.dice[die]).map((face): Action => ({ type: 'set', die, face, by })))
      return [
        ...(s.rolls > 0 ? subsets(s.dice.length).map((again): Action => ({ type: 'roll', again })) : []), { type: 'stop' }, ...patch,
        ...(has(s, id, 'dweller') ? dice.filter((i) => s.dice[i] === 3).map((die): Action => ({ type: 'dwell', die })) : []),
        ...(s.herd < count(s, id, 'herd') ? set('herd', [1]) : []), ...(has(s, id, 'stretchy') && s.energy[id]! >= 2 ? set('stretchy', [1, 2, 3, 4, 5, 6]) : []), ...(has(s, id, 'twist') ? set('twist', [1, 2, 3, 4, 5, 6]) : []),
        ...(has(s, id, 'telepath') && s.energy[id]! >= 1 && !s.probed ? [{ type: 'telepath' } as const] : []), ...(s.smoke[id] && !s.probed ? [{ type: 'smoke' } as const] : []),
      ]
    }
    case 'probe': return [...dice.map((die): Action => ({ type: 'probe', die })), { type: 'pass' }]
    case 'hearts': return [...(s.hearts[id]! < mostHearts(s, id) ? [{ type: 'heart', use: 'self' } as const] : []), ...heartUses(s), { type: 'done' }]
    case 'hit': return [...(t.claws && has(s, id, 'jets') && inTokyo(s, id) ? [{ type: 'yield' } as const] : []), ...(has(s, id, 'wings') && s.energy[id]! >= 2 ? [{ type: 'wings' } as const] : []), ...patch, { type: 'take-it' }]
    case 'yield': return [{ type: 'yield' }, { type: 'stay' }, ...patch]
    case 'buy': return [...shopping(s, id), ...patch, { type: 'done' }]
    case 'offer': return [...t.cards.filter((c) => s.shop.includes(c) && price(s, id, c) <= s.energy[id]!).map((card): Action => ({ type: 'buy', card })), { type: 'pass' }]
    case 'load': return Array.from({ length: s.energy[id]! + 1 }, (_, n) => ({ type: 'load', n }))
    case 'mimic': return copyable(s, id).map((card) => ({ type: 'mimic', card }))
    case 'end': return [...s.cards[id]!.map((card): Action => ({ type: 'morph', card })), ...patch, { type: 'done' }]
    default: return []
  }
}

export const engine: GameDefinition<State, Action, Config> = {
  id: 'monster-matinee',
  version: '1.0.0',
  title: 'Monster Matinee',
  tagline: 'Stomp, roar and hold the city. Plays by the rules of King of Tokyo.',
  description: 'Giant monsters fight for Tokyo at the drive-in. Roll for stars, Energy, hearts and claws. Whoever stands in the city hits everybody and is hit by everybody. Reach 20 stars, or be the last one on your feet.',
  galaxy: 'The Classics',
  solarSystem: 'Dice Games',
  parentGameId: null,
  minPlayers: 2,
  maxPlayers: 6,
  engineLimits: { min: 2, max: 6 },
  estimatedDuration: [20, 35],
  difficulty: 'easy',
  ageGuidance: '8+',
  mechanics: ['Dice', 'Push your luck', 'Fighting', 'Power cards'],
  tags: ['family', 'groups', 'lively'],
  components: ['6 dice, and 2 more for some cards', '66 Power cards', 'Tokyo City and Tokyo Bay', 'Energy', 'Smoke, Shrink and Poison tokens'],
  objective: 'Reach 20 stars, or be the last monster standing.',
  credits: 'Original edition with its own art and wording. Plays by the rules of King of Tokyo. Unofficial. Not connected with the publisher.',
  rules: (c) => [
    { title: 'Goal', body: \`You win with \${c.goal} Victory Points (stars) at the end of a turn, or when all others are out. Everybody starts with \${c.hearts} hearts and no stars.\` },
    { title: 'Roll dice', body: 'Roll six dice up to three times. After each roll keep the ones you like, and you may roll kept dice again later.' },
    { title: 'Resolve dice', body: 'Three of the same number are worth that many stars, and each further one of them 1 more. Each bolt is 1 Energy. Each heart gives you 1 heart back, but not in Tokyo, and never above the maximum.' },
    { title: 'Smash', body: 'Each claw costs a heart. From outside you hit the monsters in Tokyo. From Tokyo you hit everybody outside. If claws hurt you in Tokyo, you may yield and leave.' },
    { title: 'Tokyo', body: 'If Tokyo City is empty after your roll, you have to enter it. That is worth 1 star, and 2 stars whenever you start your turn there. With five or six monsters Tokyo Bay is open too, and works the same way. It closes when four are left.' },
    { title: 'Buy Power cards', body: 'Pay Energy for any of the three face-up cards. Keep cards stay with you, Discard cards work once. For 2 Energy you may sweep all three away. Go on as long as you can pay.' },
    { title: 'Losing', body: 'A monster with no hearts is out. If you reach the goal and lose your last heart in the same turn, you are out. If all go down at once, everybody loses.' },
    { title: 'Tokens', body: 'A Poison token costs you 1 heart at the end of each of your turns. A Shrink token costs you one die. Outside Tokyo a heart die takes one off instead of healing.' },
  ],
  defaultConfiguration: { goal: 20, hearts: 10 },
  configurationSchema: config,
  configurationFields: [
    { key: 'goal', type: 'choice', label: 'Stars to win', help: 'The original plays to 20.', options: [{ value: 10, label: '10, a short show' }, { value: 15, label: '15' }, { value: 20, label: '20' }] },
    { key: 'hearts', type: 'choice', label: 'Hearts', help: 'The original gives everybody 10.', options: [{ value: 8, label: '8, a rough night' }, { value: 10, label: '10' }, { value: 12, label: '12' }] },
  ],
  artwork: { skin: 'monster-matinee', planet: 'molten', landscape: 'peaks', primary: '#E8502F', secondary: '#1C1430', accent: '#F9E27D', sky: '#3FB6A8', ground: '#160F26' },

  createInitialState({ players, config, rng }) {
    const seats = seatsOf(players)
    const each = <T>(v: () => T): Table<T> => Object.fromEntries(seats.order.map((id) => [id, v()]))
    const deck = shuffle(rng, DECK)
    const lead = seats.order[randomInt(rng, 0, seats.order.length - 1)]!
    const s: State = { ...seats, config, stars: each(() => 0), hearts: each(() => config.hearts), energy: each(() => 0), cards: each(() => []), copies: each(() => null), smoke: each(() => 0), battery: each(() => 0), poison: each(() => 0), shrink: each(() => 0), city: null, bay: null, out: [], deck: deck.slice(3), shop: deck.slice(0, 3), discard: [], turn: lead, seat: lead, extra: [], fewer: 0, todo: [], dice: [], rolls: 3, herd: 0, probed: false, hurtSomeone: false, clawed: [], shield: [], round: 1, n: 0, change: {}, last: null, over: null }
    begin(s, lead, 0, () => {})
    return s
  },
  getActivePlayers: (s) => { const t = s.todo[0]; const who = !s.over && t ? decider(s, t) : null; return who ? [who] : [] },
  getLegalActions: (s, id) => legal(s, id),
  validateAction(s, id, action) {
    return judge(this, s, id, action, (a) => {
      const t = s.todo[0]!
      if (a.type === 'roll') return t.t !== 'roll' ? 'The dice are done.' : s.rolls ? 'Choose which dice to roll again.' : 'You have no rolls left.'
      if (a.type === 'buy' || a.type === 'sweep' || a.type === 'take' || a.type === 'sneak') return t.t === 'buy' || t.t === 'offer' ? 'You do not have enough Energy for that.' : 'You can buy cards after the dice.'
      if (a.type === 'yield') return 'You can only leave Tokyo when claws have hurt you.'
      return 'That is not possible now.'
    })
  },
  applyAction(prev, id, a, rng) {
    const s = structuredClone(prev)
    const events: GameEvent[] = []
    const say: Say = (kind, text, who) => events.push({ kind, text, ...(who ? { playerId: who } : {}) })
    const name = s.names[id]!, t = s.todo[0]!
    const die = () => randomInt(rng, 1, 6)
    switch (a.type) {
      case 'roll':
        if (!s.dice.length) s.dice = Array.from({ length: handful(s) }, die); else for (const i of a.again) s.dice[i] = die()
        s.rolls--
        say('roll', \`\${name} rolls \${a.again.length ? plural(a.again.length, 'die', 'dice') : 'the dice'}\`, id)
        break
      case 'dwell': s.dice[a.die] = die(); say('roll', \`\${name} rolls a 3 again\`, id); break
      case 'set':
        s.dice[a.die] = a.face
        if (a.by === 'herd') s.herd++
        if (a.by === 'stretchy') s.energy[id]! -= 2
        if (a.by === 'twist') useUp(s, id, 'twist')
        say('swap', \`\${name} turns a die to \${faceName(a.face)}\`, id)
        break
      case 'telepath': s.energy[id]!--; s.rolls++; say('claim', \`\${name} gets one more roll\`, id); break
      case 'smoke': s.rolls++; s.smoke[id]!--; if (!s.smoke[id]) useUp(s, id, 'smoke'); say('claim', \`\${name} gets one more roll\`, id); break
      case 'patch': s.energy[id]! -= 2; heal(s, id, 1); say('heal', \`\${name} puts on a bandage\`, id); break
      case 'stop': s.todo.splice(0, 1, ...(s.probed || !s.dice.length ? [] : clockwise(s, id).filter((o) => has(s, o, 'probe')).map((who): Task => ({ t: 'probe', who }))), { t: 'resolve' }); s.probed = true; break
      case 'probe': {
        s.dice[a.die] = die()
        say('swap', \`\${name} makes \${s.names[s.turn]} roll a die again: \${faceName(s.dice[a.die]!)}\`, id)
        if (s.dice[a.die] === HEART) useUp(s, id, 'probe')
        s.todo.shift()
        if (setPowers(s, s.turn) && s.todo[s.todo.length - 1]?.t === 'resolve' && !s.todo.some((x) => x.t === 'roll')) { s.rolls = 0; s.todo.splice(s.todo.length - 1, 0, { t: 'roll' }) }
        break
      }
      case 'pass': s.todo.shift(); break
      case 'heart': {
        if (t.t === 'hearts') t.left--
        // The extra heart of a Fast Healer counts once for all dice together.
        if (a.use === 'self') { if (t.t === 'hearts' && t.healed) s.hearts[id]!++; else heal(s, id, 1); if (t.t === 'hearts') t.healed = true }
        else if (a.use === 'other') { const who = a.who!, pay = Math.min(2, s.energy[who]!); heal(s, who, 1); s.energy[who]! -= pay; gainEnergy(s, id, pay); say('heal', \`\${name} heals \${s.names[who]}\`, id) }
        else { s[a.use][id]!--; say('heal', \`\${name} gets rid of a \${a.use === 'poison' ? 'Poison' : 'Shrink'} token\`, id) }
        break
      }
      case 'wings': s.energy[id]! -= 2; s.shield.push(id); s.todo.shift(); say('miss', \`\${name} flies out of reach\`, id); break
      case 'take-it': { const x = s.todo.shift() as Extract<Task, { t: 'hit' }>; lose(s, x, say); break }
      case 'yield': {
        const flown = t.t === 'hit'
        s.todo = s.todo.filter((x) => !((x.t === 'yield' || x === t) && 'who' in x && x.who === id))
        leave(s, id)
        say('move', \`\${name} yields Tokyo\`, id)
        // The digger leaves a hole for whoever comes next, but only when somebody takes the place.
        if (has(s, id, 'burrow') && !inTokyo(s, s.turn)) s.todo.splice(flown ? s.todo.findIndex((x) => x.t !== 'hit') : 0, 0, ...strike(s, id, [s.turn], count(s, id, 'burrow')))
        break
      }
      case 'stay': s.todo.shift(); say('claim', \`\${name} stays in Tokyo\`, id); break
      case 'buy': {
        s.energy[id]! -= price(s, id, a.card)
        s.shop = s.shop.filter((c) => c !== a.card)
        if (t.t === 'offer') t.cards = t.cards.filter((c) => c !== a.card)
        obtain(s, id, a.card, say)
        restock(s, rng)
        break
      }
      case 'sneak': { const c = s.deck.shift()!; s.energy[id]! -= price(s, id, c); obtain(s, id, c, say); break }
      case 'take': {
        const pay = price(s, id, a.card), p = powerOf(a.card)
        s.energy[id]! -= pay
        gainEnergy(s, a.from, pay)
        s.cards[a.from] = s.cards[a.from]!.filter((c) => c !== a.card)
        const left = { smoke: s.smoke[a.from]!, battery: s.battery[a.from]! }
        s.cards[id]!.push(a.card)
        gainStars(s, id, count(s, id, 'press'))
        say('steal', \`\${name} takes \${cardOf(a.card).name} from \${s.names[a.from]}\`, id)
        // Tokens stay on the card, so it does not start afresh.
        if (p === 'smoke') { s.smoke[id]! += left.smoke } else if (p === 'battery') s.battery[id]! += left.battery; else arrive(s, id, p)
        if (p === 'mimic') s.copies[id] = null
        tidy(s)
        break
      }
      case 'sweep': s.energy[id]! -= 2; s.discard.push(...s.shop); s.shop = []; say('swap', \`\${name} sweeps the cards away\`, id); restock(s, rng); break
      case 'done': if (t.t === 'hearts') t.left = 0; else s.todo.shift(); break
      case 'load': s.todo.shift(); s.energy[id]! -= a.n; s.battery[id]! += 2 * a.n; if (!s.battery[id]) useUp(s, id, 'battery'); break
      case 'mimic':
        if (t.t === 'mimic') s.todo.shift(); else s.energy[id]!--
        s.copies[id] = a.card
        tidy(s)
        say('swap', \`\${name} copies \${cardOf(a.card).name}\`, id)
        arrive(s, id, powerOf(a.card))
        break
      case 'morph': s.cards[id] = s.cards[id]!.filter((c) => c !== a.card); s.discard.push(a.card); gainEnergy(s, id, cardOf(a.card).cost); tidy(s); say('swap', \`\${name} trades in \${cardOf(a.card).name}\`, id); break
    }
    run(s, rng, say)
    s.n++
    s.last = { playerId: id, text: events.filter((e) => !['round'].includes(e.kind)).at(-1)?.text ?? '' }
    s.change = Object.fromEntries(s.order.flatMap((o) => { const c = { stars: s.stars[o]! - prev.stars[o]!, hearts: s.hearts[o]! - prev.hearts[o]!, energy: s.energy[o]! - prev.energy[o]! }; return c.stars || c.hearts || c.energy ? [[o, c]] : [] }))
    return { state: s, events }
  },
  getPublicState: (s): Public => {
    const t = s.todo[0] ?? null
    return {
      config: s.config, order: s.order, stars: s.stars, hearts: s.hearts, most: Object.fromEntries(s.order.map((id) => [id, mostHearts(s, id)])), energy: s.energy, cards: s.cards, copies: s.copies, smoke: s.smoke, battery: s.battery, poison: s.poison, shrink: s.shrink, city: s.city, bay: s.bay, bayOpen: bayOpen(s), out: s.out, deck: s.deck.length, shop: s.shop,
      prices: Object.fromEntries([...s.shop, ...s.order.flatMap((o) => s.cards[o]!)].map((c) => [c, price(s, (t && decider(s, t)) ?? s.turn, c)])), turn: s.turn, waiting: (t && decider(s, t)) ?? s.turn, task: t, dice: s.dice, rolls: s.rolls, count: handful(s), round: s.round, n: s.n, change: s.change, last: s.last, over: s.over, shield: s.shield,
      tally: Object.fromEntries(s.order.map((id) => [id, s.out.includes(id) ? 'Out' : \`\${s.stars[id]} ★ \${s.hearts[id]} ♥\`])), progress: { label: 'Most stars', text: \`\${Math.max(...s.order.map((id) => s.stars[id]!))} of \${s.config.goal}\`, value: Math.min(1, Math.max(...s.order.map((id) => s.stars[id]!)) / s.config.goal) },
    }
  },
  getPlayerState: (s, id): Private => ({ peek: s.todo[0]?.t === 'buy' && s.turn === id && has(s, id, 'lab') ? (s.deck[0] ?? null) : null }),
  getGameResult(s): GameResult | null {
    if (!s.over) return null
    // Those knocked out later did better.
    const score = (id: string) => (s.out.includes(id) ? s.out.indexOf(id) - 100 : s.stars[id]!)
    const ranking = rankBy(s.order, score, (id) => (s.out.includes(id) ? 'Knocked out' : \`\${plural(s.stars[id]!, 'star')}, \${plural(s.hearts[id]!, 'heart')}\`), s.over.winners).map((r) => ({ ...r, score: s.stars[r.playerId]! }))
    return { outcome: s.over.winners.length ? 'win' : 'draw', winnerIds: s.over.winners, reason: s.over.reason, ...(s.over.winners.length ? {} : { headline: 'No monster is left!' }), ranking, stats: [{ label: 'Rounds', value: String(s.round) }, { label: 'Knocked out', value: String(s.out.length) }] }
  },
  ...saves<State>(),
  removePlayer(prev, id) {
    const s = structuredClone(prev)
    const events: GameEvent[] = [{ kind: 'left', playerId: id, text: \`\${s.names[id]} left the game\` }]
    if (s.over || !s.order.includes(id)) return { state: s, events: [] }
    const say: Say = (kind, text, who) => events.push({ kind, text, ...(who ? { playerId: who } : {}) })
    s.discard.push(...s.cards[id]!)
    s.cards[id] = []
    leave(s, id)
    const next = nextAfter(s.order, s.seat, (o) => o !== id && !s.out.includes(o))
    const wasTurn = s.turn === id
    s.order = s.order.filter((o) => o !== id)
    s.out = s.out.filter((o) => o !== id)
    s.extra = s.extra.filter((x) => x.id !== id)
    s.todo = s.todo.filter((t) => !('who' in t) || t.who !== id).map((t) => (t.t === 'hit' && t.by === id ? { ...t, by: null } : t))
    s.clawed = s.clawed.filter((o) => o !== id)
    if (s.last?.playerId === id) s.last = null
    delete s.change[id]
    tidy(s)
    if (s.seat === id) s.seat = next
    if (alive(s).length > 1) closeBay(s)
    if (alive(s).length === 1) finish(s, alive(s), 'The others left', say)
    else if (wasTurn) begin(s, s.seat, 0, say)
    return { state: s, events }
  },
}
`;export{e as default};