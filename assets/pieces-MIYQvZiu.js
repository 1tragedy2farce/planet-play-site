var e=`import { Spots } from '../../kit/ui'

export const GILT = '#e2a93b'
export const CREAM = '#f9e9c6'
export const INKY = '#2a1a16'
export const FELT = '#1e5a66'

/** An ivory die, 100 x 100, centred on 0,0. */
export const Ivory = ({ face, held }: { face: number; held?: boolean }) => (
  <g><rect x="-47" y="-41" width="98" height="98" rx="20" fill="#000" opacity=".4" /><rect x="-50" y="-50" width="100" height="100" rx="20" fill={held ? '#ffd98a' : '#fbf1da'} /><rect x="-45" y="-45" width="90" height="82" rx="16" fill={held ? '#ffe6ae' : '#fffaf0'} /><Spots face={face} fill="#7a1f2a" r={10} gap={26} /></g>
)
/** Two tall black chimneys, white decks and a red wheel. About 900 wide, waterline at y 0. */
export const Steamer = () => (
  <g>
    {[250, 330].map((x) => <g key={x}><rect x={x} y="-420" width="34" height="230" fill="#231815" /><path d={\`M\${x - 12} -420 h58 l-10 -26 h-38Z\`} fill="#231815" /><rect x={x} y="-392" width="34" height="8" fill={GILT} /></g>)}
    <path d="M40 -40 H820 L780 26 H86Z" fill="#7a1f2a" /><rect x="40" y="-48" width="780" height="12" fill={GILT} />
    {[[110, -128, 640], [170, -208, 520]].map(([x, y, w]) => <g key={y}><rect x={x} y={y} width={w} height="80" fill={CREAM} /><rect x={x! - 14} y={y! - 10} width={w! + 28} height="14" fill="#fff" />{Array.from({ length: Math.floor(w! / 40) }, (_, i) => <g key={i}><rect x={x! + 10 + i * 40} y={y! + 18} width="20" height="38" rx="10" fill="#ffc860" /><path d={\`M\${x! + i * 40} \${y! + 80} v-18 h40 v18\`} stroke="#b88a4a" strokeWidth="3" fill="none" /></g>)}</g>)}
    <rect x="430" y="-262" width="120" height="50" fill={CREAM} /><path d="M420 -262 H560 L540 -284 H440Z" fill="#7a1f2a" />{[446, 482, 518].map((x) => <rect key={x} x={x} y="-250" width="18" height="26" fill="#ffc860" />)}
    <g transform="translate(836 -66)"><circle r="96" fill="none" stroke="#a52a36" strokeWidth="12" /><circle r="66" fill="none" stroke="#a52a36" strokeWidth="6" />{Array.from({ length: 12 }, (_, i) => <g key={i} transform={\`rotate(\${i * 30})\`}><path d="M0 0 V-96" stroke="#a52a36" strokeWidth="7" /><rect x="-20" y="-104" width="40" height="15" fill="#d8434f" /></g>)}<circle r="17" fill={GILT} /></g>
  </g>
)
/** Gilt scrollwork for the corner of a frame, about 110 across. */
export const Scroll = () => <g fill="none" stroke={GILT} strokeWidth="6" strokeLinecap="round"><path d="M8 104 V40 Q8 8 40 8 H104" /><path d="M22 86 Q20 40 48 36 Q66 34 64 50 Q60 62 50 54" /><path d="M86 22 Q40 20 36 48 Q34 66 50 64" /><circle cx="18" cy="18" r="6" fill={GILT} /></g>
`;export{e as default};