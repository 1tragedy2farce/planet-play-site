var e=`import type { ReactNode } from 'react'

/** A chilli lying on its side, 1000 x 150, with the stalk at the mild end on the left. Filled up to \`part\`. */
export const Chilli = ({ id, part }: { id: string; part: number }) => (
  <g><defs><linearGradient id={id}><stop offset="0" stopColor="#3f9b4f" /><stop offset=".45" stopColor="#f2b632" /><stop offset=".8" stopColor="#e5482d" /><stop offset="1" stopColor="#a3121a" /></linearGradient><clipPath id={\`\${id}c\`}><rect x="-60" y="-80" width={60 + part * 1000} height="300" /></clipPath></defs>
    <path d="M6 74Q-50 66 -66 14L-40 4Q-28 46 12 50Z" fill="#2f6b3a" /><path d="M0 20Q20 -8 60 8 520 -26 800 30 960 64 1000 130 900 128 780 124 360 164 60 126 10 132 0 104Z" fill="#3a100c" /><path d="M0 20Q20 -8 60 8 520 -26 800 30 960 64 1000 130 900 128 780 124 360 164 60 126 10 132 0 104Z" fill={\`url(#\${id})\`} clipPath={\`url(#\${id}c)\`} /><path d="M70 30Q460 4 760 50" stroke="#fff" strokeWidth="12" strokeLinecap="round" fill="none" opacity=".45" /></g>
)
export const Flame = () => <g><path d="M0 0Q-44 -6 -40 -52 -36 -84 -10 -116 -8 -84 12 -80 14 -104 6 -128 52 -92 44 -40 40 -4 0 0Z" fill="#ff8a1f" /><path d="M0 -4Q-22 -10 -18 -36 -12 -56 2 -66 6 -44 20 -36 22 -8 0 -4Z" fill="#ffe08a" /></g>
/** A market stall: striped awning, tiles and a counter. 1400 x 1000. */
export const Stall = ({ w = 1400, h = 1000, children }: { w?: number; h?: number; children?: ReactNode }) => (
  <g><rect width={w} height={h} fill="#8c2a1c" />{Array.from({ length: Math.ceil(w / 100) * 8 }, (_, i) => { const c = i % Math.ceil(w / 100); const r = Math.floor(i / Math.ceil(w / 100)); return <rect key={i} x={c * 100 + 4} y={r * 100 + 84} width="92" height="92" rx="6" fill={(c + r) % 2 ? '#9c3322' : '#a63c28'} /> })}
    <rect y={h - 90} width={w} height="90" fill="#5d2c14" /><rect y={h - 90} width={w} height="14" fill="#c07a3a" />
    {Array.from({ length: Math.ceil(w / 100) }, (_, i) => <path key={i} d={\`M\${i * 100} 0H\${i * 100 + 100}V64A50 40 0 0 1 \${i * 100} 64Z\`} fill={i % 2 ? '#fff0d6' : '#2f8f4e'} />)}<rect width={w} height="12" fill="#00000030" />
    {children}</g>
)
`;export{e as default};