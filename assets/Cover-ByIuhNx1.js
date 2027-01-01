var e=`import type { CoverProps } from '../types'
import { CREAM, Dots, GOLD, INK, Monster, NIGHT, RED, Skyline, TEAL } from './pieces'

const Car = ({ x, y, c, s = 1 }: { x: number; y: number; c: string; s?: number }) => <g transform={\`translate(\${x} \${y}) scale(\${s})\`} stroke={INK} strokeWidth="6" strokeLinejoin="round"><path d="M-116 0 V-46 Q-116 -62 -92 -64 L-66 -64 Q-54 -110 -36 -110 H36 Q54 -110 66 -64 L92 -64 Q116 -62 116 -46 V0Z" fill={c} /><path d="M-50 -66 Q-42 -98 -32 -98 H32 Q42 -98 50 -66Z" fill={NIGHT} /><path d="M-116 -46 L-128 -72 L-92 -62 M116 -46 L128 -72 L92 -62" fill={c} /><circle cx="-92" cy="-34" r="12" fill={RED} /><circle cx="92" cy="-34" r="12" fill={RED} /><path d="M-112 -10 H112" stroke={CREAM} strokeWidth="9" /></g>
/** A drive-in at night. What climbs out over the edge of the screen was not in the script. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 1080 : 990
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Dots k="mmc" /><rect width="1600" height="900" fill={NIGHT} /><circle cx={x} cy="380" r="640" fill="#22586A" /><circle cx={x} cy="380" r="470" fill={TEAL} opacity=".7" />
      {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={(i * 397) % 1600} cy={(i * 131) % 330 + 16} r={i % 4 ? 3 : 5} fill={CREAM} />)}
      <path d={\`M\${x - 330} 640 L\${x - 372} 800 M\${x + 330} 640 L\${x + 372} 800\`} stroke={INK} strokeWidth="30" /><rect x={x - 420} y="142" width="840" height="510" fill={INK} /><svg x={x - 402} y="160" width="804" height="474" viewBox="-402 -400 804 474"><rect x="-402" y="-400" width="804" height="474" fill={GOLD} />{Array.from({ length: 18 }, (_, i) => <path key={i} transform={\`translate(0 -60) rotate(\${i * 20})\`} d="M-52 -560 L0 0 L52 -560Z" fill="#E58E2E" />)}<g transform="translate(0 76) scale(1.25)"><Skyline fill={RED} lit={GOLD} /></g></svg>
      {!bare && <><g transform={\`translate(\${x + 20} 398) scale(2.45)\`}><Monster n={0} /></g><g transform={\`translate(\${x - 300} 480) scale(1.55) rotate(-8)\`}><Monster n={3} /></g><g transform={\`translate(\${x + 330} 486) scale(1.5) rotate(6)\`}><Monster n={1} /></g></>}
      <path d="M0 700 Q400 660 800 690 T1600 680 V900 H0Z" fill="#141a2a" stroke={INK} strokeWidth="6" />
      <Car x={x - 330} y={840} c={RED} s={1.35} /><Car x={x + 10} y={850} c={CREAM} s={1.35} /><Car x={x + 350} y={840} c="#5FA3A3" s={1.35} />{wide && <Car x={330} y={850} c={GOLD} s={1.2} />}
      <rect width="1600" height="900" fill="url(#mmc)" />
    </g>
  )
}
`;export{e as default};