var e=`import { encode, type Drawing, type Point } from '../../party/drawing'

const arc = (cx: number, cy: number, rx: number, ry: number, from: number, to: number, n = 16): Point[] => Array.from({ length: n + 1 }, (_, i) => { const t = ((from + ((to - from) * i) / n) * Math.PI) / 180; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)] })
const s = (...points: Point[]) => ({ c: 0, w: 16, p: encode(points) })
/** Beginnings of a picture that could still become anything. */
export const STARTS: Drawing[] = [
  [s(...arc(500, 480, 260, 210, 20, 320)), s([690, 610], [820, 720])],
  [s([180, 640], [340, 380], [480, 620], [640, 340], [820, 600])],
  [s(...arc(360, 420, 90, 90, 0, 360)), s(...arc(660, 420, 90, 90, 0, 360))],
  [s([500, 180], [470, 420], [560, 560], [480, 830]), s([470, 420], [290, 330])],
  [s([240, 700], [240, 360], [620, 360]), s([620, 360], [760, 480])],
  [s(...arc(500, 600, 320, 300, 180, 360)), s([180, 600], [820, 600])],
  [s(...arc(420, 500, 200, 120, 0, 360)), s([610, 460], [800, 320]), s([610, 540], [800, 660])],
  [s(...arc(500, 330, 130, 130, 90, 450)), s([500, 460], [500, 800])],
  [s([200, 300], [800, 260]), s([300, 760], [420, 560], [560, 560], [700, 760])],
  [s(...arc(330, 560, 130, 130, 0, 270)), s(...arc(460, 430, 260, 200, 180, 340))],
  [s([300, 200], [260, 780]), s([700, 200], [740, 780]), s(...arc(500, 760, 240, 90, 0, 180))],
  [s(...arc(500, 500, 300, 60, 0, 360)), s(...arc(500, 490, 120, 190, 180, 360))],
]
/** What the mayor would like to see in the last picture. */
export const WISHES = 'a magnificent hat|something that flies|more legs|a secret door|an unhappy cloud|a birthday cake|a crown|somebody waving|a very long tail|smoke|a moustache|a flag|an umbrella|a tiny mayor|stairs to nowhere|a snack|wings|something on fire|a musical instrument|roller skates|a friend|a fountain|sunglasses|a dangerous animal|a balloon|the weather|a price tag|a ladder|teeth|a boat|something upside down|a potted plant|a medal|an egg|shoes|a chimney|a fish|love|a traffic sign|a surprise'.split('|')
export const TITLES = 'Tuesday, Revisited|The Mayor’s Cousin|Please Do Not Step Here|Lunch with Giants|Nobody Ordered This|A Study in Dust|It Followed Us Home|Portrait of a Bad Idea|Bridge to the Bakery|The Last Tram'.split('|')
`;export{e as default};