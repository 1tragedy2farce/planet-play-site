var e=`import type { CoverProps } from '../types'
import { AMBER, CREAM, FOG, NIGHT, SLATE } from './pieces'

/** The quay at midnight, 1931: a man in a long coat under the only lamp, and detectives' torches in the fog. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 320 : 0
  const house = (a: number, w: number, t: number, c: string, k: number) => <g key={a}><path d={\`M\${a} 700 V\${t} L\${a + w / 2} \${t - 56} L\${a + w} \${t} V700Z\`} fill={c} />{Array.from({ length: 8 }, (_, i) => <rect key={i} x={a + 22 + (i % 2) * (w - 78)} y={t + 34 + Math.floor(i / 2) * 78} width="32" height="42" fill={(i * 5 + k) % 4 ? '#00000040' : '#ffd37a'} />)}</g>
  return (
    <g>
      <defs>
        <linearGradient id="fg-sky" x2="0" y2="1"><stop stopColor="#1a2932" /><stop offset=".7" stopColor="#5f7a83" /><stop offset="1" stopColor="#93a7aa" /></linearGradient>
        <radialGradient id="fg-glow"><stop stopColor="#ffe3a0" stopOpacity=".95" /><stop offset=".35" stopColor="#ffcf73" stopOpacity=".42" /><stop offset="1" stopColor="#ffcf73" stopOpacity="0" /></radialGradient>
        <radialGradient id="fg-mist"><stop stopColor="#d6e0e0" stopOpacity=".6" /><stop offset="1" stopColor="#d6e0e0" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#fg-sky)" />
      {[[-20, 190, 380], [160, 170, 320], [320, 200, 410], [1120, 180, 350], [1290, 200, 290], [1480, 190, 380]].map(([a, w, t], i) => house(a!, w!, t!, '#3a525d', i))}
      <g transform={\`translate(\${x * 0.6} 0)\`}><path d="M560 700 V210 H640 V700Z" fill="#30454f" /><path d="M548 210 L600 90 L652 210Z" fill="#26373f" /><circle cx="600" cy="262" r="30" fill="#ffe6ab" stroke={NIGHT} strokeWidth="6" /><path d="M600 262 V244 M600 262 L612 268" stroke={NIGHT} strokeWidth="6" strokeLinecap="round" /></g>
      <ellipse cx="400" cy="600" rx="760" ry="130" fill="url(#fg-mist)" /><ellipse cx="1300" cy="560" rx="620" ry="120" fill="url(#fg-mist)" />
      <path d="M0 690 H1600 V900 H0Z" fill="#22333c" />{Array.from({ length: 3 }, (_, r) => <path key={r} d={\`M0 \${730 + r * 58} H1600\`} stroke={NIGHT} strokeWidth="6" />)}{Array.from({ length: 30 }, (_, i) => <path key={i} d={\`M\${(i % 10) * 170 + (Math.floor(i / 10) % 2) * 85 + 20} \${730 + Math.floor(i / 10) * 58} v58\`} stroke={NIGHT} strokeWidth="6" />)}
      <g transform={\`translate(\${x} 0)\`}>
        <circle cx="940" cy="250" r="330" fill="url(#fg-glow)" /><ellipse cx="900" cy="760" rx="300" ry="50" fill="#ffd37a" opacity=".32" />
        <path d="M932 750 V300 H948 V750Z M912 760 H968 V738 H912Z" fill={NIGHT} /><path d="M910 224 H970 L958 304 H922Z" fill="#ffeab8" stroke={NIGHT} strokeWidth="9" strokeLinejoin="round" /><path d="M900 224 L940 184 L980 224Z" fill={NIGHT} />
        <path d="M812 772 L560 822 H760 L842 776Z" fill={NIGHT} opacity=".45" />
        <g stroke={NIGHT} strokeWidth="6" strokeLinejoin="round"><path d="M752 772 L764 640 H860 L872 772 H828 L814 680 L796 772Z" fill="#121b21" /><path d="M728 700 Q716 480 764 452 L812 478 L858 452 Q906 480 894 700 Q812 730 728 700Z" fill="#1b2830" /><path d="M764 452 L812 560 L858 452 L842 432 H782Z" fill={SLATE} /><path d="M742 520 Q716 580 738 640 M880 520 Q906 580 884 640" fill="none" stroke={FOG} strokeWidth="4" /></g>
        <ellipse cx="812" cy="398" rx="40" ry="46" fill="#121b21" /><path d="M736 376 Q812 408 888 376 Q884 360 862 360 L854 312 Q850 294 830 302 Q812 310 794 302 Q774 294 770 312 L762 360 Q740 360 736 376Z" fill="#121b21" stroke={FOG} strokeWidth="4" /><path d="M763 358 Q812 378 861 358" fill="none" stroke={AMBER} strokeWidth="9" />
        {!bare && <><path d="M794 404 h11 M822 404 h11" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
          <g transform="translate(902 640) rotate(12)" stroke={NIGHT} strokeWidth="4"><rect x="-34" y="-20" width="68" height="40" rx="4" fill={AMBER} transform="rotate(-16)" /><rect x="-30" y="-18" width="68" height="40" rx="4" fill="#4FAE8A" /><text x="4" y="11" textAnchor="middle" fontSize="27" fontWeight="800" fill={NIGHT} stroke="none">BUS</text></g>
          {[[520, 640, 0.9, 1], [1160, 660, 1, -1]].map(([a, b, k, d]) => <g key={a} transform={\`translate(\${a} \${b}) scale(\${k! * d!} \${k})\`}><path d="M36 -46 L330 -120 V60Z" fill="#ffe9b4" opacity=".28" /><path d="M-34 96 Q-46 -36 0 -52 Q46 -36 34 96Z" fill="#33474f" stroke={NIGHT} strokeWidth="6" /><circle cy="-76" r="25" fill="#33474f" /><path d="M-34 -84 H34 M-22 -86 Q-22 -114 0 -114 Q22 -114 22 -86Z" fill="#33474f" stroke={NIGHT} strokeWidth="7" strokeLinecap="round" /><path d="M14 -20 L40 -42" stroke={CREAM} strokeWidth="13" strokeLinecap="round" /></g>)}</>}
        <ellipse cx="780" cy="790" rx="620" ry="70" fill="url(#fg-mist)" />
      </g>
    </g>
  )
}
`;export{e as default};