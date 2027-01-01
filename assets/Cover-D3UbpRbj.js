var e=`import type { CoverProps } from '../types'
import { Bubble, CHERRY, CHROME, crown, Float } from './pieces'

/** A soda fountain after dark: neon, chequered tiles, chrome stools and three floats on the counter. */
export function Cover({ bare, wide }: CoverProps) {
  const dx = wide ? 70 : 0
  return (
    <g>
      <rect width="1600" height="900" fill="#1a5157" />{Array.from({ length: 16 }, (_, i) => <rect key={i} x={i * 100} width="50" height="620" fill="#1f5d63" />)}
      <rect y="380" width="1600" height="100" fill="#fff6e8" />{Array.from({ length: 64 }, (_, i) => (i + Math.floor(i / 32)) % 2 ? <rect key={i} x={(i % 32) * 50} y={380 + Math.floor(i / 32) * 50} width="50" height="50" fill="#173c41" /> : null)}
      <g transform={\`translate(\${1130 + dx} 210)\`} fill="none" strokeLinecap="round">{[['#ff7a59', 26, 0.25], ['#ffd9c9', 9, 1]].map(([c, w, o]) => <g key={String(w)} stroke={String(c)} strokeWidth={w} opacity={o}><path d="M-190 60 Q-190 -90 0 -90 Q190 -90 190 60" /><path d="M-90 40 V-20 M-40 40 V-46 M10 40 V-20 M60 40 V-56 M108 40 V-10" /></g>)}</g>
      <rect y="640" width="1600" height="260" fill="#8b2e3c" />{Array.from({ length: 20 }, (_, i) => <rect key={i} x={i * 80 + 36} y="700" width="8" height="200" fill="#6d2230" />)}<rect y="620" width="1600" height="60" fill={CHROME} /><rect y="636" width="1600" height="8" fill="#93a6aa" /><rect y="656" width="1600" height="8" fill="#93a6aa" />
      <g transform={\`translate(\${720 + dx} 624) scale(1.12)\`}><Float syrup="#ff9db8" /></g><g transform={\`translate(\${1400 + dx * 0.5} 624) scale(1.05)\`}><Float syrup="#8a4a2a" /></g>{!bare && <g transform={\`translate(\${1070 + dx} 520) scale(1.55)\`}><Bubble face={6} n={3} /></g>}{bare && <g transform={\`translate(\${1070 + dx} 624) scale(1.2)\`}><Float syrup="#7fd6a8" /></g>}
      {[[860, 690, CHERRY], [1290, 700, '#ffc85c'], [940, 742, '#45d9ff'], [1210, 748, '#60e6b0']].map(([x, y, c]) => !bare && <g key={x} transform={\`translate(\${Number(x) + dx} \${y})\`}><path d={crown(44)} fill="#000" opacity=".3" transform="translate(0 7)" /><path d={crown(42)} fill={String(c)} /><circle r="30" fill="#fff6e8" /><circle cx="-8" cy="4" r="8" fill={String(c)} /><circle cx="9" cy="-6" r="6" fill={String(c)} /></g>)}
    </g>
  )
}
`;export{e as default};