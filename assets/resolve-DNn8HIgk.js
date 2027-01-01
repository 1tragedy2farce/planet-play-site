var e=`import { coastsOf, isSea, nameOf, nextTo, provOf, seasOf, shoresOf, type Kind, type Loc, type Power, type Prov } from './europe'

/* Orders, which of them are possible, and what happens when all of them are carried out at once. */

export interface Unit { power: Power; kind: Kind; at: Loc }
/** A supported hold has the same province twice. \`via\` sends an Army by convoy although it could walk. */
export type Order = { do: 'hold' } | { do: 'move'; to: Loc; via?: true } | { do: 'support'; from: Prov; to: Prov } | { do: 'convoy'; from: Prov; to: Prov }
export interface Result { unit: Unit; order: Order; ok: boolean; /** The province the attack came from. */ dislodged: Prov | null }

const unitAt = (units: readonly Unit[], p: Prov) => units.findIndex((u) => provOf(u.at) === p)
/** Coasts an Army in \`from\` can be taken to by the Fleets at sea, using only the seas in \`fleets\`. */
export function convoyShores(fleets: ReadonlySet<Prov>, from: Prov): { seas: Prov[]; shores: Prov[] } {
  const seas = seasOf(from).filter((s) => fleets.has(s))
  for (const s of seas) for (const n of nextTo('F', s)) { const p = provOf(n); if (fleets.has(p) && !seas.includes(p)) seas.push(p) }
  return { seas, shores: [...new Set(seas.flatMap(shoresOf))].filter((p) => p !== from) }
}
const atSea = (units: readonly Unit[], but = -1) => new Set(units.flatMap((u, i) => (i !== but && u.kind === 'F' && isSea(provOf(u.at)) ? [provOf(u.at)] : [])))
/** Every order that makes sense for a unit. \`shut\` holds provinces nobody may enter. */
export function ordersFor(units: readonly Unit[], i: number, shut: ReadonlySet<Prov> = new Set()): Order[] {
  const u = units[i]!
  const here = provOf(u.at)
  const open = (l: Loc) => !shut.has(provOf(l))
  const near = nextTo(u.kind, u.at).filter(open)
  const fleets = atSea(units)
  const out: Order[] = [{ do: 'hold' }, ...near.map((to): Order => ({ do: 'move', to }))]
  if (u.kind === 'A' && !isSea(here)) for (const to of convoyShores(fleets, here).shores) if (open(to)) out.push(near.includes(to) ? { do: 'move', to, via: true } : { do: 'move', to })
  // Support goes to a province this unit could enter itself, whatever the coast.
  const reach = [...new Set(near.map(provOf))]
  units.forEach((o, j) => {
    if (j === i) return
    const from = provOf(o.at)
    if (reach.includes(from)) out.push({ do: 'support', from, to: from })
    const goes = new Set([...nextTo(o.kind, o.at).map(provOf), ...(o.kind === 'A' ? convoyShores(atSea(units, i), from).shores : [])])
    for (const to of reach) if (to !== from && goes.has(to)) out.push({ do: 'support', from, to })
  })
  if (u.kind === 'F' && isSea(here)) units.forEach((o) => { if (o.kind !== 'A') return; const from = provOf(o.at); const { seas, shores } = convoyShores(fleets, from); if (seas.includes(here)) for (const to of shores) if (open(to)) out.push({ do: 'convoy', from, to }) })
  return out
}
export const supportsHold = (o: Order) => o.do === 'support' && o.from === o.to

/** Decides all orders at once. The idea of guessing an answer and seeing whether it holds is Lucas Kruijswijk's, "The Math of Adjudication". */
export function resolve(units: readonly Unit[], orders: readonly Order[]): { results: Result[]; contested: Prov[] } {
  const prov = units.map((u) => provOf(u.at))
  const goal = orders.map((o) => (o.do === 'move' ? provOf(o.to) : null))
  const into = (p: Prov) => goal.flatMap((g, i) => (g === p ? [i] : []))
  /** The Fleets that were ordered to carry this Army. */
  const carriers = orders.map((o, i) => (o.do === 'move' && units[i]!.kind === 'A' ? orders.flatMap((c, j) => (c.do === 'convoy' && c.from === prov[i] && c.to === goal[i] && units[j]!.kind === 'F' && isSea(prov[j]!) ? [j] : [])) : []))
  const route = (i: number, usable: (fleet: number) => boolean) => convoyShores(new Set(carriers[i]!.filter(usable).map((j) => prov[j]!)), prov[i]!).shores.includes(goal[i]!)
  // By land when possible, unless a Fleet of the same country is part of the convoy or the order says "via convoy".
  const sails = orders.map((o, i) => {
    if (o.do !== 'move' || units[i]!.kind !== 'A') return false
    if (!nextTo('A', units[i]!.at).includes(goal[i]!)) return true
    if (!route(i, () => true)) return false
    const { seas } = convoyShores(new Set(carriers[i]!.map((j) => prov[j]!)), prov[i]!)
    return Boolean(o.via) || carriers[i]!.some((j) => units[j]!.power === units[i]!.power && seas.includes(prov[j]!))
  })
  const sunk = new Set<number>()
  const sinking = (fleet: number) => into(prov[fleet]!).some((m) => decide(m))
  const arrives = (i: number, without: Prov | null = null) => !sails[i] || (!sunk.has(i) && route(i, (f) => prov[f] !== without && !sinking(f)))
  /** The unit coming the other way, when neither goes by sea. */
  const facing = (i: number) => { const j = unitAt(units, goal[i]!); return j >= 0 && goal[j] === prov[i] && !sails[i] && !sails[j] ? j : -1 }
  const supporters = (from: Prov, to: Prov) => orders.flatMap((o, i) => (o.do === 'support' && o.from === from && o.to === to ? [i] : []))
  const backing = (from: Prov, to: Prov, not: Power | null = null) => supporters(from, to).filter((i) => units[i]!.power !== not && decide(i)).length
  function hold(p: Prov) { const i = unitAt(units, p); return i < 0 ? 0 : goal[i] ? (decide(i) ? 0 : 1) : 1 + backing(p, p) }
  function attack(i: number): number {
    if (!arrives(i)) return 0
    const there = unitAt(units, goal[i]!)
    if (there < 0 || (goal[there] && facing(i) < 0 && decide(there))) return 1 + backing(prov[i]!, goal[i]!)
    return units[there]!.power === units[i]!.power ? 0 : 1 + backing(prov[i]!, goal[i]!, units[there]!.power)
  }
  function prevent(i: number): number {
    if (!arrives(i)) return 0
    const f = facing(i)
    return f >= 0 && decide(f) ? 0 : 1 + backing(prov[i]!, goal[i]!)
  }
  function judge(i: number): boolean {
    const o = orders[i]!
    if (o.do === 'support') {
      return !into(prov[i]!).some((m) => {
        if (units[m]!.power === units[i]!.power) return false
        // Only a successful attack stops support that is aimed at the attacker's own province.
        if (prov[m] === o.to) return decide(m)
        // An Army at sea does not cut support for an attack on a Fleet that it cannot do without.
        const needed = sails[m] && o.from !== o.to && carriers[m]!.some((c) => prov[c] === o.to) ? o.to : null
        return arrives(m, needed)
      })
    }
    const mine = attack(i)
    if (!mine) return false
    const f = facing(i)
    if (mine <= (f >= 0 ? 1 + backing(prov[f]!, goal[f]!) : hold(goal[i]!))) return false
    return into(goal[i]!).every((j) => j === i || mine > prevent(j))
  }
  const state = units.map(() => 'open' as 'open' | 'guess' | 'done')
  const answer = units.map(() => false)
  let chain: number[] = []
  function decide(i: number): boolean {
    if (state[i] === 'done') return answer[i]!
    if (state[i] === 'guess') { if (!chain.includes(i)) chain.push(i); return answer[i]! }
    const before = chain.length
    const undo = () => { for (const j of chain.slice(before)) if (j !== i) state[j] = 'open'; chain = chain.slice(0, before) }
    answer[i] = false; state[i] = 'guess'
    const first = judge(i)
    if (chain.length === before) { if ((state[i] as string) !== 'done') { answer[i] = first; state[i] = 'done' } return answer[i]! }
    if (chain[before] !== i) { chain.push(i); answer[i] = first; return first }
    // The answer depends on itself. Try the other guess.
    undo(); answer[i] = true; state[i] = 'guess'
    const second = judge(i)
    if (first === second) { undo(); answer[i] = first; state[i] = 'done'; return first }
    const loop = [...new Set([i, ...chain.slice(before)])]
    undo(); state[i] = 'open'
    // Two answers would fit. In a knot of convoys the Armies stay ashore. Anything else is units walking in a circle, and they all go.
    const wet = loop.filter((j) => sails[j] && carriers[j]!.some((c) => loop.some((m) => goal[m] === prov[c])))
    if (wet.length) for (const j of wet) { sunk.add(j); answer[j] = false; state[j] = 'done' }
    else for (const j of loop) if (goal[j]) { answer[j] = true; state[j] = 'done' }
    return decide(i)
  }
  const moved = units.map((_, i) => (goal[i] ? decide(i) : false))
  const winner = (p: Prov) => into(p).find((m) => moved[m])
  const dislodged = units.map((_, i) => { const w = moved[i] ? undefined : winner(prov[i]!); return w === undefined ? null : prov[w]! })
  const results = units.map((unit, i): Result => {
    const o = orders[i]!
    const ok = o.do === 'move' ? moved[i]! : o.do === 'support' ? decide(i) && (o.from === o.to ? unitAt(units, o.from) >= 0 && !goal[unitAt(units, o.from)] : unitAt(units, o.from) >= 0 && goal[unitAt(units, o.from)] === o.to) : o.do === 'convoy' ? !dislodged[i] && unitAt(units, o.from) >= 0 && goal[unitAt(units, o.from)] === o.to && units[unitAt(units, o.from)]!.kind === 'A' : !dislodged[i]
    return { unit, order: o, ok, dislodged: dislodged[i]! }
  })
  const empty = (p: Prov) => winner(p) === undefined && (unitAt(units, p) < 0 || moved[unitAt(units, p)])
  const contested = [...new Set(goal.flatMap((g, i) => (g && !moved[i] && empty(g) && prevent(i) > 0 ? [g] : [])))]
  return { results, contested }
}
/** Where a dislodged unit may go: next door, free, not where the attack came from and not where a standoff just was. */
export function retreatsFor(r: Result, after: readonly Unit[], contested: readonly Prov[], shut: ReadonlySet<Prov> = new Set()): Loc[] {
  return nextTo(r.unit.kind, r.unit.at).filter((l) => { const p = provOf(l); return p !== r.dislodged && !contested.includes(p) && !shut.has(p) && unitAt(after, p) < 0 })
}
export const coastsFor = (kind: Kind, p: Prov): Loc[] => (kind === 'A' ? [p] : coastsOf(p))
export const orderText = (u: Unit, o: Order) => {
  const it = \`\${u.kind === 'A' ? 'Army' : 'Fleet'} \${nameOf(u.at)}\`
  return o.do === 'hold' ? \`\${it} holds\` : o.do === 'move' ? \`\${it} to \${nameOf(o.to)}\${o.via ? ' via convoy' : ''}\` : o.do === 'convoy' ? \`\${it} convoys \${nameOf(o.from)} to \${nameOf(o.to)}\` : o.from === o.to ? \`\${it} supports \${nameOf(o.from)}\` : \`\${it} supports \${nameOf(o.from)} to \${nameOf(o.to)}\`
}
`;export{e as default};