var e=`import type { Card, Colour, Picture } from './trail'

export const TINT: Record<Colour, string> = { red: '#e5383b', purple: '#8e4cc2', yellow: '#ffc928', blue: '#2f8fe0', orange: '#ff8a2a', green: '#3fae5a' }
export const PINK = '#ffb3d1'
export const DARK = '#3b1236'
/** Each colour is also a sweet of its own shape, so nobody has to rely on colour. About 60 wide. */
export const Shape = ({ colour, fill = '#fff' }: { colour: Colour; fill?: string }) => (
  <g fill={fill} stroke={fill} strokeWidth="3" strokeLinejoin="round">
    {colour === 'red' && <path d="M0 22 C-34 0 -24 -26 -8 -22 Q0 -20 0 -10 Q0 -20 8 -22 C24 -26 34 0 0 22Z" />}
    {colour === 'purple' && <path d="M0 -25 L7 -8 25 -7 11 4 16 22 0 12 -16 22 -11 4 -25 -7 -7 -8Z" />}
    {colour === 'yellow' && <circle r="19" />}
    {colour === 'blue' && <path d="M0 -24 L22 0 0 24 -22 0Z" />}
    {colour === 'orange' && <path d="M-24 14 A24 24 0 0 1 24 14 Z" />}
    {colour === 'green' && <><rect x="-13" y="-13" width="26" height="26" rx="6" /><path d="M-13 0 L-28 -11 V11Z M13 0 L28 -11 V11Z" /></>}
  </g>
)
/** The six things on the pink spaces, about 100 wide. */
export const Treat = ({ picture }: { picture: Picture }) => {
  switch (picture) {
    case 'plum': return <g><path d="M4 -26 Q10 -44 30 -44 Q26 -26 4 -26Z" fill="#3fae5a" /><path d="M0 -24 Q-2 -36 -8 -42" stroke="#6b4024" strokeWidth="6" fill="none" strokeLinecap="round" /><ellipse cy="8" rx="37" ry="34" fill="#7a3b9e" /><path d="M0 -26 Q-14 8 0 41" stroke="#5a2578" strokeWidth="5" fill="none" /><ellipse cx="-19" cy="-4" rx="7" ry="11" fill="#c79be0" transform="rotate(20 -19 -4)" /></g>
    case 'candy cane': return <g fill="none" strokeLinecap="round"><path d="M-12 42 V-14 A21 21 0 0 1 30 -14 V-6" stroke="#fff" strokeWidth="19" /><path d="M-12 42 V-14 A21 21 0 0 1 30 -14 V-6" stroke="#e5383b" strokeWidth="19" strokeDasharray="11 15" strokeLinecap="butt" /></g>
    case 'gumdrop': return <g><path d="M-36 34 Q-36 -40 0 -40 Q36 -40 36 34 Q0 46 -36 34Z" fill="#2bb8a3" /><path d="M-22 4 Q-20 -24 -4 -28" stroke="#c9fff4" strokeWidth="8" fill="none" strokeLinecap="round" />{[[8, -14], [20, 8], [-8, 14], [6, 26], [-22, 24]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.500" fill="#fff" />)}</g>
    case 'peanut': return <g transform="rotate(28)"><path d="M0 -44 Q28 -44 25 -20 Q22 -6 27 6 Q36 44 0 44 Q-36 44 -27 6 Q-22 -6 -25 -20 Q-28 -44 0 -44Z" fill="#d79a4e" /><path d="M-12 -34 V34 M0 -38 V38 M12 -34 V34 M-22 -22 H22 M-25 14 H25" stroke="#a86a2b" strokeWidth="4" strokeDasharray="6 7" /></g>
    case 'lollipop': return <g><path d="M0 10 V48" stroke="#fff" strokeWidth="8" strokeLinecap="round" /><circle cy="-12" r="31" fill="#fff" /><path d="M0 -12 m0 0 a7 7 0 0 1 14 0 a14 14 0 0 1 -28 0 a21 21 0 0 1 42 0 a28 28 0 0 1 -28 28" fill="none" stroke="#ff5c8d" strokeWidth="8" strokeLinecap="round" /></g>
    case 'snowflake': return <g stroke="#3a86d8" strokeWidth="8" strokeLinecap="round" fill="none">{[0, 60, 120].map((r) => <path key={r} transform={\`rotate(\${r})\`} d="M0 -42 V42 M-12 -34 L0 -22 L12 -34 M-12 34 L0 22 L12 34" />)}</g>
  }
}
/** A turned-over card, 200 x 280, centred on 0,0. */
export const Face = ({ card }: { card: Card }) => {
  const block = (y: number, s: number) => <g transform={\`translate(0 \${y})\`}><rect x={-s / 2} y={-s / 2} width={s} height={s} rx={s * 0.2} fill={TINT[card.colour!]} /><rect x={-s / 2 + 8} y={-s / 2 + 7} width={s - 16} height={s * 0.18} rx={s * 0.09} fill="#fff" opacity=".35" /><g transform={\`scale(\${s / 85})\`}><Shape colour={card.colour!} /></g></g>
  return <g><rect x="-96" y="-134" width="200" height="280" rx="22" fill="#000" opacity=".3" /><rect x="-100" y="-140" width="200" height="280" rx="22" fill="#fff8ec" /><rect x="-89" y="-129" width="178" height="258" rx="14" fill="none" stroke={PINK} strokeWidth="6" />
    {card.picture ? <g><circle r="76" fill={PINK} /><g transform="scale(1.25)"><Treat picture={card.picture} /></g></g> : card.two ? <>{block(-58, 100)}{block(58, 100)}</> : block(0, 124)}</g>
}
/** The back of a card, the same size. */
export const Back = () => <g><rect x="-100" y="-140" width="200" height="280" rx="22" fill="#fff8ec" /><rect x="-88" y="-128" width="176" height="256" rx="14" fill="#b5387a" />{Array.from({ length: 35 }, (_, i) => <circle key={i} cx={-68 + (i % 5) * 34} cy={-105 + Math.floor(i / 5) * 35} r="8" fill="#d65f9c" />)}<rect x="-88" y="-128" width="176" height="256" rx="14" fill="none" stroke="#fff8ec" strokeWidth="6" /><circle r="48" fill="#fff8ec" /><g transform="translate(0 4) scale(.8)"><Treat picture="lollipop" /></g></g>
/** A gingerbread castle, about 240 wide, standing on y 0. */
export const Castle = () => (
  <g>
    {[[-92, 0], [92, 0]].map(([x]) => <g key={x} transform={\`translate(\${x} 0)\`}><rect x="-26" y="-120" width="52" height="120" fill="#b8703a" /><path d="M-36 -118 L0 -186 L36 -118Z" fill="#ff6ea9" /><path d="M-36 -118 q12 18 24 0 q12 18 24 0 q12 18 24 0" fill="#fff8ec" /><path d="M0 -186 V-212" stroke="#fff8ec" strokeWidth="5" /><circle cy="-214" r="9" fill="#ffc928" /><rect x="-10" y="-88" width="20" height="30" rx="10" fill="#ffe08a" /></g>)}
    <rect x="-70" y="-146" width="140" height="146" fill="#cb8449" /><path d="M-82 -144 L0 -226 L82 -144Z" fill="#8e4cc2" /><path d="M-82 -144 q14 20 27 0 q14 20 27 0 q14 20 28 0 q14 20 27 0 q14 20 27 0 q14 20 28 0" fill="#fff8ec" />
    <path d="M-28 0 V-48 Q-28 -76 0 -76 Q28 -76 28 -48 V0Z" fill="#6b3b1d" stroke="#fff8ec" strokeWidth="6" /><circle cy="-112" r="17" fill="#ffe08a" stroke="#fff8ec" strokeWidth="5" />
    {[[-50, -28], [-50, -70], [50, -28], [50, -70]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="8" fill={i % 2 ? '#e5383b' : '#3fae5a'} />)}
  </g>
)
`;export{e as default};