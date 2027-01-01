var e=`import type { ReactNode } from 'react'
import { colourOf, type PlayerView } from '../../../shared/protocol'
import { Mark, Spots } from '../../kit/ui'
import { BASE, CENTER, TRACK, type Way } from './engine'

export const WOOD = '#6E2A1C'
export const DARK = '#2A0F0B'
export const CREAM = '#F6E3B4'
export const BRASS = '#D9A441'
export const TEAL = '#20505A'
export const RED = '#C8432F'
/** Marbles are 21 units across the middle, and holes a little more. The Center is 0,0. */
export const R = 21
const turn = (arm: number, u: number, v: number) => { const a = ((90 + arm * 60) * Math.PI) / 180; return { x: u * Math.cos(a) - v * Math.sin(a), y: u * Math.sin(a) + v * Math.cos(a) } }
const [IN, OUT, NARROW, WIDE] = [142, 416, 82, 112]
/** A hole on the path, 0 to 83. Hole 0 is the Start of arm 0, at the bottom, and the numbers go clockwise. */
export function hole(n: number): { x: number; y: number } {
  const arm = Math.floor(((n + 7) % TRACK) / 14)
  const k = ((n + 7) % 14) - 7
  // k runs from -7, the star before this arm, by the Start at 0, to 6.
  const side = Math.sign(k) || 1
  const m = Math.abs(k)
  if (m <= 2) return turn(arm, OUT, (side * m * WIDE) / 2)
  const t = (m - 2) / 5
  return turn(arm, OUT + (IN - OUT) * t, side * (WIDE + (NARROW - WIDE) * t))
}
export const homeHole = (arm: number, i: number) => turn(arm, OUT - 62 - i * 54, 0)
export const baseHole = (arm: number, i: number) => turn(arm, OUT + 62, (i - 1.5) * 50)
/** Where a marble stands. \`i\` tells marbles in Base apart. */
export const placeOf = (arm: number, at: number, i: number) => (at === BASE ? baseHole(arm, i) : at === CENTER ? { x: 0, y: 0 } : at >= TRACK ? homeHole(arm, at - TRACK) : hole((arm * 14 + at) % TRACK))
export const corner = (arm: number, u: number, v: number) => { const p = turn(arm, u, v); return \`\${p.x.toFixed(1)} \${p.y.toFixed(1)}\` }

export function Marble({ p, r = R, tag, glow }: { p: PlayerView; r?: number; tag?: ReactNode; glow?: boolean }) {
  const { hex } = colourOf(p.colour)
  return (
    <g>
      {glow && <circle className="glow" r={r + 9} fill="none" stroke="#fff" strokeWidth="6" />}
      <circle cy={r * 0.18} r={r} fill="#000" opacity=".45" /><circle r={r} fill={hex} stroke={DARK} strokeWidth={r * 0.12} /><path d={\`M\${-r * 0.85} \${r * 0.1} A\${r * 0.86} \${r * 0.86} 0 0 0 \${r * 0.85} \${r * 0.1} Q0 \${r * 0.75} \${-r * 0.85} \${r * 0.1}Z\`} fill="#000" opacity=".22" />
      {tag !== undefined ? <text textAnchor="middle" y={r * 0.42} fontSize={r * 1.25} fontWeight="900" fill={DARK} stroke="#fff" strokeWidth={r * 0.22} paintOrder="stroke">{tag}</text> : <Mark colour={p.colour} r={r * 0.62} fill={DARK} />}
      <ellipse cx={-r * 0.36} cy={-r * 0.46} rx={r * 0.3} ry={r * 0.18} fill="#fff" opacity=".85" transform={\`rotate(-32 \${-r * 0.36} \${-r * 0.46})\`} />
    </g>
  )
}
const Pit = ({ x, y, r = R + 3, rim = BRASS }: { x: number; y: number; r?: number; rim?: string }) => <g transform={\`translate(\${x} \${y})\`}><circle r={r + 4} fill={rim} /><circle r={r} fill={DARK} /><path d={\`M\${-r * 0.7} \${r * 0.62} A\${r * 0.94} \${r * 0.94} 0 0 0 \${r * 0.7} \${r * 0.62}\`} stroke="#fff" strokeOpacity=".3" strokeWidth="3" fill="none" /></g>
export const star = (r: number, inner = 0.52) => Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2; const q = i % 2 ? r * inner : r; return \`\${i ? 'L' : 'M'}\${(Math.cos(a) * q).toFixed(1)} \${(Math.sin(a) * q).toFixed(1)}\` }).join('') + 'Z'
/** The lacquered table: six arms, six stars and the Center. \`seats\` are the players, by arm. */
export function Table({ seats, marbles, plain }: { seats: Record<number, PlayerView>; marbles: number; plain?: boolean }) {
  const arms = [0, 1, 2, 3, 4, 5]
  return (
    <g>
      {arms.map((a) => <path key={a} d={\`M\${corner(a, 60, -100)} L\${corner(a, OUT + 92, -152)} Q\${corner(a, OUT + 116, 0)} \${corner(a, OUT + 92, 152)} L\${corner(a, 60, 100)}Z\`} fill={WOOD} stroke={DARK} strokeWidth="10" strokeLinejoin="round" />)}
      <circle r="216" fill={WOOD} />
      {arms.map((a) => {
        const hex = seats[a] ? colourOf(seats[a]!.colour).hex : '#a98d72'
        return (
          <g key={a}>
            <path d={\`M\${corner(a, IN - 4, -NARROW)} L\${corner(a, OUT, -WIDE)} L\${corner(a, OUT, WIDE)} L\${corner(a, IN - 4, NARROW)}Z\`} fill={CREAM} stroke={DARK} strokeWidth="4" strokeLinejoin="round" />
            <path d={\`M\${corner(a, 184, -38)} L\${corner(a, OUT - 34, -46)} L\${corner(a, OUT - 34, 46)} L\${corner(a, 184, 38)}Z\`} fill={hex} opacity=".85" />
            <path d={\`M\${corner(a, OUT + 34, -108)} L\${corner(a, OUT + 34, 108)} L\${corner(a, OUT + 86, 118)} Q\${corner(a, OUT + 102, 0)} \${corner(a, OUT + 86, -118)}Z\`} fill={hex} opacity=".85" stroke={DARK} strokeWidth="3" />
            {!plain && Array.from({ length: marbles }, (_, i) => { const p = homeHole(a, i); const q = baseHole(a, i + (4 - marbles) / 2); return <g key={i}><Pit {...p} rim={CREAM} /><Pit {...q} rim={CREAM} r={R + 1} /></g> })}
            {plain && Array.from({ length: marbles }, (_, i) => <Pit key={i} {...homeHole(a, i)} rim={CREAM} />)}
          </g>
        )
      })}
      <circle r="150" fill={TEAL} stroke={BRASS} strokeWidth="8" />{!plain && arms.map((a) => <path key={a} d={\`M\${corner(a, 42, -5)} L\${corner(a, 122, -22)} L\${corner(a, 122, 22)} L\${corner(a, 42, 5)}Z\`} fill="#fff" opacity=".1" />)}
      {Array.from({ length: TRACK }, (_, n) => { const p = hole(n); return n % 14 === 7 ? <g key={n}><path d={star(62)} transform={\`translate(\${p.x} \${p.y})\`} fill={BRASS} stroke={DARK} strokeWidth="5" strokeLinejoin="round" /><Pit {...p} rim={RED} /></g> : <Pit key={n} {...p} r={n % 14 ? R + 1 : R + 4} rim={n % 14 ? BRASS : seats[n / 14] ? colourOf(seats[n / 14]!.colour).hex : BRASS} /> })}
      <path d={star(66, 0.8)} fill={RED} stroke={CREAM} strokeWidth="5" strokeLinejoin="round" /><Pit x={0} y={0} r={R + 6} rim={CREAM} />
    </g>
  )
}
/** The dots that show where a marble goes. */
export const Trail = ({ arm, from, marble, way, colour }: { arm: number; from: number; marble: number; way: Pick<Way, 'path'>; colour: string }) => {
  const pts = [placeOf(arm, from, marble), ...way.path.map((at) => placeOf(arm, at, marble))]
  const end = pts.at(-1)!
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={pts.map((p, i) => \`\${i ? 'L' : 'M'}\${p.x} \${p.y}\`).join('')} stroke={DARK} strokeWidth="19" /><path d={pts.map((p, i) => \`\${i ? 'L' : 'M'}\${p.x} \${p.y}\`).join('')} stroke={colour} strokeWidth="10" /><circle cx={end.x} cy={end.y} r={R + 12} stroke={DARK} strokeWidth="13" /><circle cx={end.x} cy={end.y} r={R + 12} stroke={colour} strokeWidth="7" /></g>
}
export const Die = ({ face, size = 100 }: { face: number | null; size?: number }) => <g transform={\`scale(\${size / 100})\`}><rect x="-50" y="-44" width="100" height="100" rx="20" fill="#000" opacity=".4" /><rect x="-50" y="-50" width="100" height="100" rx="20" fill={CREAM} stroke={DARK} strokeWidth="5" />{face ? <Spots face={face} fill={RED} /> : <text textAnchor="middle" y="22" fontSize="62" fontWeight="900" fill={RED}>?</text>}</g>
`;export{e as default};