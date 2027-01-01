var e=`import type { CoverProps } from '../types'
import { CREAM, DEEP, Fan, GOLD, Marble, RED, TIN } from './pieces'

/** A toy shop window from the thirties: gold fans, a red curtain, and a tin star full of marbles. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 230 : 110
  const pt = (c: number, r: number) => ({ x: 800 + c * 41, y: 520 + r * 40 })
  const line = Array.from({ length: 12 }, (_, i) => { const r = i % 2 ? 360 : 620, t = (i * Math.PI) / 6; return \`\${i ? 'L' : 'M'}\${800 + r * Math.sin(t)} \${520 - r * Math.cos(t) * 0.62}\` }).join('') + 'Z'
  const men: [number, number, 'cyan' | 'coral' | 'gold' | 'mint'][] = [[0, -8, 'coral'], [-1, -7, 'coral'], [1, -7, 'coral'], [-2, -6, 'coral'], [0, -6, 'coral'], [2, -6, 'coral'], [-1, -3, 'coral'], [2, -2, 'gold'], [0, -2, 'cyan'], [3, 1, 'coral'], [-3, 1, 'gold'], [-1, 1, 'cyan'], [1, 1, 'cyan'], [0, 4, 'cyan'], [-9, 3, 'gold'], [-10, 4, 'gold'], [-8, 4, 'gold'], [-7, 3, 'gold'], [9, 3, 'mint'], [10, 4, 'mint'], [8, 4, 'mint'], [6, 4, 'mint']]
  return (
    <g>
      <rect width="1600" height="900" fill={DEEP} />
      {[[200, 520], [800, 380], [1400, 520]].map(([a, b], i) => <g key={a} transform={\`translate(\${a} \${b}) scale(\${i === 1 ? 4 : 3.4})\`} opacity=".85"><Fan n={13} /></g>)}
      <rect y="0" width="1600" height="46" fill={GOLD} /><rect y="46" width="1600" height="12" fill={RED} />
      {[0, 1].map((s) => <g key={s} transform={s ? 'translate(1600 0) scale(-1 1)' : undefined}><path d="M0 40 H330 Q300 330 90 520 Q60 700 80 900 H0Z" fill={RED} />{[60, 130, 200, 268].map((k) => <path key={k} d={\`M\${k} 50 Q\${k * 0.92} 330 \${k * 0.3} 520\`} stroke="#7d221b" strokeWidth="12" fill="none" />)}<path d="M96 500 Q50 540 0 540 V500 Q50 500 80 474Z" fill={GOLD} /></g>)}
      <rect y="690" width="1600" height="210" fill="#2a1512" /><rect y="690" width="1600" height="14" fill={GOLD} />
      {!bare && <g transform={\`translate(\${x - 110} 0)\`}>
        <path d={line} fill="#000" opacity=".5" transform="translate(0 34)" /><path d={line} fill={GOLD} stroke={GOLD} strokeWidth="26" strokeLinejoin="round" /><path d={line} fill={TIN} stroke="#0D2A2F" strokeWidth="6" strokeLinejoin="round" />
        {Array.from({ length: 17 }, (_, r) => { const w = [1, 2, 3, 4, 13, 12, 11, 10, 9, 10, 11, 12, 13, 4, 3, 2, 1][r]!; return Array.from({ length: w }, (_, i) => { const p = pt(1 - w + i * 2, r - 8); return <ellipse key={\`\${r}-\${i}\`} cx={p.x} cy={p.y} rx="17" ry="11" fill="#071b1f" stroke="#2f7077" strokeWidth="4" /> }) })}
        {men.map(([c, r, k], i) => <g key={i} transform={\`translate(\${pt(c, r).x} \${pt(c, r).y - 10}) scale(.56)\`}><Marble colour={k} plain /></g>)}
        {([['coral', 1430, 800, 1.1], ['cyan', 1530, 760, 0.8], ['gold', 210, 810, 1.2], ['mint', 90, 780, 0.8]] as const).map(([k, a, b, s]) => <g key={k} transform={\`translate(\${a} \${b}) scale(\${s})\`}><Marble colour={k} plain /></g>)}
      </g>}
      <path d="M0 58 H1600" stroke={CREAM} strokeWidth="3" />
    </g>
  )
}
`;export{e as default};