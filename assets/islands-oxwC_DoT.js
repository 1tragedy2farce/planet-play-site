var e=`/* An archipelago of our own: four regions of twelve towns, drawn for this game. */
export type Disease = 'teal' | 'gold' | 'plum' | 'rose'
export const DISEASES: Disease[] = ['teal', 'gold', 'plum', 'rose']
/** What the colours are called in words, and what their towns are named after. */
export const DISEASE: Record<Disease, { name: string; towns: string }> = { teal: { name: 'Teal', towns: 'trees' }, gold: { name: 'Gold', towns: 'spices' }, plum: { name: 'Plum', towns: 'stones' }, rose: { name: 'Rose', towns: 'birds' } }
export interface Town { name: string; colour: Disease; x: number; y: number; /** People, in thousands. The biggest number starts. */ people: number }
const town = (colour: Disease) => ([name, x, y, people]: [string, number, number, number]): Town => ({ name, colour, x, y, people })
export const TOWNS: Town[] = [
  ...([
    ['Alderby', 32, 24, 151], ['Birchall', 74, 176, 113], ['Cedar Head', 30, 325, 139], ['Elmstead', 175, 28, 19], ['Hazelmere', 158, 342, 114], ['Larchfield', 277, 21, 130],
    ['Maplewick', 262, 128, 55], ['Oakhollow', 232, 224, 112], ['Pinewick', 274, 398, 39], ['Rowan Bay', 356, 172, 46], ['Sprucetown', 392, 272, 167], ['Willowby', 427, 390, 131],
  ] as [string, number, number, number][]).map(town('teal')),
  ...([
    ['Aniseed', 24, 507, 15], ['Caraway', 95, 631, 45], ['Cassia', 143, 541, 18], ['Clove Hill', 111, 792, 158], ['Cumin', 253, 525, 17], ['Fennelby', 206, 729, 183],
    ['Ginger Cross', 290, 631, 53], ['Juniperry', 363, 554, 159], ['Nutmeg', 309, 766, 75], ['Paprika', 470, 631, 162], ['Saffron Quay', 422, 813, 95], ['Sorrel', 505, 744, 107],
  ] as [string, number, number, number][]).map(town('gold')),
  ...([
    ['Agate', 505, 212, 128], ['Basalt', 584, 39, 11], ['Beryl', 609, 217, 22], ['Cobalt Cove', 683, 57, 70], ['Flintham', 665, 345, 143], ['Garnet', 801, 103, 164],
    ['Jasper', 906, 37, 14], ['Marbleton', 869, 263, 49], ['Onyx', 994, 137, 87], ['Opal Bay', 1054, 22, 134], ['Quartz', 999, 319, 83], ['Slate End', 1048, 226, 56],
  ] as [string, number, number, number][]).map(town('plum')),
  ...([
    ['Avocet', 568, 540, 68], ['Curlew', 619, 442, 69], ['Dunlin', 577, 666, 182], ['Egret Sands', 668, 760, 29], ['Finch Hill', 761, 552, 168], ['Grebe', 782, 748, 104],
    ['Heron Mere', 910, 406, 20], ['Kestrel', 871, 644, 141], ['Linnet', 930, 554, 142], ['Plover', 1014, 429, 10], ['Swift Rock', 936, 751, 138], ['Wagtail', 1055, 584, 63],
  ] as [string, number, number, number][]).map(town('rose')),
]
/** The team's home town, with the first research station. */
export const HOME = 11
/** Two towns joined by a line. */
export const LINES: [number, number][] = [
  [0, 1], [0, 3], [1, 2], [1, 3], [1, 4], [1, 7], [2, 4], [2, 12], [3, 5], [3, 6], [4, 7], [4, 8],
  [4, 14], [5, 6], [6, 7], [6, 9], [7, 8], [7, 9], [7, 10], [8, 10], [8, 11], [8, 16], [8, 19], [9, 10],
  [9, 24], [10, 11], [10, 24], [11, 19], [11, 24], [11, 37], [12, 13], [12, 14], [13, 14], [13, 15], [13, 17], [14, 16],
  [14, 18], [15, 17], [16, 18], [16, 19], [17, 18], [17, 20], [18, 19], [18, 20], [19, 21], [19, 36], [20, 21], [20, 22],
  [21, 23], [21, 36], [21, 38], [22, 23], [23, 38], [23, 39], [24, 25], [24, 26], [25, 27], [26, 27], [26, 28], [27, 29],
  [28, 37], [29, 30], [29, 31], [29, 32], [30, 32], [30, 33], [31, 32], [31, 34], [31, 42], [32, 33], [32, 35], [34, 35],
  [34, 42], [34, 45], [36, 37], [36, 38], [37, 40], [38, 39], [39, 41], [40, 41], [40, 42], [40, 43], [40, 44], [41, 43],
  [41, 46], [42, 44], [42, 45], [43, 44], [43, 46], [44, 45], [44, 47], [45, 47], [46, 47],
]
export const NEAR: number[][] = TOWNS.map((_, i) => LINES.flatMap(([a, b]) => (a === i ? [b] : b === i ? [a] : [])))
`;export{e as default};