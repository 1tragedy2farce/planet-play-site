var e=`import { badge, BOMB, FLAG, MARSHAL, MINER, SCOUT, SPY } from './army'

export const CORAL = '#F27D52'
export const DENIM = '#4C7FB8'
export const SNOW = '#F4FAFF'
export const NIGHT = '#1C2B4A'
export const ICE = '#9DB9D6'
/** Red and Blue: wool, dark wool, trim. */
export const WOOL: [string, string, string][] = [['#d4442f', '#8a2216', '#ffe3c9'], ['#2f66b0', '#183b72', '#dcebff']]

/** A pompon hat for Red and a hat with ear flaps and a zigzag for Blue, so that the sides differ in shape too. */
const Hat = ({ side }: { side: number }) => {
  const [wool, dark, trim] = WOOL[side]!
  return side === 0
    ? <g><circle cy="-40" r="10" fill={trim} /><path d="M-34 -4 Q-34 -38 0 -38 Q34 -38 34 -4Z" fill={wool} stroke={dark} strokeWidth="3" /><rect x="-38" y="-10" width="76" height="14" rx="7" fill={trim} stroke={dark} strokeWidth="3" /></g>
    : <g><path d="M-30 -10 L-42 26 Q-32 32 -24 22 L-18 -6Z M30 -10 L42 26 Q32 32 24 22 L18 -6Z" fill={wool} stroke={dark} strokeWidth="3" /><path d="M-36 4 L-28 -34 Q0 -56 28 -34 L36 4Z" fill={wool} stroke={dark} strokeWidth="3" /><path d="M-32 -12 L-20 -24 L-8 -12 L4 -24 L16 -12 L30 -24" stroke={trim} strokeWidth="6" fill="none" strokeLinejoin="round" /></g>
}
/** A soldier, about 96 wide and high, centred on 0,0. Without a rank you see only the hat, eyes and scarf. */
export function Kid({ side, rank, dim }: { side: number; rank?: number | null; dim?: boolean }) {
  const [wool, dark, trim] = WOOL[side]!
  if (rank === undefined || rank === null)
    return <g opacity={dim ? 0.6 : 1}><ellipse cy="44" rx="38" ry="7" fill="#26406a" opacity=".3" /><path d="M-36 46 Q-38 14 0 12 Q38 14 36 46Z" fill={wool} stroke={dark} strokeWidth="3" /><circle cy="6" r="27" fill="#f1c9a5" stroke={dark} strokeWidth="3" /><circle cx="-9" cy="6" r="4" fill={NIGHT} /><circle cx="9" cy="6" r="4" fill={NIGHT} /><path d="M-30 16 Q0 30 30 16 L31 29 Q0 44 -31 29Z" fill={trim} stroke={dark} strokeWidth="3" /><Hat side={side} /></g>
  const text = badge(rank)
  return (
    <g opacity={dim ? 0.6 : 1}>
      <ellipse cy="46" rx="42" ry="6" fill="#26406a" opacity=".3" /><g transform="translate(0 -4) scale(.98 .88)"><Hat side={side} /></g>
      <rect x="-42" y="-8" width="84" height="54" rx="12" fill={SNOW} stroke={dark} strokeWidth="5" />
      <text x={[SCOUT, MINER, SPY, FLAG, BOMB, MARSHAL].includes(rank) ? -14 : 0} y="36" textAnchor="middle" fontSize={text.length > 1 ? 29 : 35} letterSpacing={text.length > 1 ? -3 : 0} fontWeight="800" fill={dark} style={{ fontFamily: 'var(--font-display)' }}>{text}</text>
      <g transform="translate(23 19) scale(.8)"><Kit rank={rank} side={side} /></g>
    </g>
  )
}
/** What the special ranks carry. */
function Kit({ rank, side }: { rank: number; side: number }) {
  const [wool, dark] = WOOL[side]!
  if (rank === FLAG) return <g><path d="M-10 22 V-24" stroke={dark} strokeWidth="5" strokeLinecap="round" /><path d="M-8 -24 H18 L10 -14 L18 -4 H-8Z" fill={wool} /></g>
  if (rank === BOMB) return <g><circle cy="6" r="17" fill="#c7dcf0" stroke={dark} strokeWidth="4" /><path d="M8 -9 Q12 -22 20 -18" stroke={dark} strokeWidth="4" fill="none" /><circle cx="21" cy="-18" r="5" fill={CORAL} /></g>
  if (rank === SPY) return <g><path d="M-20 -8 Q0 -18 20 -8 Q20 14 6 8 L0 2 L-6 8 Q-20 14 -20 -8Z" fill={NIGHT} /><circle cx="-9" cy="-2" r="4.500" fill={SNOW} /><circle cx="9" cy="-2" r="4.500" fill={SNOW} /></g>
  if (rank === SCOUT) return <g stroke={dark} strokeWidth="5" strokeLinecap="round" fill="none"><path d="M-16 20 L8 -18 Q12 -24 18 -20 M-4 22 L18 -10" /></g>
  if (rank === MINER) return <g><path d="M-14 22 L6 -6" stroke={dark} strokeWidth="6" strokeLinecap="round" /><path d="M0 -10 L12 -26 Q26 -20 24 -6 L12 4Z" fill={wool} stroke={dark} strokeWidth="3" /></g>
  if (rank === MARSHAL) return <path d="M0 -20 L6 -6 L21 -5 L9 5 L13 20 L0 11 L-13 20 L-9 5 L-21 -5 L-6 -6Z" fill="#e6a727" stroke={dark} strokeWidth="3" />
  return null
}
/** The field, n x n squares of 100: trodden snow, and a frozen pond over each group of lake squares. */
export function Ground({ n, lakes, rows }: { n: number; lakes: readonly number[]; rows: number }) {
  const w = n * 100
  const has = (x: number, y: number) => lakes.includes(y * n + x)
  return (
    <g>
      <rect width={w} height={w} rx="26" fill="#e3eef9" />
      {Array.from({ length: n * n }, (_, i) => ((i % n) + Math.floor(i / n)) % 2 ? <rect key={i} x={(i % n) * 100 + 5} y={Math.floor(i / n) * 100 + 5} width="90" height="90" rx="20" fill="#d1e2f3" /> : null)}
      <path d={\`M0 \${rows * 100} H\${w} M0 \${(n - rows) * 100} H\${w}\`} stroke={ICE} strokeWidth="6" strokeDasharray="22 18" />
      {lakes.filter((c) => !has((c % n) - 1, Math.floor(c / n)) && !has(c % n, Math.floor(c / n) - 1)).map((c) => {
        const [x, y] = [c % n, Math.floor(c / n)]
        const [cw, ch] = [has(x + 1, y) ? 200 : 100, has(x, y + 1) ? 200 : 100]
        return <g key={c} transform={\`translate(\${x * 100} \${y * 100})\`}><rect x="4" y="4" width={cw - 8} height={ch - 8} rx="46" fill="#6d97c4" /><rect x="10" y="12" width={cw - 20} height={ch - 24} rx="42" fill="#a9cdea" /><path d={\`M\${cw * 0.25} \${ch * 0.6} L\${cw * 0.5} \${ch * 0.3} M\${cw * 0.45} \${ch * 0.75} L\${cw * 0.78} \${ch * 0.36}\`} stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity=".8" /></g>
      })}
    </g>
  )
}
`;export{e as default};