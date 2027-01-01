var e=`/* Ranks are numbers: 0 Flag, 1 Spy, 2 Scout ... 9 General, 10 Marshal, 11 Bomb. */
export const FLAG = 0, SPY = 1, SCOUT = 2, MINER = 3, MARSHAL = 10, BOMB = 11
export const NAMES = ['Flag', 'Spy', 'Scout', 'Miner', 'Sergeant', 'Lieutenant', 'Captain', 'Major', 'Colonel', 'General', 'Marshal', 'Bomb']
/** What is printed on a piece. */
export const badge = (rank: number) => (rank === FLAG ? 'F' : rank === SPY ? 'S' : rank === BOMB ? 'B' : String(rank))
export type Size = 'full' | 'short'
export interface Field { n: number; rows: number; lakes: number[]; army: number[] }
const count = (c: Record<number, number>) => Object.entries(c).flatMap(([rank, n]) => Array<number>(n).fill(Number(rank)))
export const FIELDS: Record<Size, Field> = {
  full: { n: 10, rows: 4, lakes: [42, 43, 52, 53, 46, 47, 56, 57], army: count({ 0: 1, 1: 1, 2: 8, 3: 5, 4: 4, 5: 4, 6: 4, 7: 3, 8: 2, 9: 1, 10: 1, 11: 6 }) },
  short: { n: 8, rows: 3, lakes: [26, 34, 29, 37], army: count({ 0: 1, 1: 1, 2: 2, 3: 2, 9: 1, 10: 1, 11: 2 }) },
}
/** Side 0 is Red and lines up at the bottom, side 1 is Blue at the top. */
export const homeCells = (f: Field, side: number) => Array.from({ length: f.n * f.rows }, (_, i) => (side ? i : f.n * f.n - 1 - i))
export const rowFrom = (f: Field, side: number, cell: number) => { const y = Math.floor(cell / f.n); return side ? y : f.n - 1 - y }
export const mobile = (rank: number) => rank !== FLAG && rank !== BOMB
export const neighbours = (n: number, cell: number) => [cell >= n ? cell - n : -1, cell < n * (n - 1) ? cell + n : -1, cell % n ? cell - 1 : -1, cell % n < n - 1 ? cell + 1 : -1].filter((c) => c >= 0)

export type Outcome = 'attacker' | 'defender' | 'both'
/** Who survives a strike. */
export function strike(attacker: number, defender: number, aggressor: boolean): Outcome {
  if (defender === FLAG) return 'attacker'
  if (defender === BOMB) return attacker === MINER ? 'attacker' : 'defender'
  if (attacker === SPY && defender === MARSHAL) return 'attacker'
  if (attacker === defender) return aggressor ? 'attacker' : 'both'
  return attacker > defender ? 'attacker' : 'defender'
}
`;export{e as default};