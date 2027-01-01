var e=`import { SIZE, face, type Board } from './layout'

export const CREAM = '#FFF3DF'
export const ROSE = '#D9657F'
export const COCOA = '#4A241C'
export const SAGE = '#5B8C7B'
export const SKY = '#F7D9CF'
/** The icing of each layer, the lowest first, with the ink for its letter. */
export const ICING: [top: string, side: string, ink: string][] = [['#FFF6E6', '#DDB98A', COCOA], ['#F6B6C4', '#C96A82', COCOA], ['#BFDDB2', '#6E9C68', COCOA], ['#FFD07A', '#C98A2B', COCOA], ['#6B3A2E', '#371710', '#FFF3DF']]
export const place = (at: number) => \`translate(\${(at % SIZE) * 60 + 30} \${Math.floor(at / SIZE) * 60 + 30})\`
const RISE = 3.8
/** How far the top of a stack is lifted. */
export const lift = (height: number) => -(height - 1) * RISE

/** One iced cake with its letter, on top of the layers below it. About 52 wide, centred on 0,0. */
export function Cake({ letter, height = 1, ring }: { letter: string; height?: number; ring?: string | undefined }) {
  const [top, , ink] = ICING[height - 1]!
  const text = face(letter)
  const y = lift(height)
  return (
    <g>
      {ICING.slice(0, height).map(([t, side], i) => <g key={i}><rect x="-26" y={-16 - i * RISE} width="52" height="42" rx="9" fill={side} stroke={COCOA} strokeWidth="1.6" />{i < height - 1 && <rect x="-26" y={-21 - i * RISE} width="52" height="42" rx="9" fill={t} stroke={COCOA} strokeWidth="1.6" />}</g>)}
      <g transform={\`translate(0 \${y})\`}>
        <rect x="-26" y="-25" width="52" height="45" rx="9" fill={top} stroke={ring ?? COCOA} strokeWidth={ring ? 5 : 1.8} /><path d="M-19 -19.500 H8" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity={height === 5 ? 0.3 : 0.8} />
        <text y="13" textAnchor="middle" fontSize={text.length > 1 ? 28 : 38} fontWeight="800" fill={ink} style={{ fontFamily: 'var(--font-body)' }}>{text}</text>
        {height > 1 && <text x="22" y="-9" textAnchor="end" fontSize="14" fontWeight="800" fill={ink}>{height}</text>}
      </g>
    </g>
  )
}
/** The counter: a tray of paper doilies, 600 units square. The four in the middle are where the first word goes. */
export function Tray({ board, center }: { board: Board; center: readonly number[] }) {
  return (
    <g>
      <rect x="-12" y="-12" width="624" height="624" rx="22" fill={COCOA} /><rect x="-6" y="-6" width="612" height="612" rx="17" fill={ROSE} /><rect width="600" height="600" rx="12" fill="#FBE6DC" />
      {board.map((stack, i) => !stack.length && <g key={i} transform={place(i)}><circle r="24" fill={center.includes(i) ? '#F6B6C4' : '#fff'} stroke={center.includes(i) ? ROSE : '#EBC7B8'} strokeWidth="2.4" strokeDasharray="5 3.4" /><circle r="16" fill="none" stroke={center.includes(i) ? ROSE : '#F3D8CC'} strokeWidth="1.8" /></g>)}
    </g>
  )
}
`;export{e as default};