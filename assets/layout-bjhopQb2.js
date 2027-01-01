var e=`/* The board, the tiles and how a play is judged. Shared by the engine, the TV and the phone, which shows the score before you play. */
export const SIZE = 15
export const CENTER = 112
export const BLANK = '_'
export const BINGO = 50

/** Cell number to letter. A blank is stored as a lower-case letter. */
export type Board = Record<number, string>
export interface Tile { at: number; letter: string; blank: boolean }
export interface Word { word: string; score: number }

const SET: [string, number, number][] = [
  ['A', 9, 1], ['B', 2, 3], ['C', 2, 3], ['D', 4, 2], ['E', 12, 1], ['F', 2, 4], ['G', 3, 2], ['H', 2, 4], ['I', 9, 1], ['J', 1, 8], ['K', 1, 5], ['L', 4, 1], ['M', 2, 3], ['N', 6, 1],
  ['O', 8, 1], ['P', 2, 3], ['Q', 1, 10], ['R', 6, 1], ['S', 4, 1], ['T', 6, 1], ['U', 4, 1], ['V', 2, 4], ['W', 2, 4], ['X', 1, 8], ['Y', 2, 4], ['Z', 1, 10], [BLANK, 2, 0],
]
export const TILES: string[] = SET.flatMap(([l, n]) => Array<string>(n).fill(l))
const VALUES = Object.fromEntries(SET.map(([l, , v]) => [l, v]))
/** What a tile on a rack or board is worth. Blanks, and blanks played as a letter, are worth nothing. */
export const value = (tile: string) => VALUES[tile] ?? 0
export const letterOf = (tile: string) => tile.toUpperCase()

export type Premium = '2L' | '3L' | '2W' | '3W'
/** One quarter with its middle lines, mirrored for the rest. d/t: double or triple letter. D/T: double or triple word. */
const QUARTER = ['T..d...T', '.D...t..', '..D...d.', 'd..D...d', '....D...', '.t...t..', '..d...d.', 'T..d...D']
const CODE: Record<string, Premium> = { d: '2L', t: '3L', D: '2W', T: '3W' }
export const PREMIUMS: (Premium | null)[] = Array.from({ length: SIZE * SIZE }, (_, i) => {
  const [r, c] = [Math.floor(i / SIZE), i % SIZE].map((x) => Math.min(x, SIZE - 1 - x)) as [number, number]
  return CODE[QUARTER[r]![c]!] ?? null
})
export const PREMIUM_NAMES: Record<Premium, string> = { '2L': 'Double letter', '3L': 'Triple letter', '2W': 'Double word', '3W': 'Triple word' }

const row = (at: number) => Math.floor(at / SIZE)
const col = (at: number) => at % SIZE
/** The next cell across or down, or null at the edge. */
export function step(at: number, down: boolean, by: 1 | -1 = 1): number | null {
  const x = (down ? row(at) : col(at)) + by
  return x < 0 || x >= SIZE ? null : at + by * (down ? SIZE : 1)
}
/** Every cell of the unbroken run of tiles through \`at\`. */
export function cellsOf(board: Board, at: number, down: boolean): number[] {
  const cells = [at]
  for (let c = step(at, down, -1); c !== null && board[c]; c = step(c, down, -1)) cells.unshift(c)
  for (let c = step(at, down); c !== null && board[c]; c = step(c, down)) cells.push(c)
  return cells
}

export type Judgement = { ok: false; reason: string } | { ok: true; words: Word[]; bingo: boolean; score: number }
/** Checks where the tiles lie and adds up the score, main word first. Does not look at the dictionary. */
export function judge(board: Board, tiles: readonly Tile[]): Judgement {
  const no = (reason: string): Judgement => ({ ok: false, reason })
  if (!tiles.length) return no('Place some letters first.')
  const fresh = new Map(tiles.map((t) => [t.at, t]))
  if (fresh.size < tiles.length || tiles.some((t) => board[t.at])) return no('That square is already taken.')
  const sameRow = tiles.every((t) => row(t.at) === row(tiles[0]!.at))
  const sameCol = tiles.every((t) => col(t.at) === col(tiles[0]!.at))
  if (!sameRow && !sameCol) return no('Keep all your letters in one row, across or down.')
  const all: Board = { ...board }
  for (const t of tiles) all[t.at] = t.blank ? t.letter.toLowerCase() : t.letter
  // A single letter belongs to whichever words it touches.
  const down = tiles.length > 1 ? !sameRow : cellsOf(all, tiles[0]!.at, false).length < 2
  const main = cellsOf(all, tiles[0]!.at, down)
  if (tiles.some((t) => !main.includes(t.at))) return no('Leave no gaps in your word.')
  if (!Object.keys(board).length) {
    if (!fresh.has(CENTER)) return no('The first word must cover the center square.')
    if (tiles.length < 2) return no('The first word needs at least two letters.')
  } else {
    const touches = tiles.some((t) => [step(t.at, false), step(t.at, false, -1), step(t.at, true), step(t.at, true, -1)].some((c) => c !== null && board[c]))
    if (!touches) return no('Your word must join the ones on the board.')
  }
  const runs = [main, ...tiles.map((t) => cellsOf(all, t.at, !down))].filter((run) => run.length > 1)
  const words = runs.map((run): Word => {
    let sum = 0
    let times = 1
    for (const c of run) {
      const p = fresh.has(c) ? PREMIUMS[c] : null
      sum += value(all[c]!) * (p === '2L' ? 2 : p === '3L' ? 3 : 1)
      if (p === '2W') times *= 2
      if (p === '3W') times *= 3
    }
    return { word: run.map((c) => letterOf(all[c]!)).join(''), score: sum * times }
  })
  const bingo = tiles.length >= 7
  return { ok: true, words, bingo, score: words.reduce((n, w) => n + w.score, 0) + (bingo ? BINGO : 0) }
}
`;export{e as default};