var e=`/* Made by a script: a country of our own with six areas of seven cities, like the original's, and lines that cost about as much. */
export const AREAS = ['Ampshire', 'Upper Voltshire', 'Coil Coast', 'The Wattlands', 'Lantern Shore', 'Soot Hills'] as const
/** Name, area, x, y on a map of 870 by 800. */
export const CITIES: readonly (readonly [string, number, number, number])[] = [
  ['Wattford', 0, 37, 44], ['Ohmstead', 0, 172, 40], ['Amperley', 0, 289, 55],
  ['Volton', 0, 392, 62], ['Fusebury', 1, 513, 59], ['Socketham', 1, 637, 41],
  ['Switchley', 1, 773, 79], ['Plugham', 0, 91, 188], ['Coilchester', 0, 233, 225],
  ['Dynamoor', 0, 353, 197], ['Teslow', 1, 491, 178], ['Faraday Falls', 1, 608, 191],
  ['Sparkton', 1, 702, 182], ['Lampton', 1, 830, 218], ['Glowbury', 2, 31, 346],
  ['Filament Bay', 2, 172, 335], ['Bulbridge', 2, 290, 319], ['Currenton', 2, 392, 327],
  ['Cable Cove', 3, 539, 338], ['Copperwick', 3, 647, 346], ['Gridley', 3, 774, 332],
  ['Pylon Hill', 2, 118, 492], ['Static Sands', 2, 218, 486], ['Zapworth', 2, 351, 502],
  ['Blinkton', 3, 481, 471], ['Flickerfield', 3, 613, 462], ['Kettleby', 3, 713, 495],
  ['Toasterby', 3, 824, 481], ['Turbine Tor', 4, 26, 631], ['Windlass', 4, 177, 626],
  ['Millrace', 4, 303, 612], ['Boilerby', 4, 418, 627], ['Emberton', 5, 535, 620],
  ['Sootwick', 5, 668, 645], ['Candle Cross', 5, 775, 631], ['Wickerby', 4, 88, 772],
  ['Tallow Green', 4, 234, 788], ['Lantern Head', 4, 363, 751], ['Beacon Point', 5, 467, 771],
  ['Torchley', 5, 575, 760], ['Brightwater', 5, 703, 742], ['Humming Hill', 5, 820, 776],
]
/** Two cities and what the line between them costs. */
export const LINES: readonly (readonly [number, number, number])[] = [
  [0, 1, 10], [0, 7, 18], [1, 2, 8], [1, 7, 18], [2, 3, 10], [2, 9, 17], [3, 4, 8], [3, 9, 14], [3, 10, 13], [4, 5, 9], [4, 10, 4], [5, 6, 9],
  [5, 11, 8], [5, 12, 8], [6, 12, 9], [6, 13, 9], [7, 8, 15], [8, 9, 13], [8, 15, 11], [8, 16, 7], [9, 10, 12], [9, 16, 10], [9, 17, 10], [10, 11, 8],
  [11, 12, 4], [11, 18, 13], [11, 19, 12], [12, 13, 11], [13, 20, 10], [14, 15, 9], [14, 21, 12], [15, 16, 3], [15, 21, 9], [16, 17, 7], [16, 22, 12], [16, 23, 8],
  [17, 18, 7], [18, 19, 7], [18, 25, 9], [19, 20, 8], [19, 25, 6], [19, 26, 16], [20, 27, 16], [21, 22, 7], [21, 28, 8], [21, 29, 10], [22, 23, 7], [22, 29, 6],
  [22, 30, 12], [23, 24, 12], [23, 30, 4], [23, 31, 11], [24, 25, 10], [24, 31, 14], [25, 26, 11], [26, 27, 11], [26, 33, 14], [28, 29, 10], [28, 35, 11], [29, 30, 7],
  [29, 35, 11], [29, 36, 12], [30, 31, 9], [30, 37, 7], [31, 32, 10], [31, 37, 9], [31, 38, 11], [32, 33, 14], [32, 38, 21], [33, 34, 11], [33, 39, 14], [33, 40, 13],
  [34, 40, 17], [34, 41, 21], [35, 36, 7], [36, 37, 7], [37, 38, 5], [38, 39, 13], [39, 40, 12], [40, 41, 10],
]
`;export{e as default};