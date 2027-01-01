var e=`import { matchesLegal, no, ok, type GameDefinition, type RankedPlayer, type Validation } from '../../shared/game'
import { randomInt, type Rng } from '../../shared/rng'

/* Small helpers shared by the tabletop engines. Rules belong in the games, not here. */

export interface Seats { order: string[]; names: Record<string, string> }
export const seatsOf = (players: { id: string; name: string }[]): Seats => ({ order: players.map((p) => p.id), names: Object.fromEntries(players.map((p) => [p.id, p.name])) })

/** The next player clockwise who may act. Falls back to \`id\` when nobody else can. */
export function nextAfter(order: readonly string[], id: string, can: (id: string) => boolean = () => true): string {
  const from = order.indexOf(id)
  for (let i = 1; i <= order.length; i++) {
    const next = order[(from + i) % order.length]!
    if (can(next)) return next
  }
  return id
}

/** Everyone throws \`dice\` dice and the highest total starts. Ties throw again. */
export function highestStarts(rng: Rng, order: readonly string[], dice: number): { starter: string; total: number } {
  let left = [...order]
  for (;;) {
    const totals = left.map(() => Array.from({ length: dice }, () => randomInt(rng, 1, 6)).reduce((a, b) => a + b, 0))
    const total = Math.max(...totals)
    left = left.filter((_, i) => totals[i] === total)
    if (left.length === 1) return { starter: left[0]!, total }
  }
}

export const newSeed = (rng: Rng) => Math.floor(rng.next() * 2 ** 32)

/** The usual checks around "is it in the list of legal moves", with a useful reason when it is not. */
export function judge<S extends Seats>(g: Pick<GameDefinition<S>, 'getGameResult' | 'getActivePlayers' | 'getLegalActions'>, s: S, id: string, action: unknown, why: string | ((a: Record<string, unknown>) => string) = 'That is not a move in this game.'): Validation {
  if (g.getGameResult(s)) return no('This game is over.')
  if (!s.order.includes(id)) return no('You are not playing in this game.')
  const active = g.getActivePlayers(s)
  if (!active.includes(id)) return no(active.length === 1 ? \`It is \${s.names[active[0]!]}'s turn.\` : 'It is not your turn yet.')
  if (matchesLegal(g.getLegalActions(s, id), action)) return ok
  return no(typeof why === 'string' ? why : why(action && typeof action === 'object' && !Array.isArray(action) ? (action as Record<string, unknown>) : {}))
}

/** Highest score first, sharing a rank when tied. \`first\` puts the winners on top whatever they scored. */
export function rankBy(order: readonly string[], score: (id: string) => number, detail: (id: string) => string, first: readonly string[] = []): RankedPlayer[] {
  const top = (id: string) => (first.includes(id) ? 1 : 0)
  const better = (a: string, b: string) => top(b) - top(a) || score(b) - score(a)
  return [...order].sort(better).map((playerId) => ({ playerId, score: score(playerId), detail: detail(playerId), rank: 1 + order.filter((o) => better(o, playerId) < 0).length }))
}

export const saves = <S>() => ({ serializeState: (s: S) => JSON.stringify(s), restoreState: (d: string) => JSON.parse(d) as S })

/** A turn or round against the clock. The game keeps \`left\` seconds in its state and takes TICK off with every timed step, so a phone that reloads is never more than one tick wrong. */
export const TICK = 5
export const tick = (left: number, key: string) => ({ afterMs: Math.min(TICK, left) * 1000, key: \`\${key}-\${left}\` })
`;export{e as default};