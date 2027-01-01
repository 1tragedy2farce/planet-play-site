var e=`/** The track has 60 spaces, 15 to a side, numbered clockwise. Side k starts at 15k. */
export const TRACK = 60
export const START = -1
/** 60 to 64 are a player's own Safety Zone, 65 is Home. */
export const SAFE = 60
export const HOME = 65
/** On every side: a slide of 4 from space 1, the way into the Safety Zone at 2, the entry circle at 4, and a slide of 5 from space 9. */
export const doorOf = (side: number) => side * 15 + 2
export const entryOf = (side: number) => side * 15 + 4
export const SLIDES = [0, 1, 2, 3].flatMap((side) => [{ side, from: side * 15 + 1, length: 4 }, { side, from: side * 15 + 9, length: 5 }])
export const CARDS = [1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 0] as const
/** 0 is the Beg Pardon! card. Five 1s, four of everything else: 45 cards. */
export const DECK: number[] = CARDS.flatMap((c) => Array<number>(c === 1 ? 5 : 4).fill(c))

/** Where a pawn ends up after walking \`by\` spaces, before any slide. null when the move is impossible. */
export function walk(side: number, from: number, by: number): number | null {
  if (from === START || from === HOME) return null
  let at = from
  for (let i = 0; i < Math.abs(by); i++) {
    if (by > 0) {
      if (at === HOME) return null
      at = at >= SAFE ? at + 1 : at === doorOf(side) ? SAFE : (at + 1) % TRACK
    } else at = at === SAFE ? doorOf(side) : at > SAFE ? at - 1 : (at + TRACK - 1) % TRACK
  }
  return at
}
/** Spaces still to walk from here, for showing progress. */
export function toGo(side: number, at: number): number {
  if (at === START) return 65
  if (at >= SAFE) return HOME - at
  return ((doorOf(side) - at + TRACK) % TRACK) + 6
}
`;export{e as default};