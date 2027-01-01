var e=`import type { ReactNode } from 'react'
import type { Place } from './engine'
import { ENTRY, LENGTH, type Gain, type Space } from './town'

export const TEAL = '#17807E', DEEP = '#0E3B40', ORANGE = '#E4572E', MUSTARD = '#F3C13A', CREAM = '#FBF1DC', INK = '#26323A', PINK = '#E9849A'
/** One colour for every career, in the order of PATHS. */
export const TONE = ['#D9577A', '#7A56A8', '#E4672E', '#17807E', '#35508C', '#5C8C35'] as const
export const CW = 100, CH = 92
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

/** The corner of a space on the outer track. */
export const outerAt = (i: number): [number, number] => (i <= 13 ? [i * CW, 0] : i <= 20 ? [13 * CW, (i - 13) * CH] : i <= 33 ? [(33 - i) * CW, 7 * CH] : [0, (40 - i) * CH])
export const IH = (CH * 6) / 2 / 4
/** The corner of a space inside a career: down, across and up again. */
export function innerAt(path: number, at: number): [number, number] {
  const top = path < 3, x0 = top ? (1 + path * 4) * CW : (9 - (path - 3) * 4) * CW
  const [c, r] = at < 4 ? [0, at] : at < 6 ? [at - 3, 3] : [3, LENGTH - 1 - at]
  return top ? [x0 + c * CW, CH + r * IH] : [x0 + (3 - c) * CW, 7 * CH - (r + 1) * IH]
}
export const middle = (p: Place): [number, number] => {
  if (p.path === null) { const [x, y] = outerAt(p.at); return [x + CW / 2, y + CH / 2] }
  if (p.at < 0) return middle({ path: null, at: ENTRY[p.path]! })
  const [x, y] = innerAt(p.path, p.at)
  return [x + CW / 2, y + IH / 2]
}

/* ---- Small pictures, each around 0,0 in a circle of about 20 ---- */
export const Star = ({ r = 18, fill = ORANGE }: { r?: number; fill?: string }) => <path d={range(10).map((i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; return \`\${i ? 'L' : 'M'}\${(q * Math.cos(a)).toFixed(1)} \${(q * Math.sin(a)).toFixed(1)}\` }).join('') + 'Z'} fill={fill} strokeLinejoin="round" stroke={fill} strokeWidth={r * 0.14} />
export const Heart = ({ r = 18, fill = '#D9476A' }: { r?: number; fill?: string }) => <path transform={\`scale(\${r / 18})\`} d="M0 16 C-30 -4 -14 -24 0 -9 C14 -24 30 -4 0 16Z" fill={fill} />
export const Coin = ({ r = 18 }: { r?: number }) => <g transform={\`scale(\${r / 18})\`}><circle r="16" fill={MUSTARD} stroke="#A8781A" strokeWidth="3" /><text y="7.5" textAnchor="middle" fontSize="21" fontWeight="800" fill="#7A5410" fontFamily="var(--font-body)">$</text></g>
export const Raise = ({ r = 18 }: { r?: number }) => <g transform={\`scale(\${r / 18})\`}><rect x="-16" y="-15" width="32" height="30" rx="4" fill="#5C8C35" /><path d="M-10 8 L-2 0 L3 4 L10 -6 M3 -7 H10.5 V1" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
const Icon = { star: Star, heart: Heart, cash: Coin, raise: Raise }
/** What a space gives, in pictures, centred on 0,0. */
export function Gains({ g, s = 1, colour = INK }: { g: Gain; s?: number; colour?: string }) {
  const all = (['star', 'heart', 'cash', 'raise'] as const).filter((k) => g[k])
  return <g transform={\`scale(\${s})\`}>{all.map((k, i) => { const I = Icon[k], n = g[k]!; return <g key={k} transform={\`translate(\${(i - (all.length - 1) / 2) * 46} 0)\`}><g transform="translate(9 0)"><I r={11} /></g><text x="-3" y="7" textAnchor="end" fontSize="20" fontWeight="800" fill={n < 0 ? '#B3261E' : colour} fontFamily="var(--font-body)">{n > 0 ? '+' : '−'}{Math.abs(n)}</text></g> })}</g>
}
/** The badge of a career in a circle of radius 40. */
const BADGE: ReactNode[] = [
  <><path d="M-20 6 H20 L14 28 H-14Z" fill="#F2C48D" stroke="#fff" strokeWidth="3" /><path d="M-10 8 L-7 26 M0 8 V26 M10 8 L7 26" stroke="#D99A55" strokeWidth="3" /><path d="M-24 6 Q-28 -8 -14 -10 Q-12 -24 2 -23 Q16 -24 15 -11 Q28 -8 24 6Z" fill="#fff" /><circle cx="2" cy="-26" r="6" fill="#C2263A" /></>,
  <><rect x="-10" y="-28" width="20" height="34" rx="10" fill="#fff" /><path d="M-10 -14 H10 M-10 -6 H10" stroke="#7A56A8" strokeWidth="3" /><path d="M-19 -6 Q-19 16 0 16 Q19 16 19 -6 M0 16 V28 M-11 28 H11" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" /></>,
  <><path d="M-25 10 Q-27 -24 2 -25 Q27 -24 26 4 L26 12 H4 L-2 20 H-20 Q-25 18 -25 10Z" fill="#fff" /><path d="M2 -6 H26 V8 H4 Q-2 2 2 -6Z" fill={INK} /><path d="M-16 -18 Q-2 -26 12 -22" stroke={ORANGE} strokeWidth="6" fill="none" /></>,
  <><path d="M0 -28 Q20 -27 20 -7 Q19 4 9 11 V18 H-9 V11 Q-19 4 -20 -7 Q-20 -27 0 -28Z" fill="#FFE58A" stroke="#fff" strokeWidth="3" /><path d="M-6 10 L-8 -6 L0 1 L8 -6 L6 10" stroke="#C97A17" strokeWidth="3" fill="none" /><path d="M-8 23 H8 M-5 29 H5" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></>,
  <><path d="M0 -20 L32 -6 L0 8 L-32 -6Z" fill="#fff" /><path d="M-17 4 V16 Q0 28 17 16 V4 L0 12Z" fill="#DCE4F4" /><path d="M26 -5 V14" stroke={MUSTARD} strokeWidth="4" /><circle cx="26" cy="17" r="5" fill={MUSTARD} /></>,
  <><path d="M-12 -28 L6 -4 H-1 L10 14 H-34 L-23 -4 H-30Z" fill="#fff" /><rect x="-16" y="14" width="8" height="14" fill="#E8D3A8" /><path d="M18 -14 L30 4 H25 L33 18 H4 L12 4 H7Z" fill="#DDEBC8" /><rect x="15" y="18" width="7" height="10" fill="#E8D3A8" /></>,
]
export const Badge = ({ path, r = 40, ring = true }: { path: number; r?: number; ring?: boolean }) => <g transform={\`scale(\${r / 40})\`}><circle r="40" fill={TONE[path]} />{ring && <circle r="36" fill="none" stroke="#ffffff88" strokeWidth="2" strokeDasharray="1 7" strokeLinecap="round" />}{BADGE[path]}</g>
export const Umbrella = () => <g><path d="M-18 2 Q-16 -17 0 -17 Q16 -17 18 2 Q12 -3 6 2 Q0 -3 -6 2 Q-12 -3 -18 2Z" fill={TEAL} /><path d="M0 -20 V13 Q0 18 5 18 Q9 18 9 13" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" /></g>
export const Hat = ({ path }: { path: number }) => <g><path d="M0 -15 L22 -5 L0 5 L-22 -5Z" fill={TONE[path]} stroke="#fff" strokeWidth="1.5" /><path d="M-12 3 V11 Q0 18 12 11 V3 L0 8Z" fill={TONE[path]} stroke="#fff" strokeWidth="1.5" /></g>
/** The picture of a space of the outer track, around 0,0. */
export function Sign({ x }: { x: Space }) {
  if (x.kind === 'payday') return <g><rect x="-27" y="-15" width="54" height="30" rx="4" fill="#7FB069" stroke="#3F6B2D" strokeWidth="2.5" /><circle r="9" fill="#DDEBC8" /><text y="5.5" textAnchor="middle" fontSize="15" fontWeight="800" fill="#3F6B2D" fontFamily="var(--font-body)">$</text></g>
  if (x.kind === 'hospital') return <g><rect x="-25" y="-15" width="50" height="22" rx="4" fill="#fff" stroke={INK} strokeWidth="2.5" /><rect x="-23" y="-12" width="15" height="11" rx="4" fill="#BFDCE8" /><path d="M-3 -13 V5 H23 V-13Z" fill="#6FB1C9" /><path d="M-22 8 V16 M22 8 V16" stroke={INK} strokeWidth="3.5" strokeLinecap="round" /></g>
  if (x.kind === 'unemployment') return <g transform="rotate(-6)"><rect x="-25" y="-18" width="50" height="36" fill="#F7F2E4" stroke={INK} strokeWidth="2.5" /><path d="M-20 -11 H20" stroke={INK} strokeWidth="5" /><path d="M-20 -3 H-3 M-20 4 H-3 M-20 11 H-3" stroke="#8b8b80" strokeWidth="2.6" /><ellipse cx="11" cy="4" rx="12" ry="10" fill="none" stroke="#C2263A" strokeWidth="3" /></g>
  if (x.kind === 'dice') return <g><rect x="-31" y="-13" width="27" height="27" rx="6" fill="#fff" stroke={INK} strokeWidth="2.5" transform="rotate(-8 -17 0)" /><circle cx="-22" cy="-5" r="3" fill={INK} /><circle cx="-13" cy="6" r="3" fill={INK} /><text x="4" y="6" textAnchor="middle" fontSize="18" fontWeight="800" fill={INK} fontFamily="var(--font-body)">×</text><g transform="translate(22 0)"><Coin r={13} /></g></g>
  if (x.kind === 'rest') return <g><path d="M-28 -12 H28 M-28 -4 H28 M-30 6 H30" stroke="#A56A34" strokeWidth="6" strokeLinecap="round" /><path d="M-22 -16 V18 M22 -16 V18" stroke={INK} strokeWidth="4" strokeLinecap="round" /></g>
  return null
}
export const Fist = () => <g fill="#fff" stroke={INK} strokeWidth="2"><rect x="-12" y="-11" width="25" height="20" rx="7" /><path d="M-12 -3 H2 M-12 3 H2" fill="none" /><rect x="-6" y="7" width="15" height="13" rx="2" fill={MUSTARD} /></g>
export const Mask = () => <g><path d="M-14 -12 Q0 -7 14 -12 Q17 10 0 17 Q-17 10 -14 -12Z" fill="#fff" stroke={INK} strokeWidth="2" /><path d="M-8 -2 q3 -4 6 0 M2 -2 q3 -4 6 0 M-7 5 Q0 13 7 5Z" stroke={INK} strokeWidth="2.2" fill={INK} /></g>
export const Bag = () => <g><path d="M-14 -6 H14 L17 17 H-17Z" fill={TEAL} /><path d="M-7 -4 Q-7 -17 0 -17 Q7 -17 7 -4" stroke={INK} strokeWidth="3" fill="none" /></g>
export const Burst = ({ r, fill }: { r: number; fill: string }) => <g stroke={fill} strokeWidth={r * 0.07} strokeLinecap="round">{range(8).map((i) => { const a = (i * Math.PI) / 8, q = i % 2 ? r * 0.55 : r; return <path key={i} d={\`M\${-q * Math.cos(a)} \${-q * Math.sin(a)} L\${q * Math.cos(a)} \${q * Math.sin(a)}\`} /> })}<circle r={r * 0.16} fill={fill} /></g>
`;export{e as default};