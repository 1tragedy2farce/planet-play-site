var e=`/* The goods and buildings of our own trading island. Buildings do the same jobs as in the original under names and words of ours. */
export const GOODS = ['corn', 'indigo', 'sugar', 'tobacco', 'coffee'] as const
export type Good = (typeof GOODS)[number]
export type Tile = Good | 'quarry'
/** Barrels, plantation tiles and price in the trading house. */
export const GOOD: Record<Good, { name: string; barrels: number; tiles: number; price: number }> = {
  corn: { name: 'Corn', barrels: 10, tiles: 10, price: 0 }, indigo: { name: 'Indigo', barrels: 11, tiles: 12, price: 1 }, sugar: { name: 'Sugar', barrels: 11, tiles: 11, price: 2 }, tobacco: { name: 'Tobacco', barrels: 9, tiles: 9, price: 3 }, coffee: { name: 'Coffee', barrels: 9, tiles: 8, price: 4 },
}
export const ROLES = ['settler', 'mayor', 'builder', 'craftsman', 'trader', 'captain', 'prospector', 'prospector2'] as const
export type Role = (typeof ROLES)[number]
export const ROLE: Record<Role, { name: string; all: string; bonus: string }> = {
  settler: { name: 'Settler', all: 'Everybody takes a plantation.', bonus: 'You may take a quarry instead.' },
  mayor: { name: 'Mayor', all: 'Colonists arrive and go to work.', bonus: 'You get one more colonist.' },
  builder: { name: 'Builder', all: 'Everybody may build.', bonus: 'You pay 1 doubloon less.' },
  craftsman: { name: 'Craftsman', all: 'Everybody produces goods.', bonus: 'You get one more barrel.' },
  trader: { name: 'Trader', all: 'Everybody may sell one barrel.', bonus: 'You get 1 doubloon more.' },
  captain: { name: 'Captain', all: 'Everybody must ship goods.', bonus: 'You get 1 victory point more.' },
  prospector: { name: 'Prospector', all: 'Nobody else does anything.', bonus: 'You get 1 doubloon.' },
  prospector2: { name: 'Prospector', all: 'Nobody else does anything.', bonus: 'You get 1 doubloon.' },
}
export type Job = 'stall' | 'homestead' | 'stonecutter' | 'shed' | 'lodge' | 'broker' | 'arcade' | 'granary' | 'workshop' | 'school' | 'lighthouse' | 'boatyard' | 'guild' | 'manor' | 'barracks' | 'exchange' | 'assembly'
export interface Building { id: string; name: string; cost: number; points: number; circles: number; /** 1 to 4: how many quarries can help to pay. */ column: number; count: number; makes?: Good; job?: Job; large?: boolean; text: string }
const plant = (id: string, name: string, cost: number, points: number, circles: number, column: number, count: number, makes: Good): Building => ({ id, name, cost, points, circles, column, count, makes, text: \`Makes up to \${circles} \${GOOD[makes].name.toLowerCase()}.\` })
const shop = (job: Job, name: string, cost: number, column: number, text: string): Building => ({ id: job, name, cost, points: column, circles: 1, column, count: 2, job, text })
const large = (job: Job, name: string, text: string): Building => ({ id: job, name, cost: 10, points: 4, circles: 1, column: 4, count: 1, job, large: true, text })
export const BUILDINGS: Building[] = [
  plant('indigo1', 'Small Indigo Works', 1, 1, 1, 1, 4, 'indigo'), plant('sugar1', 'Small Sugar Works', 2, 1, 1, 1, 4, 'sugar'),
  shop('stall', 'Market Stall', 1, 1, '+1 doubloon when you sell.'), shop('homestead', 'Homestead', 2, 1, 'Settler: first draw an extra plantation, unseen.'), shop('stonecutter', 'Stonecutter', 2, 1, 'Settler: you may take a quarry.'), shop('shed', 'Shed', 3, 1, 'Captain: keep one more kind of goods.'),
  plant('indigo2', 'Indigo Works', 3, 2, 3, 2, 3, 'indigo'), plant('sugar2', 'Sugar Works', 4, 2, 3, 2, 3, 'sugar'),
  shop('lodge', 'Lodge', 4, 2, 'Settler: a colonist comes with your new tile.'), shop('broker', 'Broker', 5, 2, 'Sell a kind that is already in the trading house.'), shop('arcade', 'Market Arcade', 5, 2, '+2 doubloons when you sell.'), shop('granary', 'Granary', 6, 2, 'Captain: keep two more kinds of goods.'),
  plant('tobacco', 'Tobacco Works', 5, 3, 3, 3, 3, 'tobacco'), plant('coffee', 'Coffee Works', 6, 3, 2, 3, 3, 'coffee'),
  shop('workshop', 'Workshops', 7, 3, 'Craftsman: 1, 2, 3 or 5 doubloons for 2, 3, 4 or 5 kinds of goods.'), shop('school', 'School', 8, 3, 'Builder: a colonist comes with your new building.'), shop('lighthouse', 'Lighthouse', 8, 3, 'Captain: +1 point each time you load.'), shop('boatyard', 'Boatyard', 9, 3, 'Captain: once a phase ship all of one kind on your own boat.'),
  large('guild', 'Guild House', 'End: 1 point for each small works, 2 for each large one.'), large('manor', 'Manor', 'End: 4 to 7 points for 9 or fewer, 10, 11 or 12 island tiles.'), large('barracks', 'Garrison', 'End: 1 point for every three colonists.'), large('exchange', 'Counting House', 'End: 1 point for every four victory points shipped.'), large('assembly', 'Assembly Hall', 'End: 1 point for each building that makes no goods.'),
]
/** What depends on three, four or five players. */
export const SETUP: Record<number, { coins: number; points: number; colonists: number; ships: [number, number, number]; indigo: number; prospectors: number }> = {
  3: { coins: 2, points: 75, colonists: 55, ships: [4, 5, 6], indigo: 2, prospectors: 0 }, 4: { coins: 3, points: 100, colonists: 75, ships: [5, 6, 7], indigo: 2, prospectors: 1 }, 5: { coins: 4, points: 122, colonists: 95, ships: [6, 7, 8], indigo: 3, prospectors: 2 },
}
`;export{e as default};