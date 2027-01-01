var e=`import type { CoverProps } from '../types'
import { CLARET, CREAM, DEEP, Estate, GOLD, Hex, INK, VINE, Ware } from './pieces'
import { ESTATES, HEXES } from './land'

const LAID: Record<number, string> = { 18: 'c', 11: 'b7', 12: 'b5', 17: 'g24', 19: 'r', 24: 'y7', 25: 'b2', 10: 'm', 16: 'g23', 26: 'r', 23: 'b3' }
/** A wine label: hills and vines in ink on cream, an estate of tiles in front. */
export function Cover({ bare, wide }: CoverProps) {
  const hill = (y: number, a: number, c: string, o = 1) => <path d={\`M0 \${y} Q400 \${y - a} 800 \${y - a * 0.3} T1600 \${y - a * 0.7} V900 H0Z\`} fill={c} opacity={o} />
  return (
    <g>
      <defs><linearGradient id="eb-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E9C9A0" /><stop offset=".6" stopColor={CREAM} /></linearGradient><linearGradient id="eb-side" x1="0" x2="1"><stop offset="0" stopColor={DEEP} stopOpacity=".93" /><stop offset=".6" stopColor={CLARET} stopOpacity=".72" /><stop offset="1" stopColor={CLARET} stopOpacity="0" /></linearGradient></defs>
      <rect width="1600" height="900" fill="url(#eb-sky)" /><circle cx="1290" cy="230" r="86" fill="#E8A95B" opacity=".75" />
      {hill(470, 170, '#B9A37A', 0.6)}{hill(540, 120, '#93925B', 0.8)}
      <g transform="translate(1240 372)" stroke={INK} strokeWidth="4" strokeLinejoin="round" fill="#E6D6B4"><path d="M-110 90 V0 H-70 V-60 L-45 -100 L-20 -60 V-10 H50 V-90 L78 -138 L106 -90 V90Z" /><path d="M-70 -60 L-45 -100 L-20 -60Z M50 -90 L78 -138 L106 -90Z" fill={CLARET} /><path d="M-14 90 V50 Q8 26 30 50 V90 M-92 24 v18 M-45 -36 v18 M78 -62 v20 M78 -10 v20" fill="none" /></g>
      {hill(610, 90, VINE)}{Array.from({ length: 9 }, (_, k) => <g key={k}>{Array.from({ length: 26 }, (_, i) => { const y = 560 + k * 38 + Math.sin(i / 4 + k) * 9, x = i * 68 + (k % 2) * 34; return <g key={i} transform={\`translate(\${x} \${y}) scale(\${0.62 + k * 0.09})\`}><path d="M0 20 V-8" stroke={INK} strokeWidth="4" /><path d="M-20 4 Q-22 -18 0 -20 Q22 -18 20 4 Q0 12 -20 4Z" fill={k % 2 ? '#6F8A4C' : '#5E7445'} /><circle cx="-7" cy="3" r="4.5" fill={CLARET} /><circle cx="3" cy="6" r="4.5" fill={CLARET} /><circle cx="10" cy="0" r="4.5" fill={CLARET} /></g> })}</g>)}
      {!bare && <g transform="translate(1075 560)"><g transform="rotate(-4)"><g fill="#000" opacity=".3" transform="translate(8 14)"><circle r="298" /></g><circle r="298" fill={CREAM} stroke={GOLD} strokeWidth="9" /><circle r="284" fill="none" stroke={GOLD} strokeWidth="2" /><Estate estate={0} land={ESTATES[0]!.land.split('').map((_, i) => LAID[i] ?? null).slice(0, HEXES.length)} s={44} /></g><g transform="translate(330 -110) rotate(9)"><Hex tile="g14" s={68} /></g><g transform="translate(358 60) rotate(-8)"><Hex tile="b6" s={68} /></g><g transform="translate(-318 40) rotate(-10)"><Hex tile="y21" s={62} /></g><g transform="translate(-292 176) rotate(8)"><Ware good={0} s={42} /></g><g transform="translate(330 190) rotate(-6)"><Ware good={5} s={42} /></g></g>}
      {wide && <rect width="1000" height="900" fill="url(#eb-side)" />}
      <rect x="0" y="0" width="1600" height="900" fill="none" stroke={GOLD} strokeWidth="14" opacity=".7" />
    </g>
  )
}
`;export{e as default};