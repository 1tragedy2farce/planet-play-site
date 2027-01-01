var e=`/* The board, the tiles and how a play is judged. Shared by the engine, the TV and the phone, which shows the score before you play. */
export const SIZE = 10
/** The first word covers one of these. */
export const CENTER = [44, 45, 54, 55]
export const HIGHEST = 5
export const RACK = 7
export const ALL_SEVEN = 20
export const LEFT_OVER = 5

/** Letters on each space, the lowest first. "Q" stands for the Qu tile. */
export type Board = string[][]
export interface Tile { at: number; letter: string }
export interface Word { word: string; cells: number[]; score: number }

const SET: [string, number][] = [['J', 1], ['Q', 1], ['V', 1], ['X', 1], ['Z', 1], ['K', 2], ['W', 2], ['Y', 2], ['B', 3], ['F', 3], ['G', 3], ['H', 3], ['P', 3], ['C', 4], ['D', 5], ['L', 5], ['M', 5], ['N', 5], ['R', 5], ['T', 5], ['U', 5], ['S', 6], ['A', 7], ['I', 7], ['O', 7], ['E', 8]]
export const TILES = SET.flatMap(([l, n]) => Array<string>(n).fill(l))
/** What is printed on a tile. */
export const face = (letter: string) => (letter === 'Q' ? 'Qu' : letter)

export function step(at: number, down: boolean, by: 1 | -1 = 1): number | null {
  const x = (down ? Math.floor(at / SIZE) : at % SIZE) + by
  return x < 0 || x >= SIZE ? null : at + by * (down ? SIZE : 1)
}
/** Every space of the unbroken run of letters through \`at\`. */
export function cellsOf(board: Board, at: number, down: boolean): number[] {
  const cells = [at]
  for (let c = step(at, down, -1); c !== null && board[c]!.length; c = step(c, down, -1)) cells.unshift(c)
  for (let c = step(at, down); c !== null && board[c]!.length; c = step(c, down)) cells.push(c)
  return cells
}
export const read = (board: Board, cells: readonly number[]) => cells.map((c) => face(board[c]!.at(-1)!)).join('').toUpperCase()
export const put = (board: Board, tiles: readonly Tile[]): Board => { const all = [...board]; for (const t of tiles) all[t.at] = [...all[t.at]!, t.letter]; return all }

export type Judgement = { ok: false; reason: string } | { ok: true; words: Word[]; all: boolean; score: number }
/** Checks where the tiles lie and adds up the score, main word first. Does not look at the dictionary. */
export function judge(board: Board, tiles: readonly Tile[]): Judgement {
  const no = (reason: string): Judgement => ({ ok: false, reason })
  if (!tiles.length) return no('Place some letters first.')
  const fresh = new Set(tiles.map((t) => t.at))
  if (fresh.size < tiles.length) return no('Only one letter on each stack in a turn.')
  if (tiles.some((t) => board[t.at]!.length >= HIGHEST)) return no(\`A stack can be only \${HIGHEST} tiles high.\`)
  if (tiles.some((t) => board[t.at]!.at(-1) === t.letter)) return no('You cannot stack a letter on the same letter.')
  const sameRow = tiles.every((t) => Math.floor(t.at / SIZE) === Math.floor(tiles[0]!.at / SIZE))
  if (!sameRow && !tiles.every((t) => t.at % SIZE === tiles[0]!.at % SIZE)) return no('Keep all your letters in one row, across or down.')
  const first = board.every((stack) => !stack.length)
  if (first && !CENTER.some((c) => fresh.has(c))) return no('The first word must cover one of the four center squares.')
  if (first && tiles.length < 2) return no('The first word needs at least two letters.')
  const all = put(board, tiles)
  // A single letter belongs to whichever words it touches.
  const down = tiles.length > 1 ? !sameRow : cellsOf(all, tiles[0]!.at, false).length < 2
  const main = cellsOf(all, tiles[0]!.at, down)
  if (tiles.some((t) => !main.includes(t.at))) return no('Leave no gaps in your word.')
  if (!first && !tiles.some((t) => [true, false].some((d) => ([1, -1] as const).some((by) => { const c = step(t.at, d, by); return c !== null && board[c]!.length })))) return no('Your word must connect with the ones on the board.')
  const runs = [main, ...tiles.map((t) => cellsOf(all, t.at, !down))].filter((run) => run.length > 1)
  if (!runs.length) return no('Your word must connect with the ones on the board.')
  // Every word that was there must keep a letter that shows.
  for (const t of tiles) if (board[t.at]!.length) for (const d of [true, false]) {
    const old = cellsOf(board, t.at, d)
    if (old.length > 1 && old.every((c) => fresh.has(c))) return no(\`Leave at least one letter of \${read(board, old)} uncovered.\`)
  }
  // Nobody may simply add an S to a word. An S that also belongs to another new word is fine.
  if (tiles.length === 1 && tiles[0]!.letter === 'S' && !board[tiles[0]!.at]!.length && runs.length === 1 && runs[0]!.length > 2 && runs[0]!.at(-1) === tiles[0]!.at) return no('You cannot simply add an S to a word.')
  const words = runs.map((cells): Word => {
    const flat = cells.every((c) => all[c]!.length === 1)
    const score = flat ? cells.length * 2 + (cells.some((c) => all[c]![0] === 'Q') ? 2 : 0) : cells.reduce((n, c) => n + all[c]!.length, 0)
    return { word: read(all, cells), cells, score }
  })
  const seven = tiles.length === RACK
  return { ok: true, words, all: seven, score: words.reduce((n, w) => n + w.score, 0) + (seven ? ALL_SEVEN : 0) }
}
`;export{e as default};