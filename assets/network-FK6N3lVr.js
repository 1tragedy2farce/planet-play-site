var e=`/* The night network of a made-up country: our own map, drawn for this game. */
export type Car = 'plum' | 'blue' | 'orange' | 'white' | 'green' | 'yellow' | 'black' | 'red'
export const CARS: Car[] = ['plum', 'blue', 'orange', 'white', 'green', 'yellow', 'black', 'red']
export interface City { name: string; x: number; y: number; /** Where the name goes, seen from the dot. */ at: [number, number, 'start' | 'middle' | 'end'] }
const city = (name: string, x: number, y: number, dx: number, dy: number, side: City['at'][2]): City => ({ name, x, y, at: [dx, dy, side] })
export const CITIES: City[] = [
  city('Frostwick', 610, 24, 20, 2, 'start'), city('Highmoor', 298, 42, 0, -28, 'middle'), city('Gullrock', 956, 75, 0, -28, 'middle'), city('Saltmere', 841, 92, 0, -28, 'middle'),
  city('Pinehaw', 520, 102, -20, 2, 'end'), city('Elderby', 653, 140, -16, 24, 'end'), city('Cold Ash', 135, 199, -20, 2, 'end'), city('Thornley', 443, 200, 20, 2, 'start'),
  city('Whitlow', 883, 217, -16, -20, 'end'), city('Larkham', 289, 225, -16, 24, 'end'), city('Kelp Bay', 964, 231, 20, 2, 'start'), city('Brindle', 925, 306, -22, 26, 'end'),
  city('Tolliver', 784, 315, -16, -20, 'end'), city('Marrowby', 385, 327, -20, -8, 'end'), city('Eastness', 1003, 343, 18, -4, 'start'), city('Westering', 62, 345, -8, 32, 'middle'),
  city('Oxcombe', 211, 382, -16, 24, 'end'), city('Midwinter', 555, 384, 20, 2, 'start'), city('Quillon', 899, 431, -20, 2, 'end'), city('Hobnail', 467, 456, -20, 2, 'end'),
  city('Nettleby', 678, 466, 20, 2, 'start'), city('Cinder Quay', 1008, 489, -20, 2, 'end'), city('Applegate', 756, 547, 20, 2, 'start'), city('Crossways', 572, 551, -20, 2, 'end'),
  city('Stovepipe', 321, 567, -12, 34, 'end'), city('Sundown', 123, 582, -20, 2, 'end'), city('Brass Mill', 967, 626, 20, 6, 'start'), city('Foxbury', 793, 631, 16, 24, 'start'),
  city('Bellwater', 671, 640, 12, 20, 'start'), city('Dovecote', 528, 693, -20, 2, 'end'), city('Juniper', 958, 711, 16, -20, 'start'), city('Far Light', 1014, 763, 0, 32, 'middle'),
  city('Dustwell', 300, 769, -20, 2, 'end'), city('Plumhill', 889, 771, -16, 24, 'end'), city('Honeybrook', 674, 772, 0, 32, 'middle'), city('Port Amber', 446, 804, 0, 32, 'middle'),
]
export interface Route { a: number; b: number; length: number; /** One entry for every track. null is grey: any one colour will do. */ tracks: (Car | null)[] }
const KEY: Record<string, Car | null> = { P: 'plum', B: 'blue', O: 'orange', W: 'white', G: 'green', Y: 'yellow', K: 'black', R: 'red', '-': null }
/** From, to, length, and a letter for the colour of each track. */
export const ROUTES: Route[] = ([
  [0, 4, 2, 'P'], [0, 5, 2, 'WY'], [1, 6, 5, 'PB'], [1, 7, 5, '-'], [1, 9, 4, 'O'], [2, 3, 2, '-'],
  [2, 10, 3, 'R'], [3, 5, 4, 'O'], [3, 8, 3, 'B'], [4, 5, 3, '--'], [4, 7, 2, 'K'], [5, 12, 5, 'G'],
  [6, 9, 3, '--'], [6, 15, 4, '-'], [6, 16, 5, 'KO'], [7, 9, 3, '-'], [7, 13, 3, '--'], [7, 17, 5, 'R'],
  [8, 10, 1, '-'], [8, 11, 2, '--'], [8, 12, 3, '-'], [9, 13, 3, '-'], [9, 16, 4, 'B'], [10, 11, 1, '-'],
  [10, 14, 2, 'G'], [11, 12, 3, '-'], [11, 14, 1, '-'], [11, 18, 3, '--'], [12, 17, 6, '-'], [12, 18, 4, 'P'],
  [12, 20, 4, 'R'], [13, 16, 4, '-'], [13, 17, 4, 'W'], [13, 19, 3, '-'], [13, 24, 6, 'Y'], [14, 18, 3, 'K'],
  [14, 21, 3, '-'], [15, 16, 3, '-'], [15, 25, 6, 'G'], [16, 24, 5, 'R'], [16, 25, 5, '-'], [17, 19, 2, '--'],
  [17, 20, 3, 'B'], [17, 23, 4, '--'], [18, 21, 2, 'Y'], [18, 22, 4, 'G'], [18, 26, 5, 'W'], [19, 23, 3, 'YR'],
  [19, 24, 4, 'W'], [20, 22, 2, 'P'], [20, 23, 3, '--'], [20, 28, 4, 'K'], [21, 26, 3, '--'], [22, 27, 2, '-'],
  [22, 28, 3, 'RW'], [23, 28, 3, '-'], [23, 29, 3, 'KB'], [24, 25, 5, 'KO'], [24, 29, 6, '-'], [24, 32, 5, 'P'],
  [25, 32, 6, '-'], [26, 27, 4, 'YO'], [26, 30, 1, '-'], [27, 28, 2, '-'], [27, 33, 4, '-'], [27, 34, 4, 'PB'],
  [28, 29, 3, '--'], [28, 34, 3, 'OG'], [29, 34, 4, 'W'], [29, 35, 3, '-'], [30, 31, 1, '--'], [30, 33, 2, '-'],
  [31, 33, 2, 'G'], [32, 35, 3, '--'], [33, 34, 5, '-'], [34, 35, 5, 'Y'],
] as [number, number, number, string][]).map(([a, b, length, k]) => ({ a, b, length, tracks: [...k].map((c) => KEY[c] ?? null) }))
export interface Ticket { a: number; b: number; points: number }
export const TICKETS: Ticket[] = ([
  [12, 20, 4], [1, 6, 5], [4, 9, 5], [21, 33, 6], [16, 19, 7], [5, 8, 7], [11, 30, 8], [27, 35, 8], [14, 31, 8], [7, 23, 9],
  [1, 15, 9], [13, 29, 9], [12, 26, 9], [11, 28, 10], [3, 20, 10], [5, 22, 11], [17, 26, 11], [24, 27, 11], [22, 32, 12], [13, 34, 12],
  [0, 23, 13], [19, 30, 13], [7, 18, 14], [14, 35, 16], [8, 16, 17], [2, 6, 17], [4, 33, 18], [9, 31, 20], [10, 15, 21], [21, 25, 22],
] as [number, number, number][]).map(([a, b, points]) => ({ a, b, points }))
`;export{e as default};