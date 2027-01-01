var e=`import type { ReactNode } from 'react'
import { CHAINS, LONE } from './engine'

export const NIGHT = '#132625'
export const GREEN = '#1F4B47'
export const GOLD = '#D9A94A'
export const IVORY = '#F5EBD2'
export const INK = '#1B1A17'
/** Pelican, Juniper, Marigold, Bellamy, Halcyon, Aurelia, Lanternhouse. */
export const HUES = ['#4FA3BF', '#5E9A56', '#E8A03A', '#C4473F', '#8B6BB8', '#E58BA6', '#48506A']
export const inkOn = (chain: number) => (chain === 3 || chain === 6 ? IVORY : INK)

const S = { strokeWidth: 3.4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const SIGNS: ((c: string) => ReactNode)[] = [
  (c) => <g fill="none" stroke={c} {...S}><path d="M-15 17 C-15 4 -3 6 -3 -6 C-3 -16 -14 -17 -14 -9" /><path d="M-13 -11 L20 -5 C16 9 2 10 -3 2" fill={c} /><path d="M-15 17 H12 C4 17 1 12 1 8" /><circle cx="-9" cy="-13" r="1.4" /></g>,
  (c) => <g fill={c} stroke={c} {...S}><path d="M0 -21 L11 -5 H5 L15 9 H3 V19 H-3 V9 H-15 L-5 -5 H-11Z" /></g>,
  (c) => <g fill={c}>{Array.from({ length: 8 }, (_, i) => <ellipse key={i} cy="-12.5" rx="5" ry="8.5" transform={\`rotate(\${i * 45})\`} />)}<circle r="6" fill="#fff" fillOpacity=".85" /></g>,
  (c) => <g fill={c} stroke={c} {...S}><path d="M-14 10 C-9 4 -12 -14 0 -15 C12 -14 9 4 14 10Z" /><path d="M0 -15 V-20" /><circle cy="16" r="3.4" /></g>,
  (c) => <g fill="none" stroke={c} {...S} strokeWidth="4.4"><path d="M-19 -8 q6.500 -9 12.700 0 t12.700 0 t12.700 0" /><path d="M-19 3 q6.500 -9 12.700 0 t12.700 0 t12.700 0" /><path d="M-19 14 q6.500 -9 12.700 0 t12.700 0 t12.700 0" /></g>,
  (c) => <g fill={c} stroke={c} {...S}><path d="M-11 13 A11 11 0 0 1 11 13Z" />{[-75, -37, 0, 37, 75].map((a) => <path key={a} d="M0 -3 V-19" transform={\`translate(0 13) rotate(\${a}) translate(0 -13)\`} />)}<path d="M-20 18 H20" /></g>,
  (c) => <g fill="none" stroke={c} {...S}><path d="M-10 -9 H10 L13 13 H-13Z" /><path d="M-6 -9 C-6 -21 6 -21 6 -9 M-15 18 H15" /><path d="M0 -4 C6 3 4 9 0 9 C-4 9 -6 3 0 -4Z" fill={c} /></g>,
]
/** The sign of a chain, about 40 units across, centred on 0,0. */
export const Sign = ({ chain, colour }: { chain: number; colour?: string }) => <>{SIGNS[chain]!(colour ?? inkOn(chain))}</>
/** A luggage label with the sign of a chain. Radius 24. */
export const Label = ({ chain, r = 24, dim }: { chain: number; r?: number; dim?: boolean }) => <g transform={\`scale(\${r / 24})\`} opacity={dim ? 0.35 : 1}><circle r="24" fill={HUES[chain]} stroke={IVORY} strokeWidth="2.6" /><g transform="scale(.78)"><Sign chain={chain} /></g></g>
/** A hotel on the board, 74 units square. */
export function Hotel({ chain }: { chain: number }) {
  if (chain === LONE) return <g><rect x="2" y="2" width="70" height="70" rx="6" fill={IVORY} stroke={INK} strokeWidth="3" /><path d="M20 60 V26 L37 14 L54 26 V60Z" fill="#b9ab88" /><path d="M27 34 h6 v8 h-6Z M41 34 h6 v8 h-6Z M32 60 v-12 h10 v12Z" fill={IVORY} /></g>
  const c = inkOn(chain)
  return <g><rect x="0" y="0" width="74" height="74" rx="4" fill={HUES[chain]} /><path d="M7 20 V7 H20 M54 7 H67 V20 M67 54 V67 H54 M20 67 H7 V54" fill="none" stroke={c} strokeOpacity=".55" strokeWidth="3" /><g transform="translate(37 37) scale(1.05)"><Sign chain={chain} /></g></g>
}
export const chainName = (c: number) => CHAINS[c]!.name
/** The fan of an Art Deco hotel lobby. */
export const Fan = ({ x, y, r, c = GOLD }: { x: number; y: number; r: number; c?: string }) => <g transform={\`translate(\${x} \${y})\`} fill="none" stroke={c} strokeWidth={r / 22}>{[1, 0.72, 0.44].map((k) => <path key={k} d={\`M\${-r * k} 0 A\${r * k} \${r * k} 0 0 1 \${r * k} 0\`} />)}{Array.from({ length: 9 }, (_, i) => { const a = (i * Math.PI) / 8; return <path key={i} d={\`M\${Math.cos(a) * r * 0.16} \${-Math.sin(a) * r * 0.16} L\${Math.cos(a) * r} \${-Math.sin(a) * r}\`} /> })}</g>
`;export{e as default};