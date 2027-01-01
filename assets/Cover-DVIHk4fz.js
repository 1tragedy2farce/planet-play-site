var e=`import { useSvgId } from '../../../ui/planets'
import { Ink } from '../../party/Sketch'
import { DOODLES } from '../../party/drawing'
import type { CoverProps } from '../types'

const Hung = ({ x, y, s, turn, d, pens }: { x: number; y: number; s: number; turn: number; d: number; pens: string[] }) => (
  <g transform={\`translate(\${x} \${y}) rotate(\${turn}) scale(\${s})\`}>
    <path d="M120 -60 L0 0 M120 -60 L240 0" stroke="#3b131c" strokeWidth="4" /><rect x="8" y="14" width="250" height="250" fill="#000" opacity=".45" /><rect width="240" height="240" fill="#c79a3e" /><rect x="7" y="7" width="226" height="226" fill="none" stroke="#f6dfa0" strokeWidth="4" /><rect x="20" y="20" width="200" height="200" fill="#6b4712" /><rect x="26" y="26" width="188" height="188" fill="#fdf7e6" />
    <g transform="translate(30 30) scale(.18)"><Ink drawing={DOODLES[d]!} pens={pens} /></g>
    <rect x="70" y="256" width="100" height="26" rx="4" fill="#d9ac52" /><path d="M84 269h72" stroke="#5d3c0c" strokeWidth="4" />
  </g>
)
/** A Paris gallery on opening night: red walls, gold frames, and pictures that do not deserve them. */
export function Cover({ bare, wide }: CoverProps) {
  const id = useSvgId()
  return (
    <g>
      <defs>
        <linearGradient id={id + 'w'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6b2331" /><stop offset="1" stopColor="#4a1722" /></linearGradient>
        <radialGradient id={id + 'l'} cy=".1" r=".9"><stop offset="0" stopColor="#ffd98a" stopOpacity=".6" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient>
        <linearGradient id={id + 'f'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a5a34" /><stop offset="1" stopColor="#4a2c18" /></linearGradient>
      </defs>
      <rect width="1600" height="900" fill={\`url(#\${id}w)\`} />
      {Array.from({ length: 27 }, (_, i) => <rect key={i} x={i * 60} width="28" height="720" fill="#fff" opacity=".035" />)}
      <rect y="60" width="1600" height="14" fill="#c79a3e" /><rect y="74" width="1600" height="6" fill="#5d3c0c" />
      <rect y="640" width="1600" height="80" fill="#3b131c" /><rect y="636" width="1600" height="8" fill="#c79a3e" />
      <path d="M0 720H1600V900H0Z" fill={\`url(#\${id}f)\`} />{[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <path key={i} d={\`M\${800 + (i - 4) * 150} 720 L\${800 + (i - 4) * 420} 900\`} stroke="#2f1a0d" strokeWidth="5" opacity=".6" />)}
      {!bare && <g transform={wide ? 'translate(150 0)' : 'translate(10 0)'}>
        <Hung x={600} y={200} s={1} turn={-2} d={1} pens={['#2b2622', '#2f8f4e']} /><Hung x={885} y={165} s={1.52} turn={1.5} d={0} pens={['#2b2622', '#d0402b']} /><Hung x={1290} y={220} s={0.95} turn={-1} d={5} pens={['#2b2622', '#1f6fb2']} />
        <g transform="translate(730 520)"><path d="M0 330 L90 -10 L180 330 M90 -10 V310 M40 180 H140" fill="none" stroke="#8a5d1b" strokeWidth="16" strokeLinecap="round" /><rect x="10" y="30" width="160" height="150" fill="#fdf7e6" stroke="#d8c9a4" strokeWidth="5" /><g transform="translate(20 34) scale(.14)"><Ink drawing={DOODLES[7]!} pens={['#2b2622', '#b5379a']} /></g></g>
      </g>}
      {[430, 900, 1370].map((x) => <g key={x}><ellipse cx={x} cy="330" rx="330" ry="330" fill={\`url(#\${id}l)\`} opacity=".5" /><path d={\`M\${x} 0v70\`} stroke="#c79a3e" strokeWidth="8" /><path d={\`M\${x - 60} 104q60-80 120 0Z\`} fill="#c79a3e" /></g>)}
    </g>
  )
}
`;export{e as default};