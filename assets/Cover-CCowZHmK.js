var e=`import type { CoverProps } from '../types'
import { AMBER, BAKELITE, CASE, DARK, Hole, Indicators, Lamp, PAPER, Screw } from './pieces'

/** A listening post at night: a bakelite receiver under a desk lamp, with a strip of paper running over the edge. */
export function Cover({ bare, wide }: CoverProps) {
  const dx = wide ? 40 : 0
  const row = (y: number, code: number[], red: number, white: number) => <g key={y} transform={\`translate(0 \${y})\`}>{code.map((c, i) => <g key={i} transform={\`translate(\${74 + i * 104} 0) scale(.43)\`}><Lamp colour={c} /></g>)}<g transform="translate(496 0) scale(.78)"><Indicators red={red} white={white} /></g></g>
  return (
    <g>
      <rect width="1600" height="900" fill="#1f2a26" /><path d="M0 0 H1600 V640 H0Z" fill="#24332e" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={\`M\${i * 200 + 60} 0 V640\`} stroke="#1b2622" strokeWidth="6" />)}
      {/* A map of nowhere in particular, pinned to the wall. */}
      <g transform="translate(90 60) rotate(-3)"><rect width="400" height="280" fill="#cdbb8b" /><path d="M0 90 Q90 40 160 96 T400 70 M0 190 Q120 140 210 200 T400 170 M120 0 Q150 130 90 280 M300 0 Q260 150 330 280" fill="none" stroke="#8d7a4c" strokeWidth="4" /><path d="M96 180 L210 90 L330 150" stroke="#c63a2a" strokeWidth="5" fill="none" />{[[96, 180], [210, 90], [330, 150]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="11" fill="#c63a2a" />)}</g>
      <rect y="640" width="1600" height="260" fill="#4a2f1c" /><path d="M0 648 H1600" stroke="#7a5230" strokeWidth="12" />
      <g transform={\`translate(\${620 + dx} 120)\`}>
        <ellipse cx="420" cy="640" rx="560" ry="40" fill="#000" opacity=".4" /><rect width="860" height="630" rx="90" fill={BAKELITE} /><path d="M60 56 Q430 10 800 56" stroke="#a9673f" strokeWidth="12" fill="none" /><rect x="34" y="44" width="792" height="550" rx="60" fill={CASE} stroke="#1f1409" strokeWidth="6" />
        <Screw x={84} y={92} /><Screw x={776} y={92} /><Screw x={84} y={546} /><Screw x={776} y={546} />
        <g transform="translate(196 220)"><circle r="112" fill={DARK} stroke="#b98d4a" strokeWidth="8" />{Array.from({ length: 5 }, (_, i) => { const y = -68 + i * 34; const w = Math.sqrt(94 * 94 - y * y); return <rect key={i} x={-w} y={y - 7} width={w * 2} height="14" rx="7" fill="#6b5130" /> })}</g>
        <g transform="translate(196 452)"><circle r="78" fill="#2a1b0f" stroke="#b98d4a" strokeWidth="8" /><path d="M-52 26 A58 58 0 1 1 52 26Z" fill={AMBER} /><path d="M0 20 L32 -34" stroke={DARK} strokeWidth="8" /><circle cy="20" r="12" fill={DARK} /></g>
      </g>
      <g transform={\`translate(\${950 + dx} 196)\`}>
        <path d="M0 0 H570 V640 Q560 720 600 760 H30 Q-6 700 0 640Z" fill="#000" opacity=".35" transform="translate(10 12)" /><path d="M0 0 H570 V640 Q560 700 590 704 H20 Q-6 700 0 640Z" fill={PAPER} />
        {bare ? null : <>{[0, 1, 2, 3].map((i) => <g key={i} transform={\`translate(\${74 + i * 104} 80) scale(.43)\`}><Hole /></g>)}<path d="M20 146 H550" stroke="#c6b283" strokeWidth="5" />{row(214, [4, 0, 3, 1], 2, 1)}{row(330, [2, 0, 1, 3], 1, 2)}{row(446, [5, 0, 2, 0], 1, 0)}{row(562, [2, 2, 5, 1], 0, 1)}</>}
      </g>
      <path d={\`M0 0 H360 L980 900 H-200Z\`} fill="#ffdf9c" opacity=".13" />
      {!bare && <g transform="translate(300 740)"><ellipse cx="30" cy="70" rx="200" ry="26" fill="#000" opacity=".35" />{[[-60, 0, 5], [70, 26, 4], [-160, 40, 2]].map(([x, y, c]) => <g key={c} transform={\`translate(\${x} \${y}) scale(.6)\`}><Lamp colour={c!} /></g>)}</g>}
    </g>
  )
}
`;export{e as default};