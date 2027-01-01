var e=`import type { ReactNode } from 'react'

export const AMBER = '#F0A63A'
export const BAKELITE = '#6E3B1F'
export const PAPER = '#F3E7C9'
export const DARK = '#17130F'
export const CASE = '#3A2A1D'
export const RED = '#D23B2B'
/** Red, yellow, green, blue, white, violet: glass colour, bright spot and the colour of the shape. */
export const GLASS: [string, string, string][] = [['#cf3527', '#ff8d78', '#3d0803'], ['#f0c02c', '#fff0a4', '#4a3500'], ['#2f9150', '#90e0a4', '#03260f'], ['#2a68ba', '#92c3ff', '#03183a'], ['#efe8d6', '#ffffff', '#4b4334'], ['#8750b8', '#d8aaff', '#22053c']]
/** Every colour also has a shape, for anyone who finds the colours hard to tell apart. */
const SHAPES = ['M0 -44 L41 30 H-41Z', 'M0 -42 A42 42 0 1 1 -0.1 -42Z M0 -22 A22 22 0 1 0 0.1 -22Z', 'M-34 -34 H34 V34 H-34Z', 'M0 -46 L38 0 L0 46 L-38 0Z', 'M-14 -42 H14 V-14 H42 V14 H14 V42 H-14 V14 H-42 V-14 H-14Z', 'M0 -46 L11 -15 L44 -14 L18 6 L27 38 L0 19 L-27 38 L-18 6 L-44 -14 L-11 -15Z']

/** A code peg: a signal lamp with a glass dome, 200 wide, centred on 0,0. */
export const Lamp = ({ colour }: { colour: number }) => {
  if (colour < 0) return <Hole />
  const [glass, light, ink] = GLASS[colour]!
  return (
    <g>
      <circle r="100" cy="7" fill="#000" opacity=".35" /><circle r="98" fill="#b98d4a" /><circle r="98" fill="none" stroke="#5d3f16" strokeWidth="5" />
      <circle r="82" fill={glass} stroke="#2a1b0a" strokeWidth="5" /><path d="M-62 -26 A68 68 0 0 1 30 -60 Q-26 -46 -44 -6Z" fill={light} opacity=".85" />
      <path d={SHAPES[colour]} transform="scale(.92)" fill={ink} fillRule="evenodd" opacity=".85" />
    </g>
  )
}
export const Hole = ({ on }: { on?: boolean }) => <g><circle r="86" fill="#0b0806" stroke={on ? AMBER : '#8c6a3c'} strokeWidth={on ? 14 : 8} /><circle r="30" fill="#241a11" /></g>
/** Red and white indicators in a two by two block, 100 wide, centred on 0,0. */
export const Indicators = ({ red, white }: { red: number; white: number }) => (
  <g>
    <rect x="-52" y="-52" width="104" height="104" rx="14" fill={DARK} />
    {[0, 1, 2, 3].map((i) => { const kind = i < red ? 'r' : i < red + white ? 'w' : ''; return <g key={i} transform={\`translate(\${i % 2 ? 24 : -24} \${i > 1 ? 24 : -24})\`}><circle r="19" fill={kind === 'r' ? '#ee4433' : kind === 'w' ? '#fffbee' : '#33271a'} />{kind === 'r' && <circle r="7" fill="#5b0c04" />}</g> })}
  </g>
)
/** A strip of teleprinter paper with sprocket holes. */
export const Strip = ({ w, h, children }: { w: number; h: number; children?: ReactNode }) => (
  <g><rect x="5" y="8" width={w} height={h} fill="#000" opacity=".35" /><rect width={w} height={h} fill={PAPER} />{Array.from({ length: Math.floor(h / 36) }, (_, i) => <g key={i} fill="#4d3a22"><circle cx="16" cy={18 + i * 36} r="6.500" /><circle cx={w - 16} cy={18 + i * 36} r="6.500" /></g>)}{children}</g>
)
export const Screw = ({ x, y }: { x: number; y: number }) => <g transform={\`translate(\${x} \${y})\`}><circle r="13" fill="#b98d4a" stroke="#4d3214" strokeWidth="3" /><path d="M-8 -5 L8 5" stroke="#4d3214" strokeWidth="4" /></g>
`;export{e as default};