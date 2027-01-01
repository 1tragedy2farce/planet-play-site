var e=`import { colourOf, type PlayerView } from '../../../shared/protocol'
import { Avatar } from '../../../ui/avatars'
import { darken, lighten } from '../../../ui/colour'
import { cardName } from './engine'

export const LAWN = '#6fa65a'
export const CREAM = '#fff6df'
export const HEDGE = '#24452f'
export const ROSE = '#c94f6d'

/** A pawn: a turned croquet-ball piece with its owner's character and its own number. */
export const Pawn = ({ p, n, r = 28 }: { p: PlayerView; n: number; r?: number }) => {
  const { hex } = colourOf(p.colour)
  return (
    <g><ellipse cx={r * 0.12} cy={r * 0.3} rx={r * 1.05} ry={r * 0.95} fill="#000" opacity=".32" /><circle r={r} fill={hex} stroke={darken(hex, 0.45)} strokeWidth={r * 0.07} /><path d={\`M\${-r * 0.7} \${-r * 0.5} A\${r * 0.86} \${r * 0.86} 0 0 1 \${r * 0.2} \${-r * 0.84}\`} stroke={lighten(hex, 0.6)} strokeWidth={r * 0.13} fill="none" strokeLinecap="round" /><circle r={r * 0.72} fill={HEDGE} />
      <foreignObject x={-r * 0.72} y={-r * 0.72} width={r * 1.44} height={r * 1.44}><Avatar avatar={p.avatar} colour={p.colour} badge={false} className="block h-full w-full" /></foreignObject>
      <g transform={\`translate(\${r * 0.72} \${r * 0.66}) scale(\${r / 28})\`}><circle r="14" fill={CREAM} stroke={darken(hex, 0.45)} strokeWidth="2.500" /><text y="8.500" textAnchor="middle" fontSize="24" fontWeight="800" fill={HEDGE}>{n}</text></g></g>
  )
}
/** A mallet, about 150 long, lying across 0,0. */
export const Mallet = ({ band = ROSE }: { band?: string }) => <g><rect x="-7" y="-80" width="14" height="170" rx="7" fill="#d9a868" /><rect x="-7" y="40" width="14" height="50" rx="7" fill={band} /><rect x="-42" y="-108" width="84" height="38" rx="9" fill="#a8653a" /><rect x="-32" y="-108" width="10" height="38" fill={band} /><rect x="22" y="-108" width="10" height="38" fill={band} /></g>
/** An invitation card with a number, 200 x 270, centred on 0,0. */
export const Invite = ({ card }: { card: number }) => (
  <g><rect x="-96" y="-129" width="200" height="270" rx="16" fill="#000" opacity=".28" /><rect x="-100" y="-135" width="200" height="270" rx="16" fill={CREAM} /><rect x="-88" y="-123" width="176" height="246" rx="9" fill="none" stroke={card ? HEDGE : ROSE} strokeWidth="3" />
    {card ? <><text y="46" textAnchor="middle" fontWeight="600" fontSize={card > 9 ? 93 : 108} fill={HEDGE} style={{ fontFamily: 'var(--font-display)' }}>{card}</text><path d="M-56 84 Q-28 66 0 84 T56 84" stroke={ROSE} strokeWidth="5" fill="none" strokeLinecap="round" /></>
      : <><g transform="translate(0 6) rotate(38) scale(.72)"><Mallet /></g><text y="-64" textAnchor="middle" fontWeight="600" fontSize="34" fill={ROSE} style={{ fontFamily: 'var(--font-display)' }}>Beg</text><text y="102" textAnchor="middle" fontWeight="600" fontSize="30" fill={ROSE} style={{ fontFamily: 'var(--font-display)' }}>Pardon!</text></>}
    <title>{cardName(card)}</title></g>
)
export const InviteBack = () => <g><rect x="-96" y="-129" width="200" height="270" rx="16" fill="#000" opacity=".28" /><rect x="-100" y="-135" width="200" height="270" rx="16" fill={CREAM} /><rect x="-88" y="-123" width="176" height="246" rx="9" fill={HEDGE} />{[[0, 0, 1], [-52, -82, 0.5], [52, -82, 0.5], [-52, 82, 0.5], [52, 82, 0.5]].map(([x, y, s], i) => <g key={i} transform={\`translate(\${x} \${y}) scale(\${s})\`}><Rose /></g>)}</g>
export const Rose = ({ fill = '#e7859c' }: { fill?: string }) => <g>{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cy="-20" rx="17" ry="20" fill={fill} transform={\`rotate(\${r})\`} />)}<circle r="15" fill={darken(fill, 0.22)} /><circle r="7" fill="#ffe08a" /></g>
/** A bell tent with a pennant, about 300 wide, standing on y 0. */
export const Tent = ({ a = CREAM, b = ROSE }: { a?: string; b?: string }) => <g><path d="M0 -250 V-292" stroke="#8a5a34" strokeWidth="7" /><path d="M2 -292 L54 -276 L2 -260Z" fill={b} />{Array.from({ length: 6 }, (_, i) => <path key={i} d={\`M0 -250 L\${-150 + i * 50} -110 L\${-100 + i * 50} -110Z\`} fill={i % 2 ? b : a} />)}{Array.from({ length: 6 }, (_, i) => <rect key={i} x={-140 + i * 46.7} y="-110" width="46.700" height="110" fill={i % 2 ? darken(a, 0.05) : darken(b, 0.12)} />)}{Array.from({ length: 6 }, (_, i) => <path key={i} d={\`M\${-150 + i * 50} -112 h50 v14 a25 22 0 0 1 -50 0Z\`} fill={i % 2 ? b : a} />)}<path d="M-30 0 L0 -96 L30 0Z" fill={HEDGE} /></g>
`;export{e as default};