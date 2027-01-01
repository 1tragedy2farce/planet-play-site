var e=`import type { CoverProps } from '../types'
import { Damask, DARK, Framed, Gavel, GILT, Value, WOOD } from './pieces'

/** The sale room: paintings on a green wall, the hammer about to fall. */
export function Cover({ bare, wide }: CoverProps) {
  return (
    <g>
      <defs><Damask id="gt-cover" /><radialGradient id="gt-glow" cx="68%" cy="40%" r="60%"><stop offset="0" stopColor="#FFE6A8" stopOpacity=".5" /><stop offset="1" stopColor="#FFE6A8" stopOpacity="0" /></radialGradient><linearGradient id="gt-left"><stop offset="0" stopColor={DARK} stopOpacity=".92" /><stop offset="1" stopColor={DARK} stopOpacity="0" /></linearGradient></defs>
      <rect width="1600" height="900" fill="url(#gt-cover)" /><rect y="690" width="1600" height="210" fill="#3a2418" /><rect y="676" width="1600" height="22" fill={GILT} /><rect width="1600" height="900" fill="url(#gt-glow)" />
      {([[19, 700, 270, 190], [22, 710, 500, 170], [8, 1450, 250, 190], [6, 1440, 480, 200], [4, 430, 280, 200], [11, 420, 510, 190], [16, 160, 300, 200], [17, 150, 540, 190]] as const).map(([of, x, y, w]) => <g key={of} transform={\`translate(\${x} \${y})\`}><Framed of={of} w={w} /></g>)}
      <path d="M1075 120 L930 830 M1075 120 L1220 830 M905 590 H1245" stroke={WOOD} strokeWidth="20" strokeLinecap="round" />
      <g transform="translate(1075 372)"><Framed of={bare ? 10 : 1} w={400} /></g>
      {!bare && <g><g transform="translate(770 672) rotate(-14)"><Value v={7} h={170} /></g><g transform="translate(890 684) rotate(4)"><Value h={170} /></g><g transform="translate(1290 640) scale(5)"><Gavel /></g><g transform="translate(1450 680) rotate(12)"><Value v={0} h={170} /></g></g>}
      {wide && <rect width="1000" height="900" fill="url(#gt-left)" />}
    </g>
  )
}
`;export{e as default};