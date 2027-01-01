var e=`import { useSvgId } from '../../../ui/planets'
import type { CoverProps } from '../types'
import { Beetle, Moth, Shell, Skull } from './Specimens'

const Jar = ({ x, h, tint }: { x: number; h: number; tint: string }) => <g transform={\`translate(\${x} 0)\`}><rect x="-48" y={-h} width="96" height={h} rx="18" fill={tint} opacity=".8" /><rect x="-48" y={-h} width="96" height={h} rx="18" fill="none" stroke="#e8f4e4" strokeWidth="5" opacity=".6" /><rect x="-40" y={-h - 24} width="80" height="28" rx="7" fill="#8a5d30" /><rect x="-32" y={-h * 0.55} width="64" height="38" fill="#f2e6c2" /><path d={\`M-22 \${-h * 0.55 + 14}h44M-22 \${-h * 0.55 + 26}h28\`} stroke="#2a1a0d" strokeWidth="4" /></g>
/** The back room of a museum that never checks its facts. */
export function Cover({ bare, wide }: CoverProps) {
  const id = useSvgId()
  return (
    <g>
      <defs><radialGradient id={id + 'l'}><stop offset="0" stopColor="#ffd891" stopOpacity=".7" /><stop offset="1" stopColor="#ffd891" stopOpacity="0" /></radialGradient><linearGradient id={id + 'w'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6d4323" /><stop offset="1" stopColor="#3b2210" /></linearGradient></defs>
      <rect width="1600" height="900" fill="#1c4236" />{Array.from({ length: 60 }, (_, i) => <path key={i} transform={\`translate(\${(i % 12) * 145 + (Math.floor(i / 12) % 2) * 72} \${Math.floor(i / 12) * 175 + 60})\`} d="M0 -36Q28 -8 0 36Q-28 -8 0 -36M-24 8Q0 20 24 8" fill="none" stroke="#2c5d4c" strokeWidth="6" />)}
      <g transform={wide ? 'translate(110 0)' : undefined}>
        <rect x="560" y="110" width="960" height="800" rx="16" fill={\`url(#\${id}w)\`} stroke="#8a5d30" strokeWidth="14" />
        {[0, 1, 2].map((c) => <g key={c} transform={\`translate(\${590 + c * 304} 142)\`}><rect width="292" height="250" fill="#efe2bd" /><rect width="292" height="250" fill="none" stroke="#2a180b" strokeWidth="12" /></g>)}
        <rect x="590" y="420" width="900" height="190" fill="#130c06" /><rect x="580" y="604" width="920" height="22" fill="#a86f41" />
        {[0, 1, 2, 3, 4, 5].map((i) => <g key={i} transform={\`translate(\${590 + (i % 3) * 304} \${642 + Math.floor(i / 3) * 124})\`}><rect width="292" height="110" rx="8" fill="#8a5630" stroke="#35200f" strokeWidth="6" /><rect x="76" y="20" width="140" height="42" fill="#f2e6c2" stroke="#b4863b" strokeWidth="6" /><path d="M96 42h100" stroke="#2a1a0d" strokeWidth="5" /><circle cx="146" cy="86" r="11" fill="#e3bd6c" /></g>)}
        {!bare && <><g transform="translate(736 272) scale(.92)"><Moth /></g><g transform="translate(1040 270) scale(.95)"><Beetle /></g><g transform="translate(1344 268) scale(1)"><Shell /></g>
          <g transform="translate(0 604)"><Jar x={664} h={120} tint="#7fbf9a" /><Jar x={1180} h={150} tint="#d9a441" /><Jar x={1300} h={104} tint="#a8566b" /><Jar x={1420} h={132} tint="#5b8fae" /></g><g transform="translate(920 522) scale(.95)"><Skull /></g></>}
      </g>
      <circle cx="1040" cy="260" r="620" fill={\`url(#\${id}l)\`} opacity=".45" />
    </g>
  )
}
`;export{e as default};