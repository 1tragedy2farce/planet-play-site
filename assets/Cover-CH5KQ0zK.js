var e=`import type { CoverProps } from '../types'
import { type Premium } from './layout'
import { Gem, Stone } from './pieces'

/** A gem cutter's bench at night: the onyx slab under a green lamp, words crossing on it and loose stones beside it. */
export function Cover({ bare, wide }: CoverProps) {
  const gems: Record<string, Premium> = { '0,0': '3W', '7,0': '3W', '3,0': '2L', '1,1': '2W', '6,1': '2W', '4,1': '3L', '2,2': '2W', '5,2': '2L', '0,3': '2L', '7,3': '2L', '3,3': '2W', '1,4': '3L', '6,4': '3L', '2,5': '2L', '5,5': '2W', '0,6': '3W', '4,6': '2L', '7,6': '2W', '1,6': '2W' }
  const words: [number, number, string][] = [[1, 3, 'S'], [2, 3, 'T'], [3, 3, 'O'], [4, 3, 'N'], [5, 3, 'E'], [5, 2, 'G'], [5, 4, 'M'], [2, 1, 'C'], [2, 2, 'U']]
  const loose: [number, number, number, Premium, number][] = [[1390, 720, 2.1, '3W', 14], [1475, 610, 1.5, '2L', 0], [1250, 790, 1.7, '3L', 0], [1500, 760, 1.3, '2W', 30]]
  return (
    <g>
      <defs>
        <radialGradient id="cc-lamp" cx=".68" cy="0" r=".95"><stop offset="0" stopColor="#ffe9b0" stopOpacity=".62" /><stop offset=".4" stopColor="#d9a85a" stopOpacity=".2" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <linearGradient id="cc-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a2519" /><stop offset="1" stopColor="#1c110b" /></linearGradient>
        <linearGradient id="cc-top" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3b404b" /><stop offset=".5" stopColor="#1b1e24" /><stop offset="1" stopColor="#0f1115" /></linearGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#cc-wood)" />
      {[90, 230, 380, 520, 690, 820].map((y, i) => <path key={y} d={\`M0 \${y} Q400 \${y + (i % 2 ? 22 : -18)} 800 \${y + 6} T1600 \${y - 8}\`} stroke="#0d0704" strokeWidth="5" opacity=".5" fill="none" />)}
      <g transform={\`translate(\${wide ? 1130 : 1040} 470) rotate(-11)\`}>
        <rect x="-392" y="-352" width="800" height="740" rx="22" fill="#000" opacity=".45" /><rect x="-400" y="-370" width="800" height="740" rx="22" fill="#b98f45" /><rect x="-389" y="-359" width="778" height="718" rx="14" fill="url(#cc-top)" />
        <g transform="translate(-378 -341)">
          {Array.from({ length: 56 }, (_, i) => { const [x, y] = [i % 8, Math.floor(i / 8)]; const g = gems[\`\${x},\${y}\`]; return <g key={i} transform={\`translate(\${x * 94.500 + 47} \${y * 97.500 + 48}) scale(1.52)\`}><rect x="-29" y="-29" width="58" height="60" rx="4" fill="#0b0c10" opacity=".55" stroke="#fff" strokeOpacity=".14" />{g && (bare || !words.some(([a, b]) => a === x && b === y)) && <Gem kind={g} />}</g> })}
          {!bare && words.map(([x, y, l]) => <g key={\`\${x}\${y}\`} transform={\`translate(\${x * 94.500 + 47} \${y * 97.500 + 48}) scale(1.6)\`}><rect x="-22" y="-18" width="54" height="54" rx="7" fill="#000" opacity=".4" /><Stone tile={l} /></g>)}
        </g>
      </g>
      {!bare && loose.map(([x, y, s, k, r]) => <g key={x} transform={\`translate(\${x} \${y})\`}><ellipse cx="10" cy={24 * s} rx={27 * s} ry={9 * s} fill="#000" opacity=".45" /><g transform={\`rotate(\${r}) scale(\${s})\`}><Gem kind={k} /></g></g>)}
      <rect width="1600" height="900" fill="url(#cc-lamp)" />
    </g>
  )
}
`;export{e as default};