var e=`/*
 * The world as a woven rug, 100 stitches wide and 52 high. Each letter is a territory, a dot is sea.
 * Which territories touch is part of the rules, so the unit tests check this weave against the classic list of 83 routes.
 */
export interface Continent { name: string; bonus: number; lands: number[] }
export const LANDS = [
  'Alaska', 'Northwest Territory', 'Greenland', 'Alberta', 'Ontario', 'Quebec',
  'Western United States', 'Eastern United States', 'Central America', 'Venezuela', 'Peru', 'Brazil',
  'Argentina', 'Iceland', 'Great Britain', 'Scandinavia', 'Ukraine', 'Northern Europe',
  'Southern Europe', 'Western Europe', 'North Africa', 'Egypt', 'East Africa', 'Congo',
  'South Africa', 'Madagascar', 'Middle East', 'Ural', 'Siberia', 'Yakutsk',
  'Kamchatka', 'Irkutsk', 'Mongolia', 'Japan', 'Afghanistan', 'China',
  'India', 'Siam', 'Indonesia', 'New Guinea', 'Western Australia', 'Eastern Australia',
] as const
export const CONTINENTS: Continent[] = [
  { name: 'North America', bonus: 5, lands: [0, 1, 2, 3, 4, 5, 6, 7, 8] },
  { name: 'South America', bonus: 2, lands: [9, 10, 11, 12] },
  { name: 'Europe', bonus: 5, lands: [13, 14, 15, 16, 17, 18, 19] },
  { name: 'Africa', bonus: 3, lands: [20, 21, 22, 23, 24, 25] },
  { name: 'Asia', bonus: 7, lands: [26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37] },
  { name: 'Australia', bonus: 2, lands: [38, 39, 40, 41] },
]
export const WIDE = 100, HIGH = 52
const WEAVE = [
  '....................................................................................................',
  '...................................CCCCCC...CC......................................................',
  '...................................CCCCCCCCCCC......................................................',
  '...................................CCCCCCCCCC..................................ddd..................',
  '..............BBBB...BBBB..........CCCCCCCCCC............................ccccccddddddddeee..eee.....',
  '............BBBBBBBBBBBBBBB........CCCCCCCCC........PPPPPPQQQ....QQ.....cccccccddddddddeeeeeeeeeee..',
  '............BBBBBBBBBBBBBBB........CCCCCCCC........PPPPPPPQQQQQQQQQbbbbbcccccccdddddddddeeeeeeeeee..',
  '..AAAAAAAAAABBBBBBBBBBBBBBB........CCCCCCC........PPPPPPPPQQQQQQQQQbbbbbcccccccdddddddddeeeeeeeeee..',
  '..AAAAAAAAAABBBBBBBBBBBBBBB.........CCCCCC........PPPPPPPPQQQQQQQQQbbbbbcccccccddddddddeeeeeeeeeee..',
  '...AAAAAAAAABBBBBBBBBBBBBBB..........CCCC.........PPPPPPPPQQQQQQQQQbbbbbbccccccfffdddddeeeeeeeeeee..',
  '...AAAAAAAAABBBBBBBBEEEEBBB...........CC...........PPPPPPPQQQQQQQQbbbbbbbccccccffffffffeeeeeeeeeee..',
  '...AAAAAAAAADDDDDDDDEEEEEEEE..............NNNNNN...PPPPPPPQQQQQQQQbbbbbbbccccccffffffffeeeeeeeeeee..',
  '...AAAAAAAAADDDDDDDDEEEEEEEEFFFF..........NNNNNN..PPPPPPPQQQQQQQQQbbbbbbbccccccffffffffeeeeeeeeee...',
  '...AAAAAAAAADDDDDDDDEEEEEEEEFFFFF.........NNNNNN..PPPPPPQQQQQQQQQQbbbbbbbccccccffffffffeeeeeeeeee...',
  '...AAA..AAAADDDDDDDDEEEEEEEEFFFFFF.................PPPPPQQQQQQQQQQQbbbbbbccccccffffffffeeeeeeeee....',
  '............DDDDDDDDEEEEEEEEFFFFFFFF......OO..........QQQQQQQQQQQQQQbbbbbccccccffffffffeeeeeeee.....',
  '............DDDDDDDDEEEEEEEEFFFFFFFFF.....OOOOO..RRR..RRRQQQQQQQQQQQbbbbbccccccfffggggggeeeeee...hh.',
  '............DDDDDDDDEEEEEEEEFFFFFFFFF......OOOO..RRRRRRRRQQQQQQQQQQQbbbbbbbccccgggggggggggeee...hhh.',
  '............GGGGGGGGEEEEEEEEFFFFFFF........OOOO...RRRRRRRRQQQQQQQQQQbbbbbbbbccggggggggggggg...hhhhh.',
  '............GGGGGGGGGGHHHHEEFFFFF..........OOOO...RRRRRRRRQQQQQQQQQiibbbbbbbccggggggggggggg..hhhhhh.',
  '...........GGGGGGGGGHHHHHHHHFFHH..................RRRRSSRRQQQQQQQQiiiibbbbbbccgggggggggggg...hhhhh..',
  '...........GGGGGGGGGHHHHHHHHHHHH.................TRSSSSSSSQQQQQQQQiiiiiibbbbccggggggggggg.....hhhh..',
  '...........GGGGGGGGGHHHHHHHHHHHH.................TTSSSSSSSQQQQQQQiiiiiiiiijjjjjjjjjjjjjj......hhhh..',
  '...........GGGGGGGGGHHHHHHHHHHH.............TT...TTSSSSSSSSSQQQQQiiiiiiiiijjjjjjjjjjjjjj......hhhh..',
  '...........GGGGGGGGGGHHHHHHHHHH............TTTTTTTTSSSSSSSSSaaaaaaiiiiiiiijjjjjjjjjjjjjj......hhhh..',
  '..............GGGGGGGHHHHHHHHH.............TTTTTTTTSSSSSSSSSaaaaaaaiiiiiiijjjjjjjjjjjjjj............',
  '...............IIGGGGHHHHHHHH..............TTTTTTTTSSSSSSSSSaaaaaaaaiiikkkjjjjjjjjjjjjjj............',
  '...............IIIIIIIIIHHHHH..............TTTTTTTT.........aaaaaaaaakkkkkkjjjjjjjjjjjjjj...........',
  '...............IIIIIIIIIHHHH...............TTTTTTT..........aaaaaaaaakkkkkkjjjjjjjjjjjjjj...........',
  '................IIIIIIII....................................aaaaaaaaakkkkkkkkkkkkjjjjjjj............',
  '................IIIIIIII....................................aaaaaaaakkkkkkkkkkkkkjjjllll............',
  '..................IIIIII.........................UUUU....VVVVaaaaaaakkkkkkkkkkkkklllllll............',
  '....................IIII..................UUUUUUUUUUUUVVVVVVVVaaaaaaakkkkkkkkkkkllllllll............',
  '.....................IIII................UUUUUUUUUUUUUVVVVVVVVaaaaaaakkkkkkkkkkklllllll.............',
  '.....................IIIIJJJ.............UUUUUUUUUUUUUVVVWWVVVaaaaaa...kkkkkkkkklllllll.............',
  '.......................JJJJJJ............UUUUUUUUUUUUUWWWWWWVVaa........kkkkkk..lllllll.............',
  '.......................JJJJJJJJJ..........UUUUUUUUUUUUWWWWWWWWWW........kkkkk...lll.................',
  '.......................JJJJJJJJJ...........UUUUUUUUUUXXXWWWWWWWWW........kkk..............nnnnnnn...',
  '.......................KKJJJJJJJLLL.........UUUUUUUUUXXXXWWWWWWWW............mm....mmm....nnnnnnnn..',
  '.......................KKKKLLLLLLLLLL.........UUUUUUUXXXXXWWWWWW.............mmmmmmmmm....nnnnnnnn..',
  '.......................KKKKLLLLLLLLLLL..............XXXXXXWWWWW..............mmmmmmmmm....nnnnnnnn..',
  '........................KKKLLLLLLLLLLL..............XXXXXXWWWW...............mmmmmmmmm.......nnnnn..',
  '........................KKKKLLLLLLLLLL..............XXXXXXWWW................mmmmm..................',
  '.........................KKKKLLLLLLLLL..............XXXXXXWWW....ZZZ................................',
  '..........................KKKKLLLLLLL................YYYYYYY.....ZZZ.............oooooooopp..pppp...',
  '...........................KKKMMLLLLL................YYYYYYY.....ZZZ.............oooooooopppppppp...',
  '...........................MMMMMLLLL..................YYYYYY.....ZZZ.............ooooooooppppppppp..',
  '..........................MMMMMMLLL...................YYYYYY....ZZZZZ...........oooooooooppppppppp..',
  '..........................MMMMMM......................YYYYYY....ZZZZZZ..........oooooooooppppppppp..',
  '..........................MMMMMM......................YYYY......ZZ..ZZ..........oooooooooppppppppp..',
  '..........................MMMMM.......................YYY.......................oooooooooppppppppp..',
  '...........................MMM........................YY........................oooooo.....pppppp...',
]
/** Territory by stitch, row by row, or -1 for the sea. */
export const STITCHES: number[] = WEAVE.flatMap((row) => [...row].map((c) => (c === '.' ? -1 : c < 'a' ? c.charCodeAt(0) - 65 : c.charCodeAt(0) - 71)))
/** Routes across the sea, drawn as dashed lines. */
export const SEA: [number, number][] = [[0, 30], [1, 2], [4, 2], [5, 2], [2, 13], [13, 14], [13, 15], [14, 15], [14, 17], [14, 19], [15, 17], [11, 20], [19, 20], [18, 20], [18, 21], [22, 25], [24, 25], [32, 33], [30, 33], [37, 38], [38, 39], [38, 40], [39, 40], [39, 41]]
export const BORDERS: number[][] = (() => {
  const near = LANDS.map(() => new Set<number>())
  const join = (a: number, b: number) => { if (a >= 0 && b >= 0 && a !== b) { near[a]!.add(b); near[b]!.add(a) } }
  STITCHES.forEach((t, i) => { if (i % WIDE < WIDE - 1) join(t, STITCHES[i + 1]!); if (i + WIDE < STITCHES.length) join(t, STITCHES[i + WIDE]!) })
  for (const [a, b] of SEA) join(a, b)
  return near.map((s) => [...s].sort((a, b) => a - b))
})()
export const continentOf = LANDS.map((_, t) => CONTINENTS.findIndex((c) => c.lands.includes(t)))
`;export{e as default};