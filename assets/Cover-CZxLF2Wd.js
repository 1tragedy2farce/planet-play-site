var e=`import type { PlayerView } from '../../../shared/protocol'
import type { CoverProps } from '../types'
import { Building, GLAZE, H, OCHRE, SLIP, TERRA, W, Worker } from './pieces'

const who = (colour: string) => [{ colour } as PlayerView]
const meander = (y: number, x0 = 0, n = 34) => Array.from({ length: n }, (_, i) => \`M\${x0 + i * 48} \${y + 30} v-30 h36 v30 h-22 v-16 h8\`).join(' ')
/** The side of a vase: a band of keys, a black sea, and two figures racing each other up the towers. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 330 : 70
  const tower = (a: number, b: number, level: number, dome = false, s = 1.5) => <g transform={\`translate(\${a} \${b}) scale(\${s})\`}><Building t={{ level, dome }} /></g>
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <rect width="1600" height="900" fill={TERRA} />
      {Array.from({ length: 26 }, (_, i) => <path key={i} d={\`M\${(i * 617) % 1600} \${(i * 263) % 640 + 90} q50 -8 120 4\`} stroke="#A94A1F" strokeWidth="6" fill="none" opacity=".6" />)}
      <rect width="1600" height="84" fill={GLAZE} /><path d={meander(24)} fill="none" stroke={OCHRE} strokeWidth="8" /><rect y="92" width="1600" height="9" fill={GLAZE} />
      <circle cx={x + 1290} cy="260" r="96" fill={OCHRE} stroke={GLAZE} strokeWidth="9" />{Array.from({ length: 20 }, (_, i) => <path key={i} transform={\`translate(\${x + 1290} 260) rotate(\${i * 18})\`} d="M0 -112 V-142" stroke={GLAZE} strokeWidth="10" />)}
      {!wide && !bare && <path d="M0 640 Q120 470 230 560 Q300 440 420 600 V900 H0Z" fill="#A94A1F" />}{(wide || bare) && <path d="M0 660 Q140 480 270 570 Q360 440 520 620 Q640 560 760 660 V900 H0Z" fill="#A94A1F" />}
      <path d="M0 690 Q20 640 60 650 Q100 660 80 690 Q120 640 160 650 Q200 660 180 690 Q220 640 260 650 Q300 660 280 690 Q320 640 360 650 Q400 660 380 690 Q420 640 460 650 Q500 660 480 690 H1600 V900 H0Z" fill={GLAZE} /><path d="M30 740 H1570" stroke={OCHRE} strokeWidth="6" strokeDasharray="60 26" />
      <g transform={\`translate(\${x} 0)\`}>
        <path d="M430 720 L470 640 H1390 L1430 720 L1400 900 H460Z" fill="#4B2314" stroke={GLAZE} strokeWidth="9" /><rect x="440" y="560" width="980" height="120" fill={OCHRE} stroke={GLAZE} strokeWidth="9" /><path d={meander(700, 476, 19)} fill="none" stroke={OCHRE} strokeWidth="6" />
        {tower(505, 470, 1)}{tower(1150, 470, 3, true)}{tower(745, 450, 2, false, 1.5)}{tower(960, 455, 3, false, 1.42)}
        {!bare && <>
          <g transform={\`translate(\${505 + W * 0.75} \${470 + (H / 2 - 14) * 1.5}) scale(2.7)\`}><Worker who={who('gold')} /></g>
          <g transform={\`translate(\${745 + W * 0.75} \${450 + (H / 2 - 38) * 1.5}) scale(2.7)\`}><Worker who={who('cyan')} /></g>
          <path d="M930 300 Q1010 230 1074 330" fill="none" stroke={SLIP} strokeWidth="13" strokeDasharray="4 26" /><path d="M1050 312 L1078 342 L1096 304" fill="none" stroke={SLIP} strokeWidth="13" />
        </>}
      </g>
    </g>
  )
}
`;export{e as default};