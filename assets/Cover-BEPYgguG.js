var e=`import { useSvgId } from '../../../ui/planets'
import type { CoverProps } from '../types'
import { GREENS, LeafShape } from './Leaves'

/** A glasshouse at dusk that one plant has very nearly taken over. */
export function Cover({ bare, wide }: CoverProps) {
  const id = useSvgId()
  const vines: [string, [number, number, number, number][]][] = [
    ['M1010 700C980 560 860 520 900 380S1130 300 1080 170 980 60 1040 -10', [[960, 590, -150, 1], [886, 470, 170, 1.15], [930, 340, -30, 1.05], [1080, 270, 20, 1.2], [1070, 170, -160, 1], [1010, 60, -10, 1.1]]],
    ['M1050 700C1100 580 1260 600 1300 470S1160 340 1290 230 1460 200 1500 60', [[1120, 610, -40, 1], [1250, 560, 40, 1.1], [1290, 440, -20, 1.2], [1230, 340, 170, 1], [1320, 220, 60, 1.1], [1440, 170, -40, 1.05]]],
    ['M990 710C900 660 780 720 700 620S560 440 660 330 600 160 640 90', [[880, 680, 120, 1], [760, 670, -100, 1.1], [660, 560, -10, 1.1], [610, 430, 180, 1], [660, 320, -20, 1.15], [620, 190, 170, 1]]],
  ]
  return (
    <g>
      <defs><linearGradient id={id + 's'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2e6f73" /><stop offset=".7" stopColor="#f2c879" /></linearGradient><linearGradient id={id + 'p'} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#de7f53" /><stop offset="1" stopColor="#9c4424" /></linearGradient></defs>
      <rect width="1600" height="900" fill={\`url(#\${id}s)\`} /><circle cx="1220" cy="430" r="90" fill="#fff0b8" opacity=".85" />
      <path d="M0 620Q300 520 640 610T1240 590T1600 600V900H0Z" fill="#1d4a38" opacity=".8" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={\`M\${i * 200} 240V900M\${i * 200} 240L800 -140\`} stroke="#eef6e2" strokeWidth="12" opacity=".75" />)}{[240, 470].map((y) => <path key={y} d={\`M0 \${y}H1600\`} stroke="#eef6e2" strokeWidth="12" opacity=".75" />)}
      <rect y="742" width="1600" height="158" fill="#6b4326" /><rect y="742" width="1600" height="20" fill="#a56e42" />
      {[90, 260, 1500].map((x, i) => <g key={x} transform={\`translate(\${x} 742)\`}><path d="M-46 -76H46L34 0H-34Z" fill="#b3532d" /><g transform="translate(0 -76) rotate(-70) scale(.6)"><LeafShape fill={GREENS[i]!} /></g><g transform="translate(0 -76) rotate(-120) scale(.55)"><LeafShape fill={GREENS[i + 1]!} /></g></g>)}
      {!bare && <g transform={wide ? 'translate(110 0)' : undefined}>
        {vines.map(([d, leaves], v) => <g key={v}><path d={d} fill="none" stroke="#2c7a43" strokeWidth="20" strokeLinecap="round" />{leaves.map(([x, y, a, s], i) => <g key={i} transform={\`translate(\${x} \${y}) rotate(\${a}) scale(\${s})\`}><LeafShape fill={GREENS[(i + v) % 4]!} /></g>)}</g>)}
        <path d="M880 660H1160L1120 846H920Z" fill={\`url(#\${id}p)\`} /><rect x="856" y="630" width="328" height="62" rx="12" fill="#e58a5d" /><path d="M950 750q70 40 140 0" stroke="#5b2410" strokeWidth="9" fill="none" strokeLinecap="round" /><circle cx="980" cy="728" r="8" fill="#5b2410" /><circle cx="1060" cy="728" r="8" fill="#5b2410" />
      </g>}
    </g>
  )
}
`;export{e as default};