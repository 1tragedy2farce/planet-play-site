var e=`import { colourOf } from '../../../shared/protocol'
import type { PlayerView } from '../../../shared/protocol'
import { darken, lighten } from '../../../ui/colour'
import { Mark } from '../../kit/ui'

export const TEAL = '#1f7a80'
export const CREAM = '#fff1d0'
export const RED = '#c23a34'
export const GOLD = '#f2b134'

/** A chunky moulded checker in the player's colour, with their symbol, about 100 wide. */
export const Checker = ({ hex, colour }: { hex: string; colour?: string }) => (
  <g>
    <circle r="48" fill={darken(hex, 0.35)} /><circle r="44" fill={hex} /><circle r="33" fill="none" stroke={darken(hex, 0.25)} strokeWidth="5" strokeDasharray="7 6.800" /><circle r="27" fill={lighten(hex, 0.12)} />
    {colour && <Mark colour={colour} r={19} fill={darken(hex, 0.62)} />}
    <path d="M-34 -14 A37 37 0 0 1 -4 -37" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" opacity=".6" />
  </g>
)
export const checkerOf = (p: PlayerView) => <Checker hex={colourOf(p.colour).hex} colour={p.colour} />

/** A scalloped striped awning, \`w\` wide and \`h\` high, hanging from y 0. */
export const Awning = ({ w, h, n = 14 }: { w: number; h: number; n?: number }) => {
  const s = w / n
  return <g>{Array.from({ length: n }, (_, i) => <path key={i} d={\`M\${i * s} 0 H\${(i + 1) * s} V\${h - s / 2} A\${s / 2} \${s / 2} 0 0 1 \${i * s} \${h - s / 2} Z\`} fill={i % 2 ? CREAM : RED} />)}<rect width={w} height={h * 0.2} fill="#000" opacity=".12" /></g>
}
/** A row of fairground bulbs. */
export const Bulbs = ({ x, y, w, n, lit }: { x: number; y: number; w: number; n: number; lit?: boolean }) => <g>{Array.from({ length: n }, (_, i) => <g key={i} transform={\`translate(\${x + (w * i) / (n - 1)} \${y})\`}><circle r="17" fill="#ffd66b" opacity={lit || i % 2 ? 0.35 : 0.15} /><circle r="9" fill={lit || i % 2 ? '#fff3c4' : '#ffc84d'} stroke="#8a5a14" strokeWidth="2" /></g>)}</g>
`;export{e as default};