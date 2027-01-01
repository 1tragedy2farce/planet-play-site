var e=`import { DIRS, SPACES, type Hex } from './engine'

export const NIGHT = '#1E3440'
export const BEAK = '#E8743B'
export const TURF = '#7FA05A'
/** The distance between two spaces. The middle of the board is 0,0. */
export const STEP = 106
const flat = (h: Hex) => ({ x: (h.q + h.r / 2) * STEP, y: h.r * STEP * 0.866 })
export const spot = (c: number) => flat(SPACES[c]!)
/** One step in a direction. */
export const lean = (d: number) => flat(DIRS[d]!)

/** A round puffin, about 90 across, centred on 0,0. */
export const Puffin = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <ellipse cy="40" rx="38" ry="10" fill="#1b2a1a" opacity=".4" />
    <path d="M-20 38 h14 M6 38 h14" stroke={BEAK} strokeWidth="9" />
    <circle r="43" fill="#20272d" stroke="#0d1317" strokeWidth="3" />
    <path d="M-27 14 Q0 -4 27 14 Q24 41 0 41 Q-24 41 -27 14Z" fill="#F8F5EC" />
    <path d="M-34 -8 Q-34 -31 -12 -30 Q0 -26 12 -30 Q34 -31 34 -8 Q30 12 12 10 Q0 2 -12 10 Q-30 12 -34 -8Z" fill="#F8F5EC" />
    <path d="M-42 6 Q-52 22 -36 30 M42 6 Q52 22 36 30" stroke="#0d1317" strokeWidth="9" fill="none" />
    <circle cx="-20" cy="-12" r="6" fill="#0d1317" /><circle cx="20" cy="-12" r="6" fill="#0d1317" /><circle cx="-18" cy="-14" r="2" fill="#fff" /><circle cx="22" cy="-14" r="2" fill="#fff" />
    <path d="M-12 -14 Q0 -26 12 -14 Q12 6 0 14 Q-12 6 -12 -14Z" fill={BEAK} stroke="#0d1317" strokeWidth="2.5" /><path d="M-12 -14 Q0 -26 12 -14 L11 -8 Q0 -16 -11 -8Z" fill="#33505f" /><path d="M-11 -5 Q0 -13 11 -5" stroke="#F6D77A" strokeWidth="4" fill="none" />
  </g>
)
/** A round gull, the same size. */
export const Gull = ({ air }: { air?: boolean }) => (
  <g strokeLinejoin="round" strokeLinecap="round">
    {!air && <ellipse cy="40" rx="38" ry="10" fill="#1b2a1a" opacity=".4" />}
    <path d="M-20 38 h14 M6 38 h14" stroke="#E7A9A0" strokeWidth="9" />
    <circle r="43" fill="#FDFCF7" stroke="#5c6d78" strokeWidth="3" />
    <path d="M-42 -6 Q-50 34 -20 38 Q-24 14 -42 -6Z M42 -6 Q50 34 20 38 Q24 14 42 -6Z" fill="#9FB1BE" stroke="#5c6d78" strokeWidth="3" /><path d="M-41 20 Q-34 34 -20 38 M41 20 Q34 34 20 38" stroke="#20272d" strokeWidth="7" fill="none" />
    <circle cx="-15" cy="-14" r="7" fill="#F2C14E" stroke="#20272d" strokeWidth="2" /><circle cx="15" cy="-14" r="7" fill="#F2C14E" stroke="#20272d" strokeWidth="2" /><circle cx="-14" cy="-14" r="3.2" fill="#20272d" /><circle cx="14" cy="-14" r="3.2" fill="#20272d" />
    <path d="M-25 -22 L-8 -17 M25 -22 L8 -17" stroke="#5c6d78" strokeWidth="4" />
    <path d="M-15 0 Q0 -14 15 0 Q10 9 0 17 Q-10 9 -15 0Z" fill="#F2C14E" stroke="#8a6414" strokeWidth="2.5" /><circle cx="3" cy="8" r="3.6" fill="#D2452F" />
  </g>
)
export const Bird = ({ side }: { side: 0 | 1 }) => (side ? <Gull /> : <Puffin />)
/** Rings in the water. */
export const Splash = () => <g fill="none" stroke="#F4F9F8" strokeLinecap="round"><ellipse cy="26" rx="48" ry="17" strokeWidth="6" opacity=".9" /><ellipse cy="26" rx="68" ry="26" strokeWidth="4" opacity=".5" /><path d="M-40 0 l-14 -22 M40 0 l14 -22 M-22 -26 l-6 -24 M22 -26 l6 -24" strokeWidth="6" /></g>

const hex = (r: number, dy = 0) => Array.from({ length: 6 }, (_, i) => \`\${(r * Math.cos((i * Math.PI) / 3)).toFixed(1)},\${(r * Math.sin((i * Math.PI) / 3) + dy).toFixed(1)}\`).join(' ')
/** The top of the sea stack with its 61 nests. */
export function Rock({ faint }: { faint?: boolean }) {
  return (
    <g strokeLinejoin="round">
      {!faint && <><polygon points={hex(478, 26)} fill="none" stroke="#ffffff30" strokeWidth="96" /><polygon points={hex(474, 24)} fill="none" stroke="#ffffff70" strokeWidth="62" strokeDasharray="90 26 40 18" strokeLinecap="round" /></>}
      <polygon points={hex(464, 22)} fill="#4d4a48" stroke="#4d4a48" strokeWidth="44" />
      <polygon points={hex(464, 8)} fill="#8c857a" stroke="#8c857a" strokeWidth="42" strokeDasharray="70 8 130 12 40 6" />
      <polygon points={hex(464)} fill={TURF} stroke={TURF} strokeWidth="30" />
      {SPACES.map((_, c) => { const { x, y } = spot(c); return <g key={c} transform={\`translate(\${x.toFixed(1)} \${y.toFixed(1)})\`}><circle r="46" fill="#557541" /><circle r="46" cy="3" fill="none" stroke="#a9c57c" strokeWidth="4" strokeDasharray="60 230" strokeDashoffset="-42" /><circle r="38" fill="#4a6638" /></g> })}
    </g>
  )
}
`;export{e as default};