var e=`export const TREASURES = ['stone', 'harp', 'lamp', 'cup'] as const
export type Treasure = (typeof TREASURES)[number]
export const TREASURE: Record<Treasure, { name: string; short: string; element: string }> = {
  stone: { name: 'The Moss Stone', short: 'Moss Stone', element: 'Earth' }, harp: { name: 'The Wind Harp', short: 'Wind Harp', element: 'Wind' },
  lamp: { name: 'The Ember Lamp', short: 'Ember Lamp', element: 'Fire' }, cup: { name: 'The Tide Cup', short: 'Tide Cup', element: 'Water' },
}
export const ROLES = ['explorer', 'pilot', 'navigator', 'diver', 'messenger', 'engineer'] as const
export type Role = (typeof ROLES)[number]
export const ROLE: Record<Role, { name: string; power: string }> = {
  explorer: { name: 'Explorer', power: 'Moves and shores up diagonally too.' },
  pilot: { name: 'Pilot', power: 'Once a turn, flies to any tile for 1 action.' },
  navigator: { name: 'Navigator', power: 'Moves another player up to 2 adjacent tiles for 1 action.' },
  diver: { name: 'Diver', power: 'Moves through any number of flooded or missing tiles for 1 action.' },
  messenger: { name: 'Messenger', power: 'Gives Treasure cards to players anywhere on the island.' },
  engineer: { name: 'Engineer', power: 'Shores up 2 tiles for 1 action.' },
}
export interface Place { name: string; treasure?: Treasure; start?: Role }
/** The 24 Island tiles. The first one is the landing: everybody has to leave from there. */
export const PLACES: Place[] = [
  { name: 'Gull Landing', start: 'pilot' }, { name: 'Fern Gate', start: 'explorer' }, { name: 'Honey Gate', start: 'navigator' }, { name: 'Night Gate', start: 'diver' }, { name: 'Chalk Gate', start: 'messenger' }, { name: 'Rust Gate', start: 'engineer' },
  { name: 'Temple of Roots', treasure: 'stone' }, { name: 'Temple of Rain', treasure: 'stone' }, { name: 'Chime Garden', treasure: 'harp' }, { name: 'Kite Garden', treasure: 'harp' },
  { name: 'Cinder Cave', treasure: 'lamp' }, { name: 'Lantern Cave', treasure: 'lamp' }, { name: 'Pearl Palace', treasure: 'cup' }, { name: 'Shell Palace', treasure: 'cup' },
  { name: 'Turtle Bay' }, { name: 'Signal Hill' }, { name: 'Star Dome' }, { name: 'Rope Crossing' }, { name: 'Reed Flats' }, { name: 'Blue Basin' }, { name: 'Salt Pans' }, { name: 'Fig Terrace' }, { name: 'Twin Rocks' }, { name: 'Moth Wood' },
]
export const LANDING = 0
/** The spots of the island, 2-4-6-6-4-2 in rows, as column and row. */
export const SPOTS: { x: number; y: number }[] = [2, 1, 0, 0, 1, 2].flatMap((from, y) => Array.from({ length: 6 - 2 * from }, (_, i) => ({ x: from + i, y })))
/** Flood cards per turn at each tick of the Water Meter. The tick after the last one is the skull. */
export const METER = [2, 2, 3, 3, 3, 4, 4, 5, 5]
export const SKULL = METER.length
`;export{e as default};