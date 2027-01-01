var e=`import type { ReactNode } from 'react'

export const GOLD = '#e3c36a'
/** A dark hall with a gilded fan, as grand hotels had around 1930. */
export const Hall = ({ w = 1400, h = 1000, children }: { w?: number; h?: number; children?: ReactNode }) => (
  <g><rect width={w} height={h} fill="#0f2f2a" />
    <g fill="none" stroke={GOLD} opacity=".16" strokeWidth="5">{Array.from({ length: 13 }, (_, i) => <path key={i} d={\`M\${w / 2} \${h}L\${w / 2 + Math.cos((Math.PI * (i + 0.5)) / 13) * w} \${h - Math.sin((Math.PI * (i + 0.5)) / 13) * w}\`} />)}{[0.3, 0.55, 0.8, 1.05].map((k) => <circle key={k} cx={w / 2} cy={h} r={h * k} />)}</g>
    <g fill="none" stroke={GOLD} strokeWidth="5"><path d={\`M14 90V50H50V14H90M\${w - 90} 14H\${w - 50}V50H\${w - 14}V90M14 \${h - 90}V\${h - 50}H50V\${h - 14}H90M\${w - 90} \${h - 14}H\${w - 50}V\${h - 50}H\${w - 14}V\${h - 90}\`} /></g>{children}</g>
)
const HEADS: ReactNode[] = [
  <path key="a" d="M-34 -58H34V-66H22V-108H-22V-66H-34Z" />,
  <path key="b" d="M-34 -40Q-44 -92 0 -92 44 -92 34 -40L22 -62H-22ZM-14 -92A14 14 0 1 1 14 -92Z" />,
  <path key="c" d="M-40 -56Q0 -74 40 -56 30 -94 4 -94 -30 -94 -40 -56ZM20 -84Q50 -126 62 -100 50 -84 24 -76Z" />,
  <path key="d" d="M-30 -52Q-34 -84 0 -86 34 -84 30 -52 20 -70 0 -70 -20 -70 -30 -52ZM-16 -26Q0 -36 16 -26 8 -14 0 -22 -8 -14 -16 -26Z" />,
]
/** A guest in evening dress. Fallen ones lie down. */
export const Guest = ({ kind, dead = false, coat = '#1e7a5a' }: { kind: number; dead?: boolean; coat?: string }) => (
  <g transform={dead ? 'translate(-20 34) rotate(-82)' : undefined}><path d="M-52 60Q-52 -6 0 -6 52 -6 52 60Z" fill={dead ? '#55606a' : coat} stroke="#07120f" strokeWidth="5" /><path d="M-16 -5L0 28 16 -5Z" fill="#f4ead2" /><path d="M-11 6L0 12 11 6V20L0 14-11 20Z" fill="#b3283a" /><circle cy="-42" r="30" fill={dead ? '#c3cdc9' : ['#f0c9a0', '#8d5a3a', '#e0ab7c', '#6b432c'][kind % 4]} stroke="#07120f" strokeWidth="5" />
    {dead ? <path d="M-17 -50l10 10m0 -10l-10 10M7 -50l10 10m0 -10l-10 10M-8 -24H8" stroke="#07120f" strokeWidth="4" strokeLinecap="round" /> : <g fill="#07120f"><circle cx="-11" cy="-44" r="4" /><circle cx="11" cy="-44" r="4" /></g>}<g fill="#07120f">{HEADS[kind % 4]}</g></g>
)
export const COATS = ['#1e7a5a', '#7b2d6b', '#b3283a', '#31528c', '#a8792b', '#4d6b2a', '#8c3f20', '#3d3f6e']
`;export{e as default};