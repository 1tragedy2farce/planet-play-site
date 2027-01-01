var e=`import type { ReactNode } from 'react'

const FILL = ['#d9534a', '#f0a83c', '#8a4f9e', '#7fae3f', '#e07a9a', '#c2662b', '#5b8fc7', '#e6c13d', '#a83246', '#4f9e8a', '#b0793d']
/** A jar of preserves, 240 x 180, with a gingham lid. Each has its own colour, by \`k\`. */
export const JarArt = ({ k, broken = false }: { k: number; broken?: boolean }) => (
  <g opacity={broken ? 0.5 : 1}>
    <rect x="6" y="36" width="228" height="140" rx="26" fill="#eefaf6" stroke="#2f4f4a" strokeWidth="5" /><path d="M14 66H226V150Q226 168 206 168H34Q14 168 14 150Z" fill={FILL[k % FILL.length]} /><path d="M24 76V146" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity=".5" />
    <path d="M26 6H214L224 40H16Z" fill="#fff" stroke="#2f4f4a" strokeWidth="5" strokeLinejoin="round" />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={\`M\${38 + i * 38} 9H\${56 + i * 38}L\${58 + i * 38.500} 37H\${34 + i * 38}Z\`} fill="#d9534a" opacity=".85" />)}<path d="M20 23H220" stroke="#d9534a" strokeWidth="9" opacity=".5" />
  </g>
)
export const Pig = ({ open = false }: { open?: boolean }) => (
  <g><ellipse cx="0" cy="20" rx="120" ry="96" fill="#f4a6ad" /><path d="M-92 -40L-112 -112 -40 -74ZM92 -40L112 -112 40 -74Z" fill="#ec8993" /><circle cx="-44" cy="-14" r="10" fill="#3a1f22" /><circle cx="44" cy="-14" r="10" fill="#3a1f22" />{open && <path d="M-50 66Q0 130 50 66Z" fill="#7a2230" />}<ellipse cx="0" cy="34" rx="46" ry="32" fill="#ec8993" /><ellipse cx="-16" cy="34" rx="8" ry="12" fill="#a8505c" /><ellipse cx="16" cy="34" rx="8" ry="12" fill="#a8505c" /></g>
)
export const Plank = ({ y, x = 0, w }: { y: number; x?: number; w: number }) => <g transform={\`translate(\${x} \${y})\`}><rect width={w} height="26" rx="4" fill="#a8703f" /><rect y="20" width={w} height="10" fill="#6b4424" /><path d={\`M40 10H\${w * 0.4}M\${w * 0.5} 14H\${w - 60}\`} stroke="#8c5a33" strokeWidth="3" /><path d={\`M70 30V62Q70 78 90 78V30ZM\${w - 70} 30V62Q\${w - 70} 78 \${w - 90} 78V30Z\`} fill="#6b4424" /></g>
/** Painted boards and a little window. */
export const Pantry = ({ w = 1400, h = 1000, children }: { w?: number; h?: number; children?: ReactNode }) => (
  <g><rect width={w} height={h} fill="#bfe0d2" />{Array.from({ length: Math.ceil(w / 70) }, (_, i) => <rect key={i} x={i * 70} width="66" height={h} fill={i % 2 ? '#c8e7da' : '#b9dccd'} />)}<rect y={h - 70} width={w} height="70" fill="#c98f5a" /><rect y={h - 74} width={w} height="10" fill="#8c5a33" />{children}</g>
)
`;export{e as default};