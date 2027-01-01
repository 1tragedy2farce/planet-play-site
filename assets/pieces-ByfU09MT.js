var e=`import type { ReactNode } from 'react'
import { CARDS, GEMS, NOBLES } from './cards'

export const PEACOCK = '#15524F'
export const BRASS = '#C79A3B'
export const IVORY = '#F9F0DC'
export const LILAC = '#8E7AB5'
export const NIGHT = '#241B33'
export const TINT = ['#DCEBF3', '#2D6CD2', '#2C9C66', '#D0384A', '#3A3346', '#E2B040']
const DARK = ['#9DBBCB', '#1B4390', '#17653F', '#8A1C2C', '#17131F', '#9A6F14']
export const gemName = (g: number) => (g === 5 ? 'gold' : GEMS[g]!)
const BODY: ReactNode[] = [
  <><path d="M-46 -12 L-27 -38 H27 L46 -12 L0 44Z" /><path d="M-46 -12 H46 M-27 -38 L-16 -12 L0 44 L16 -12 L27 -38 M-16 -12 L0 -38 L16 -12" fill="none" strokeWidth="2.5" /></>,
  <><ellipse rx="46" ry="39" /><ellipse rx="29" ry="23" fill="none" strokeWidth="2.5" /><path d="M-46 0 H-29 M46 0 H29 M-30 -30 L-19 -17 M30 -30 L19 -17 M-30 30 L-19 17 M30 30 L19 17 M0 -39 V-23 M0 39 V23" strokeWidth="2.5" /></>,
  <><path d="M-24 -44 H24 L42 -26 V26 L24 44 H-24 L-42 26 V-26Z" /><path d="M-15 -29 H15 L27 -17 V17 L15 29 H-15 L-27 17 V-17Z M-24 -44 L-15 -29 M24 -44 L15 -29 M42 -26 L27 -17 M42 26 L27 17 M24 44 L15 29 M-24 44 L-15 29 M-42 26 L-27 17 M-42 -26 L-27 -17" fill="none" strokeWidth="2.5" /></>,
  <><path d="M0 44 C-20 30 -48 6 -46 -16 C-44 -42 -12 -46 0 -24 C12 -46 44 -42 46 -16 C48 6 20 30 0 44Z" /><path d="M-46 -14 L-24 -8 L0 -24 L24 -8 L46 -14 M-24 -8 L0 44 L24 -8 M-24 -8 L-26 -39 M24 -8 L26 -39" fill="none" strokeWidth="2.5" /></>,
  <><rect x="-40" y="-40" width="80" height="80" rx="13" /><path d="M-40 -14 L-14 -40 M-40 16 L16 -40 M-10 40 L40 -10" stroke="#8d84a3" fill="none" strokeWidth="3" /></>,
  <><circle r="44" /><circle r="34" fill="none" strokeWidth="2.5" strokeDasharray="5 5" /></>,
]
/** A gem about 100 across, centred on 0,0, with a number on it if given. Every gem has its own shape as well as its colour. */
export const Gem = ({ g, n, r = 50, dim }: { g: number; n?: number | string; r?: number; dim?: boolean }) => (
  <g transform={\`scale(\${r / 50})\`} opacity={dim ? 0.35 : 1}>
    <g fill={TINT[g]} stroke={DARK[g]} strokeWidth="5" strokeLinejoin="round">{BODY[g]}</g>
    {n === undefined ? <path d={g === 5 ? 'M0 -20 L6 -6 L21 -5 L9 5 L13 20 L0 11 L-13 20 L-9 5 L-21 -5 L-6 -6Z' : 'M-22 -22 q8 -9 18 -9'} fill={g === 5 ? '#fff4c9' : 'none'} stroke={g === 5 ? DARK[5] : '#fff'} strokeWidth={g === 5 ? 3 : 6} strokeLinecap="round" strokeLinejoin="round" />
      : <text y="21" textAnchor="middle" fontSize="62" fontWeight="900" fill={g === 0 || g === 5 ? NIGHT : '#fff'} stroke={g === 0 ? '#fff' : g === 5 ? '#fbe3a0' : DARK[g]} strokeWidth="9" strokeLinejoin="round" paintOrder="stroke">{n}</text>}
  </g>
)
const SCENE = (level: number, c: string, d: string): ReactNode => level === 1 ? (
  <g stroke={NIGHT} strokeWidth="2.5" strokeLinejoin="round"><path d="M44 104 Q46 52 72 50 Q98 52 100 104Z" fill={NIGHT} /><path d="M52 104 Q54 62 72 60 Q90 62 92 104Z" fill="#4a3c52" /><path d="M56 82 H90 L86 98 H60Z" fill="#8a6a48" /><path d="M58 82 L63 71 L71 75 L77 67 L88 82Z" fill={c} /><circle cx="64" cy="101" r="5" fill="#b9b1c0" /><circle cx="82" cy="101" r="5" fill="#b9b1c0" /></g>
) : level === 2 ? (
  <g stroke={NIGHT} strokeWidth="2.5" strokeLinejoin="round"><path d="M40 92 H104 V100 H40Z" fill="#8a5a38" /><path d="M66 92 V88 H86 V92Z" fill={BRASS} /><path d="M61 71 L67 62 H85 L91 71 L76 88Z" fill={c} /><path d="M61 71 H91 M71 71 L76 88 L81 71 L76 62Z" fill="none" stroke={d} /><path d="M46 92 V54 Q46 44 56 44 L62 44" fill="none" strokeWidth="4" /><path d="M58 38 L74 44 L66 56 L55 50Z" fill={BRASS} /></g>
) : (
  <g stroke={NIGHT} strokeWidth="2.5" strokeLinejoin="round"><path d="M42 104 V52 Q72 30 102 52 V104Z" fill={IVORY} /><path d="M50 104 V72 H76 V104Z" fill="#fff6cf" /><path d="M82 104 V72 Q89 64 96 72 V104Z" fill={PEACOCK} /><path d="M40 56 H104 L101 70 Q96 76 91 70 Q86 76 81 70 Q76 76 71 70 Q66 76 61 70 Q56 76 51 70 Q47 76 43 70Z" fill={c} /><path d="M56 88 L60 82 H67 L71 88 L63 97Z" fill={c} /></g>
)
/** A development card, 100 x 118, with its top left at 0,0. */
export function Development({ id, ready }: { id: number; ready?: boolean }) {
  const c = CARDS[id]!
  const cost = c.cost.flatMap((n, g) => (n ? [[g, n] as const] : []))
  return (
    <g>
      <rect width="100" height="118" rx="9" fill={IVORY} stroke={ready ? '#FFD766' : NIGHT} strokeWidth={ready ? 6 : 3} />
      <clipPath id={\`ml-c\${id}\`}><rect x="4" y="4" width="92" height="110" rx="6" /></clipPath>
      <g clipPath={\`url(#ml-c\${id})\`}><rect x="4" y="4" width="92" height="110" fill={['#CFE0D4', '#D9CDE8', '#F2D5B0'][c.level - 1]} /><circle cx="72" cy="66" r="33" fill="#fff" opacity=".45" />{SCENE(c.level, TINT[c.bonus]!, DARK[c.bonus]!)}<path d="M0 104 H100 V118 H0Z" fill={['#7f9b86', '#8f7eae', '#c98f56'][c.level - 1]} /><rect x="4" y="4" width="92" height="30" fill={IVORY} /><path d="M4 34 H96" stroke={BRASS} strokeWidth="2.5" /></g>
      {c.points > 0 && <text x="11" y="29" fontSize="29" fontWeight="900" fill={NIGHT}>{c.points}</text>}
      <g transform="translate(80 19)"><Gem g={c.bonus} r={14} /></g>
      {cost.map(([g, n], i) => <g key={g} transform={\`translate(\${17 + Math.floor(i / 2) * 29} \${99 - (i % 2) * 30})\`}><circle r="15" fill={IVORY} stroke={NIGHT} strokeWidth="1.5" /><Gem g={g} n={n} r={14} /></g>)}
    </g>
  )
}
/** The back of a card: level 1, 2 or 3 shown as dots. */
export const Back = ({ level }: { level: number }) => <g><rect width="100" height="118" rx="9" fill={['#2F7A5B', '#6F5A9C', '#B4702F'][level - 1]} stroke={NIGHT} strokeWidth="3" /><rect x="8" y="8" width="84" height="102" rx="5" fill="none" stroke="#F1D48A" strokeWidth="2.5" /><path d="M50 22 Q76 40 62 62 Q58 70 50 72 Q42 70 38 62 Q24 40 50 22Z M50 30 V72 M30 74 Q50 60 70 74" fill="none" stroke="#F1D48A" strokeWidth="3" />{Array.from({ length: level }, (_, i) => <circle key={i} cx={50 + (i - (level - 1) / 2) * 17} cy="92" r="6" fill="#F1D48A" />)}</g>

const LOOK: [skin: string, hair: string, coat: string, top: 'tiara' | 'hat' | 'plume' | 'bun' | 'grey', face: '' | 'whiskers' | 'beard' | 'glass'][] = [
  ['#F0C8A0', '#7A4A2A', '#8E7AB5', 'plume', ''], ['#D79A6C', '#2B2028', '#1E5A57', 'hat', 'whiskers'], ['#8A5A3A', '#1F181F', '#C9566B', 'bun', ''], ['#F0C8A0', '#D9A441', '#2D5FA8', 'grey', 'glass'], ['#F4D6B8', '#B5482C', '#3B7F5D', 'tiara', ''],
  ['#A8704A', '#241B22', '#8C2F3F', 'hat', 'beard'], ['#F0C8A0', '#EDE6DA', '#C79A3B', 'plume', ''], ['#F4D6B8', '#8A8A8F', '#3A3346', 'grey', 'whiskers'], ['#6F452C', '#17131A', '#D98A4A', 'tiara', ''], ['#E0AE80', '#5A3420', '#5B4C8C', 'hat', 'glass'],
]
/** A noble tile, 100 x 100, with its top left at 0,0. */
export function Noble({ id }: { id: number }) {
  const [skin, hair, coat, top, face] = LOOK[id]!
  const lady = top === 'tiara' || top === 'plume' || top === 'bun'
  const needs = NOBLES[id]!.needs.flatMap((n, g) => (n ? [[g, n] as const] : []))
  return (
    <g>
      <rect width="100" height="100" rx="8" fill={LILAC} stroke={BRASS} strokeWidth="5" /><ellipse cx="64" cy="48" rx="32" ry="42" fill="#EBDDF2" />
      <g stroke={NIGHT} strokeWidth="2.5" strokeLinejoin="round" transform="translate(64 50)">
        {lady && <path d="M-20 -6 Q-22 -32 0 -32 Q22 -32 20 -6 Q22 12 13 16 H-13 Q-22 12 -20 -6Z" fill={hair} />}{top === 'bun' && <circle cy="-34" r="10" fill={hair} />}
        <path d="M-30 47 Q-28 22 0 22 Q28 22 30 47Z" fill={coat} /><path d={lady ? 'M-9 22 Q0 34 9 22' : 'M-7 22 L0 40 L7 22Z'} fill="#fff" /><path d="M-15 -8 Q-15 -26 0 -26 Q15 -26 15 -8 Q15 18 0 19 Q-15 18 -15 -8Z" fill={skin} />
        <path d={lady ? 'M-16 -6 Q-16 -28 0 -28 Q16 -28 16 -6 Q8 -14 4 -21 Q-6 -10 -16 -6Z' : 'M-16 -4 Q-19 -28 0 -28 Q19 -28 16 -4 L13 -14 Q0 -20 -13 -14Z'} fill={hair} />
        <circle cx="-6" cy="-3" r="1.8" fill={NIGHT} /><circle cx="6" cy="-3" r="1.8" fill={NIGHT} /><path d={face ? 'M-4 11 Q0 13 4 11' : 'M-5 9 Q0 14 5 9'} fill="none" />
        {face === 'whiskers' && <path d="M0 5 Q-9 2 -12 9 Q-5 10 0 7 Q5 10 12 9 Q9 2 0 5Z" fill={hair} />}{face === 'beard' && <path d="M-15 -4 Q-14 24 0 25 Q14 24 15 -4 Q10 6 0 5 Q-10 6 -15 -4Z" fill={hair} />}{face === 'glass' && <><circle cx="6" cy="-3" r="6" fill="#fff4" stroke={BRASS} /><path d="M12 0 Q16 10 13 22" fill="none" stroke={BRASS} /></>}
        {top === 'hat' && <><path d="M-13 -22 L-15 -45 H15 L13 -22Z" fill={NIGHT} /><path d="M-24 -22 Q0 -16 24 -22 L22 -26 Q0 -20 -22 -26Z" fill={NIGHT} /><path d="M-13.5 -26 H13.5" stroke={coat} strokeWidth="4" /></>}
        {top === 'plume' && <><path d="M-26 -20 Q0 -42 26 -20 Q0 -26 -26 -20Z" fill={coat} /><path d="M10 -30 Q26 -50 32 -32 Q28 -20 14 -26Z" fill="#fff" /></>}{top === 'tiara' && <path d="M-14 -22 L-12 -34 L-6 -27 L0 -40 L6 -27 L12 -34 L14 -22 Q0 -30 -14 -22Z" fill="#F1CF6B" />}
      </g>
      <rect x="2.5" y="2.5" width="31" height="95" rx="6" fill={IVORY} /><text x="18" y="27" textAnchor="middle" fontSize="27" fontWeight="900" fill={NIGHT}>3</text>
      {needs.map(([g, n], i) => <g key={g} transform={\`translate(18 \${(needs.length === 2 ? 52 : 43) + i * (needs.length === 2 ? 28 : 21.5)})\`}><Gem g={g} n={n} r={needs.length === 2 ? 13 : 10.5} /></g>)}
    </g>
  )
}
/** A whiplash ornament, 200 wide, centred on 0,0. */
export const Whiplash = ({ colour = BRASS }: { colour?: string }) => <path d="M-100 0 Q-60 -26 -34 -4 Q-20 10 -30 16 Q-42 14 -30 0 Q-14 -16 0 -16 Q14 -16 30 0 Q42 14 30 16 Q20 10 34 -4 Q60 -26 100 0" fill="none" stroke={colour} strokeWidth="5" strokeLinecap="round" />
`;export{e as default};