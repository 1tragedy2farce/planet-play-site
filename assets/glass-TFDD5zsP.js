var e=`import { memo, type ReactNode } from 'react'
import { colourOf, type PlayerView } from '../../../shared/protocol'
import { Mark } from '../../kit/ui'
import type { Public } from './engine'
import { DESERT, EDGES, GENERIC, HARBOURS, HEXES, VERTICES, type Island } from './island'

export const AMBER = '#F4B63F'
export const TEAL = '#2F7F8F'
export const PEARL = '#FBEFD2'
export const LEAD = '#141B33'
export const PLUM = '#3B2B4F'
/** Glass for brick, lumber, wool, grain, ore and the desert: the pane, a lighter and a darker cut. */
export const PANES: [string, string, string][] = [['#cf5730', '#ee8a55', '#96331a'], ['#2f7f49', '#58ad69', '#185430'], ['#9dcc55', '#c9e88b', '#6c9a2e'], ['#efb934', '#ffdd7e', '#bd8413'], ['#7d86ad', '#aab3d6', '#525a80'], ['#e2cd9a', '#f5e8c3', '#bfa468']]

const [UX, UY] = [86.6, 50]
export const hexAt = (h: number): [number, number] => [HEXES[h]!.x * UX, HEXES[h]!.y * UY]
export const cornerAt = (v: number): [number, number] => [VERTICES[v]!.x * UX, VERTICES[v]!.y * UY]
export const middleOf = (e: number): [number, number] => { const [[ax, ay], [bx, by]] = EDGES[e]!.map(cornerAt) as [[number, number], [number, number]]; return [(ax + bx) / 2, (ay + by) / 2] }
/** The part of the drawing that holds the island and its harbours. */
export const VIEW = { x: -112, y: -176, w: 998, h: 952 }
const HEX = 'M0 -100 L86.6 -50 V50 L0 100 L-86.6 50 V-50Z'

/** What a terrain looks like, drawn in the upper part of its hex. */
function Scene({ land }: { land: number }) {
  const [pane, light, dark] = PANES[land]!
  const line = { stroke: LEAD, strokeWidth: 4, strokeLinejoin: 'round' as const }
  if (land === 0) return <g {...line}>{[[-34, -44], [2, -44], [-52, -26], [-16, -26], [20, -26]].map(([x, y]) => <rect key={\`\${x}\${y}\`} x={x} y={y} width="34" height="16" fill={y === -44 ? light : dark} />)}</g>
  if (land === 1) return <g {...line}>{[[-30, 0], [28, 0], [0, -8]].map(([x, y]) => <path key={x} d={\`M\${x} \${y! - 68} L\${x! + 21} \${y! - 34} H\${x! + 11} L\${x! + 24} \${y! - 10} H\${x! - 24} L\${x! - 11} \${y! - 34} H\${x! - 21}Z\`} fill={x ? dark : light} />)}</g>
  if (land === 2) return <g {...line}><path d="M-28 -34 a13 13 0 0 1 10 -20 a15 15 0 0 1 26 -5 a13 13 0 0 1 20 10 a12 12 0 0 1 -4 22 H-18 a10 10 0 0 1 -10 -7Z" fill="#fffdf2" /><path d="M-26 -46 q-18 -4 -17 10 q8 12 18 4Z" fill={LEAD} /><path d="M-12 -26 V-14 M16 -26 V-14" /></g>
  if (land === 3) return <g {...line}>{[-30, 0, 30].map((x) => <g key={x}><path d={\`M\${x} -12 V-40\`} /><path d={\`M\${x} -76 q13 12 0 24 q-13 -12 0 -24Z M\${x} -52 q18 -2 14 16 q-13 0 -14 -16Z M\${x} -52 q-18 -2 -14 16 q13 0 14 -16Z\`} fill={x ? pane : light} /></g>)}</g>
  if (land === 4) return <g {...line}><path d="M-58 -12 L-26 -62 L-4 -30 L18 -76 L58 -12Z" fill={dark} /><path d="M-26 -62 L-38 -43 L-28 -38 L-17 -48Z M18 -76 L4 -46 L16 -40 L24 -48 L33 -50Z" fill="#fff" /></g>
  return <g {...line}><circle cx="14" cy="-46" r="18" fill={AMBER} /><path d="M-60 -10 Q-28 -40 4 -18 Q30 -36 58 -10Z" fill={dark} /></g>
}
const DOTS = [0, 0, 1, 2, 3, 4, 5, 0, 5, 4, 3, 2, 1]
/** The number token: dots show how likely it is, and 6 and 8 are red. */
export const Token = ({ n, on }: { n: number; on?: boolean }) => {
  const ink = n === 6 || n === 8 ? '#b3261a' : LEAD
  return <g>{on && <circle className="glow" r="43" fill="none" stroke="#fff" strokeWidth="9" />}<circle r="33" fill={LEAD} /><circle r="29" fill={PEARL} /><text y="9" textAnchor="middle" fontSize={n === 6 || n === 8 ? 37 : 33} fontWeight="800" fill={ink} style={{ fontFamily: 'var(--font-body)' }}>{n}</text>{Array.from({ length: DOTS[n]! }, (_, i) => <circle key={i} cx={(i - (DOTS[n]! - 1) / 2) * 7.5} cy="18" r="2.700" fill={ink} />)}</g>
}
/** The sign of a resource in a 100 x 100 box centred on 0,0. */
export function Res({ r }: { r: number }) {
  const [pane, light, dark] = PANES[r]!
  const line = { stroke: LEAD, strokeWidth: 6, strokeLinejoin: 'round' as const }
  return (
    <g {...line}>
      <rect x="-44" y="-44" width="88" height="88" rx="16" fill={pane} /><path d="M-44 10 L12 -44 H28 Q44 -44 44 -28 L-28 44 Q-44 44 -44 28Z" fill={light} stroke="none" opacity=".45" />
      {r === 0 && <g fill={dark}><rect x="-29" y="-22" width="34" height="20" /><rect x="5" y="-22" width="24" height="20" /><rect x="-29" y="-2" width="22" height="20" /><rect x="-7" y="-2" width="36" height="20" /></g>}
      {r === 1 && <g><rect x="-30" y="-13" width="58" height="28" rx="6" fill="#a8693a" /><ellipse cx="25" cy="1" rx="10" ry="14" fill="#f0cf9a" /><path d="M-22 -4 H4 M-18 6 H8" strokeWidth="4" /></g>}
      {r === 2 && <g><circle r="25" fill="#fffdf2" /><path d="M-22 -8 Q0 8 20 -14 M-24 6 Q0 24 24 0 M-10 -22 Q-4 6 -14 20 M8 -23 Q16 4 4 24" fill="none" strokeWidth="4" /></g>}
      {r === 3 && <g><path d="M0 34 V-6" /><path d="M0 -34 q12 11 0 22 q-12 -11 0 -22Z M0 -14 q19 -3 16 17 q-15 0 -16 -17Z M0 -14 q-19 -3 -16 17 q15 0 16 -17Z M0 6 q19 -3 16 17 q-15 0 -16 -17Z M0 6 q-19 -3 -16 17 q15 0 16 -17Z" fill={light} strokeWidth="4" /></g>}
      {r === 4 && <g><path d="M-26 -6 L-12 -26 H14 L28 -6 L0 28Z" fill={dark} /><path d="M-26 -6 H28 M-12 -26 L-6 -6 L0 28 L10 -6 L14 -26" fill="none" strokeWidth="4" /></g>}
    </g>
  )
}
const Pane = memo(({ land }: { land: number }) => {
  const [pane, light, dark] = PANES[land]!
  return <g><path d={HEX} fill={pane} /><path d="M0 -100 L86.6 -50 L-20 -30Z" fill={light} opacity=".6" /><path d="M-86.6 50 L-30 20 L0 100Z" fill={dark} opacity=".55" /><path d="M86.6 50 L30 26 L86.6 -50Z" fill={light} opacity=".3" /><path d="M0 -100 L-20 -30 M86.6 -50 L-20 -30 L-86.6 -50 M-86.6 50 L-30 20 L0 100 M86.6 50 L30 26 L86.6 -50 M-30 20 L-20 -30 M-30 20 L30 26" stroke={LEAD} strokeWidth="2.500" fill="none" opacity=".45" /><Scene land={land} /><path d={HEX} fill="none" stroke={LEAD} strokeWidth="9" strokeLinejoin="round" /></g>
})
/** The empty island: tiles, numbers and harbours. */
export const Isle = memo(({ land, numbers, harbours, hot }: Island & { hot?: number | null }) => (
  <g>
    {HARBOURS.map((h, i) => {
      const [hx, hy] = hexAt(h.hex)
      const [mx, my] = middleOf(h.edge)
      const [dx, dy] = [(mx - hx) / 86.6, (my - hy) / 86.6]
      const [px, py] = [mx + dx * 58, my + dy * 58]
      const kind = harbours[i]!
      return <g key={i}>{EDGES[h.edge]!.map((v) => { const [x, y] = cornerAt(v); return <path key={v} d={\`M\${px} \${py} L\${x} \${y}\`} stroke={LEAD} strokeWidth="16" /> })}{EDGES[h.edge]!.map((v) => { const [x, y] = cornerAt(v); return <path key={v} d={\`M\${px} \${py} L\${x} \${y}\`} stroke="#d9a868" strokeWidth="8" strokeDasharray="9 4" /> })}
        <g transform={\`translate(\${px} \${py})\`}><circle r="42" fill={LEAD} /><circle r="37" fill={PEARL} />{kind === GENERIC ? <><path d="M-18 2 H18 L11 14 H-11Z M-2 -1 V-28 L16 -4Z" fill={LEAD} /><text y="31" textAnchor="middle" fontSize="19" fontWeight="800" fill={LEAD}>3:1</text></> : <><g transform="translate(0 -8) scale(.42)"><Res r={kind} /></g><text y="31" textAnchor="middle" fontSize="19" fontWeight="800" fill={LEAD}>2:1</text></>}</g></g>
    })}
    {land.map((t, h) => <g key={h} transform={\`translate(\${hexAt(h).join(' ')})\`}><Pane land={t} />{t !== DESERT && <g transform="translate(0 36)"><Token n={numbers[h]!} on={hot === numbers[h]} /></g>}</g>)}
  </g>
))
export const Robber = () => <g><ellipse cy="42" rx="30" ry="8" fill="#000" opacity=".4" /><path d="M-30 42 Q-34 -2 -12 -16 Q-22 -48 0 -52 Q22 -48 12 -16 Q34 -2 30 42Z" fill="#191322" stroke={PEARL} strokeWidth="4" /><path d="M-9 -34 Q0 -26 9 -34 Q8 -22 0 -21 Q-8 -22 -9 -34Z" fill={AMBER} /></g>
const House = ({ colour }: { colour: string }) => <g><path d="M-24 22 V-6 L0 -28 L24 -6 V22Z" fill={colourOf(colour).hex} stroke={LEAD} strokeWidth="6" strokeLinejoin="round" /><g transform="translate(0 5)"><Mark colour={colour} r={11} fill={LEAD} /></g></g>
const City = ({ colour }: { colour: string }) => <g><path d="M-36 24 V-16 L-20 -42 L-4 -16 V-6 H36 V24Z" fill={colourOf(colour).hex} stroke={LEAD} strokeWidth="6" strokeLinejoin="round" /><path d="M-36 24 H36 M12 24 V8 H24 V24" stroke={LEAD} strokeWidth="5" fill="none" /><g transform="translate(-20 -6)"><Mark colour={colour} r={11} fill={LEAD} /></g></g>
export const Town = ({ colour, city }: { colour: string; city?: boolean }) => (city ? <City colour={colour} /> : <House colour={colour} />)
export const Road = ({ e, colour, children }: { e: number; colour: string; children?: ReactNode }) => { const [[ax, ay], [bx, by]] = EDGES[e]!.map(cornerAt) as [[number, number], [number, number]]; const at = (k: number) => \`\${ax + (bx - ax) * k} \${ay + (by - ay) * k}\`; return <g><path d={\`M\${at(0.2)} L\${at(0.8)}\`} stroke={LEAD} strokeWidth="25" strokeLinecap="round" /><path d={\`M\${at(0.2)} L\${at(0.8)}\`} stroke={colour} strokeWidth="14" strokeLinecap="round" />{children}</g> }
/** Everything people have built, and the robber. */
export function Works({ b, players }: { b: Pick<Public, 'towns' | 'roads' | 'robber' | 'turns'>; players: PlayerView[] }) {
  const colour = (id: string) => players.find((p) => p.id === id)?.colour ?? 'white'
  const [rx, ry] = hexAt(b.robber)
  return <g>
    {b.roads.map((id, e) => id && <g key={e} className="fade"><Road e={e} colour={colourOf(colour(id)).hex} /></g>)}
    {b.towns.map((t, v) => t && <g key={v} transform={\`translate(\${cornerAt(v).join(' ')})\`}><g key={String(t.city)} className="pop"><Town colour={colour(t.owner)} city={t.city} /></g></g>)}
    <g style={{ transform: \`translate(\${rx - 50}px, \${ry + 18}px)\`, transition: 'transform .8s' }}><Robber /></g>
  </g>
}
/** A die of clear glass, 100 wide, centred on 0,0. */
export const GlassDie = ({ children }: { children: ReactNode }) => <g><rect x="-46" y="-42" width="98" height="98" rx="18" fill="#000" opacity=".35" /><rect x="-48" y="-48" width="96" height="96" rx="18" fill={PEARL} stroke={LEAD} strokeWidth="6" /><path d="M-44 6 L6 -44 H30 Q44 -44 44 -30Z" fill="#fff" opacity=".7" />{children}</g>
`;export{e as default};