var e=`/** The sweets on the path, in the order they repeat. */
export const COLOURS = ['red', 'purple', 'yellow', 'blue', 'orange', 'green'] as const
export type Colour = (typeof COLOURS)[number]
/** Picture spaces, by the number of the space they are on. They are pink and are not part of the colour pattern. */
export const PICTURES = { plum: 9, 'candy cane': 18, gumdrop: 43, peanut: 75, lollipop: 96, snowflake: 104 } as const
export type Picture = keyof typeof PICTURES
export const pictures = Object.keys(PICTURES) as Picture[]
/** Land here exactly to jump ahead. */
export const SHORTCUTS: Record<number, { to: number; name: string }> = { 5: { to: 59, name: 'Rainbow Bridge' }, 34: { to: 47, name: 'Gumdrop Tunnel' } }
/** Land here exactly and you are stuck until you draw the colour of the space. */
export const STICKY: Record<number, string> = { 48: 'the Gumdrop Goo', 86: 'the Lollipop Thicket', 121: 'the Treacle Bog' }
export const LAST = 134

export type Space = { colour: Colour; picture?: undefined } | { colour?: undefined; picture: Picture }
/** Space 0 is Start. The last space, 134, is purple. */
export const SPACES: Space[] = (() => {
  const out: Space[] = []
  let k = 0
  for (let i = 1; i <= LAST; i++) {
    const picture = pictures.find((p) => PICTURES[p] === i)
    out[i] = picture ? { picture } : { colour: COLOURS[k++ % 6]! }
  }
  return out
})()

export type Card = { colour: Colour; two: boolean; picture?: undefined } | { picture: Picture; colour?: undefined }
/** 64 cards: 6 singles of each colour, 4 doubles of red, purple, yellow and blue, 3 of orange and green, and 6 pictures. */
export const DECK: Card[] = [
  ...COLOURS.flatMap((colour) => Array.from({ length: 6 }, (): Card => ({ colour, two: false }))),
  ...COLOURS.flatMap((colour) => Array.from({ length: colour === 'orange' || colour === 'green' ? 3 : 4 }, (): Card => ({ colour, two: true }))),
  ...pictures.map((picture): Card => ({ picture })),
]
/** Where a colour card takes you, or LAST when there is no such space left ahead. */
export function ahead(from: number, colour: Colour, two: boolean): number {
  let need = two ? 2 : 1
  for (let i = from + 1; i <= LAST; i++) if (SPACES[i]!.colour === colour && --need === 0) return i
  return LAST
}
export const cardName = (c: Card) => (c.picture ? \`the \${c.picture}\` : c.two ? \`two \${c.colour}s\` : \`one \${c.colour}\`)
`;export{e as default};