var e=`import { colourOf } from '../../../shared/protocol'
import type { PlayerView } from '../../../shared/protocol'
import { Mark } from '../../kit/ui'
import type { Fence } from './engine'

export const GRASS = '#86B65A'
export const MEADOW = '#74A64B'
export const DEEP = '#2E4B2A'
export const WOOL = '#FFF9EA'
export const WOOD = '#8A5A34'
export const BRICK = '#D9573B'
/** Squares are 90 wide with 14 between them. The field's top left corner is 0,0. */
export const SQ = 90
export const GAP = 14
export const PITCH = SQ + GAP
export const mid = (k: number) => k * PITCH + SQ / 2
const INK = '#2a2a24'

/** A sheep with a scarf in the player's colour and their symbol, about 80 across, centred on 0,0. */
export function Sheep({ p }: { p: PlayerView }) {
  const { hex } = colourOf(p.colour)
  return (
    <g stroke={INK} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
      <ellipse cy="38" rx="32" ry="7" fill="#000" opacity=".25" stroke="none" />
      <path d="M-14 26 v11 M14 26 v11" strokeWidth="8" />
      <path d="M-32 14 Q-46 2 -34 -10 Q-38 -28 -20 -30 Q-10 -44 4 -36 Q22 -42 28 -26 Q44 -20 36 -4 Q46 12 30 18 Q22 34 4 28 Q-16 36 -32 14Z" fill={WOOL} />
      <path d="M-26 -14 Q-40 -20 -40 -8 Q-34 -2 -24 -6Z M26 -14 Q40 -20 40 -8 Q34 -2 24 -6Z" fill="#4b443c" />
      <path d="M-20 -18 Q0 -30 20 -18 Q22 6 0 14 Q-22 6 -20 -18Z" fill="#4b443c" /><path d="M-20 -18 Q-14 -34 0 -28 Q14 -34 20 -18 Q10 -12 0 -18 Q-10 -12 -20 -18Z" fill={WOOL} />
      <circle cx="-9" cy="-7" r="4.5" fill="#fff" stroke="none" /><circle cx="9" cy="-7" r="4.5" fill="#fff" stroke="none" /><circle cx="-8" cy="-6" r="2.2" fill="#000" stroke="none" /><circle cx="8" cy="-6" r="2.2" fill="#000" stroke="none" /><path d="M-4 4 Q0 8 4 4" fill="none" stroke="#e8b5a5" />
      <path d="M-24 12 Q0 26 24 12 L26 22 Q0 38 -26 22Z" fill={hex} /><circle cy="23" r="12.5" fill={hex} /><g stroke="none" transform="translate(0 23)"><Mark colour={p.colour} r={9} fill={INK} /></g>
    </g>
  )
}
/** A wooden fence, two squares long. \`ghost\` shows one that is not there yet, and whether it could be. */
export const Hurdle = ({ f, colour, ghost }: { f: Fence; colour?: string; ghost?: 'yes' | 'no' }) => {
  const x = (f.x + 1) * PITCH - GAP / 2, y = (f.y + 1) * PITCH - GAP / 2
  const c = ghost === 'no' ? '#C8402C' : ghost ? '#F2C14E' : '#B98452'
  return (
    <g transform={\`translate(\${x} \${y}) rotate(\${f.dir === 'h' ? 0 : 90})\`} opacity={ghost ? 0.9 : 1}>
      <rect x="-96" y="-4" width="192" height="17" rx="6" fill="#000" opacity=".3" />
      <g stroke={INK} strokeWidth="3"><rect x="-96" y="-11" width="192" height="8" rx="3" fill={c} /><rect x="-96" y="2" width="192" height="8" rx="3" fill={c} />{[-90, -32, 26, 82].map((k) => <rect key={k} x={k} y="-15" width="10" height="29" rx="3" fill={ghost ? c : WOOD} />)}</g>
      {colour && <circle r="7" fill={colour} stroke={INK} strokeWidth="2.5" />}
    </g>
  )
}
/** Grass of the field with its 81 squares. */
export function Field() {
  const size = 9 * PITCH - GAP
  return (
    <g>
      <rect x="-14" y="-14" width={size + 28} height={size + 28} rx="18" fill={DEEP} /><rect x="-8" y="-8" width={size + 16} height={size + 16} rx="14" fill={MEADOW} />
      {Array.from({ length: 81 }, (_, c) => { const x = (c % 9) * PITCH, y = Math.floor(c / 9) * PITCH; const k = (c * 37) % 11; return <g key={c}><rect x={x} y={y} width={SQ} height={SQ} rx="11" fill={(c % 9 + Math.floor(c / 9)) % 2 ? GRASS : '#93C266'} />{k < 4 && <path d={\`M\${x + 18 + k * 9} \${y + 72} l-4 -12 M\${x + 24 + k * 9} \${y + 72} v-15 M\${x + 30 + k * 9} \${y + 72} l4 -12\`} stroke="#5E8F3B" strokeWidth="4" strokeLinecap="round" />}{k === 6 && <g transform={\`translate(\${x + 66} \${y + 24})\`}><circle r="8" fill="#fff" /><circle r="3.5" fill="#F2C14E" /></g>}{k === 8 && <g transform={\`translate(\${x + 22} \${y + 64})\`}><circle r="7" fill="#E98CA0" /><circle r="3" fill="#fff" /></g>}</g> })}
    </g>
  )
}
`;export{e as default};