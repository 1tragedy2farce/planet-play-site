var e=`/* Tiles are numbers: 0 to 103 are 1 to 13 in four colours, twice. 104 and 105 are the jokers. */
export const COLOURS = ['black', 'red', 'blue', 'orange'] as const
export const JOKERS = [104, 105]
export const TILES = 106
export const isJoker = (t: number) => t >= 104
export const numberOf = (t: number) => (t % 13) + 1
export const colourOfTile = (t: number) => Math.floor(t / 13) % 4
export const nameOf = (t: number) => (isJoker(t) ? 'joker' : \`\${COLOURS[colourOfTile(t)]} \${numberOf(t)}\`)
/** What a tile costs if you are still holding it. */
export const penalty = (t: number) => (isJoker(t) ? 30 : numberOf(t))
export const handValue = (rack: readonly number[]) => rack.reduce((n, t) => n + penalty(t), 0)

/** What a joker stands for: a number, in one of these colours. */
export interface Stand { n: number; colours: number[] }
export interface Meld { kind: 'run' | 'group'; points: number; jokers: Record<number, Stand> }

function group(set: readonly number[]): Meld | null {
  const plain = set.filter((t) => !isJoker(t))
  if (set.length < 3 || set.length > 4 || !plain.length) return null
  const n = numberOf(plain[0]!)
  const colours = plain.map(colourOfTile)
  if (plain.some((t) => numberOf(t) !== n) || new Set(colours).size !== colours.length) return null
  const missing = [0, 1, 2, 3].filter((c) => !colours.includes(c))
  return { kind: 'group', points: n * set.length, jokers: Object.fromEntries(set.filter(isJoker).map((j) => [j, { n, colours: missing }])) }
}
function run(set: readonly number[]): Meld | null {
  const at = set.findIndex((t) => !isJoker(t))
  if (set.length < 3 || at < 0) return null
  const colour = colourOfTile(set[at]!)
  const from = numberOf(set[at]!) - at
  // 1 is always the lowest number. It cannot follow 13.
  if (from < 1 || from + set.length - 1 > 13) return null
  if (set.some((t, i) => !isJoker(t) && (colourOfTile(t) !== colour || numberOf(t) !== from + i))) return null
  return { kind: 'run', points: set.reduce((n, _, i) => n + from + i, 0), jokers: Object.fromEntries(set.flatMap((t, i) => (isJoker(t) ? [[t, { n: from + i, colours: [colour] }]] : []))) }
}
/** Reads a set as it lies, left to right. With two jokers and one tile it may be either kind, and the dearer one counts. */
export function read(set: readonly number[]): Meld | null {
  const [a, b] = [group(set), run(set)]
  return a && b ? (a.points >= b.points ? a : b) : a ?? b
}
const fitsStand = (now: Stand | undefined, was: Stand) => !!now && now.n === was.n && now.colours.some((c) => was.colours.includes(c))

/** Puts tiles in a sensible order. Jokers stay what they were if they can, then fill gaps, then extend the top of a run. */
export function arrange(set: readonly number[], was: Record<number, Stand> = {}): number[] {
  const plain = set.filter((t) => !isJoker(t)).sort((a, b) => numberOf(a) - numberOf(b) || colourOfTile(a) - colourOfTile(b))
  const jokers = set.filter(isJoker)
  const tries: number[][] = [[...plain, ...jokers]]
  if (plain.length && jokers.length) {
    const low = numberOf(plain[0]!)
    for (let from = low; from > low - 3 && from >= 1; from--) for (const js of [jokers, [...jokers].reverse()]) {
      const left = [...js]
      const line = Array.from({ length: set.length }, (_, i) => plain.find((t) => numberOf(t) === from + i) ?? left.shift() ?? -1)
      if (!line.includes(-1) && new Set(line).size === set.length) tries.push(line)
    }
  }
  const good = tries.flatMap((line) => { const m = read(line); return m ? [{ line, kept: jokers.filter((j) => was[j] && fitsStand(m.jokers[j], was[j])).length }] : [] })
  return good.sort((a, b) => b.kept - a.kept)[0]?.line ?? [...plain, ...jokers]
}
export const standsOn = (table: readonly (readonly number[])[]): Record<number, Stand> => Object.assign({}, ...table.map((s) => read(s)?.jokers ?? {}))

/** Why this new table is not allowed, or null when it is. \`opened\` is whether the player has made their first play of 30 already. */
export function problem(table: readonly (readonly number[])[], sets: readonly (readonly number[])[], rack: readonly number[], opened: boolean): string | null {
  const laid = sets.flat()
  const old = new Set(table.flat())
  if (new Set(laid).size !== laid.length) return 'A tile can only be in one place.'
  const mine = laid.filter((t) => !old.has(t))
  if (mine.some((t) => !rack.includes(t))) return 'You can only play tiles from your own rack.'
  if ([...old].some((t) => !laid.includes(t))) return 'Every tile that was on the table must stay on the table.'
  if (!mine.length) return 'Play at least one tile from your rack, or draw.'
  const bad = sets.find((s) => !read(s))
  if (bad) return bad.length < 3 ? 'Every set needs three tiles or more.' : 'One of the sets is neither a group nor a run.'
  if (!opened) {
    const key = (s: readonly number[]) => [...s].sort((a, b) => a - b).join()
    const before = new Set(table.map(key))
    const fresh = sets.filter((s) => !before.has(key(s)))
    if (sets.length - fresh.length !== table.length) return 'Your first play must be new sets from your own rack.'
    const points = fresh.reduce((n, s) => n + read(s)!.points, 0)
    if (points < 30) return \`Your first play must be worth 30. This is \${points}.\`
    return null
  }
  const was = standsOn(table)
  const now = standsOn(sets)
  for (const [joker, stand] of Object.entries(was)) {
    const j = Number(joker)
    if (fitsStand(now[j], stand)) continue
    if (!mine.some((t) => !isJoker(t) && numberOf(t) === stand.n && stand.colours.includes(colourOfTile(t)))) return \`To free a joker, put a \${stand.colours.map((c) => COLOURS[c]).join(' or ')} \${stand.n} from your rack in its place.\`
    if (sets.find((s) => s.includes(j))!.filter((t) => mine.includes(t)).length < 2) return 'A joker you free must go into a set with two or more tiles from your rack.'
  }
  return null
}

/** Sets that can be made from the rack alone. Jokers are left out: when to spend one is for the player to decide. */
export function setsIn(rack: readonly number[]): number[][] {
  const at = (c: number, n: number) => rack.find((t) => !isJoker(t) && colourOfTile(t) === c && numberOf(t) === n)
  const out: number[][] = []
  for (let c = 0; c < 4; c++) for (let from = 1; from <= 11; from++) {
    const line: number[] = []
    for (let n = from; n <= 13; n++) {
      const t = at(c, n)
      if (t === undefined) break
      line.push(t)
      if (line.length >= 3) out.push([...line])
    }
  }
  for (let n = 1; n <= 13; n++) {
    const same = [0, 1, 2, 3].flatMap((c) => at(c, n) ?? [])
    if (same.length >= 3) out.push(same)
    if (same.length === 4) for (const skip of same) out.push(same.filter((t) => t !== skip))
  }
  return out
}
/** Straightforward plays: sets from the rack, and single tiles added to sets on the table. */
export function simplePlays(table: readonly (readonly number[])[], rack: readonly number[], opened: boolean): number[][][] {
  const now = table.map((s) => [...s])
  const sets = setsIn(rack).sort((a, b) => read(b)!.points - read(a)!.points)
  if (!opened) {
    const plays: number[][][] = []
    for (let first = 0; first < sets.length; first++) {
      const pick: number[][] = []
      for (const s of [sets[first]!, ...sets]) if (!s.some((t) => pick.flat().includes(t))) pick.push(s)
      if (pick.reduce((n, s) => n + read(s)!.points, 0) >= 30) plays.push([...now, ...pick])
    }
    return plays.slice(0, 6)
  }
  const plays: number[][][] = sets.slice(0, 12).map((s) => [...now, s])
  const was = standsOn(table)
  for (const t of rack) now.forEach((s, i) => {
    if (plays.length >= 40 || isJoker(t)) return
    const next = now.map((x, k) => (k === i ? arrange([...s, t], was) : x))
    if (!problem(table, next, rack, true)) plays.push(next)
  })
  return plays
}
`;export{e as default};