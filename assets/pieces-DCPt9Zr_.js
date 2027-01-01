var e=`import type { ReactNode } from 'react'

export const NIGHT = '#16213F'
export const HEDGE = '#24573F'
export const LEAF = '#3F8A57'
export const GRAVEL = '#EADFC0'
export const MOON = '#F6E6A6'
const GOLD = '#E3B54B', PINK = '#E58AA0', RED = '#C9463D', BLUE = '#5C86C4', BROWN = '#8A5A38', CREAM = '#FFF8E6', GREEN = '#6FA84F'

/** The 24 treasures, in the order of TREASURES in the engine. Each fills about 80 x 80, centred on 0,0. */
const ART: ReactNode[] = [
  <><ellipse cy="26" rx="38" ry="9" fill={PINK} /><path d="M22 -10 Q42 -12 38 6 Q34 16 18 14" fill="none" strokeWidth="6" /><path d="M-26 -16 H26 Q26 24 0 24 Q-26 24 -26 -16Z" fill={CREAM} /><ellipse cy="-16" rx="26" ry="7" fill="#B0703C" /><path d="M-14 6 q6 -10 14 0 q8 -10 14 0" fill="none" stroke={PINK} strokeWidth="4" /></>,
  <><path d="M0 -36 V28 Q0 38 9 38 Q16 38 16 29" fill="none" strokeWidth="6" /><path d="M-40 -2 Q-34 -36 0 -36 Q34 -36 40 -2 Q32 -10 26 -2 Q20 -10 13 -2 Q6 -10 0 -2 Q-6 -10 -13 -2 Q-20 -10 -26 -2 Q-32 -10 -40 -2Z" fill={PINK} /><path d="M-13 -2 Q-12 -26 0 -36 Q12 -26 13 -2 Q6 -10 0 -2 Q-6 -10 -13 -2Z" fill={CREAM} /></>,
  <><path d="M-16 -8 Q-20 -36 4 -34 Q26 -32 24 -8" fill="none" strokeWidth="6" /><path d="M-18 6 L-38 -14 L-32 -20 L-14 -8Z" fill={BLUE} /><path d="M-42 -8 L-30 -24" strokeWidth="6" /><path d="M-18 -10 H26 L30 34 H-22Z" fill={BLUE} /><path d="M-19 2 H27" stroke={CREAM} /><circle cx="4" cy="18" r="6" fill={MOON} /></>,
  <><circle cx="-18" cy="0" r="17" fill="#C9D3DD" /><circle cx="-18" cy="0" r="7" fill={CREAM} /><path d="M-1 -6 H38 V6 H32 V20 H24 V6 H18 V16 H10 V6 H-1Z" fill="#C9D3DD" /></>,
  <><path d="M-12 -26 Q0 -46 12 -26" fill="none" /><path d="M-18 -16 L-10 -26 H10 L18 -16Z M-20 28 H20 V37 H-20Z" fill={RED} /><path d="M-15 -16 H15 L18 28 H-18Z" fill={MOON} /><path d="M0 -6 Q11 10 0 20 Q-11 10 0 -6Z" fill="#EE8A3C" /></>,
  <><path d="M-5 -30 h10 v-8 h-10Z" fill={GOLD} /><circle cy="4" r="33" fill={GOLD} /><circle cy="4" r="24" fill={CREAM} /><path d="M0 4 V-12 M0 4 H12" strokeWidth="5" /></>,
  <><ellipse cy="14" rx="40" ry="14" fill="#EBC66B" /><path d="M-22 10 Q-24 -26 0 -26 Q24 -26 22 10 Q0 20 -22 10Z" fill="#EBC66B" /><path d="M-23 0 Q0 10 23 0 L22 11 Q0 20 -22 11Z" fill={RED} /><path d="M22 6 l16 10 l-13 4Z" fill={RED} /></>,
  <><path d="M3 -40 h-6 V-8 h6Z" fill={NIGHT} /><path d="M-10 -38 h20 M-10 -31 h20" /><path d="M-14 -10 Q-23 -2 -12 8 Q-26 24 -13 35 Q0 41 13 35 Q26 24 12 8 Q23 -2 14 -10 Q0 -17 -14 -10Z" fill={BROWN} /><path d="M0 -12 V26" stroke={CREAM} /><path d="M-8 27 H8" /></>,
  <><path d="M0 -40 V-34" /><path d="M-26 30 V-6 Q-26 -34 0 -34 Q26 -34 26 -6 V30Z" fill={CREAM} /><path d="M-13 30 V-28 M13 30 V-28 M0 30 V-34 M-26 2 H26" stroke={GOLD} strokeWidth="3" /><path d="M-26 30 V-6 Q-26 -34 0 -34 Q26 -34 26 -6 V30Z" fill="none" /><path d="M-32 30 H32 V38 H-32Z" fill={GOLD} /><path d="M-10 18 Q-12 6 0 6 Q6 -2 11 5 L16 8 L11 11 Q8 20 -10 18Z" fill={BLUE} /></>,
  <><path d="M-38 -24 H38 V28 H-38Z" fill={CREAM} /><path d="M-38 -24 L0 6 L38 -24 M-38 28 L-10 0 M38 28 L10 0" fill="none" /><path d="M0 20 Q-15 8 -8 0 Q-2 -4 0 4 Q2 -4 8 0 Q15 8 0 20Z" fill={RED} /></>,
  <><path d="M-34 -2 L-26 -24 M34 -2 L26 -24" fill="none" strokeWidth="6" /><circle cx="-20" cy="6" r="16" fill="#CFE6EE" strokeWidth="6" /><circle cx="20" cy="6" r="16" fill="#CFE6EE" strokeWidth="6" /><path d="M-5 4 Q0 -2 5 4" fill="none" strokeWidth="5" /><path d="M-27 0 l7 -5 M13 0 l7 -5" stroke="#fff" /></>,
  <><path d="M-12 12 H12 L17 32 H-17Z M-26 32 H26 V39 H-26Z" fill="#AEB9BE" /><ellipse cy="6" rx="37" ry="14" fill="#D6DDDD" /><path d="M-12 6 L16 4 L10 -30Z" fill={GOLD} /><path d="M-29 6 h5 M29 6 h-5 M0 16 v-3" /></>,
  <><path d="M-38 30 Q-36 20 -18 22 H22 Q30 22 28 2 Q28 -8 36 -6 Q42 26 28 32 H-34Z" fill="#E6C79A" /><path d="M30 -4 L26 -18 M36 -5 L40 -18" /><path d="M-24 20 A24 24 0 1 1 20 16 Q10 26 -24 24Z" fill={PINK} /><path d="M-12 14 A12 12 0 1 1 6 8 A6 6 0 0 1 -4 4" fill="none" /></>,
  <><path d="M-28 24 L-38 12 L-32 10 L-38 -4 L-28 -4 L-30 -18 L-18 -14 L-14 -28 L-4 -18 L6 -28 L10 -14 L22 -18 L18 -2 L28 6 L20 24Z" fill={BROWN} /><path d="M12 -2 Q28 -2 40 16 Q38 26 20 26 H-24 Q-10 22 0 12 Q4 0 12 -2Z" fill="#EFCFA2" /><circle cx="39" cy="16" r="5" fill={NIGHT} /><circle cx="21" cy="9" r="3.5" fill={NIGHT} /><path d="M-10 26 v7 M12 26 v7" /></>,
  <><path d="M-6 26 V38 M8 26 V38" /><path d="M-16 6 L-40 20 L-34 4Z" fill={BROWN} /><path d="M-24 4 Q-18 -30 10 -30 Q30 -30 30 -10 Q30 28 0 28 Q-22 28 -24 4Z" fill={BROWN} /><path d="M10 -20 Q30 -20 29 -4 Q26 27 2 27 Q-4 4 10 -20Z" fill="#E8663F" /><path d="M29 -16 L42 -10 L29 -6Z" fill={GOLD} /><circle cx="17" cy="-15" r="3.5" fill={NIGHT} /></>,
  <><path d="M-26 20 Q-44 18 -38 34 H-16 M26 20 Q44 18 38 34 H16" fill={GREEN} /><path d="M-32 8 Q-32 -18 0 -18 Q32 -18 32 8 Q30 32 0 32 Q-30 32 -32 8Z" fill={GREEN} /><circle cx="-17" cy="-20" r="11" fill={CREAM} /><circle cx="17" cy="-20" r="11" fill={CREAM} /><circle cx="-17" cy="-20" r="5" fill={NIGHT} /><circle cx="17" cy="-20" r="5" fill={NIGHT} /><path d="M-19 8 Q0 22 19 8" fill="none" /></>,
  <><path d="M0 -4 Q-20 -38 -38 -22 Q-40 0 -8 6 Q-34 12 -22 30 Q-6 32 0 10 Q6 32 22 30 Q34 12 8 6 Q40 0 38 -22 Q20 -38 0 -4Z" fill="#9B7BC9" /><circle cx="-24" cy="-14" r="6" fill={MOON} /><circle cx="24" cy="-14" r="6" fill={MOON} /><path d="M0 -12 V24 M0 -12 Q-5 -26 -12 -29 M0 -12 Q5 -26 12 -29" fill="none" strokeWidth="5" /></>,
  <><ellipse cx="-10" cy="-20" rx="12" ry="18" transform="rotate(-28 -10 -20)" fill="#DCEBF2" /><ellipse cx="10" cy="-20" rx="12" ry="18" transform="rotate(18 10 -20)" fill="#DCEBF2" /><ellipse cy="10" rx="34" ry="21" fill={GOLD} /><path d="M-10 -10 Q-16 10 -10 30 M6 -10 Q0 10 6 31" fill="none" strokeWidth="9" /><circle cx="23" cy="5" r="3.5" fill={NIGHT} /><path d="M-34 10 L-42 10 M26 -8 Q30 -20 38 -20" fill="none" /></>,
  <><path d="M0 4 V40 M0 28 Q-18 28 -20 14 Q-4 14 0 28" fill={GREEN} /><path d="M-26 -14 Q-30 -36 -8 -32 Q0 -44 12 -32 Q32 -34 27 -12 Q28 10 0 12 Q-26 10 -26 -14Z" fill={RED} /><path d="M-10 -14 Q-6 -26 6 -22 Q16 -16 8 -6 Q-4 0 -8 -10 M-26 -14 Q-14 8 6 4 Q24 0 27 -12" fill="none" /></>,
  <><path d="M-10 4 Q-8 32 -14 36 H14 Q8 32 10 4Z" fill={CREAM} /><path d="M-36 4 Q-34 -34 0 -34 Q34 -34 36 4 Q0 14 -36 4Z" fill={RED} /><circle cx="-14" cy="-13" r="6" fill={CREAM} stroke="none" /><circle cx="9" cy="-20" r="6" fill={CREAM} stroke="none" /><circle cx="20" cy="-4" r="5" fill={CREAM} stroke="none" /></>,
  <><path d="M-30 -14 Q-20 -28 0 -22 Q20 -28 30 -14 Q32 12 0 38 Q-32 12 -30 -14Z" fill={RED} /><path d="M0 -20 L-22 -16 L-14 -28 L-22 -36 L-4 -32 L0 -40 L4 -32 L22 -36 L14 -28 L22 -16Z" fill={GREEN} />{[[-16, -4], [0, 0], [16, -4], [-9, 12], [9, 12], [0, 24]].map(([x, y]) => <circle key={\`\${x},\${y}\`} cx={x} cy={y} r="2.6" fill={MOON} stroke="none" />)}</>,
  <><path d="M2 -26 Q4 -36 12 -40" fill="none" strokeWidth="5" /><path d="M4 -28 Q22 -40 32 -26 Q16 -18 4 -28Z" fill={GREEN} /><path d="M0 -28 Q16 -26 14 -6 Q30 8 26 22 Q20 38 0 38 Q-20 38 -26 22 Q-30 8 -14 -6 Q-14 -26 0 -28Z" fill="#C5CC4E" /><path d="M-15 12 Q-17 24 -8 28" fill="none" stroke="#fff" /></>,
  <><path d="M0 -30 Q0 -38 6 -40" fill="none" strokeWidth="6" /><path d="M-24 -8 Q-26 24 0 38 Q26 24 24 -8Z" fill="#D9A04E" /><path d="M-32 -8 Q-32 -32 0 -32 Q32 -32 32 -8 Q0 2 -32 -8Z" fill={BROWN} /><path d="M-18 -26 L-6 -4 M18 -26 L6 -4 M-26 -14 L0 -30 L26 -14" fill="none" strokeWidth="2.5" /></>,
  <><path d="M-6 40 Q-10 -10 6 -34 Q16 -38 18 -24" fill="none" stroke={GREEN} strokeWidth="6" /><path d="M-8 40 Q-32 16 -28 -14 Q-10 6 -6 40Z" fill={GREEN} /><path d="M18 -26 Q34 -10 34 6 Q26 8 22 0 Q18 12 12 0 Q6 8 0 4 Q2 -12 18 -26Z" fill="#fff" /><path d="M12 0 Q18 12 22 0" stroke={GREEN} fill="none" /></>,
]
export const Treasure = ({ n }: { n: number }) => <g stroke={NIGHT} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">{ART[n]}</g>

const END = [[0, -50], [50, 0], [0, 50], [-50, 0]]
const LEAVES = [[-34, -36], [34, -38], [-36, 35], [37, 34], [-28, -28], [28, 29], [30, -26], [-26, 30], [0, -38], [38, 2], [-2, 39], [-39, -1]]
/** A piece of maze, 100 x 100, centred on 0,0. The fixed ones have a stone edge. */
export function Hedge({ ways, item, fixed, home, marked }: { ways: number; item: number; fixed?: boolean; home?: string; marked?: boolean }) {
  const d = END.flatMap(([x, y], i) => (ways & (1 << i) ? [\`M0 0 L\${x} \${y}\`] : [])).join('')
  return (
    <g>
      <rect x="-50" y="-50" width="100" height="100" fill={HEDGE} />
      {LEAVES.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? 9 : 12} fill={LEAF} opacity={i % 2 ? 0.75 : 0.45} />)}
      <g fill="none" strokeLinecap="butt" strokeLinejoin="round"><circle r="19" fill="#12301f" stroke="none" transform="translate(0 0)" /><path d={d} stroke="#12301f" strokeWidth="48" /><path d={d} stroke={GRAVEL} strokeWidth="35" /><circle r="17.5" fill={GRAVEL} stroke="none" /></g>
      <path d={END.flatMap(([x, y], i) => (ways & (1 << i) ? [\`M\${x! * 0.42 + (y ? 7 : 0)} \${y! * 0.42 + (x ? 7 : 0)}h.1\`, \`M\${x! * 0.78 - (y ? 8 : 0)} \${y! * 0.78 - (x ? 6 : 0)}h.1\`] : [])).join('')} stroke="#b9a67c" strokeWidth="5" strokeLinecap="round" />
      {fixed ? <path d="M-47 -31 V-47 H-31 M31 -47 H47 V-31 M47 31 V47 H31 M-31 47 H-47 V31" fill="none" stroke="#C4CBC4" strokeWidth="6" /> : <rect x="-48.5" y="-48.5" width="97" height="97" fill="none" stroke="#0d2417" strokeWidth="3" />}
      {home && <><circle r="29" fill={home} stroke={NIGHT} strokeWidth="4" /><circle r="19" fill={GRAVEL} stroke={NIGHT} strokeWidth="3" /></>}
      {item >= 0 && <><circle r="30" fill={marked ? '#FFE27A' : '#FFF8E6'} stroke={marked ? '#E0612F' : NIGHT} strokeWidth={marked ? 7 : 3.5} /><g transform="scale(.56)"><Treasure n={item} /></g></>}
    </g>
  )
}
/** Points down. */
export const Arrow = ({ fill }: { fill: string }) => <path d="M-26 -12 H26 L0 16Z" fill={fill} stroke={NIGHT} strokeWidth="5" strokeLinejoin="round" />
/** Where arrow \`a\` stands, for tiles of 100 with the board's top left at 0,0. */
export const arrowAt = (a: number, off = 24) => { const k = (a % 3) * 200 + 150; const side = Math.floor(a / 3); return { x: [k, 700 + off, k, -off][side]!, y: [-off, k, 700 + off, k][side]!, turn: side * 90 } }
export const mid = (c: number) => ({ x: (c % 7) * 100 + 50, y: Math.floor(c / 7) * 100 + 50 })
`;export{e as default};