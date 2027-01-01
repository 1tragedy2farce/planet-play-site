var e=`import type { ReactNode } from 'react'
import { DAYS, DEALS, MAIL, type Mail } from './cards'
import { money } from './engine'

export const ORANGE = '#E0762F'
export const OLIVE = '#7C8B3A'
export const GOLD = '#F0C75E'
export const BROWN = '#4B2F1B'
export const PAPER = '#F7EBCB'
export const BRICK = '#B5432B'
export const BLUE = '#3F7F8C'
const L = { stroke: BROWN, strokeWidth: 4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const Letter = ({ x = 0, y = 0, a = 0 }: { x?: number; y?: number; a?: number }) => <g transform={\`translate(\${x} \${y}) rotate(\${a})\`} {...L}><rect x="-27" y="-18" width="54" height="36" rx="3" fill="#fff" /><path d="M-26 -16 L0 5 L26 -16" fill="none" /></g>
const Coin = ({ x, y, r = 15 }: { x: number; y: number; r?: number }) => <g transform={\`translate(\${x} \${y})\`}><circle r={r} fill={GOLD} {...L} /><text y={r * 0.45} textAnchor="middle" fontSize={r * 1.3} fontWeight="800" fill={BROWN}>$</text></g>
/** The sticker of a space, about 90 by 64, centred on 0,0. */
export function Sticker({ day }: { day: number }): ReactNode {
  const s = DAYS[day]!
  switch (s.kind) {
    case 'start': return <g {...L}><path d="M-30 26 V-28" /><path d="M-30 -28 H30 L16 -10 L30 8 H-30Z" fill={OLIVE} /></g>
    case 'mail': return s.n === 1 ? <Letter a={-6} /> : s.n === 2 ? <><Letter x={-12} y={-9} a={-10} /><Letter x={12} y={9} a={6} /></> : <><Letter x={-18} y={-13} a={-12} /><Letter x={16} y={-7} a={9} /><Letter x={-2} y={13} a={-3} /></>
    case 'deal': return <g {...L}><path d="M-14 -16 V-26 H14 V-16" fill="none" /><rect x="-36" y="-16" width="72" height="44" rx="6" fill={ORANGE} /><path d="M-36 4 H36" /><rect x="-7" y="-3" width="14" height="14" rx="2" fill={GOLD} /></g>
    case 'buyer': return <g {...L}><path d="M-20 -8 V-28 H20 V-8" fill={BLUE} /><path d="M-36 -8 H36" strokeWidth="9" /><circle cx="-13" cy="8" r="9" fill="#fff" /><circle cx="13" cy="8" r="9" fill="#fff" /><path d="M-4 8 H4 M-16 26 q8 -7 16 0 q8 -7 16 0" fill="none" /></g>
    case 'lottery': return <g {...L}>{[[-22, 8, BRICK, 4], [22, 8, OLIVE, 2], [0, -12, GOLD, 6]].map(([x, y, c, n]) => <g key={n} transform={\`translate(\${x} \${y})\`}><circle r="19" fill={c as string} /><circle r="10.500" fill="#fff" stroke="none" /><text y="6" textAnchor="middle" fontSize="17" fontWeight="800" fill={BROWN} stroke="none">{n}</text></g>)}</g>
    case 'sweepstakes': return <g {...L}><path d="M-20 -26 H20 V-6 A20 18 0 0 1 -20 -6Z" fill={GOLD} /><path d="M-20 -20 H-34 Q-34 0 -17 2 M20 -20 H34 Q34 0 17 2" fill="none" /><path d="M0 12 V22 M-16 27 H16" strokeWidth="7" /></g>
    case 'radio': return <g {...L}><path d="M20 -16 L34 -32" /><rect x="-38" y="-16" width="76" height="42" rx="7" fill={BRICK} /><circle cx="-16" cy="5" r="13" fill={PAPER} /><path d="M8 -4 H30 M8 6 H30" /><circle cx="24" cy="17" r="3" fill={GOLD} /></g>
    case 'birthday': return <g {...L}><path d="M0 -14 V-26" /><path d="M0 -36 q7 8 0 11 q-7 -3 0 -11Z" fill={ORANGE} /><rect x="-32" y="-14" width="64" height="40" rx="6" fill="#fff" /><path d="M-32 -2 q8 11 16 0 t16 0 t16 0 t16 0" fill="none" stroke={BRICK} /></g>
    case 'yard': return <g {...L}><path d="M-22 30 V-6 M22 30 V-6" /><rect x="-40" y="-28" width="80" height="34" rx="4" fill={GOLD} transform="rotate(-4)" /><text y="-3" textAnchor="middle" fontSize="23" fontWeight="800" fill={BROWN} stroke="none" transform="rotate(-4)">SALE</text></g>
    case 'walk': return <g {...L}><path d="M-34 14 V-16 H-12 Q-8 0 10 2 Q34 5 34 14Z" fill={BLUE} /><path d="M-36 14 H36 V24 H-36Z" fill="#fff" /><path d="M-10 -8 l-8 4 M-3 0 l-7 5" stroke="#fff" /></g>
    case 'payday': return <g><path d="M-14 -20 L-22 -34 H22 L14 -20 Q38 0 34 20 Q30 32 0 32 Q-30 32 -34 20 Q-38 0 -14 -20Z" fill={OLIVE} {...L} /><path d="M-16 -20 H16" {...L} stroke={GOLD} strokeWidth="7" /><text y="21" textAnchor="middle" fontSize="42" fontWeight="800" fill="#fff">$</text></g>
    default: return <g>{s.name.startsWith('Super') ? <g {...L}><path d="M-34 -22 L26 26 Q34 30 38 22 M-14 -30 L36 12 Q42 14 44 8" fill="none" stroke={BLUE} strokeWidth="8" /><path d="M-24 24 L-10 -14 M12 24 L26 -24" /></g> : s.name.startsWith('Shop') ? <g {...L}><path d="M-30 -10 H16 L20 28 H-34Z" fill={ORANGE} /><path d="M-20 -8 Q-18 -30 -7 -30 Q4 -30 6 -8" fill="none" /><path d="M18 4 H36 L39 28 H20Z" fill={GOLD} /></g> : s.name.startsWith('Char') ? <g {...L}><path d="M-12 20 V-22 L24 -30 V12" fill="none" strokeWidth="7" /><ellipse cx="-21" cy="20" rx="12" ry="9" fill={BRICK} /><ellipse cx="15" cy="12" rx="12" ry="9" fill={BRICK} /></g> : <g {...L}><path d="M-26 -8 H26 L20 28 H-20Z" fill={PAPER} /><path d="M-14 -8 Q-24 -26 -10 -30 Q0 -22 -4 -8 M4 -8 Q0 -30 14 -32 Q24 -22 14 -8" fill={OLIVE} /></g>}</g>
  }
}
export const Jar = ({ sum }: { sum: number }) => (
  <g><path d="M-52 -56 H52 V-42 Q66 -34 66 -16 V46 Q66 60 50 60 H-50 Q-66 60 -66 46 V-16 Q-66 -34 -52 -42Z" fill="#dff0ea" {...L} strokeWidth="5" />{sum > 0 && <><path d="M-62 14 H62 V46 Q62 56 50 56 H-50 Q-62 56 -62 46Z" fill={GOLD} opacity=".7" />{[[-40, 34], [-8, 38], [26, 34], [48, 40], [-24, 14], [10, 12], [38, 16]].slice(0, Math.min(7, 2 + Math.floor(sum / 500))).map(([x, y]) => <Coin key={\`\${x},\${y}\`} x={x!} y={y!} />)}</>}<rect x="-58" y="-70" width="116" height="18" rx="5" fill={BRICK} {...L} /></g>
)
export const KIND: Record<Mail['kind'], [name: string, colour: string, ink: string]> = { bill: ['Bill', BLUE, '#fff'], neighbor: ['Pay a Neighbor', ORANGE, BROWN], mad: ['Mad Money', OLIVE, '#fff'], charity: ['Charity', GOLD, BROWN], monster: ['Monster Charge', BRICK, '#fff'], move: ['Deal or Buyer', BROWN, '#fff'] }
/** A letter, opened. Plain HTML, so it can be used on the TV and on phones. */
export function Post({ card, size = 1 }: { card: number; size?: number }) {
  const m = MAIL[card]!
  const [kind, colour, ink] = KIND[m.kind]
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', background: '#fffaf0', color: BROWN, borderRadius: \`\${0.5 * size}em\`, overflow: 'hidden', boxShadow: '0 2px 5px #0006', textAlign: 'left' }}>
      <span style={{ gridColumn: '1 / 3', background: colour, color: ink, padding: \`\${0.12 * size}em \${0.5 * size}em\`, fontWeight: 800, fontSize: '.84em' }}>{kind}</span>
      <span style={{ padding: \`\${0.25 * size}em \${0.5 * size}em\`, lineHeight: 1.15 }}>{m.from !== kind && <b style={{ display: 'block' }}>{m.from}</b>}<span style={{ fontSize: '.86em' }}>{m.text}</span></span>
      {m.sum > 0 && <b style={{ alignSelf: 'center', paddingRight: '.5em', fontSize: '1.25em' }}>{money(m.sum)}</b>}
    </div>
  )
}
export function DealCard({ card }: { card: number }) {
  const d = DEALS[card]!
  return (
    <div style={{ background: '#fffaf0', color: BROWN, borderRadius: '.5em', overflow: 'hidden', boxShadow: '0 2px 5px #0006', textAlign: 'center' }}>
      <div style={{ background: ORANGE, padding: '.12em .5em', fontWeight: 800, fontSize: '.84em' }}>Deal</div>
      <div style={{ font: '600 .95em/1.15 var(--font-display)', padding: '.3em .4em .1em' }}>{d.name}</div>
      <div style={{ display: 'flex', justifyContent: 'space-around', padding: '.1em .5em .35em', fontWeight: 700 }}><span><small style={{ display: 'block' }}>Cost</small>{money(d.cost)}</span><span><small style={{ display: 'block' }}>Value</small>{money(d.value)}</span></div>
    </div>
  )
}
export const Magnet = ({ x, y, c }: { x: number; y: number; c: string }) => <g transform={\`translate(\${x} \${y})\`}><circle r="14" cy="3" fill="#0005" /><circle r="14" fill={c} stroke={BROWN} strokeWidth="3" /><path d="M-7 -5 a9 9 0 0 1 9 -4" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></g>
`;export{e as default};