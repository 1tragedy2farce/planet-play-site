var e=`import type { CoverProps } from '../types'
import { BRASS, CarCard, CREAM, LAMP, NIGHT, SKY, STEEL } from './pieces'

const STARS = [[90, 90], [240, 210], [330, 60], [470, 150], [610, 70], [700, 230], [800, 110], [1010, 60], [1180, 190], [1480, 90], [1540, 240], [150, 330], [540, 300], [930, 250]]
const Carriage = ({ x, colour, blinds = [] }: { x: number; colour: string; blinds?: number[] }) => (
  <g transform={\`translate(\${x} 0)\`}><path d="M0 0 V-92 Q0 -118 26 -118 H314 Q340 -118 340 -92 V0Z" fill={colour} /><path d="M-4 -96 Q4 -124 30 -124 H310 Q336 -124 344 -96Z" fill="#232B57" /><path d="M0 -20 H340 M0 -84 H340" stroke={BRASS} strokeWidth="6" />
    {[28, 88, 148, 208, 268].map((w, i) => <g key={w}><rect x={w} y="-76" width="44" height="46" rx="5" fill={blinds.includes(i) ? '#4A3A5E' : LAMP} />{!blinds.includes(i) && <path d={\`M\${w + 2} -74 q20 18 40 0\`} fill="#C95B52" stroke="none" />}</g>)}
    {[52, 92, 248, 288].map((w) => <circle key={w} cx={w} cy="8" r="19" fill={BRASS} />)}</g>
)
/** The night train on its viaduct, half the blinds already down. */
export function Cover({ bare, wide }: CoverProps) {
  const dx = wide ? 190 : 0
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <rect width="1600" height="900" fill={SKY} /><rect width="1600" height="260" fill="#1E2759" /><rect width="1600" height="120" fill="#28336A" />
      {STARS.map(([x, y], i) => <path key={i} d={\`M\${x} \${y! - 9 - (i % 3) * 3} l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3Z\`} fill={i % 2 ? CREAM : LAMP} />)}
      <circle cx={1190 + dx / 2} cy="230" r="118" fill={CREAM} /><circle cx={1190 + dx / 2} cy="230" r="150" fill="none" stroke={CREAM} strokeWidth="14" opacity=".16" /><circle cx={1160 + dx / 2} cy="200" r="18" fill="#E3CC97" /><circle cx={1230 + dx / 2} cy="262" r="27" fill="#E3CC97" />
      <g stroke={NIGHT} strokeWidth="6"><path d="M-20 640 L180 350 L300 480 L470 300 L700 560 L880 380 L1060 540 L1290 330 L1460 500 L1620 380 V900 H-20Z" fill="#35427F" /><path d="M470 300 L414 362 L452 372 L474 348 L506 378 L528 366Z M1290 330 L1230 386 L1272 392 L1294 370 L1322 396 L1352 390Z M180 350 L138 410 L176 414 L206 396 L226 402Z" fill="#C6CEF0" /><path d="M-20 720 Q160 560 380 650 T800 640 T1180 630 T1620 600 V920 H-20Z" fill="#202A5E" /></g>
      <g stroke={NIGHT} strokeWidth="7">
        <path d="M-20 560 H1620 V612 H-20Z" fill="#8089B8" /><path d="M-20 612 H1620 V640 H-20Z" fill="#5F6A9E" />
        {Array.from({ length: 8 }, (_, i) => <path key={i} d={\`M\${i * 214 - 40} 920 V640 H\${i * 214 + 174} V920 H\${i * 214 + 142} V770 A75 75 0 0 0 \${i * 214 - 8} 770 V920Z\`} fill="#6E79AE" />)}
        <path d="M-20 552 H1620" stroke={STEEL} strokeWidth="9" />
      </g>
      {!bare && <g transform={\`translate(\${dx} 528)\`} stroke={NIGHT} strokeWidth="6">
        <g fill="#AEB8E2" stroke="none" opacity=".75"><circle cx="1236" cy="-196" r="30" /><circle cx="1176" cy="-232" r="42" /><circle cx="1096" cy="-250" r="54" /><circle cx="990" cy="-256" r="64" /></g>
        <Carriage x={-240} colour="#7C2F45" blinds={[1, 4]} /><Carriage x={116} colour="#7C2F45" blinds={[0, 3]} /><Carriage x={472} colour="#7C2F45" blinds={[2, 4]} />
        <path d="M828 0 V-78 H932 V0Z" fill="#2A3263" /><path d="M836 -78 q46 -34 88 0Z" fill={NIGHT} />
        <path d="M948 0 V-124 H1040 V-86 H1218 Q1246 -86 1246 -58 V0Z" fill="#2E5D8C" /><path d="M938 -124 H1050" strokeWidth="14" /><rect x="966" y="-104" width="50" height="38" rx="5" fill={LAMP} /><path d="M1186 -86 V-140 H1174 L1166 -164 H1238 L1230 -140 H1218 V-86Z" fill={NIGHT} /><path d="M1086 -86 q0 -30 24 -30 t24 30Z" fill={BRASS} /><path d="M948 -28 H1246 M1070 -86 V-28 M1150 -86 V-28" stroke={BRASS} strokeWidth="6" />
        <path d="M1246 0 L1292 26 H1230Z" fill={BRASS} /><circle cx="1250" cy="-52" r="14" fill={LAMP} />{[982, 1046, 1110].map((x) => <circle key={x} cx={x} cy="2" r="27" fill={BRASS} />)}<circle cx="1186" cy="10" r="18" fill={BRASS} /><path d="M972 4 H1114" stroke={CREAM} strokeWidth="9" />
        <path d="M1262 -52 L1660 -96 V26Z" fill={LAMP} opacity=".28" stroke="none" />
      </g>}
      {!bare && <g transform={\`translate(\${wide ? 1120 : 1040} 700)\`}><g transform="rotate(-9) translate(-190 10) scale(1.62)"><CarCard c="blue" /></g><g transform="rotate(8) translate(196 4) scale(1.62)"><CarCard c="red" /></g><g transform="translate(0 -8) scale(1.8)"><CarCard c="loco" /></g></g>}
    </g>
  )
}
`;export{e as default};