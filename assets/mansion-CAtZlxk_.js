var e=`/* The plan of the house, the cards, and where a token can walk. Our own floor plan. */

export const W = 24
export const H = 25
export const SUSPECTS = [
  { id: 'ruby', name: 'Ruby Vale', short: 'Ruby', hex: '#C8283C' },
  { id: 'amber', name: 'Captain Amber', short: 'Amber', hex: '#E2A52B' },
  { id: 'frost', name: 'Nurse Frost', short: 'Frost', hex: '#EDE8DC' },
  { id: 'fern', name: 'Dr. Fern', short: 'Fern', hex: '#3E9A5B' },
  { id: 'azure', name: 'Lady Azure', short: 'Azure', hex: '#3F86D6' },
  { id: 'orchid', name: 'Baron Orchid', short: 'Orchid', hex: '#9A55B8' },
] as const
export const WEAPONS = [
  { id: 'rope', name: 'Rope' }, { id: 'pipe', name: 'Lead Pipe' }, { id: 'knife', name: 'Knife' },
  { id: 'wrench', name: 'Wrench' }, { id: 'candlestick', name: 'Candlestick' }, { id: 'revolver', name: 'Revolver' },
] as const
export const ROOMS = [
  { id: 'kitchen', name: 'Kitchen', x: 0, y: 0, w: 6, h: 7, passage: 'study' },
  { id: 'ballroom', name: 'Ballroom', x: 8, y: 0, w: 8, h: 7, passage: null },
  { id: 'conservatory', name: 'Conservatory', x: 18, y: 0, w: 6, h: 6, passage: 'lounge' },
  { id: 'dining', name: 'Dining Room', x: 0, y: 9, w: 8, h: 7, passage: null },
  { id: 'billiard', name: 'Billiard Room', x: 18, y: 8, w: 6, h: 5, passage: null },
  { id: 'library', name: 'Library', x: 17, y: 14, w: 7, h: 5, passage: null },
  { id: 'lounge', name: 'Lounge', x: 0, y: 18, w: 7, h: 7, passage: 'conservatory' },
  { id: 'hall', name: 'Hall', x: 9, y: 18, w: 6, h: 7, passage: null },
  { id: 'study', name: 'Study', x: 17, y: 21, w: 7, h: 4, passage: 'kitchen' },
] as const
export type SuspectId = (typeof SUSPECTS)[number]['id']
export type WeaponId = (typeof WEAPONS)[number]['id']
export type RoomId = (typeof ROOMS)[number]['id']
export type CardId = SuspectId | WeaponId | RoomId
export const roomOf = (id: RoomId) => ROOMS.find((r) => r.id === id)!
export const suspectOf = (id: SuspectId) => SUSPECTS.find((r) => r.id === id)!
export const weaponOf = (id: WeaponId) => WEAPONS.find((r) => r.id === id)!
const ALL = [...SUSPECTS, ...WEAPONS, ...ROOMS]
export const cardName = (id: CardId) => ALL.find((c) => c.id === id)!.name

/** The stairwell in the middle, where the Case File lies. Nobody walks here. */
export const CENTRE = { x: 10, y: 10, w: 5, h: 6 }
export const at = (x: number, y: number) => y * W + x
export const xy = (cell: number) => ({ x: cell % W, y: Math.floor(cell / W) })

/** Each door joins a room square to the hallway square outside it. */
export const DOORS: { room: RoomId; inside: number; outside: number }[] = ([
  ['kitchen', 4, 6, 4, 7],
  ['ballroom', 8, 4, 7, 4], ['ballroom', 9, 6, 9, 7], ['ballroom', 14, 6, 14, 7], ['ballroom', 15, 4, 16, 4],
  ['conservatory', 18, 5, 18, 6],
  ['dining', 7, 11, 8, 11], ['dining', 6, 15, 6, 16],
  ['billiard', 18, 9, 17, 9], ['billiard', 22, 12, 22, 13],
  ['library', 17, 16, 16, 16], ['library', 20, 14, 20, 13],
  ['lounge', 6, 18, 6, 17],
  ['hall', 11, 18, 11, 17], ['hall', 12, 18, 12, 17], ['hall', 14, 20, 15, 20],
  ['study', 17, 21, 17, 20],
] as const).map(([room, a, b, c, d]) => ({ room, inside: at(a, b), outside: at(c, d) }))

export const STARTS: Record<SuspectId, number> = { ruby: at(7, 24), amber: at(0, 17), frost: at(7, 0), fern: at(16, 0), azure: at(23, 6), orchid: at(23, 19) }

const within = (r: { x: number; y: number; w: number; h: number }, x: number, y: number) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h
export const isHallway = (cell: number) => { const { x, y } = xy(cell); return x >= 0 && x < W && y >= 0 && y < H && ![...ROOMS, CENTRE].some((r) => within(r, x, y)) }
export const HALLWAY = Array.from({ length: W * H }, (_, c) => c).filter(isHallway)
const near = new Map(HALLWAY.map((c) => {
  const { x, y } = xy(c)
  return [c, ([[x, y - 1], [x + 1, y], [x, y + 1], [x - 1, y]] as const).filter(([a, b]) => a >= 0 && a < W && b >= 0 && b < H).map(([a, b]) => at(a, b)).filter(isHallway)]
}))

export type Spot = { cell: number } | { room: RoomId }

/** Everywhere a token can end after exactly \`roll\` squares. Rooms may be entered early. No square twice, no squares with a token on. */
export function reach(from: Spot, roll: number, taken: ReadonlySet<number>): { cells: number[]; rooms: RoomId[] } {
  const cells = new Set<number>()
  const rooms = new Set<RoomId>()
  const left = 'room' in from ? from.room : null
  const seen = new Set<number>('cell' in from ? [from.cell] : [])
  const walk = (cell: number, steps: number) => {
    // Going through a door costs the step that would have been the next square.
    if (steps > 0) for (const d of DOORS) if (d.outside === cell && d.room !== left) rooms.add(d.room)
    if (steps === 0) { cells.add(cell); return }
    for (const n of near.get(cell)!) {
      if (seen.has(n) || taken.has(n)) continue
      seen.add(n)
      walk(n, steps - 1)
      seen.delete(n)
    }
  }
  if ('cell' in from) walk(from.cell, roll)
  else for (const d of DOORS) if (d.room === from.room && !taken.has(d.outside)) { seen.add(d.outside); walk(d.outside, roll - 1); seen.delete(d.outside) }
  return { cells: [...cells].sort((a, b) => a - b), rooms: [...rooms] }
}

/** How many squares it takes to walk into each room, ignoring other tokens. For the hints on the phone. */
export function distances(from: Spot): Partial<Record<RoomId, number>> {
  const far = new Map<number, number>()
  const queue: number[] = 'cell' in from ? [from.cell] : DOORS.filter((d) => d.room === from.room).map((d) => d.outside)
  for (const c of queue) far.set(c, 'cell' in from ? 0 : 1)
  for (let i = 0; i < queue.length; i++) for (const n of near.get(queue[i]!)!) if (!far.has(n)) { far.set(n, far.get(queue[i]!)! + 1); queue.push(n) }
  const out: Partial<Record<RoomId, number>> = {}
  for (const d of DOORS) if (!('room' in from && from.room === d.room)) out[d.room] = Math.min(out[d.room] ?? 999, (far.get(d.outside) ?? 998) + 1)
  return out
}
`;export{e as default};