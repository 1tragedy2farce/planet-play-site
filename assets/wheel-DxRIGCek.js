var e=`/* The wheel: a hub, six spokes of five spaces, and a track of 42 spaces round the rim. 73 spaces in all. */
export type Kind = 'hub' | 'category' | 'headquarters' | 'again'
export interface Space { id: number; kind: Kind; /** 0 to 5, or -1. */ cat: number; x: number; y: number; /** Degrees, 0 at the top. */ angle: number; /** From 0 at the hub to 1 on the track. */ far: number }

export const RIM = 42
const on = (angle: number, r: number) => ({ x: Math.round(500 + r * Math.sin((angle * Math.PI) / 180)), y: Math.round(500 - r * Math.cos((angle * Math.PI) / 180)) })
export const TRACK_R = 418, HUB_R = 84
const spokeR = (j: number) => HUB_R + 27 + j * 54
export const HUB = 0
/** Space j of spoke i, j = 0 beside the hub. */
export const spoke = (i: number, j: number) => 1 + (i % 6) * 5 + j
export const rim = (k: number) => 31 + ((k + RIM) % RIM)
export const headquarters = (cat: number) => rim(cat * 7)

/** Between two headquarters: a category, Roll Again, two categories, Roll Again, a category. No space repeats the colour of a headquarters next to it. */
const arc = (i: number, k: number): { kind: Kind; cat: number } => (k === 0 ? { kind: 'headquarters', cat: i } : k === 2 || k === 5 ? { kind: 'again', cat: -1 } : { kind: 'category', cat: (i + { 1: 3, 3: 5, 4: 2, 6: 4 }[k]!) % 6 })
export const SPACES: readonly Space[] = [
  { id: HUB, kind: 'hub', cat: -1, x: 500, y: 500, angle: 0, far: 0 },
  ...Array.from({ length: 30 }, (_, n): Space => { const i = Math.floor(n / 5), j = n % 5; return { id: 1 + n, kind: 'category', cat: (i + 1 + ((j * 2 + 1) % 5)) % 6, angle: i * 60, far: (j + 1) / 6, ...on(i * 60, spokeR(j)) } }),
  ...Array.from({ length: RIM }, (_, k): Space => ({ id: 31 + k, ...arc(Math.floor(k / 7), k % 7), angle: (k * 360) / RIM, far: 1, ...on((k * 360) / RIM, TRACK_R) })),
]
export const WAYS: readonly number[][] = SPACES.map(({ id }) => {
  if (id === HUB) return [0, 1, 2, 3, 4, 5].map((i) => spoke(i, 0))
  if (id <= 30) { const i = Math.floor((id - 1) / 5), j = (id - 1) % 5; return [j ? id - 1 : HUB, j < 4 ? id + 1 : headquarters(i)] }
  const k = id - 31
  return [rim(k - 1), rim(k + 1), ...(k % 7 ? [] : [spoke(k / 7, 4)])]
})
/** Every space this many steps away, with the way there. You may not turn back in one move. */
export function reach(from: number, steps: number): { to: number; spaces: number[] }[] {
  const found = new Map<number, number[]>()
  const walk = (way: number[], at: number) => {
    if (way.length === steps) { if (!found.has(at)) found.set(at, way); return }
    for (const to of WAYS[at]!) if (to !== from && !way.includes(to)) walk([...way, to], to)
  }
  walk([], from)
  return [...found].map(([to, spaces]) => ({ to, spaces })).sort((a, b) => a.to - b.to)
}
/** Steps from every space to this one. */
export function steps(to: number): number[] {
  const far = SPACES.map(() => 99), todo = [to]
  far[to] = 0
  for (const at of todo) for (const next of WAYS[at]!) if (far[next] === 99) { far[next] = far[at]! + 1; todo.push(next) }
  return far
}
`;export{e as default};