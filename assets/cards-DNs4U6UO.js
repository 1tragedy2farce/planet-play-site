var e=`/** Gems 0 to 4, and 5 for the gold joker. */
export const GEMS = ['diamond', 'sapphire', 'emerald', 'ruby', 'onyx'] as const
export const GOLD = 5
export interface Card { id: number; level: 1 | 2 | 3; points: number; bonus: number; cost: number[] }
/**
 * The rulebook shows how a card works but does not list all 90. These patterns give the points, and what is paid in the card's own
 * gem and the four that follow it in the circle above. Every pattern is used once for each gem, so no colour is better than another.
 */
type Pattern = [points: number, cost: [number, number, number, number, number]]
const LEVELS: Pattern[][] = [
  [[0, [0, 1, 1, 1, 1]], [0, [0, 1, 2, 1, 1]], [0, [0, 2, 2, 0, 1]], [0, [1, 0, 0, 1, 3]], [0, [0, 0, 0, 2, 1]], [0, [0, 2, 0, 2, 0]], [0, [0, 0, 0, 3, 0]], [1, [0, 0, 4, 0, 0]]],
  [[1, [0, 0, 3, 2, 2]], [1, [2, 3, 0, 3, 0]], [2, [0, 0, 1, 4, 2]], [2, [0, 0, 0, 5, 3]], [2, [0, 0, 0, 5, 0]], [3, [6, 0, 0, 0, 0]]],
  [[3, [0, 3, 3, 5, 3]], [4, [0, 0, 0, 0, 7]], [4, [3, 0, 0, 3, 6]], [5, [3, 0, 0, 0, 7]]],
]
const around = (cost: readonly number[], bonus: number) => GEMS.map((_, g) => cost[(g - bonus + 5) % 5]!)
export const CARDS: Card[] = LEVELS.flatMap((patterns, l) => patterns.flatMap(([points, cost]) => GEMS.map((_, bonus) => ({ level: (l + 1) as Card['level'], points, bonus, cost: around(cost, bonus) })))).map((c, id) => ({ ...c, id }))
/** Ten nobles, 3 points each: five ask for 4 bonuses of two gems, five for 3 bonuses of three gems. The names are ours. */
const NAMES = ['Countess Odile', 'Baron Lucien', 'Madame Sabine', 'Prince Anselm', 'Lady Corisande', 'Duke Florian', 'Marquise Yvette', 'Sir Bertrand', 'Princess Mirela', 'Count Aurelio']
export const NOBLES = NAMES.map((name, id) => ({ id, name, points: 3, needs: around(id < 5 ? [4, 4, 0, 0, 0] : [3, 3, 3, 0, 0], id % 5) }))
`;export{e as default};