var e=`/* The island: our own map, with the same kinds of trails, caves, bridges and balls as the original, and about as many spaces. */

export type Kind = 'start' | 'trail' | 'step' | 'cave' | 'bridge' | 'summit' | 'dock' | 'pit' | 'water'
export type Pit = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'W'
export interface Spot { id: number; kind: Kind; trail: string; x: number; y: number; turn: number; /** Landing here brings a card. */ dark?: boolean; /** The cave's number. */ cave?: number; pit?: Pit; /** The rock chip space next to this smolder pit. */ chip?: Pit }

type XY = readonly [number, number]
/** \`n\` places spread evenly along a smooth line through these points. */
function along(points: readonly XY[], n: number): { x: number; y: number; turn: number }[] {
  const fine: XY[] = []
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [points[Math.max(0, i - 1)]!, points[i]!, points[i + 1]!, points[Math.min(points.length - 1, i + 2)]!]
    for (let t = 0; t < 1; t += 0.05) fine.push([0, 1].map((k) => 0.5 * (2 * p1[k]! + (p2[k]! - p0[k]!) * t + (2 * p0[k]! - 5 * p1[k]! + 4 * p2[k]! - p3[k]!) * t * t + (3 * p1[k]! - p0[k]! - 3 * p2[k]! + p3[k]!) * t ** 3)) as unknown as XY)
  }
  fine.push(points.at(-1)!)
  const far = [0]
  for (let i = 1; i < fine.length; i++) far.push(far[i - 1]! + Math.hypot(fine[i]![0] - fine[i - 1]![0], fine[i]![1] - fine[i - 1]![1]))
  return Array.from({ length: n }, (_, k) => {
    const want = n === 1 ? 0 : (far.at(-1)! * k) / (n - 1)
    const i = Math.min(fine.length - 2, Math.max(0, far.findIndex((d) => d >= want) - 1))
    const [a, b] = [fine[i]!, fine[i + 1]!], t = (want - far[i]!) / Math.max(1e-6, far[i + 1]! - far[i]!)
    return { x: Math.round(a[0] + (b[0] - a[0]) * t), y: Math.round(a[1] + (b[1] - a[1]) * t), turn: Math.round((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI) }
  })
}

export const SPOTS: Spot[] = []
export const WAYS: number[][] = []
const add = (s: Omit<Spot, 'id'>) => { SPOTS.push({ ...s, id: SPOTS.length }); WAYS.push([]); return SPOTS.length - 1 }
const join = (a: number, b: number) => { WAYS[a]!.push(b); WAYS[b]!.push(a) }
const lay = (trail: string, n: number, points: readonly XY[], dark: readonly number[] = [], chip?: [number, Pit]) => {
  const ids = along(points, n).map((p, i) => add({ kind: 'trail', trail, ...p, ...(dark.includes(i + 1) ? { dark: true } : {}), ...(chip?.[0] === i + 1 ? { chip: chip[1] } : {}) }))
  for (let i = 1; i < ids.length; i++) join(ids[i - 1]!, ids[i]!)
  return ids
}
const one = (kind: Kind, trail: string, x: number, y: number, more: Partial<Spot> = {}) => add({ kind, trail, x, y, turn: 0, ...more })

export const START = one('start', 'Shipwreck Flats', 872, 905)
const parrot = lay('Parrot Trail', 13, [[806, 893], [735, 852], [655, 842], [580, 878], [505, 925], [430, 930], [360, 898], [300, 868]], [3, 7, 11], [4, 'A'])
export const STEP = one('step', 'Ruin Step', 244, 838)
const alley = lay('Rumble Alley', 13, [[190, 798], [135, 715], [142, 620], [118, 510], [112, 410], [138, 315], [205, 245]], [2, 6, 10], [5, 'B'])
const beach = lay('Crab Beach', 8, [[272, 208], [350, 165], [440, 128], [530, 118], [618, 142]], [2, 5, 7], [3, 'C'])
const cinder = lay('Cinder Run', 18, [[318, 258], [345, 320], [300, 395], [298, 480], [352, 560], [352, 640], [392, 722], [480, 765], [575, 755], [640, 700], [668, 640]], [2, 5, 8, 12, 16])
export const SUMMIT = one('summit', 'Grumble Point', 700, 575)
const chute = lay('Lava Chute', 9, [[650, 528], [585, 490], [515, 450], [480, 390], [515, 325], [580, 280], [638, 243]], [3, 6])
export const FORK = one('trail', 'Lava Chute', 668, 205, { dark: true })
const spur3 = lay('Gull Nook', 2, [[718, 242], [757, 278]])
const spur6 = lay('Bat Nook', 4, [[402, 556], [450, 560], [494, 582], [520, 622]])
const high = lay('High Road', 7, [[722, 196], [810, 222], [900, 222], [990, 200], [1070, 168]], [2, 5])
const low = lay('Low Road', 9, [[664, 112], [740, 78], [840, 62], [940, 72], [1030, 92], [1108, 118]], [4, 7], [4, 'D'])
const gully = lay('Gloom Gully', 7, [[1160, 148], [1215, 182], [1258, 232], [1278, 290], [1272, 350], [1262, 408]], [3, 6])
const spur5 = lay('Echo Nook', 5, [[1222, 318], [1172, 302], [1120, 300], [1070, 312], [1030, 340]])
const top = one('trail', 'Swaying Bluff', 1254, 462)
const climb = lay('Swaying Bluff', 5, [[1310, 488], [1330, 530], [1296, 560], [1262, 588], [1290, 626]])
export const WATER = one('water', 'The water', 1330, 662, { pit: 'W' })
const bridge1 = one('bridge', 'Long Bridge', 1160, 470, { turn: 2 })
const peak = lay('Needle Peak', 4, [[1066, 478], [1020, 500], [990, 540], [978, 588]], [2])
const bridge2 = one('bridge', 'Short Bridge', 964, 668, { turn: 98 })
const snake = lay('Snake Pass', 8, [[968, 748], [1020, 720], [1075, 728], [1110, 768], [1098, 815], [1056, 840], [1000, 850]], [4, 7], [2, 'E'])
const harbour = lay('Harbour Run', 10, [[985, 893], [1020, 935], [1080, 948], [1150, 945], [1215, 935], [1268, 905], [1300, 858], [1305, 810]], [3, 7], [2, 'F'])
export const DOCK = one('dock', 'The Dock', 1318, 742)

join(START, parrot[0]!); join(parrot[12]!, STEP); join(STEP, alley[0]!); join(alley[12]!, beach[0]!)
join(beach[0]!, cinder[0]!); join(cinder[17]!, SUMMIT); join(SUMMIT, chute[0]!); join(chute[8]!, FORK)
join(beach[7]!, FORK); join(beach[7]!, low[0]!); join(FORK, high[0]!); join(FORK, spur3[0]!)
join(high[6]!, gully[0]!); join(low[8]!, gully[0]!); join(gully[4]!, spur5[0]!); join(gully[6]!, top)
join(top, climb[0]!); join(climb[4]!, WATER); join(top, bridge1); join(bridge1, peak[0]!); join(peak[3]!, bridge2); join(bridge2, snake[0]!)
join(snake[7]!, harbour[0]!); join(harbour[9]!, DOCK); join(cinder[8]!, spur6[0]!)

/** Cave number, place, and the trail space next to it. Cave 4 touches no trail. */
const caves: [number, number, number, number | null][] = [[1, 620, 916, parrot[4]!], [2, 62, 560, alley[6]!], [3, 800, 318, spur3[1]!], [4, 838, 428, null], [5, 1046, 398, spur5[4]!], [6, 520, 676, spur6[3]!]]
export const CAVES: number[] = caves.map(([n, x, y, by]) => { const id = one('cave', \`Cave \${n}\`, x, y, { cave: n }); if (by !== null) join(id, by); return id })
/** Smolder pits. They touch no trail: you come out on the rock chip space beside them. */
const chipOf = (p: Pit) => SPOTS.find((s) => s.chip === p)!.id
export const PITS: Record<Pit, number> = {
  A: one('pit', 'Smolder Pit A', 724, 922, { pit: 'A' }), B: one('pit', 'Smolder Pit B', 206, 595, { pit: 'B' }), C: one('pit', 'Smolder Pit C', 392, 92, { pit: 'C' }), D: one('pit', 'Smolder Pit D', 846, 138, { pit: 'D' }),
  E: one('pit', 'Smolder Pit E', 1030, 782, { pit: 'E' }), F: one('pit', 'Smolder Pit F', 1086, 894, { pit: 'F' }), W: WATER,
}
export const CHIPS: Record<Exclude<Pit, 'W'>, number> = { A: chipOf('A'), B: chipOf('B'), C: chipOf('C'), D: chipOf('D'), E: chipOf('E'), F: chipOf('F') }
/** Which pit you land in when a Fireball hits you there. Trails that are not named are safe. */
const PIT_OF: Record<string, Pit> = { 'Parrot Trail': 'A', 'Rumble Alley': 'B', 'Crab Beach': 'C', 'Cinder Run': 'C', 'Lava Chute': 'D', 'High Road': 'D', 'Low Road': 'D', 'Snake Pass': 'E', 'Harbour Run': 'F', 'Long Bridge': 'W', 'Short Bridge': 'W' }
export const pitFor = (spot: number): Pit | null => PIT_OF[SPOTS[spot]!.trail] ?? null

/** The five Fireballs and the ways each of them can roll. */
export interface Route { ball: number; name: string; spots: number[]; /** From the ball to the trail. */ lead: XY[] }
export const BALLS: readonly { name: string; x: number; y: number }[] = [
  { name: 'Old Grumble', x: 752, y: 520 }, { name: 'The beach ball', x: 420, y: 330 }, { name: 'The ruin ball', x: 258, y: 772 }, { name: 'The peak ball', x: 1100, y: 408 }, { name: 'The pass ball', x: 800, y: 790 },
]
export const ROUTES: readonly Route[] = [
  { ball: 0, name: 'Cinder Run', spots: [...cinder].reverse(), lead: [[752, 520], [700, 575]] },
  { ball: 0, name: 'Lava Chute, upper half', spots: chute.slice(0, 5), lead: [[752, 520], [700, 575]] },
  { ball: 0, name: 'Short Bridge', spots: [bridge2], lead: [[752, 520], [850, 600]] },
  { ball: 0, name: 'Snake Pass', spots: snake, lead: [[752, 520], [800, 660], [890, 730]] },
  { ball: 0, name: 'Parrot Trail, lower half', spots: parrot.slice(0, 5).reverse(), lead: [[752, 520], [745, 700], [690, 790]] },
  { ball: 1, name: 'Crab Beach', spots: [...beach].reverse(), lead: [[420, 330], [480, 230], [560, 180]] },
  { ball: 1, name: 'Lava Chute, lower half', spots: [...chute.slice(4), FORK], lead: [[420, 330], [450, 360]] },
  { ball: 2, name: 'Parrot Trail', spots: [...parrot].reverse(), lead: [[258, 772]] },
  { ball: 2, name: 'Rumble Alley', spots: alley, lead: [[258, 772]] },
  { ball: 3, name: 'High Road', spots: [...high].reverse(), lead: [[1100, 408], [1120, 250]] },
  { ball: 3, name: 'Low Road', spots: [...low].reverse(), lead: [[1100, 408], [1130, 240]] },
  { ball: 3, name: 'Long Bridge', spots: [bridge1], lead: [[1100, 408], [1130, 440]] },
  { ball: 4, name: 'Harbour Run', spots: harbour, lead: [[800, 790], [880, 820], [940, 870]] },
  { ball: 4, name: 'Parrot Trail, last stretch', spots: parrot.slice(0, 3), lead: [[800, 790], [790, 850]] },
]

/** Steps to the Start Space, for moving back when nobody knows where you came from. */
export const HOME: number[] = (() => {
  const far = SPOTS.map(() => Infinity), todo = [START]
  far[START] = 0
  for (const at of todo) for (const to of WAYS[at]!) if (far[to] === Infinity) { far[to] = far[at]! + 1; todo.push(to) }
  return far
})()
`;export{e as default};