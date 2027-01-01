var e=`import type { CoverProps } from '../types'
import { Slice } from './Meat'

const Sausage = ({ x, h, c }: { x: number; h: number; c: string }) => <g transform={\`translate(\${x} 150)\`}><path d="M0 -40V10" stroke="#f5e4c2" strokeWidth="7" /><rect x="-38" width="76" height={h} rx="38" fill={c} /><rect x="-24" y="26" width="14" height={h - 70} rx="7" fill="#fff" opacity=".28" /><path d={\`M-38 \${h * 0.35}H38M-38 \${h * 0.65}H38\`} stroke="#f5e4c2" strokeWidth="5" /></g>
/** A deli counter with one slice that knows more than it lets on. */
export function Cover({ bare, wide }: CoverProps) {
  return (
    <g>
      <rect width="1600" height="900" fill="#fbe7c6" />{Array.from({ length: 77 }, (_, i) => <rect key={i} x={(i % 11) * 150} y={Math.floor(i / 11) * 110} width="142" height="102" rx="5" fill={(i + Math.floor(i / 11)) % 5 === 0 ? '#9fcdb0' : '#fff6e4'} />)}
      <rect y="112" width="1600" height="16" fill="#6b3b22" />
      {[[80, 260, '#a83c3f'], [210, 330, '#8d2f36'], [330, 230, '#c65b52'], [600, 300, '#a83c3f'], [720, 220, '#c65b52'], [1370, 300, '#8d2f36'], [1490, 240, '#c65b52']].map(([x, h, c]) => <Sausage key={x} x={x as number} h={h as number} c={c as string} />)}
      {Array.from({ length: 17 }, (_, i) => <path key={i} d={\`M\${i * 100} 0h100v84q-50 44 -100 0Z\`} fill={i % 2 ? '#d6453f' : '#fffaf0'} />)}
      <rect y="700" width="1600" height="200" fill="#2d7a4f" /><rect y="676" width="1600" height="44" fill="#fffaf0" /><rect y="712" width="1600" height="12" fill="#c9b48b" />
      {!bare && <g transform={wide ? 'translate(110 0)' : undefined}>
        <ellipse cx="1050" cy="676" rx="400" ry="38" fill="#c9d6d8" /><ellipse cx="1050" cy="664" rx="380" ry="28" fill="#eef4f4" />
        <g transform="translate(1290 520) rotate(16) scale(1.36)"><Slice /></g><g transform="translate(800 540) rotate(-12) scale(1.2)"><Slice /></g><g transform="translate(1040 440) rotate(-5) scale(2.25)"><Slice face /></g>
        <g transform="translate(1300 270) rotate(10)"><rect x="-120" y="-64" width="240" height="128" rx="12" fill="#fffaf0" stroke="#2d1114" strokeWidth="8" /><path d="M-62 4L-18 42 66 -36" stroke="#2d7a4f" strokeWidth="26" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M-96 -44l192 88" stroke="#d6453f" strokeWidth="14" strokeLinecap="round" /></g>
      </g>}
    </g>
  )
}
`;export{e as default};