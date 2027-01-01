var e=`export const FUELS = ['coal', 'oil', 'garbage', 'uranium'] as const
export type Fuel = (typeof FUELS)[number]
export type Stock = Record<Fuel, number>
/** What a power plant burns. A hybrid takes coal and oil in any mix. */
export type Burns = Fuel | 'hybrid' | 'none'
export interface Plant { no: number; burns: Burns; needs: number; cities: number }

const plant = (no: number, burns: Burns, needs: number, cities: number): Plant => ({ no, burns, needs, cities })
/** The 42 power plants: number and lowest bid, fuel, how much of it, and how many cities. */
export const PLANTS: readonly Plant[] = [
  plant(3, 'oil', 2, 1), plant(4, 'coal', 2, 1), plant(5, 'hybrid', 2, 1), plant(6, 'garbage', 1, 1), plant(7, 'oil', 3, 2), plant(8, 'coal', 3, 2), plant(9, 'oil', 1, 1), plant(10, 'coal', 2, 2),
  plant(11, 'uranium', 1, 2), plant(12, 'hybrid', 2, 2), plant(13, 'none', 0, 1), plant(14, 'garbage', 2, 2), plant(15, 'coal', 2, 3), plant(16, 'oil', 2, 3), plant(17, 'uranium', 1, 2), plant(18, 'none', 0, 2),
  plant(19, 'garbage', 2, 3), plant(20, 'coal', 3, 5), plant(21, 'hybrid', 2, 4), plant(22, 'none', 0, 2), plant(23, 'uranium', 1, 3), plant(24, 'garbage', 2, 4), plant(25, 'coal', 2, 5), plant(26, 'oil', 2, 5),
  plant(27, 'none', 0, 3), plant(28, 'uranium', 1, 4), plant(29, 'hybrid', 1, 4), plant(30, 'garbage', 3, 6), plant(31, 'coal', 3, 6), plant(32, 'oil', 3, 6), plant(33, 'none', 0, 4), plant(34, 'uranium', 1, 5),
  plant(35, 'oil', 1, 5), plant(36, 'coal', 3, 7), plant(37, 'none', 0, 4), plant(38, 'garbage', 3, 7), plant(39, 'uranium', 1, 6), plant(40, 'oil', 2, 6), plant(42, 'coal', 2, 6), plant(44, 'none', 0, 5),
  plant(46, 'hybrid', 3, 7), plant(50, 'none', 0, 6),
]
const BY_NO = new Map(PLANTS.map((p) => [p.no, p]))
export const plantOf = (no: number) => BY_NO.get(no)!
/** The card that starts Step 3. It counts as the highest plant while it lies in the market. */
export const STEP3 = 99

/** Tokens in the whole game. */
export const TOKENS: Stock = { coal: 24, oil: 24, garbage: 24, uranium: 12 }
export const FIRST_MARKET: Stock = { coal: 24, oil: 18, garbage: 6, uranium: 2 }
const URANIUM_SPACES = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 14, 16]
/** What the cheapest token costs when this many lie in the market. The cheap spaces empty first and fill last. */
export const priceOf = (fuel: Fuel, count: number) => (fuel === 'uranium' ? URANIUM_SPACES[12 - count]! : 8 - Math.floor((count - 1) / 3))

/** New tokens a round, by players, then Step 1, 2 and 3. */
export const SUPPLY: Record<number, Record<Fuel, readonly [number, number, number]>> = {
  2: { coal: [3, 4, 3], oil: [2, 2, 4], garbage: [1, 2, 3], uranium: [1, 1, 1] },
  3: { coal: [4, 5, 3], oil: [2, 3, 4], garbage: [1, 2, 3], uranium: [1, 1, 1] },
  4: { coal: [5, 6, 4], oil: [3, 4, 5], garbage: [2, 3, 4], uranium: [1, 2, 2] },
  5: { coal: [5, 7, 5], oil: [4, 5, 6], garbage: [3, 3, 5], uranium: [2, 3, 2] },
  6: { coal: [7, 9, 6], oil: [5, 6, 7], garbage: [3, 5, 6], uranium: [2, 3, 3] },
}
/** Elektro for supplying this many cities. */
export const PAY = [10, 22, 33, 44, 54, 64, 73, 82, 90, 98, 105, 112, 118, 124, 129, 134, 138, 142, 145, 148, 150] as const
export const payFor = (cities: number) => PAY[Math.min(20, cities)]!

/** What changes with the number of players: areas of the map, plants taken out unseen, plants each, cities that start Step 2, cities that end the game. */
export const BY_PLAYERS: Record<number, { areas: number; out: number; plants: number; step2: number; end: number }> = {
  2: { areas: 3, out: 8, plants: 4, step2: 10, end: 21 },
  3: { areas: 3, out: 8, plants: 3, step2: 7, end: 17 },
  4: { areas: 4, out: 4, plants: 3, step2: 7, end: 17 },
  5: { areas: 5, out: 0, plants: 3, step2: 7, end: 15 },
  6: { areas: 5, out: 0, plants: 3, step2: 6, end: 14 },
}

/** Every plant stores twice what it needs, and only its own fuel. */
export function room(plants: readonly number[]): Record<Burns, number> {
  const r = { coal: 0, oil: 0, garbage: 0, uranium: 0, hybrid: 0, none: 0 }
  for (const no of plants) { const p = plantOf(no); r[p.burns] += 2 * p.needs }
  return r
}
/** How much does not fit. Coal and oil share the hybrids. */
export function overflow(plants: readonly number[], stock: Stock): Stock & { shared: number } {
  const r = room(plants)
  const coal = Math.max(0, stock.coal - r.coal), oil = Math.max(0, stock.oil - r.oil)
  return { coal, oil, shared: Math.max(0, coal + oil - r.hybrid), garbage: Math.max(0, stock.garbage - r.garbage), uranium: Math.max(0, stock.uranium - r.uranium) }
}
export const fits = (plants: readonly number[], stock: Stock) => { const o = overflow(plants, stock); return !o.shared && !o.garbage && !o.uranium }

/** A way to run some plants: which, and how much coal goes into the hybrids among them. */
export interface Run { plants: number[]; coal: number }
export function burnt(run: Run): Stock {
  const s: Stock = { coal: run.coal, oil: -run.coal, garbage: 0, uranium: 0 }
  for (const no of run.plants) { const p = plantOf(no); if (p.burns === 'hybrid') s.oil += p.needs; else if (p.burns !== 'none') s[p.burns] += p.needs }
  return s
}
export const capacity = (plants: readonly number[]) => plants.reduce((n, no) => n + plantOf(no).cities, 0)
/** All the ways to run these plants with this stock, running none included. */
export function runs(plants: readonly number[], stock: Stock): Run[] {
  const all: Run[] = []
  for (let bits = 0; bits < 1 << plants.length; bits++) {
    const some = plants.filter((_, i) => bits & (1 << i))
    const mixed = some.reduce((n, no) => n + (plantOf(no).burns === 'hybrid' ? plantOf(no).needs : 0), 0)
    for (let coal = 0; coal <= mixed; coal++) { const run = { plants: some, coal }, b = burnt(run); if (FUELS.every((f) => b[f] <= stock[f])) all.push(run) }
  }
  return all
}
/** The run that lights the most cities and burns the least. */
export function bestRun(plants: readonly number[], stock: Stock, cities: number): Run {
  const lit = (r: Run) => Math.min(cities, capacity(r.plants))
  const fuel = (r: Run) => { const b = burnt(r); return b.coal + b.oil + b.garbage * 1.1 + b.uranium * 1.2 - Math.min(stock.coal - b.coal, stock.oil - b.oil) * 0.01 }
  return runs(plants, stock).reduce((a, b) => (lit(b) > lit(a) || (lit(b) === lit(a) && fuel(b) < fuel(a)) ? b : a))
}
`;export{e as default};