var e=`import type { CoverProps } from '../types'
import { BLUE, BRICK, BROWN, GOLD, Jar, Magnet, OLIVE, ORANGE, PAPER, Sticker } from './pieces'

/** A fridge door in 1975: the calendar, a jar of coins on top, and the post that keeps coming. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 300 : 0
  const s = { stroke: BROWN, strokeWidth: 7, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
  return (
    <g>
      <rect width="1600" height="900" fill="#E9B24C" />
      {Array.from({ length: 6 }, (_, r) => Array.from({ length: 11 }, (_, c) => <g key={\`\${r},\${c}\`} transform={\`translate(\${c * 160 + (r % 2) * 80} \${r * 150 + 40})\`} opacity=".5"><circle r="54" fill={ORANGE} /><circle r="36" fill={PAPER} /><circle r="18" fill={BRICK} /></g>))}
      <rect y="800" width="1600" height="100" fill={BROWN} />
      <g transform={\`translate(\${x + 40} 84) scale(.95)\`}>
        <rect x="440" y="196" width="720" height="760" rx="46" fill={OLIVE} {...s} /><rect x="470" y="216" width="660" height="10" rx="5" fill="#fff" opacity=".35" /><rect x="466" y="300" width="22" height="250" rx="11" fill={PAPER} {...s} />
        <g transform="translate(620 126) scale(1.02)"><Jar sum={4000} /></g>
        <g transform="translate(1010 138)" {...s}><path d="M-86 58 V-14 Q-86 -36 -64 -36 H64 Q86 -36 86 -14 V58Z" fill={BLUE} /><path d="M56 -36 L96 -96" /><circle cx="-36" cy="12" r="28" fill={PAPER} /><path d="M14 -8 H62 M14 12 H62 M14 32 H62" /></g>
        <g transform="translate(800 540) rotate(-3)">
          <rect x="-220" y="-248" width="440" height="500" rx="12" fill="#0004" transform="translate(10 12)" /><rect x="-220" y="-248" width="440" height="500" rx="12" fill={PAPER} {...s} /><path d="M-220 -168 V-236 Q-220 -248 -208 -248 H208 Q220 -248 220 -236 V-168Z" fill={ORANGE} {...s} /><path d="M-216 -186 H216" stroke={GOLD} strokeWidth="9" />
          <Magnet x={-170} y={-212} c={GOLD} /><Magnet x={170} y={-212} c={BLUE} />
          {[1, 2, 10, 4, 13, 17, 25, 21, 11, 6, 20, 31].map((d, i) => <g key={d} transform={\`translate(\${(i % 4) * 104 - 156} \${Math.floor(i / 4) * 134 - 98})\`}><rect x="-48" y="-60" width="96" height="124" rx="7" fill={d === 31 ? GOLD : '#fffaf0'} stroke={BROWN} strokeWidth="4" />{!bare && <text x="-39" y="-31" fontSize="29" fontWeight="800" fill={BRICK}>{d}</text>}<g transform="translate(0 20) scale(.94)"><Sticker day={d} /></g></g>)}
        </g>
        {!bare && <>{[[528, 640, -14, BLUE], [560, 740, 9, BRICK], [1088, 700, 12, GOLD]].map(([a, b, t, c]) => <g key={b} transform={\`translate(\${a} \${b}) rotate(\${t})\`} {...s}><rect x="-84" y="-54" width="168" height="108" rx="6" fill="#fff" /><path d="M-82 -52 L0 14 L82 -52" fill="none" /><rect x="46" y="16" width="28" height="28" fill={c as string} strokeWidth="4" /></g>)}</>}
      </g>
    </g>
  )
}
`;export{e as default};