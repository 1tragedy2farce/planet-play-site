var e=`/* The land: our own estates, made by a script with the original's numbers of spaces. */
export type Land = 'b' | 'g' | 'r' | 'y' | 'c' | 'm'
/** b building, g pasture, r river, y knowledge, c castle, m mine. */
export const LANDS: readonly Land[] = ['b', 'g', 'r', 'y', 'c', 'm']
export const LAND_NAMES: Record<Land, string> = { b: 'city', g: 'pasture', r: 'river', y: 'knowledge', c: 'castle', m: 'mine' }
/** 37 hexagons in rows of 4, 5, 6, 7, 6, 5 and 4. */
export const HEXES: readonly { q: number; r: number }[] = Array.from({ length: 7 }, (_, i) => i - 3).flatMap((r) => Array.from({ length: 7 }, (_, i) => ({ q: i - 3, r })).filter(({ q }) => Math.abs(q + r) <= 3))
export const MIDDLE = 18
export const NEAR: readonly (readonly number[])[] = HEXES.map((a) => HEXES.flatMap((b, i) => { const [q, r] = [a.q - b.q, a.r - b.r]; return Math.abs(q) + Math.abs(r) + Math.abs(q + r) === 2 ? [i] : [] }))
/** Spaces and die values, row by row. Estate 1 comes first. The others are the two sides of four boards. */
export const ESTATES: readonly { land: string; dice: string }[] = [
  { land: 'rbcyrbbgyyrggcmgbbcrbmbbmbrrbycbyyggb', dice: '1341246363524245236151656536123244561' },
  { land: 'bgmmbbmybbbbyyrbygcrrcbrrrggcbcggbbyy', dice: '6313425612532543146126636535154124264' },
  { land: 'ccyrbygyrbbygbgmbbcbbgrbrbbbrrmygmcyg', dice: '2634651651345412566263643141324525321' },
  { land: 'rcybrymbbrcbmbgyrbcggbyryggbycbrgmbbb', dice: '3231151624642456536634261521134364525' },
  { land: 'bbbmgbmbgygbbgrybgcrgryybmrccbcbbrryy', dice: '2641532651415142366431452326264513563' },
  { land: 'rrrrryycrbbbmbbyyycmbgbbgggcbybgcmbbg', dice: '3146253515616261426354364562412135432' },
  { land: 'bmmmbbbggrrrbycybbcgrgybbyggcbrrcyybb', dice: '5615423412641234526561136323651542643' },
  { land: 'cbggbmbrrbbgrbrmcgcbyybgyyyymbrrcbgbb', dice: '5615324642513514126636535424162362314' },
  { land: 'bggcbbcmgbbbmgrgbbcrrgyyymyybbbrybrrc', dice: '1624625613143534626625251531342645143' },
]
export const landAt = (estate: number, at: number) => ESTATES[estate]!.land[at] as Land
export const dieAt = (estate: number, at: number) => Number(ESTATES[estate]!.dice[at])
/** The connected spaces of one colour around a space. */
export function regionOf(estate: number, at: number): number[] {
  const out = [at]
  for (const a of out) for (const b of NEAR[a]!) if (landAt(estate, b) === landAt(estate, at) && !out.includes(b)) out.push(b)
  return out
}

/* The six-sided tiles are short words: b0 to b7 buildings, g03 animal 0 with 3 of them, y1 to y26 knowledge, c castle, m mine, r ship. */
export type Tile = string
export const kindOf = (t: Tile) => t[0] as Land
export const BUILDINGS = [
  { name: 'Warehouse', does: 'sell one type of goods' }, { name: 'Carpenter’s Workshop', does: 'take a building from a numbered depot' }, { name: 'Church', does: 'take a mine, knowledge or castle tile from a numbered depot' }, { name: 'Market', does: 'take a ship or animal tile from a numbered depot' },
  { name: 'Boarding House', does: 'take 4 workers' }, { name: 'Bank', does: 'take 2 Silverlings' }, { name: 'City Hall', does: 'add another tile from your storage, on any die value' }, { name: 'Watchtower', does: '4 points' },
] as const
export const ANIMALS = ['ducks', 'goats', 'cows', 'boars'] as const
export const GOODS = ['wine', 'salt', 'cloth', 'spice', 'timber', 'honey'] as const
export const KNOWLEDGE: readonly string[] = [
  'Your cities may hold several buildings of one type', 'Each mine also gives 1 worker at the end of a phase', 'Selling goods brings 2 Silverlings instead of 1', 'Selling goods also brings 1 worker', 'A ship may take the goods of two neighbouring depots',
  'You may buy tiles from the numbered depots too', 'Every animal tile that scores is worth 1 more', 'A worker may change a die by 2', 'Dice for adding buildings may be 1 off for free', 'Dice for adding ships and animals may be 1 off for free', 'Dice for adding castles, mines and knowledge may be 1 off for free',
  'Dice for taking tiles may be 1 off for free', 'Taking workers also brings 1 Silverling', 'Taking workers brings 4 instead of 2', '3 points at the end for every type of goods you have sold',
  ...['Warehouse', 'Watchtower', 'Carpenter’s Workshop', 'Church', 'Market', 'Boarding House', 'Bank', 'City Hall'].map((b) => \`4 points at the end for every \${b} on your estate\`),
  '4 points at the end for every type of animal on your estate', '1 point at the end for every goods tile you have sold', '2 points at the end for every bonus tile you have claimed',
]
/** Which building each of the tiles 16 to 23 counts. */
export const COUNTS: Record<number, number> = { 16: 0, 17: 7, 18: 1, 19: 2, 20: 3, 21: 4, 22: 5, 23: 6 }
export const tileName = (t: Tile) => { const k = kindOf(t), n = Number(t.slice(1)); return k === 'b' ? BUILDINGS[n]!.name : k === 'g' ? \`\${t[2]} \${ANIMALS[Number(t[1])]}\` : k === 'y' ? \`Knowledge \${n}\` : k === 'c' ? 'Castle' : k === 'm' ? 'Mine' : 'Ship' }
export const tileText = (t: Tile) => { const k = kindOf(t), n = Number(t.slice(1)); return k === 'b' ? BUILDINGS[n]!.does : k === 'g' ? \`\${t[2]} points, and matching animals in the pasture score again\` : k === 'y' ? KNOWLEDGE[n - 1]! : k === 'c' ? 'another action with any die value' : k === 'm' ? '1 Silverling at the end of each phase' : 'take the goods of a depot and move up in turn order' }

/** The spaces of the six depots: what goes there, and from how many players on. */
export const DEPOTS: readonly (readonly (readonly [Land, number])[])[] = [
  [['y', 3], ['b', 2], ['r', 2], ['g', 4]], [['y', 2], ['b', 3], ['c', 2], ['b', 4]], [['g', 2], ['r', 3], ['b', 2], ['y', 4]],
  [['m', 4], ['r', 2], ['b', 2], ['g', 3]], [['b', 3], ['m', 2], ['b', 4], ['y', 2]], [['c', 3], ['b', 2], ['r', 4], ['g', 2]],
]
`;export{e as default};