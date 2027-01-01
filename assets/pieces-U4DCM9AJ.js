var e=`import { colourOfTile, isJoker, numberOf } from './tiles'

export const SUN = '#F2B84B'
export const SEA = '#1D7A9C'
export const CREAM = '#FFF6E3'
export const DEEP = '#0F4A63'
export const CLAY = '#D9774F'
/** Black, red, blue, orange. */
export const PAINT = ['#23282d', '#c42a24', '#1b57ad', '#d96a00']

/** Every colour has its own sign as well: an olive, cherries, a fish and half an orange. In a 40 x 24 box centred on 0,0. */
function Sign({ colour }: { colour: number }) {
  const fill = PAINT[colour]
  if (colour === 0) return <g fill={fill}><ellipse rx="14" ry="10" /><circle cx="8" r="3.500" fill={CREAM} /></g>
  if (colour === 1) return <g fill={fill}><circle cx="-10" cy="4" r="7.500" /><circle cx="10" cy="4" r="7.500" /><path d="M-10 0 L2 -13 L10 0" fill="none" stroke={fill} strokeWidth="3" /></g>
  if (colour === 2) return <g fill={fill}><path d="M-18 0 Q-4 -14 10 0 L20 -9 V9 L10 0 Q-4 14 -18 0Z" /><circle cx="-8" cy="-2" r="2.500" fill={CREAM} /></g>
  return <g><path d="M-18 -7 H18 A18 17 0 0 1 -18 -7Z" fill={fill} /><path d="M0 -4 V6 M-5 -4 L-10 4 M5 -4 L10 4" stroke={CREAM} strokeWidth="2.500" /></g>
}
/** A glazed tile, 80 wide and 104 high, centred on 0,0. */
export function Tile({ t, on, fresh, bad }: { t: number; on?: boolean; fresh?: boolean; bad?: boolean }) {
  return (
    <g>
      <rect x="-36" y="-44" width="76" height="100" rx="11" fill="#06222f" opacity=".45" /><rect x="-38" y="-50" width="76" height="102" rx="11" fill="#cdb88c" /><rect x="-38" y="-50" width="76" height="95" rx="11" fill={on ? '#ffe08e' : CREAM} stroke={on ? CLAY : bad ? '#d33a2c' : fresh ? '#f0a51c' : '#e3d4b2'} strokeWidth={on || fresh || bad ? 6 : 2} />
      {isJoker(t) ? <g transform="translate(0 -3)">{Array.from({ length: 10 }, (_, i) => <path key={i} d="M-5 -20 L0 -32 L5 -20Z" transform={\`rotate(\${i * 36})\`} fill={CLAY} />)}<circle r="19" fill={SUN} stroke={CLAY} strokeWidth="3" /><circle cx="-6.500" cy="-4" r="2.600" fill="#4b2a10" /><circle cx="6.500" cy="-4" r="2.600" fill="#4b2a10" /><path d="M-9 5 Q0 14 9 5" stroke="#4b2a10" strokeWidth="3" fill="none" strokeLinecap="round" /></g>
        : <><text y="7" textAnchor="middle" fontSize="42" fontWeight="600" letterSpacing="-2" fill={PAINT[colourOfTile(t)]} style={{ fontFamily: 'var(--font-display)' }}>{numberOf(t)}</text><g transform="translate(0 25)"><Sign colour={colourOfTile(t)} /></g></>}
    </g>
  )
}
/** The striped edge of a parasol, \`w\` wide, hanging from y = 0. */
export const Awning = ({ w, h = 46 }: { w: number; h?: number }) => {
  const n = Math.round(w / 70)
  const s = w / n
  return <g>{Array.from({ length: n }, (_, i) => <path key={i} d={\`M\${i * s} 0 H\${(i + 1) * s} V\${h - s * 0.35} A\${s / 2} \${s * 0.35} 0 0 1 \${i * s} \${h - s * 0.35}Z\`} fill={i % 2 ? CREAM : SUN} stroke="#0002" strokeWidth="2" />)}</g>
}
`;export{e as default};