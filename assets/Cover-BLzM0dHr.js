var e=`import type { CoverProps } from '../types'
import { INK, NAVY, PAPER, Postmark, RED, Stamp, TAN } from './pieces'

/** The collector's desk: an open album, loose stamps, an airmail letter, tweezers and a glass. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 385 : 0
  const s = (tile: number, a: number, b: number, k: number, r = 0, hole = PAPER) => <g key={\`\${a},\${b}\`} transform={\`translate(\${a} \${b}) rotate(\${r}) scale(\${k})\`}><rect x="-46" y="-42" width="98" height="98" fill="#000" opacity=".22" /><Stamp tile={tile} hole={hole} /></g>
  return (
    <g>
      <rect width="1600" height="900" fill="#7A4B2C" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={\`M0 \${40 + i * 104} q400 \${i % 2 ? 26 : -22} 800 0 t800 4\`} stroke="#663c21" strokeWidth="9" fill="none" />)}
      {!wide && <g transform={\`translate(\${x - 60} 130) rotate(-12)\`}><rect x="8" y="14" width="430" height="270" fill="#000" opacity=".3" /><rect width="430" height="270" fill="#fff" /><path d="M0 0 H430 V270 H0Z" fill="none" stroke="#C8372F" strokeWidth="22" strokeDasharray="34 34" /><path d="M0 0 H430 V270 H0Z" fill="none" stroke="#2F74BF" strokeWidth="22" strokeDasharray="34 34" strokeDashoffset="34" /><path d="M70 150 h170 M70 184 h210 M70 218 h130" stroke={NAVY} strokeWidth="8" strokeLinecap="round" /><g transform="translate(350 84) scale(.95)"><Stamp tile={28} hole="#fff" /></g><g transform="translate(230 84) scale(.8)" opacity=".7"><Postmark colour={NAVY} /></g></g>}
      <g transform={\`translate(\${x + 850} 470) rotate(4)\`}>
        <rect x="-460" y="-316" width="940" height="660" rx="16" fill="#000" opacity=".35" /><rect x="-470" y="-330" width="940" height="660" rx="16" fill={RED} stroke={INK} strokeWidth="6" />
        <rect x="-448" y="-310" width="444" height="620" fill={PAPER} /><rect x="4" y="-310" width="444" height="620" fill={PAPER} /><path d="M0 -330 V330" stroke="#6d1c17" strokeWidth="14" />{[-428, 24].map((a) => <rect key={a} x={a} y="-290" width="404" height="580" fill="none" stroke={TAN} strokeWidth="4" />)}
        {!bare && [0, 1, 2, 3].map((i) => s(i * 6 + 4, -370 + i * 96, -110, 0.96))}{!bare && [0, 1, 2].map((i) => s(3 * 6 + [2, 0, 5][i]!, -82, -14 + i * 96, 0.96))}
        {!bare && [1, 3, 0, 4, 2, 5].slice(0, 4).map((k, i) => s(5 * 6 + k, 78 + i * 96, 60, 0.96))}{!bare && [0, 2].map((c, i) => s(c * 6 + 3, 174, -36 - i * 96, 0.96))}
      </g>
      {!bare && !wide && s(9, x + 330, 690, 1.5, -14, '#7A4B2C')}{!bare && !wide && s(23, x + 190, 560, 1.4, 11, '#7A4B2C')}{s(25, x + (wide ? 420 : 1430), wide ? 740 : 240, 1.45, 15, '#7A4B2C')}
      <g transform={\`translate(\${x + 1290} 690) rotate(-32)\`}><circle r="118" cy="8" cx="8" fill="#000" opacity=".25" /><rect x="-16" y="112" width="32" height="210" rx="14" fill={INK} /><circle r="112" fill="#DDF0F4" opacity=".45" /><circle r="112" fill="none" stroke="#C9973F" strokeWidth="22" /><path d="M-72 -30 A80 80 0 0 1 -10 -78" stroke="#fff" strokeWidth="13" fill="none" strokeLinecap="round" /></g>
    </g>
  )
}
`;export{e as default};