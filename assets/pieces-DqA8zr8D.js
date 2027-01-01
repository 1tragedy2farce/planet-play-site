var e=`import type { ShipId } from './fleet'

export const PAPER = '#f1e4c3'
export const NAVY = '#17384a'
export const SEA = '#cfdcc9'
export const BRASS = '#d9a54a'
export const RED = '#c2452d'

const HULL: Record<ShipId, number> = { carrier: 5, battleship: 4, cruiser: 3, submarine: 3, destroyer: 2 }
/** A ship from above, bow to the right, 100 per square long and centred on y 0, from x 0. */
export const Ship = ({ id, sunk }: { id: ShipId; sunk?: boolean }) => {
  const w = HULL[id] * 100
  const hull = sunk ? '#7c2a1e' : '#4d6470'
  const deck = sunk ? '#a3503f' : '#8197a0'
  const line = sunk ? '#4d140c' : '#22363f'
  const gun = (x: number, dir = 1) => <g key={x} transform={\`translate(\${x} 0) scale(\${dir} 1)\`}><path d="M4 -6 H44 M4 6 H44" stroke={line} strokeWidth="6" /><circle r="17" fill={deck} stroke={line} strokeWidth="5" /></g>
  if (id === 'submarine') return <g><path d={\`M12 0 Q22 -23 80 -23 H\${w - 70} Q\${w - 12} -20 \${w - 10} 0 Q\${w - 12} 20 \${w - 70} 23 H80 Q22 23 12 0Z\`} fill={hull} stroke={line} strokeWidth="6" /><path d="M34 -30 L52 -10 V10 L34 30" fill="none" stroke={line} strokeWidth="8" /><ellipse cx={w * 0.55} rx="36" ry="13" fill={deck} stroke={line} strokeWidth="5" /><circle cx={w * 0.55 + 10} r="5" fill={line} /></g>
  if (id === 'carrier') return <g><path d={\`M14 -30 H\${w - 60} L\${w - 12} -14 V20 L\${w - 50} 32 H14Z\`} fill={hull} stroke={line} strokeWidth="6" strokeLinejoin="round" /><path d={\`M34 2 H\${w - 40}\`} stroke={PAPER} strokeWidth="6" strokeDasharray="24 18" /><rect x={w * 0.56} y="-30" width="76" height="17" fill={deck} stroke={line} strokeWidth="5" />{[70, 116, 162].map((x) => <path key={x} d={\`M\${x} 22 l14 -9 14 9 M\${x + 14} 12 v16\`} stroke={line} strokeWidth="5" fill="none" />)}</g>
  return <g><path d={\`M16 -18 Q24 -27 50 -28 H\${w - 80} Q\${w - 34} -26 \${w - 8} 0 Q\${w - 34} 26 \${w - 80} 28 H50 Q24 27 16 18Z\`} fill={hull} stroke={line} strokeWidth="6" />{id === 'battleship' ? <>{gun(68, -1)}{gun(262)}{gun(308)}<rect x="128" y="-17" width="94" height="34" rx="8" fill={deck} stroke={line} strokeWidth="5" /><circle cx="156" r="9" fill={line} /><circle cx="192" r="9" fill={line} /></> : id === 'cruiser' ? <>{gun(62, -1)}{gun(212)}<rect x="104" y="-15" width="74" height="30" rx="8" fill={deck} stroke={line} strokeWidth="5" /><circle cx="140" r="8" fill={line} /></> : <>{gun(140)}<rect x="52" y="-13" width="50" height="26" rx="7" fill={deck} stroke={line} strokeWidth="5" /></>}</g>
}
/** A peg with a glint, about 50 across. Hits also carry a cross, so colour is not the only sign. */
export const Peg = ({ hit }: { hit: boolean }) => hit ? <g><circle r="27" fill="#5f170b" opacity=".35" cy="4" /><circle r="25" fill={RED} stroke="#6e1c0f" strokeWidth="4" /><path d="M-9 -9 L9 9 M9 -9 L-9 9" stroke={PAPER} strokeWidth="7" strokeLinecap="round" /></g> : <g><circle r="17" fill="#17384a" opacity=".3" cy="4" /><circle r="16" fill="#fff" stroke={NAVY} strokeWidth="4" /></g>
/** A compass rose, about 200 wide. */
export const Compass = ({ ink = NAVY }: { ink?: string }) => <g fill="none" stroke={ink} strokeWidth="3"><circle r="78" /><circle r="70" strokeWidth="1.500" />{Array.from({ length: 32 }, (_, i) => <path key={i} d="M0 -70 V-78" transform={\`rotate(\${i * 11.25})\`} />)}{[45, 135, 225, 315].map((r) => <path key={r} d="M0 0 L-9 -14 0 -58 9 -14Z" transform={\`rotate(\${r})\`} fill={PAPER} />)}{[0, 90, 180, 270].map((r) => <g key={r} transform={\`rotate(\${r})\`}><path d="M0 0 L-13 -20 0 -96Z" fill={ink} /><path d="M0 0 L13 -20 0 -96Z" fill={PAPER} /></g>)}</g>
/** Brass dividers, open, about 260 tall. */
export const Dividers = () => <g><path d="M0 -120 L-62 130" stroke="#8a5f1c" strokeWidth="15" strokeLinecap="round" /><path d="M0 -120 L58 132" stroke={BRASS} strokeWidth="15" strokeLinecap="round" /><path d="M-58 112 L-66 146 M54 114 L62 148" stroke="#3a4a52" strokeWidth="6" strokeLinecap="round" /><circle cy="-124" r="24" fill={BRASS} stroke="#8a5f1c" strokeWidth="6" /><circle cy="-124" r="8" fill="#8a5f1c" /></g>
`;export{e as default};