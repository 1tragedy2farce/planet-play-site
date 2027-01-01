var e=`import type { CoverProps } from '../types'
import { hexAt, Isle, LEAD, PANES, Road, Robber, Town } from './glass'
import { BEGINNER } from './island'

/** A tall stained glass window in a dark chapel, throwing its colours on the floor. */
export function Cover({ bare, wide }: CoverProps) {
  const dx = wide ? 60 : 0
  const [rx, ry] = hexAt(9)
  return (
    <g>
      <rect width="1600" height="900" fill="#1b1833" />{Array.from({ length: 8 }, (_, r) => Array.from({ length: 9 }, (__, c) => <rect key={\`\${r}\${c}\`} x={c * 200 - (r % 2) * 100 + 4} y={r * 116 + 4} width="192" height="108" rx="5" fill={(r * 3 + c) % 4 ? '#252142' : '#2b264b'} />))}
      <defs><radialGradient id="iog-cover"><stop offset="0" stopColor="#b5ece2" /><stop offset=".65" stopColor="#3f9aa6" /><stop offset="1" stopColor="#1d5a72" /></radialGradient></defs>
      {/* Light on the stones. */}
      <g opacity=".34">{[0, 1, 2, 3, 4].map((i) => <path key={i} d={\`M\${660 + dx + i * 40} \${300 + i * 90} L\${-80 + i * 60} \${560 + i * 90} V\${640 + i * 90} L\${640 + dx + i * 40} \${390 + i * 90}Z\`} fill={PANES[i]![1]} />)}</g>
      <g transform={\`translate(\${1060 + dx} 450)\`}>
        <circle r="470" fill="#0c1020" /><circle r="446" fill="url(#iog-cover)" />{Array.from({ length: 24 }, (_, i) => <path key={i} d={\`M0 0 L\${446 * Math.cos((i * Math.PI) / 12)} \${446 * Math.sin((i * Math.PI) / 12)}\`} stroke={LEAD} strokeWidth="4" opacity=".6" />)}<circle r="446" fill="none" stroke="#5b5480" strokeWidth="12" />
        <g transform="scale(.9) translate(-346.400 -300)"><Isle {...BEGINNER} />{!bare && <>{[[14, '#ff7a6b'], [20, '#ff7a6b'], [47, '#5fc8ff'], [36, '#ffd15c'], [58, '#5fc8ff']].map(([e, c]) => <Road key={e} e={e as number} colour={c as string} />)}<g transform={\`translate(\${rx} \${ry + 20})\`}><Robber /></g></>}</g>
      </g>
      {!bare && <g transform="translate(300 720) scale(2.600)"><ellipse cx="0" cy="26" rx="74" ry="9" fill="#000" opacity=".4" /><g transform="translate(-34 0)"><Town colour="red" /></g><g transform="translate(34 0)"><Town colour="blue" city /></g></g>}
    </g>
  )
}
`;export{e as default};