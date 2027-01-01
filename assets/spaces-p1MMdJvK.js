var e=`export type Space =
  | { kind: 'lot'; lot: number }
  | { kind: 'necessity'; name: string }
  | { kind: 'franchise'; name: string }
  | { kind: 'start' | 'trespass' | 'railroad' | 'luxury' | 'park' | 'legacy' }

const lot = (n: number): Space => ({ kind: 'lot', lot: n })
const need = (name: string): Space => ({ kind: 'necessity', name })
const [rr, trespass, luxury]: Space[] = [{ kind: 'railroad' }, { kind: 'trespass' }, { kind: 'luxury' }]

/** The forty spaces of the 1904 drawing, in the order pieces travel. Mother Earth is the start. */
export const SPACES: Space[] = [
  { kind: 'start' }, lot(1), need('Bread'), lot(2), trespass!, rr!, lot(3), lot(4), luxury!, lot(5),
  need('Coal'), lot(6), lot(7), { kind: 'franchise', name: 'Light' }, lot(8), rr!, lot(9), need('Shelter'), lot(10), lot(11),
  { kind: 'park' }, lot(12), luxury!, lot(13), lot(14), rr!, lot(15), { kind: 'franchise', name: 'Water' }, lot(16), lot(17),
  trespass!, lot(18), need('Clothing'), lot(19), lot(20), rr!, lot(21), { kind: 'legacy' }, lot(22), luxury!,
]
export const JAIL = 10
export const POORHOUSE = 20
export const LOTS = 22
export const price = (n: number) => n * 10
export const rent = (n: number) => n

export function spaceName(i: number): string {
  const s = SPACES[i]!
  switch (s.kind) {
    case 'lot': return \`Lot \${s.lot}\`
    case 'necessity': return s.name
    case 'franchise': return \`\${s.name} Franchise\`
    case 'start': return 'Mother Earth'
    case 'trespass': return 'No Trespassing'
    case 'railroad': return 'Railroad'
    case 'luxury': return 'Luxury'
    case 'park': return 'Public Park'
    case 'legacy': return 'Legacy'
  }
}
`;export{e as default};