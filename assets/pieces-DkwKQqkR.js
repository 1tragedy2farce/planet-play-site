var e=`import type { ReactNode } from 'react'
import { Glide } from '../../kit/ui'
import { SPINNER, type Spin } from './engine'

export const RED = '#D92B3A'
export const LEAF = '#3E8E5A'
export const DARK = '#1F4A33'
export const PAPER = '#FFF4DC'
export const INK = '#17301F'
const SPOTS = [[58, 96], [108, 53], [166, 40], [222, 63], [257, 116], [204, 114], [150, 99], [97, 143], [160, 166], [222, 178]] as const
/** Where the cherries hang in a tree that is 300 wide and 370 high. */
export const hang = (i: number, of: number) => { const [x, y] = SPOTS[of === 6 ? [0, 2, 4, 6, 7, 9][i]! : i]!; return { x, y } }
/** Where the nth cherry lies in the bucket: a heap of four, three, two and one. */
export const heap = (n: number) => { const [row, k, w] = n < 4 ? [0, n, 4] : n < 7 ? [1, n - 4, 3] : n < 9 ? [2, n - 7, 2] : [3, 0, 1]; return { x: 228 + (k - (w - 1) / 2) * 21, y: 296 - row * 17 } }

export const Cherry = ({ r = 16 }: { r?: number }) => <g transform={\`scale(\${r / 16})\`}><path d="M0 -12 Q2 -24 12 -30" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" /><path d="M10 -30 Q22 -38 30 -28 Q20 -20 10 -30Z" fill="#9CC46A" stroke={INK} strokeWidth="2.5" /><circle r="16" fill={RED} stroke={INK} strokeWidth="3" /><path d="M-9 -2 Q-8 -10 0 -11" fill="none" stroke={PAPER} strokeWidth="4" strokeLinecap="round" /></g>
/** The crown, trunk and grass of a tree, cut like a lino print. */
export const Crown = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx="150" cy="350" rx="140" ry="14" fill={INK} opacity=".25" />
    <path d="M124 206 Q134 280 108 346 Q150 334 192 348 Q168 280 178 206Z" fill="#8A5636" stroke={INK} strokeWidth="5" /><path d="M140 240 Q144 290 134 330 M158 236 Q160 280 164 328" stroke={PAPER} strokeWidth="3.5" fill="none" opacity=".7" />
    <path d="M30 150 Q-6 108 34 76 Q34 24 92 28 Q120 -8 168 4 Q220 -8 238 34 Q292 46 286 100 Q306 142 270 172 Q264 220 206 212 Q170 240 132 214 Q82 230 66 194 Q30 190 30 150Z" fill={LEAF} stroke={INK} strokeWidth="6" />
    <g stroke="#8CC07A" strokeWidth="5" fill="none">{[[40, 128], [78, 64], [130, 24], [196, 22], [262, 78], [272, 148], [238, 202], [186, 196], [120, 192], [66, 176], [126, 128], [184, 78], [182, 142], [84, 104], [236, 140], [134, 66]].map(([x, y], i) => <path key={i} d={i % 2 ? \`M\${x} \${y} q7 -9 15 -3 M\${x! + 3} \${y! + 9} q7 -8 14 -2\` : \`M\${x} \${y} q-7 -8 -14 -2 M\${x! - 2} \${y! + 9} q-6 -7 -12 -1\`} />)}</g>
    <path d="M52 196 Q84 224 132 208 Q170 232 206 206 Q256 210 268 168" fill="none" stroke={DARK} strokeWidth="9" opacity=".6" />
  </g>
)
export const PailBack = () => <g stroke={INK} strokeWidth="4.5"><path d="M178 288 Q184 224 228 222 Q272 224 278 288" fill="none" stroke="#5d7180" strokeWidth="6" /><ellipse cx="228" cy="290" rx="51" ry="14" fill="#4c5f6d" /></g>
export const PailFront = ({ children }: { children?: ReactNode }) => <g stroke={INK} strokeWidth="4.5" strokeLinejoin="round"><path d="M177 290 Q228 316 279 290 L267 356 Q228 370 189 356Z" fill="#A9C6D2" /><path d="M181 312 Q228 338 275 312" fill="none" stroke="#DDEBF0" strokeWidth="5" /><path d="M187 344 Q228 358 269 344" fill="none" stroke="#7d9dab" strokeWidth="5" />{children}</g>
/** A whole tree with its bucket. Cherries slide between the two. */
export function Tree({ tree, back, digit = true }: { tree: readonly boolean[]; back?: ReactNode; digit?: boolean }) {
  let n = 0
  const inPail = tree.filter((c) => !c).length
  return (
    <g>
      <Crown />{back}<PailBack />
      {tree.map((on, i) => { const at = on ? hang(i, tree.length) : heap(n++); return <Glide key={i} {...at} ms={700}><Cherry /></Glide> })}
      <PailFront>{digit && <g stroke="none"><circle cx="228" cy="334" r="19" fill={PAPER} /><text x="228" y="343" textAnchor="middle" fontSize="26" fontWeight="800" fill={INK}>{inPail}</text></g>}</PailFront>
    </g>
  )
}
/* The three troublemakers, each about 100 across and centred on 0,0. */
export const Bird = () => <g stroke={INK} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round"><path d="M-6 30 v14 M8 30 v14 M-12 44 h12 M2 44 h12" stroke="#E8A23A" strokeWidth="5" /><path d="M40 26 L62 40 L30 38Z" fill="#26343f" /><path d="M-34 -18 Q-30 -42 -6 -40 Q14 -38 18 -18 Q50 -10 44 24 Q20 40 -8 34 Q-34 24 -34 -18Z" fill="#33485a" /><path d="M-26 0 Q-24 30 6 30 Q-6 12 -8 0Z" fill={PAPER} /><path d="M4 -6 Q34 -8 38 20 Q16 26 4 -6Z" fill="#26343f" /><path d="M14 4 q10 2 16 10 M12 12 q8 2 12 7" stroke="#8fb0c4" strokeWidth="3" fill="none" /><path d="M-33 -22 L-56 -16 L-32 -10Z" fill="#E8A23A" /><circle cx="-16" cy="-22" r="7" fill="#fff" strokeWidth="3" /><circle cx="-18" cy="-22" r="3" fill={INK} stroke="none" /></g>
export const Dog = () => <g stroke={INK} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round"><path d="M-34 -30 Q-58 -22 -50 14 Q-40 22 -30 6Z" fill="#8A5636" /><path d="M34 -30 Q58 -22 50 14 Q40 22 30 6Z" fill="#8A5636" /><path d="M-36 -24 Q-22 -46 0 -44 Q22 -46 36 -24 Q42 14 22 34 Q0 48 -22 34 Q-42 14 -36 -24Z" fill="#D99A5B" /><path d="M-6 -44 Q-12 -10 -20 4 Q-28 30 -8 40 Q0 44 8 40 Q28 30 20 4 Q12 -10 6 -44Z" fill={PAPER} strokeWidth="0" /><circle cx="-18" cy="-10" r="5.5" fill={INK} /><circle cx="18" cy="-10" r="5.5" fill={INK} /><path d="M-11 6 Q0 0 11 6 Q8 17 0 18 Q-8 17 -11 6Z" fill={INK} /><path d="M0 18 V26 M-14 26 Q-6 34 0 26 Q6 34 14 26" fill="none" /><path d="M-6 31 Q0 48 8 31Z" fill={RED} strokeWidth="3" /></g>
export const Spill = () => <g stroke={INK} strokeWidth="4" strokeLinejoin="round"><g transform="translate(16 -10) rotate(108)"><path d="M-30 -24 Q0 -10 30 -24 L22 26 Q0 36 -22 26Z" fill="#A9C6D2" /><ellipse cy="-25" rx="30" ry="9" fill="#4c5f6d" /><path d="M-30 -26 Q-30 -56 0 -56 Q30 -56 30 -26" fill="none" stroke="#5d7180" strokeWidth="5" /></g><g transform="translate(-34 22) scale(.7)"><Cherry /></g><g transform="translate(-12 34) scale(.7)"><Cherry /></g><g transform="translate(-54 38) scale(.7)"><Cherry /></g></g>
const BUNCH: Record<string, [number, number][]> = { one: [[0, 6]], two: [[-22, 8], [22, 8]], three: [[-24, 20], [24, 20], [0, -20]], four: [[-24, -16], [24, -16], [-24, 28], [24, 28]] }
/** What a part of the spinner shows, about 100 across. */
export const Sign = ({ spin }: { spin: Spin }) => (spin === 'bird' ? <Bird /> : spin === 'dog' ? <Dog /> : spin === 'spill' ? <Spill /> : <>{BUNCH[spin]!.map(([x, y]) => <g key={\`\${x}\${y}\`} transform={\`translate(\${x} \${y})\`}><Cherry r={spin === 'one' ? 24 : 18} /></g>)}</>)
export const SAYS: Record<Spin, string> = { one: 'One cherry', two: 'Two cherries', three: 'Three cherries', four: 'Four cherries', bird: 'The bird', dog: 'The dog', spill: 'Spilled bucket' }
const FILLS = ['#F7D9A0', '#CDE3B4', '#F7D9A0', '#CDE3B4', '#BFE0EC', '#F3C1B4', '#BFE0EC']
/** The spinner, 400 across. The arrow turns three times round and stops on the result. */
export function Spinner({ spin, spins }: { spin: Spin | null; spins: number }) {
  const part = 360 / 7
  const rim = (a: number, r: number) => \`\${(r * Math.sin((a * Math.PI) / 180)).toFixed(1)} \${(-r * Math.cos((a * Math.PI) / 180)).toFixed(1)}\`
  return (
    <g strokeLinejoin="round">
      <circle r="198" cy="7" fill={INK} opacity=".35" /><circle r="198" fill={INK} /><circle r="190" fill={PAPER} />
      {SPINNER.map((s, i) => { const mid = (i + 0.5) * part, a = (mid * Math.PI) / 180; return <g key={s}><path d={\`M0 0 L\${rim(i * part, 180)} A180 180 0 0 1 \${rim((i + 1) * part, 180)}Z\`} fill={FILLS[i]} stroke={INK} strokeWidth="4" /><g transform={\`translate(\${Math.sin(a) * 126} \${-Math.cos(a) * 126}) scale(.86)\`}><Sign spin={s} /></g></g> })}
      <g style={{ transform: \`rotate(\${spins * 1080 + (spin ? (SPINNER.indexOf(spin) + 0.5) * part : 18)}deg)\`, transition: 'transform 1.5s cubic-bezier(.15,.7,.2,1)' }}><path d="M-11 34 L-9 -58 H-24 L0 -104 L24 -58 H9 L11 34 Q0 44 -11 34Z" fill={RED} stroke={INK} strokeWidth="5" /></g>
      <circle r="17" fill={PAPER} stroke={INK} strokeWidth="5" />
    </g>
  )
}
`;export{e as default};