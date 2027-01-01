var e=`const PIPS: Record<number, [number, number][]> = {
  1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[26, 26], [50, 50], [74, 74]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]], 6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
}
/** A worn bone die, drawn in a 100 x 100 box. */
export function DieArt({ face, dim, lit }: { face: number; dim?: boolean; lit?: boolean }) {
  return (
    <g opacity={dim ? 0.42 : 1}>
      {lit && <rect x="-7" y="-7" width="114" height="114" rx="26" fill="#FFD76A" />}
      <rect x="2" y="6" width="96" height="94" rx="19" fill="#8D7148" />
      <rect x="2" y="1" width="96" height="94" rx="19" fill="#F3E7CB" />
      <path d="M14 15 Q50 5 86 15" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".7" />
      {PIPS[face]?.map(([x, y], i) => <circle key={i} cx={x} cy={y - 2} r={face === 1 ? 14 : 9.5} fill={face === 1 ? '#8E2F2B' : '#2B1A10'} />)}
    </g>
  )
}
export const Die = ({ face, className, dim, lit }: { face: number; className?: string; dim?: boolean; lit?: boolean }) => (
  <svg viewBox="-8 -8 116 116" className={className} role="img" aria-label={String(face)}><DieArt face={face} dim={dim} lit={lit} /></svg>
)
/** An upturned leather cup, about 150 wide and 140 tall, standing on y = 70. */
export const CupArt = ({ tint = '#7A4322' }: { tint?: string }) => (
  <g strokeLinejoin="round">
    <ellipse cy="70" rx="86" ry="15" fill="#000" opacity=".35" />
    <path d="M-48 -62 L-74 66 Q0 90 74 66 L48 -62 Q0 -76 -48 -62Z" fill={tint} />
    <path d="M-48 -62 L-74 66 Q-60 72 -44 75 L-28 -68Z" fill="#fff" opacity=".13" />
    <path d="M24 -68 L40 75 Q60 72 74 66 L48 -62Z" fill="#000" opacity=".22" />
    <ellipse cy="-62" rx="48" ry="9" fill="#A0673A" />
    <path d="M-69 42 Q0 64 69 42 L74 66 Q0 90 -74 66Z" fill="#D9A441" />
    <path d="M-69 42 Q0 64 69 42" fill="none" stroke="#7D5516" strokeWidth="3" />
    <path d="M-54 -34 Q0 -18 54 -34" fill="none" stroke="#E7C78E" strokeWidth="3" strokeDasharray="7 6" opacity=".75" />
  </g>
)
`;export{e as default};