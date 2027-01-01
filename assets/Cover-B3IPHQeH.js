var e=`import type { CoverProps } from '../types'
import { BRASS, DARK, Drum, MADDER, Rug, RUG, Soldier, WOOL } from './rug'
import { LANDS, continentOf } from './world'

const HEX = ['#d9695c', '#e0b04a', '#5f94cf', '#9a7ac0', '#6fae6a', '#e08b4a']
/** The nursery floor: the woven world, two tin armies and a box of bricks. */
export function Cover({ bare, wide }: CoverProps) {
  const dx = wide ? 40 : 0
  const plain = { owner: LANDS.map(() => ''), armies: LANDS.map(() => 0), capitals: null }
  return (
    <g>
      <rect width="1600" height="900" fill="#8a5a36" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={\`M0 \${i * 110 + 20} H1600\`} stroke="#6b4327" strokeWidth="7" />)}{Array.from({ length: 14 }, (_, i) => <path key={i} d={\`M\${(i * 311) % 1600} \${Math.floor(i / 1.6) * 110 + 20} v110\`} stroke="#6b4327" strokeWidth="6" />)}
      <g transform={\`translate(\${430 + dx} 110) rotate(-5) scale(.94)\`}>
        <rect x="-14" y="14" width={RUG.w + 40} height={RUG.h + 30} fill="#000" opacity=".3" /><path d={Array.from({ length: 50 }, (_, i) => \`M-10 \${8 + i * 16} h-26\`).join(' ')} stroke={WOOL} strokeWidth="7" /><rect x="-10" y="-10" width={RUG.w + 20} height={RUG.h + 20} fill="#23464f" stroke={BRASS} strokeWidth="14" /><rect x="6" y="6" width={RUG.w - 12} height={RUG.h - 12} fill="none" stroke={MADDER} strokeWidth="8" strokeDasharray="18 9" />
        <Rug b={plain} players={[]} names={0} tint={(t) => HEX[continentOf[t]!]!} />
        {!bare && [[600, 560, 0, 4], [420, 330, 0, 7], [850, 300, 2, 5], [870, 560, 2, 3]].map(([x, y, c, n]) => <g key={\`\${x}\${y}\`} transform={\`translate(\${x} \${y}) scale(1.500)\`}><Drum hex={HEX[c!]!} n={n!} /></g>)}
      </g>
      {!bare && <g transform={\`translate(\${dx} 0)\`}>{[[700, 560, 1.15], [800, 610, 1.3], [660, 690, 1.45]].map(([x, y, k]) => <g key={x} transform={\`translate(\${x} \${y}) scale(\${k})\`}><Soldier hex={MADDER} /></g>)}{[[1330, 520, 1.15], [1230, 570, 1.3], [1370, 660, 1.45]].map(([x, y, k]) => <g key={x} transform={\`translate(\${x} \${y}) scale(\${-k!} \${k})\`}><Soldier hex="#3b74b8" /></g>)}</g>}
      {/* Building bricks and a ball. */}
      <g transform="translate(110 560)"><g transform="rotate(-8)"><rect width="130" height="130" rx="12" fill="#e0b04a" stroke={DARK} strokeWidth="6" /><circle cx="65" cy="65" r="34" fill="none" stroke={WOOL} strokeWidth="14" /></g><g transform="translate(150 20) rotate(12)"><rect width="130" height="130" rx="12" fill="#6fae6a" stroke={DARK} strokeWidth="6" /><path d="M65 26 L104 100 H26Z" fill={WOOL} /></g><g transform="translate(70 -118) rotate(5)"><rect width="130" height="130" rx="12" fill={MADDER} stroke={DARK} strokeWidth="6" /><rect x="32" y="32" width="66" height="66" fill={WOOL} /></g></g>
      <circle cx="300" cy="210" r="96" fill="#3b74b8" stroke={DARK} strokeWidth="6" /><path d="M210 180 Q300 120 390 180 M210 240 Q300 300 390 240" stroke={WOOL} strokeWidth="16" fill="none" />
    </g>
  )
}
`;export{e as default};