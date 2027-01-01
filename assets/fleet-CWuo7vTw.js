var e=`export const N = 10
export const SHIPS = [
  { id: 'carrier', name: 'Carrier', size: 5 }, { id: 'battleship', name: 'Battleship', size: 4 }, { id: 'cruiser', name: 'Cruiser', size: 3 },
  { id: 'submarine', name: 'Submarine', size: 3 }, { id: 'destroyer', name: 'Destroyer', size: 2 },
] as const
export type ShipId = (typeof SHIPS)[number]['id']
export interface Berth { cell: number; across: boolean }
export type Fleet = Partial<Record<ShipId, Berth>>
export const shipOf = (id: ShipId) => SHIPS.find((s) => s.id === id)!
/** Rows are letters and columns are numbers, as on the original grid. */
export const square = (cell: number) => \`\${'ABCDEFGHIJ'[Math.floor(cell / N)]}-\${(cell % N) + 1}\`

/** The squares a ship covers, or null if it would hang over the edge. */
export function covers(size: number, { cell, across }: Berth): number[] | null {
  if (!Number.isInteger(cell) || cell < 0 || cell >= N * N) return null
  if ((across ? cell % N : Math.floor(cell / N)) + size > N) return null
  return Array.from({ length: size }, (_, i) => cell + i * (across ? 1 : N))
}
export const shipAt = (fleet: Fleet, cell: number) => SHIPS.find((s) => fleet[s.id] && covers(s.size, fleet[s.id]!)!.includes(cell))?.id
export function fits(fleet: Fleet, id: ShipId, berth: Berth): boolean {
  const cells = covers(shipOf(id).size, berth)
  return !!cells && cells.every((c) => { const there = shipAt(fleet, c); return !there || there === id })
}
export const berths = (fleet: Fleet, id: ShipId): Berth[] => Array.from({ length: N * N * 2 }, (_, i) => ({ cell: i >> 1, across: i % 2 === 0 })).filter((b) => fits(fleet, id, b))
`;export{e as default};