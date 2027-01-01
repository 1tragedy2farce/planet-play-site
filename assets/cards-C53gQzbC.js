var e=`/* The buildings and the seven cities. W wood, S stone, C clay, O ore, G glass, L cloth, P paper. */
export type Raw = 'W' | 'S' | 'C' | 'O'
export type Craft = 'G' | 'L' | 'P'
export type Res = Raw | Craft
export const RAW: readonly Raw[] = ['W', 'S', 'C', 'O']
export const CRAFT: readonly Craft[] = ['G', 'L', 'P']
export const RES_NAMES: Record<Res, string> = { W: 'wood', S: 'stone', C: 'clay', O: 'ore', G: 'glass', L: 'cloth', P: 'paper' }
export type Science = 'compass' | 'gear' | 'tablet'
export const SCIENCES: readonly Science[] = ['compass', 'gear', 'tablet']
export type Hue = 'brown' | 'grey' | 'blue' | 'yellow' | 'red' | 'green' | 'purple'
export const KINDS: Record<Hue, string> = { brown: 'Raw Materials', grey: 'Manufactured Goods', blue: 'Civilian Structure', yellow: 'Commercial Structure', red: 'Military Structure', green: 'Scientific Structure', purple: 'Guild' }

export interface Card {
  name: string
  age: 1 | 2 | 3
  hue: Hue
  /** In play from these numbers of players on, one copy each. */
  from: readonly number[]
  coin?: number
  cost?: string
  /** Free for a city that has one of these buildings. */
  chain?: readonly string[]
  /** Resources made each turn. "WC" with \`or\` means one of them. */
  makes?: string
  or?: boolean
  points?: number
  shields?: number
  science?: Science
  coins?: number
  /** Buying raw materials (or crafts) from these sides costs 1 coin. */
  deal?: { side: 'left' | 'right' | 'both'; what: 'raw' | 'craft' }
  /** Coins when built, for every such card in the city, or also in the neighbouring ones. */
  pays?: { each: number; per: Hue | 'stage'; around?: boolean; points?: number }
  guild?: { points: number; per: readonly (Hue | 'defeat' | 'stage')[]; mine: boolean; around: boolean } | 'science'
  does: string
}
const c = (age: 1 | 2 | 3, hue: Hue, name: string, from: number[], rest: Omit<Card, 'age' | 'hue' | 'name' | 'from'>): Card => ({ age, hue, name, from, ...rest })
export const CARDS: readonly Card[] = [
  c(1, 'brown', 'Woodcutters', [3, 4], { makes: 'W', does: 'Makes 1 wood' }), c(1, 'brown', 'Stone Cut', [3, 5], { makes: 'S', does: 'Makes 1 stone' }), c(1, 'brown', 'Clay Bank', [3, 5], { makes: 'C', does: 'Makes 1 clay' }), c(1, 'brown', 'Ore Seam', [3, 4], { makes: 'O', does: 'Makes 1 ore' }),
  c(1, 'brown', 'Flood Plain', [6], { coin: 1, makes: 'WC', or: true, does: 'Makes 1 wood or 1 clay' }), c(1, 'brown', 'River Cliff', [4], { coin: 1, makes: 'SC', or: true, does: 'Makes 1 stone or 1 clay' }), c(1, 'brown', 'Red Hollow', [3], { coin: 1, makes: 'CO', or: true, does: 'Makes 1 clay or 1 ore' }),
  c(1, 'brown', 'Hill Camp', [3], { coin: 1, makes: 'SW', or: true, does: 'Makes 1 stone or 1 wood' }), c(1, 'brown', 'Smelters’ Wood', [5], { coin: 1, makes: 'WO', or: true, does: 'Makes 1 wood or 1 ore' }), c(1, 'brown', 'Deep Shaft', [6], { coin: 1, makes: 'OS', or: true, does: 'Makes 1 ore or 1 stone' }),
  c(1, 'grey', 'Weavers', [3, 6], { makes: 'L', does: 'Makes 1 cloth' }), c(1, 'grey', 'Glassblowers', [3, 6], { makes: 'G', does: 'Makes 1 glass' }), c(1, 'grey', 'Paper Makers', [3, 6], { makes: 'P', does: 'Makes 1 paper' }),
  c(1, 'blue', 'Town Well', [4, 7], { points: 3, does: '3 points' }), c(1, 'blue', 'Wash House', [3, 7], { cost: 'S', points: 3, does: '3 points' }), c(1, 'blue', 'Shrine', [3, 5], { points: 2, does: '2 points' }), c(1, 'blue', 'Puppet Stage', [3, 6], { points: 2, does: '2 points' }),
  c(1, 'yellow', 'Inn', [4, 5, 7], { coins: 5, does: 'Take 5 coins now' }),
  c(1, 'yellow', 'East Gate Market', [3, 7], { deal: { side: 'right', what: 'raw' }, does: 'Raw materials from your right neighbour cost 1 coin' }), c(1, 'yellow', 'West Gate Market', [3, 7], { deal: { side: 'left', what: 'raw' }, does: 'Raw materials from your left neighbour cost 1 coin' }),
  c(1, 'yellow', 'Craft Fair', [3, 6], { deal: { side: 'both', what: 'craft' }, does: 'Glass, cloth and paper from both neighbours cost 1 coin' }),
  c(1, 'red', 'Palisade', [3, 7], { cost: 'W', shields: 1, does: '1 shield' }), c(1, 'red', 'Guard Room', [3, 5], { cost: 'O', shields: 1, does: '1 shield' }), c(1, 'red', 'Watchtower', [3, 4], { cost: 'C', shields: 1, does: '1 shield' }),
  c(1, 'green', 'Herb Garden', [3, 5], { cost: 'L', science: 'compass', does: 'Science: compass' }), c(1, 'green', 'Tool Shed', [3, 7], { cost: 'G', science: 'gear', does: 'Science: gear' }), c(1, 'green', 'Scribes’ Room', [3, 4], { cost: 'P', science: 'tablet', does: 'Science: tablet' }),

  c(2, 'brown', 'Great Sawpit', [3, 4], { coin: 1, makes: 'WW', does: 'Makes 2 wood' }), c(2, 'brown', 'Great Quarry', [3, 4], { coin: 1, makes: 'SS', does: 'Makes 2 stone' }), c(2, 'brown', 'Kiln Yard', [3, 4], { coin: 1, makes: 'CC', does: 'Makes 2 clay' }), c(2, 'brown', 'Bloomery', [3, 4], { coin: 1, makes: 'OO', does: 'Makes 2 ore' }),
  c(2, 'grey', 'Weavers', [3, 5], { makes: 'L', does: 'Makes 1 cloth' }), c(2, 'grey', 'Glassblowers', [3, 5], { makes: 'G', does: 'Makes 1 glass' }), c(2, 'grey', 'Paper Makers', [3, 5], { makes: 'P', does: 'Makes 1 paper' }),
  c(2, 'blue', 'Water Channel', [3, 7], { cost: 'SSS', chain: ['Wash House'], points: 5, does: '5 points' }), c(2, 'blue', 'Temple of the Sun', [3, 6], { cost: 'WCG', chain: ['Shrine'], points: 3, does: '3 points' }), c(2, 'blue', 'Bronze Rider', [3, 7], { cost: 'WOO', chain: ['Puppet Stage'], points: 4, does: '4 points' }), c(2, 'blue', 'House of Judges', [3, 5], { cost: 'CCL', chain: ['Scribes’ Room'], points: 4, does: '4 points' }),
  c(2, 'yellow', 'Merchants’ Arcade', [3, 6, 7], { cost: 'CC', chain: ['East Gate Market', 'West Gate Market'], makes: 'GLP', or: true, does: 'Makes 1 glass, cloth or paper, for you only' }), c(2, 'yellow', 'Caravan Yard', [3, 5, 6], { cost: 'WW', chain: ['Craft Fair'], makes: 'WSCO', or: true, does: 'Makes 1 raw material of your choice, for you only' }),
  c(2, 'yellow', 'Grain Exchange', [3, 6], { pays: { each: 1, per: 'brown', around: true }, does: '1 coin for every brown card in your city and both neighbours’' }), c(2, 'yellow', 'Silk Street', [4, 7], { pays: { each: 2, per: 'grey', around: true }, does: '2 coins for every grey card in your city and both neighbours’' }),
  c(2, 'red', 'Town Wall', [3, 7], { cost: 'SSS', shields: 2, does: '2 shields' }), c(2, 'red', 'Drill Yard', [4, 6, 7], { cost: 'WOO', shields: 2, does: '2 shields' }), c(2, 'red', 'Horse Lines', [3, 5], { cost: 'OCW', chain: ['Herb Garden'], shields: 2, does: '2 shields' }), c(2, 'red', 'Bowmen’s Field', [3, 6], { cost: 'WWO', chain: ['Tool Shed'], shields: 2, does: '2 shields' }),
  c(2, 'green', 'Infirmary', [3, 4], { cost: 'OOG', chain: ['Herb Garden'], science: 'compass', does: 'Science: compass' }), c(2, 'green', 'Alchemist', [3, 5], { cost: 'CCP', chain: ['Tool Shed'], science: 'gear', does: 'Science: gear' }), c(2, 'green', 'Archive', [3, 6], { cost: 'SSL', chain: ['Scribes’ Room'], science: 'tablet', does: 'Science: tablet' }), c(2, 'green', 'Schoolhouse', [3, 7], { cost: 'WP', science: 'tablet', does: 'Science: tablet' }),

  c(3, 'blue', 'Hall of All Gods', [3, 6], { cost: 'CCOPLG', chain: ['Temple of the Sun'], points: 7, does: '7 points' }), c(3, 'blue', 'Hanging Orchard', [3, 4], { cost: 'WCC', chain: ['Bronze Rider'], points: 5, does: '5 points' }), c(3, 'blue', 'Council House', [3, 5, 6], { cost: 'GOSS', points: 6, does: '6 points' }), c(3, 'blue', 'Royal Court', [3, 7], { cost: 'GPLCWOS', points: 8, does: '8 points' }), c(3, 'blue', 'Assembly', [3, 5], { cost: 'OSWW', chain: ['Archive'], points: 6, does: '6 points' }),
  c(3, 'yellow', 'Harbour Office', [3, 4], { cost: 'LOW', chain: ['Merchants’ Arcade'], pays: { each: 1, per: 'brown', points: 1 }, does: '1 coin now and 1 point at the end for every brown card in your city' }), c(3, 'yellow', 'Beacon', [3, 6], { cost: 'GS', chain: ['Caravan Yard'], pays: { each: 1, per: 'yellow', points: 1 }, does: '1 coin now and 1 point at the end for every yellow card in your city, this one too' }),
  c(3, 'yellow', 'Trade House', [4, 6], { cost: 'CCP', pays: { each: 2, per: 'grey', points: 2 }, does: '2 coins now and 2 points at the end for every grey card in your city' }), c(3, 'yellow', 'Stadium', [3, 5, 7], { cost: 'OSS', chain: ['Infirmary'], pays: { each: 3, per: 'stage', points: 1 }, does: '3 coins now and 1 point at the end for every stage of your Wonder' }),
  c(3, 'red', 'Citadel', [3, 7], { cost: 'SOOO', chain: ['Town Wall'], shields: 3, does: '3 shields' }), c(3, 'red', 'Elephant House', [4, 5, 6], { cost: 'SSSO', chain: ['Drill Yard'], shields: 3, does: '3 shields' }), c(3, 'red', 'Armoury', [3, 4, 7], { cost: 'OWWL', shields: 3, does: '3 shields' }), c(3, 'red', 'Siege Yard', [3, 5], { cost: 'WCCC', chain: ['Alchemist'], shields: 3, does: '3 shields' }),
  c(3, 'green', 'Healers’ Lodge', [3, 6], { cost: 'CCLP', chain: ['Infirmary'], science: 'compass', does: 'Science: compass' }), c(3, 'green', 'Star Tower', [3, 7], { cost: 'OOGL', chain: ['Alchemist'], science: 'gear', does: 'Science: gear' }), c(3, 'green', 'House of Books', [3, 4], { cost: 'WWPG', chain: ['Archive'], science: 'tablet', does: 'Science: tablet' }), c(3, 'green', 'Thinkers’ Porch', [3, 7], { cost: 'SSSG', chain: ['Schoolhouse'], science: 'compass', does: 'Science: compass' }), c(3, 'green', 'Reading Room', [3, 5], { cost: 'WPL', chain: ['Schoolhouse'], science: 'gear', does: 'Science: gear' }),

  c(3, 'purple', 'Labourers’ Guild', [], { cost: 'OOCSW', guild: { points: 1, per: ['brown'], mine: false, around: true }, does: '1 point for every brown card of your neighbours' }), c(3, 'purple', 'Artisans’ Guild', [], { cost: 'OOSS', guild: { points: 2, per: ['grey'], mine: false, around: true }, does: '2 points for every grey card of your neighbours' }),
  c(3, 'purple', 'Merchants’ Guild', [], { cost: 'LPG', guild: { points: 1, per: ['yellow'], mine: false, around: true }, does: '1 point for every yellow card of your neighbours' }), c(3, 'purple', 'Scholars’ Guild', [], { cost: 'CCCLP', guild: { points: 1, per: ['green'], mine: false, around: true }, does: '1 point for every green card of your neighbours' }),
  c(3, 'purple', 'Scouts’ Guild', [], { cost: 'CCCG', guild: { points: 1, per: ['red'], mine: false, around: true }, does: '1 point for every red card of your neighbours' }), c(3, 'purple', 'Captains’ Guild', [], { cost: 'OOSL', guild: { points: 1, per: ['defeat'], mine: false, around: true }, does: '1 point for every Defeat token of your neighbours' }),
  c(3, 'purple', 'Shipwrights’ Guild', [], { cost: 'WWWPG', guild: { points: 1, per: ['brown', 'grey', 'purple'], mine: true, around: false }, does: '1 point for every brown, grey and purple card in your city, this one too' }), c(3, 'purple', 'Astronomers’ Guild', [], { cost: 'WWOOP', guild: 'science', does: 'One more science symbol of your choice, at the end' }),
  c(3, 'purple', 'Judges’ Guild', [], { cost: 'WWWSL', guild: { points: 1, per: ['blue'], mine: false, around: true }, does: '1 point for every blue card of your neighbours' }), c(3, 'purple', 'Masons’ Guild', [], { cost: 'SSCCG', guild: { points: 1, per: ['stage'], mine: true, around: true }, does: '1 point for every Wonder stage in your city and your neighbours’' }),
]
export const GUILDS = CARDS.flatMap((x, i) => (x.hue === 'purple' ? [i] : []))

export interface Stage { cost: string; points?: number; shields?: number; coins?: number; makes?: string; science?: true; does?: 'free' | 'dig' | 'last' | 'deal' | 'copy' }
export interface City { city: string; wonder: string; makes: Res; sides: Record<'A' | 'B', readonly Stage[]> }
const st = (cost: string, rest: Omit<Stage, 'cost'>): Stage => ({ cost, ...rest })
export const CITIES: readonly City[] = [
  { city: 'Jiayu', wonder: 'the Great Wall', makes: 'O', sides: { A: [st('WW', { points: 3 }), st('CCC', { shields: 2 }), st('OOOO', { points: 7 })], B: [st('SSS', { shields: 1, points: 3, coins: 3 }), st('OOOO', { shields: 1, points: 4, coins: 4 })] } },
  { city: 'Palmyra', wonder: 'the Great Colonnade', makes: 'G', sides: { A: [st('SS', { points: 3 }), st('OO', { makes: 'WSCO' }), st('GG', { points: 7 })], B: [st('CC', { makes: 'WSCO' }), st('WW', { makes: 'GLP' }), st('SSS', { points: 7 })] } },
  { city: 'Timbuktu', wonder: 'the House of Scrolls', makes: 'P', sides: { A: [st('SS', { points: 3 }), st('WW', { coins: 9 }), st('PP', { points: 7 })], B: [st('SS', { points: 2, coins: 4 }), st('WW', { points: 3, coins: 4 }), st('PLG', { points: 5, coins: 4 })] } },
  { city: 'Mohenjo-daro', wonder: 'the Great Bath', makes: 'C', sides: { A: [st('CC', { points: 3 }), st('WWW', { science: true }), st('CCCC', { points: 7 })], B: [st('LC', { points: 3 }), st('GWW', { does: 'last' }), st('PCCC', { science: true })] } },
  { city: 'Nara', wonder: 'the Great Timber Hall', makes: 'W', sides: { A: [st('WW', { points: 3 }), st('SS', { does: 'free' }), st('OO', { points: 7 })], B: [st('WW', { does: 'deal' }), st('SS', { points: 5 }), st('LOO', { does: 'copy' })] } },
  { city: 'Cusco', wonder: 'the Golden Court', makes: 'L', sides: { A: [st('CC', { points: 3 }), st('OOO', { does: 'dig' }), st('LL', { points: 7 })], B: [st('OO', { points: 2, does: 'dig' }), st('CCC', { points: 1, does: 'dig' }), st('GPL', { does: 'dig' })] } },
  { city: 'Great Zimbabwe', wonder: 'the Great Enclosure', makes: 'S', sides: { A: [st('SS', { points: 3 }), st('WWW', { points: 5 }), st('SSSS', { points: 7 })], B: [st('WW', { points: 3 }), st('SSS', { points: 5 }), st('CCC', { points: 5 }), st('PSSSS', { points: 7 })] } },
]
export const BATH = 3
export const stageText = (x: Stage) => [
  x.points && \`\${x.points} points\`, x.shields && \`\${x.shields} shield\${x.shields > 1 ? 's' : ''}\`, x.coins && \`take \${x.coins} coins\`, x.makes && \`makes 1 \${x.makes.length > 3 ? 'raw material' : 'glass, cloth or paper'} of your choice, for you only\`, x.science && 'one science symbol of your choice, at the end',
  x.does && { free: 'once an Age, build a structure for free', dig: 'build one card from the discard pile for free', last: 'you may also play the last card of each Age', deal: 'raw materials from both neighbours cost 1 coin', copy: 'copy one of your neighbours’ Guilds at the end' }[x.does],
].filter(Boolean).join(', ')
`;export{e as default};