var e=`import type { CoverProps } from '../types'
import { Awning, Bulbs, Checker, CREAM, GOLD, RED, TEAL } from './pieces'

/** A fairground at night: a striped stall, a big wheel behind it, and the grid on the counter. */
export function Cover({ bare, wide }: CoverProps) {
  const dx = wide ? 60 : 0
  const cells = ['.......', '....g..', '..rgg..', '..grr..', '.rggrg.', 'grrgrrg']
  return (
    <g>
      <defs><linearGradient id="fr-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1f1030" /><stop offset=".7" stopColor="#7a2a3e" /><stop offset="1" stopColor="#d9743f" /></linearGradient></defs>
      <rect width="1600" height="900" fill="url(#fr-sky)" />
      <g transform="translate(430 470)" stroke={GOLD} strokeWidth="7" fill="none" opacity=".8">
        <circle r="300" /><circle r="272" strokeWidth="3" />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 0 V-300" transform={\`rotate(\${i * 30})\`} strokeWidth="4" />)}
        {Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return <g key={i} transform={\`translate(\${Math.sin(a) * 300} \${-Math.cos(a) * 300})\`} stroke="none"><path d="M-26 6 H26 V24 Q26 40 0 40 Q-26 40 -26 24Z" fill={i % 2 ? RED : TEAL} /><path d="M-30 -20 Q0 -46 30 -20Z" fill={i % 2 ? CREAM : GOLD} /></g> })}
        <path d="M0 0 L-130 440 M0 0 L130 440" strokeWidth="14" /><circle r="26" fill={RED} stroke={CREAM} />
      </g>
      {[[90, 120], [250, 60], [700, 90], [820, 40], [1500, 60]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill="#fff" />)}
      <path d="M0 820 Q400 770 800 820 T1600 810 V900 H0Z" fill="#2a0f1a" />
      <g transform={\`translate(\${760 + dx} 0)\`}>
        <rect x="-40" y="200" width="820" height="700" fill="#4a1a26" /><rect x="-40" y="790" width="820" height="110" fill="#8a4a2a" /><rect x="-40" y="790" width="820" height="16" fill="#c98046" />
        {!bare && <g transform="translate(78 246) rotate(-3 292 270)">
          <rect x="10" y="16" width="588" height="516" rx="26" fill="#000" opacity=".35" /><rect width="588" height="516" rx="26" fill={TEAL} stroke={CREAM} strokeWidth="8" />
          {cells.flatMap((r, y) => [...r].map((c, x) => <g key={\`\${x}\${y}\`} transform={\`translate(\${54 + x * 80} \${58 + y * 80}) scale(.74)\`}><circle r="47" fill="#0d3135" />{c !== '.' && <Checker hex={c === 'g' ? GOLD : RED} />}</g>))}
        </g>}
        <g transform="translate(-80 130)"><Awning w={900} h={130} n={13} /></g><Bulbs x={-60} y={282} w={860} n={16} lit />
      </g>
    </g>
  )
}
`;export{e as default};