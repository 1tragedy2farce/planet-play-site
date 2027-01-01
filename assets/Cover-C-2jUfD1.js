var e=`import type { CoverProps } from '../types'
import { Awning, CLAY, CREAM, DEEP, SEA, SUN, Tile } from './pieces'

/** A café table above the bay: ceramic tiles, a cold drink and the edge of a striped parasol. */
export function Cover({ bare, wide }: CoverProps) {
  const dx = wide ? 40 : 0
  const line = (y: number, x: number, tiles: number[]) => tiles.map((t, i) => <g key={t} transform={\`translate(\${x + i * 122} \${y}) scale(1.5)\`}><Tile t={t} /></g>)
  return (
    <g>
      <rect width="1600" height="900" fill="#8fd0dc" /><circle cx="250" cy="190" r="86" fill="#fff3c4" />
      <path d="M0 330 Q200 250 420 318 T860 300 V420 H0Z" fill="#7fa58d" /><path d="M0 372 Q160 330 330 366 V430 H0Z" fill="#5f8a74" />{[[60, 336], [110, 322], [160, 340], [214, 330]].map(([x, y], i) => <g key={x} transform={\`translate(\${x} \${y})\`}><rect width="40" height="46" fill={[CREAM, '#f2c5a0', CREAM, '#f7d98d'][i]} /><path d="M-5 0 L20 -20 L45 0Z" fill={CLAY} /></g>)}
      <rect y="386" width="1600" height="514" fill={SEA} /><path d="M0 430 H300 M420 460 H700 M100 500 H420 M640 520 H980 M40 620 H230 M60 760 H180" stroke="#bfe6ea" strokeWidth="7" strokeLinecap="round" opacity=".7" />
      <path d="M560 366 L600 386 H520Z M560 300 V372" stroke={CREAM} strokeWidth="6" fill={CREAM} /><path d="M566 300 L610 364 H566Z" fill={CREAM} />
      <g transform={\`translate(\${dx} 0)\`}>
        <ellipse cx="1040" cy="770" rx="800" ry="330" fill="#000" opacity=".25" /><ellipse cx="1040" cy="740" rx="800" ry="330" fill="#e9dcbd" /><ellipse cx="1040" cy="728" rx="760" ry="304" fill="#2b8fb0" /><ellipse cx="1040" cy="728" rx="700" ry="270" fill="none" stroke={CREAM} strokeWidth="7" strokeDasharray="26 22" opacity=".6" />
        {!bare && <>{line(560, 760, [13 + 6, 13 + 7, 104, 13 + 9, 13 + 10])}{line(730, 890, [10, 26 + 10, 39 + 10])}</>}
        <g transform="translate(1420 560)"><ellipse cx="10" cy="200" rx="96" ry="22" fill="#000" opacity=".25" /><path d="M-66 0 L-46 190 Q0 212 46 190 L66 0Z" fill="#fff" opacity=".55" /><path d="M-60 54 L-46 190 Q0 212 46 190 L60 54Z" fill="#f4a63a" /><circle cx="60" cy="0" r="46" fill="#f08a1c" /><circle cx="60" cy="0" r="37" fill="#ffd27f" /><path d="M60 -36 V36 M24 0 H96 M35 -25 L85 25 M85 -25 L35 25" stroke="#f08a1c" strokeWidth="5" /><path d="M-10 60 L30 -120" stroke={CLAY} strokeWidth="13" /></g>
      </g>
      <Awning w={1600} h={104} /><path d="M0 0 H1600" stroke={DEEP} strokeWidth="6" /><rect width="1600" height="10" fill={SUN} />
    </g>
  )
}
`;export{e as default};