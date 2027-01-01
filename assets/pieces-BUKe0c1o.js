var e=`import type { ReactNode } from 'react'
import type { Bug, Cell, Hive, Piece } from './engine'

export const BONE = '#EFE3C2', CHAR = '#26231C', AMBER = '#C9762B', MOSS = '#6F8440', BARK = '#4A3420'
const ACCENT: Record<Bug, string> = { queen: '#E19A26', spider: '#B4502A', beetle: '#8B5A7C', grasshopper: '#7E9A42', ant: '#4F86A3', ladybug: '#C8382F', mosquito: '#968F7E', pillbug: '#3F9488' }
/** Size of a tile, from its middle to a corner, and the step between neighbors. */
export const R = 50, DX = R * Math.sqrt(3) * 1.045, DY = R * 1.5 * 1.045
export const spot = (c: Cell) => { const i = c.indexOf(','), q = +c.slice(0, i), r = +c.slice(i + 1); return { x: DX * (q + r / 2), y: DY * r } }
export const hexagon = (r: number) => \`M\${[0, 1, 2, 3, 4, 5].map((i) => \`\${(r * Math.sin((i * Math.PI) / 3)).toFixed(1)} \${(-r * Math.cos((i * Math.PI) / 3)).toFixed(1)}\`).join(' L')}Z\`
const Pair = ({ children }: { children: ReactNode }) => <>{children}<g transform="scale(-1 1)">{children}</g></>

/** The bugs, cut like a lino print: body in ink, one flat colour, and lines carved out in the colour of the tile. */
export function Creature({ bug, ink, cut }: { bug: Bug; ink: string; cut: string }) {
  const c = ACCENT[bug], leg = { fill: 'none', stroke: ink, strokeWidth: 3.4 } as const
  switch (bug) {
    case 'queen': return <g>
      <Pair><path d="M4 -8 Q34 -30 36 -8 Q34 10 6 4Z" fill={cut} stroke={ink} strokeWidth="2.6" /><path d="M10 -4 Q22 -14 31 -10 M12 0 Q22 -3 30 -2" fill="none" stroke={ink} strokeWidth="1.6" /><path d="M9 8 L22 16 M8 16 L19 28 M4 -22 L12 -34" {...leg} strokeWidth="2.6" /></Pair>
      <path d="M0 -4 C17 -4 16 18 0 37 C-16 18 -17 -4 0 -4Z" fill={c} stroke={ink} strokeWidth="2.6" /><path d="M-12 7 Q0 12 12 7 M-11 16 Q0 21 11 16 M-7 25 Q0 29 7 25" fill="none" stroke={ink} strokeWidth="4.6" />
      <circle cy="-9" r="9" fill={ink} /><circle cy="-20" r="7.4" fill={c} stroke={ink} strokeWidth="2.6" /><path d="M-9 -26 L-11 -38 L-4 -32 L0 -40 L4 -32 L11 -38 L9 -26Z" fill={c} stroke={ink} strokeWidth="2.4" />
    </g>
    case 'spider': return <g>
      <Pair><path d="M6 -10 Q22 -30 29 -14 L32 -2 M8 -5 Q26 -14 34 6 L34 16 M8 0 Q26 2 28 20 L25 30 M6 4 Q16 14 15 28 L10 37" {...leg} /></Pair>
      <ellipse cy="12" rx="15" ry="18" fill={c} stroke={ink} strokeWidth="2.6" /><path d="M0 1 L7 8 L0 13 L-7 8Z M0 15 L5 20 L0 25 L-5 20Z" fill={cut} /><ellipse cy="-11" rx="10" ry="9.5" fill={ink} /><Pair><circle cx="3.6" cy="-15" r="2" fill={cut} /><path d="M3 -20 Q7 -28 2 -30" {...leg} strokeWidth="2.8" /></Pair>
    </g>
    case 'beetle': return <g>
      <Pair><path d="M12 -8 L27 -20 L31 -28 M15 6 L32 4 L36 -3 M13 18 L26 26 L27 35" {...leg} /><path d="M3 -28 Q12 -30 13 -40" {...leg} strokeWidth="4" /></Pair>
      <path d="M0 -10 C22 -12 24 34 0 35 C-24 34 -22 -12 0 -10Z" fill={c} stroke={ink} strokeWidth="2.8" /><path d="M0 -8 V34 M-7 0 Q-11 12 -7 26 M7 0 Q11 12 7 26" fill="none" stroke={cut} strokeWidth="2.4" /><path d="M-14 -9 Q0 -24 14 -9 Q0 -3 -14 -9Z" fill={ink} /><circle cy="-23" r="7.6" fill={ink} />
    </g>
    case 'grasshopper': return <g>
      <Pair><path d="M6 6 L27 -20 L30 34" {...leg} strokeWidth="4.4" /><path d="M8 4 L26 -17" stroke={c} strokeWidth="2.4" /><path d="M6 -10 L19 -20 L22 -30 M7 -4 L17 0" {...leg} strokeWidth="2.6" /><path d="M3 -28 Q8 -38 17 -39" {...leg} strokeWidth="2.2" /></Pair>
      <path d="M0 -14 C11 -14 9 20 0 38 C-9 20 -11 -14 0 -14Z" fill={c} stroke={ink} strokeWidth="2.6" /><path d="M0 -8 V32 M-5 4 L0 9 L5 4 M-4 13 L0 18 L4 13" fill="none" stroke={cut} strokeWidth="2" /><path d="M-8 -14 Q0 -8 8 -14 L6 -27 Q0 -33 -6 -27Z" fill={ink} /><Pair><circle cx="3.6" cy="-24" r="1.9" fill={cut} /></Pair>
    </g>
    case 'ant': return <g>
      <Pair><path d="M5 -10 L21 -20 L25 -31 M6 -5 L27 -6 L34 4 M5 0 L20 13 L22 28" {...leg} /><path d="M3 -27 L13 -33 L16 -41" {...leg} strokeWidth="2.6" /></Pair>
      <path d="M0 5 C17 6 15 34 0 37 C-15 34 -17 6 0 5Z" fill={c} stroke={ink} strokeWidth="2.6" /><path d="M-10 15 Q0 19 10 15 M-10 24 Q0 28 10 24" fill="none" stroke={cut} strokeWidth="2.4" /><ellipse cy="-5" rx="7" ry="10" fill={ink} /><path d="M0 -14 C12 -16 11 -31 0 -32 C-11 -31 -12 -16 0 -14Z" fill={c} stroke={ink} strokeWidth="2.6" /><Pair><circle cx="4" cy="-24" r="2" fill={ink} /></Pair>
    </g>
    case 'ladybug': return <g>
      <Pair><path d="M18 -10 L31 -19 M22 6 L35 7 M17 21 L27 32" {...leg} /><path d="M4 -27 Q7 -37 14 -37" {...leg} strokeWidth="2.6" /></Pair>
      <circle cy="7" r="26" fill={c} stroke={ink} strokeWidth="2.8" /><path d="M0 -14 V33" stroke={ink} strokeWidth="3" /><Pair><circle cx="10" cy="-2" r="4.6" fill={ink} /><circle cx="14" cy="13" r="4.6" fill={ink} /><circle cx="6.5" cy="24" r="4" fill={ink} /></Pair><path d="M-16 -13 Q0 -36 16 -13 Q0 -6 -16 -13Z" fill={ink} /><Pair><circle cx="7" cy="-18" r="2.6" fill={cut} /></Pair>
    </g>
    case 'mosquito': return <g>
      <Pair><path d="M4 -10 Q34 -14 37 12 Q24 16 5 -3Z" fill={cut} stroke={ink} strokeWidth="2.4" /><path d="M10 -5 Q25 -5 31 8" fill="none" stroke={ink} strokeWidth="1.6" /><path d="M4 -12 L18 -24 L27 -20 M4 0 L17 22 L16 36 M3 -16 L8 -30 L14 -34" {...leg} strokeWidth="2.2" /></Pair>
      <path d="M0 -4 C8 -2 6 26 0 37 C-6 26 -8 -2 0 -4Z" fill={c} stroke={ink} strokeWidth="2.4" /><path d="M-5 6 H5 M-5 14 H5 M-4 22 H4" stroke={ink} strokeWidth="3" /><ellipse cy="-10" rx="7.4" ry="8.4" fill={ink} /><circle cy="-21" r="5.4" fill={ink} /><path d="M0 -24 V-42" stroke={ink} strokeWidth="2.6" />
    </g>
    case 'pillbug': return <g>
      <Pair>{[-14, -4, 6, 16].map((y) => <path key={y} d={\`M17 \${y} L30 \${y + 5}\`} {...leg} strokeWidth="2.8" />)}<path d="M5 -29 L15 -40" {...leg} strokeWidth="2.6" /></Pair>
      <path d="M0 -32 C24 -30 25 34 0 36 C-25 34 -24 -30 0 -32Z" fill={c} stroke={ink} strokeWidth="2.8" />{[-20, -10, 0, 10, 20].map((y) => <path key={y} d={\`M\${-19 + Math.abs(y) / 4} \${y} Q0 \${y + 8} \${19 - Math.abs(y) / 4} \${y}\`} fill="none" stroke={y % 20 ? cut : ink} strokeWidth="2.6" />)}<Pair><circle cx="5" cy="-25" r="2.2" fill={ink} /></Pair>
    </g>
  }
}
/** One bug on its glazed six-sided tile, centred on 0,0. */
export const Tile = ({ piece: { bug, side } }: { piece: Piece }) => {
  const cut = side ? CHAR : BONE, ink = side ? BONE : CHAR
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={hexagon(R - 5)} transform="translate(0 7)" fill={side ? '#0d0c09' : '#a8966a'} stroke={side ? '#0d0c09' : '#a8966a'} strokeWidth="8" /><path d={hexagon(R - 5)} fill={cut} stroke={cut} strokeWidth="8" />
      <path d={hexagon(R - 5)} fill={cut} stroke={side ? '#7a7058' : '#fff8e2'} strokeWidth="8" /><path d={hexagon(R - 5)} fill={cut} stroke={cut} strokeWidth="4" /><path d={hexagon(R - 8)} fill="none" stroke={side ? '#5b5443' : '#c9b888'} strokeWidth="2" /><g transform="scale(.9)"><Creature bug={bug} ink={ink} cut={cut} /></g>
    </g>
  )
}
/** Everything in one cell. Bugs further down peep out below. */
export const Pile = ({ pile }: { pile: Piece[] }) => <>{pile.map((p, i) => <g key={i} transform={\`translate(\${i * 5} \${-i * 16})\`}><Tile piece={p} /></g>)}</>
export const LIGHT = ['Bone', 'Charcoal'] as const
/** The space the hive takes up, with one empty ring around it. */
export function frame(h: Hive, ring = 1) {
  const l = Object.keys(h).map(spot)
  if (!l.length) l.push({ x: 0, y: 0 })
  const xs = l.map((p) => p.x), ys = l.map((p) => p.y), mx = DX * (ring + 0.55), my = DY * ring + R + 8
  const x = Math.min(...xs) - mx, y = Math.min(...ys) - my
  return { x, y, w: Math.max(...xs) + mx - x, h: Math.max(...ys) + my - y }
}
/** An oak leaf, 200 long, its stalk at 0,0. */
export const Leaf = ({ fill, vein }: { fill: string; vein: string }) => <g strokeLinejoin="round" strokeLinecap="round"><path d="M0 0 C-10 -22 -46 -10 -42 -36 C-40 -50 -20 -46 -24 -58 C-34 -72 -66 -58 -62 -90 C-58 -110 -30 -98 -30 -112 C-38 -126 -60 -128 -48 -152 C-38 -170 -20 -154 -18 -166 C-18 -186 -8 -200 0 -200 C8 -200 18 -186 18 -166 C20 -154 38 -170 48 -152 C60 -128 38 -126 30 -112 C30 -98 58 -110 62 -90 C66 -58 34 -72 24 -58 C20 -46 40 -50 42 -36 C46 -10 10 -22 0 0Z" fill={fill} /><path d="M0 26 V-178 M0 -34 L-28 -36 M0 -34 L28 -36 M0 -74 L-46 -88 M0 -74 L46 -88 M0 -126 L-36 -148 M0 -126 L36 -148" fill="none" stroke={vein} strokeWidth="5" /></g>
`;export{e as default};