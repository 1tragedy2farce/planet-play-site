var e=`import { colourOf, type PlayerView } from '../../../shared/protocol'
import { Avatar } from '../../../ui/avatars'
import { darken } from '../../../ui/colour'
import { Spots } from '../../kit/ui'

export const MINT = '#bfe8d8'
export const CHERRY = '#e2473f'
export const CHROME = '#dfe7ea'
export const NIGHT = '#14343a'

/** The crimped edge of a bottle cap, \`r\` to the outside. */
export const crown = (r: number, teeth = 21) => \`M\${Array.from({ length: teeth * 2 }, (_, i) => { const a = (i * Math.PI) / teeth; const q = i % 2 ? r : r * 0.9; return \`\${(Math.cos(a) * q).toFixed(1)} \${(Math.sin(a) * q).toFixed(1)}\` }).join('L')}Z\`

/** A peg: a bottle cap with its owner's character and its own number. */
export const Cap = ({ p, n, r = 34 }: { p: PlayerView; n: number; r?: number }) => {
  const { hex } = colourOf(p.colour)
  return (
    <g><path d={crown(r + 2)} fill="#000" opacity=".35" transform={\`translate(0 \${r * 0.14})\`} /><path d={crown(r)} fill={hex} stroke={darken(hex, 0.35)} strokeWidth="2" /><circle r={r * 0.76} fill={NIGHT} />
      <foreignObject x={-r * 0.74} y={-r * 0.74} width={r * 1.48} height={r * 1.48}><Avatar avatar={p.avatar} colour={p.colour} badge={false} className="block h-full w-full" /></foreignObject>
      <g transform={\`translate(\${r * 0.68} \${r * 0.62}) scale(\${r / 34})\`}><circle r="15" fill="#fff" stroke={darken(hex, 0.35)} strokeWidth="3" /><text y="8.500" textAnchor="middle" fontSize="24" fontWeight="800" fill={NIGHT}>{n}</text></g></g>
  )
}
/** The pop-up die under its bubble, about 220 across. */
export const Bubble = ({ face, n, pressed }: { face: number | null; n: number; pressed?: boolean }) => (
  <g>
    <circle r="108" fill="#8fa3a8" /><circle r="104" fill={CHROME} /><circle r="88" fill={CHERRY} /><circle r="88" fill="none" stroke="#a42c28" strokeWidth="6" />
    <g key={n} className={face ? 'tumble' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><g transform={\`rotate(\${(n * 37) % 24 - 12}) scale(\${pressed ? 0.82 : 0.88})\`}><rect x="-47" y="-42" width="96" height="98" rx="20" fill="#000" opacity=".3" /><rect x="-48" y="-48" width="96" height="96" rx="20" fill="#fffaf0" />{face ? <Spots face={face} fill={NIGHT} /> : <text y="17" textAnchor="middle" fontSize="46" fontWeight="800" fill={CHERRY}>?</text>}</g></g>
    <circle r="87" fill="#cdf6ff" opacity=".2" /><path d="M-62 -34 A72 72 0 0 1 -14 -70" stroke="#fff" strokeWidth="13" strokeLinecap="round" fill="none" opacity=".85" /><circle cx="6" cy="-73" r="6" fill="#fff" opacity=".8" /><path d="M66 24 A71 71 0 0 1 30 64" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" opacity=".5" />
  </g>
)
/** A tall float with a straw and a cherry, about 150 wide and 330 high, standing on y 0. */
export const Float = ({ syrup }: { syrup: string }) => (
  <g><path d="M10 -250 L46 -370 l26 -8" stroke={CHERRY} strokeWidth="13" fill="none" strokeLinecap="round" strokeLinejoin="round" /><circle cx="-24" cy="-246" r="38" fill="#fff6e8" /><circle cx="22" cy="-252" r="42" fill="#ffeedd" /><circle cx="-2" cy="-292" r="17" fill="#c81e2c" /><path d="M-2 -306 q6 -24 26 -26" stroke="#4c7a3b" strokeWidth="5" fill="none" />
    <path d="M-66 -230 H66 L40 -34 H-40Z" fill={syrup} /><path d="M-66 -230 H66 L62 -200 H-62Z" fill="#fff6e8" />{[[-24, -150], [14, -110], [-6, -72], [26, -170], [-34, -104]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="6" fill="#fff" opacity=".5" />)}
    <path d="M-66 -230 H66 L40 -34 H-40Z" fill="none" stroke="#fff" strokeWidth="6" opacity=".8" /><path d="M-50 -206 L-32 -60" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity=".6" /><rect x="-10" y="-34" width="20" height="20" fill="#e9f6f5" /><ellipse cy="-10" rx="52" ry="11" fill="#e9f6f5" /></g>
)
`;export{e as default};